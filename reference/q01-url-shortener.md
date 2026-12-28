# Design: URL shortener (Bitly) — interview cheat sheet

> Primary source: [Hello Interview: Design Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly). Estimates are marked *(est.)*. Anything not from a linked source is marked *(own knowledge)*. Edit freely.
> Related: [unique-id-generation](unique-id-generation.md) · [data-store-choice](data-store-choice.md) · [numbers-and-estimation](numbers-and-estimation.md) · [glossary](glossary.md)

## 1. 60-minute plan
| Min | Phase | Cover |
|---|---|---|
| 0–5 | Clarify | 2 FRs (shorten, redirect) + optional alias/expiry. Out of scope: auth, analytics UI, spam filtering (mention it as an extension). NFRs: unique codes, <100 ms redirect, 99.99% available (availability > consistency), 1B URLs / 100M DAU |
| 5–8 | Targeted estimates | 🗣 Read ≈ 5.8k/s avg, ≈ 580k/s peak; 🗣 writes ≈ 1/s; 🗣 cache ≈ 100 GB. Skip bandwidth: "trivial at origin once the CDN absorbs peaks" |
| 8–17 | API + data model | `POST /urls`, `GET /{code}` → 302 / 404 / 410; one `urls` table keyed by `short_code` |
| 17–30 | High-level design | Client → CDN → gateway → write service / redirect service → Redis cache → Postgres; ID source |
| 30–48 | Deep dives | Pick 2–3: code generation · read path (cache + CDN) · DB choice · expiry · custom aliases |
| 48–55 | Failure + abuse | Redis down, counter reset, hot link, cache stampede, spam/phishing links, enumeration, rate limits |
| 55–60 | Wrap-up | Deliberate trade-offs (302 over 301, availability over consistency, sequential IDs vs privacy); 10× and multi-region |

## 2. Requirements and estimates
**Functional**
- Submit a long URL → get a short URL (optional: custom alias, expiry date).
- Visit the short URL → redirected to the long URL.

**Non-functional**
- Uniqueness: each short code maps to exactly one long URL.
- Redirect latency < 100 ms (a US↔EU round trip alone is ~150 ms per [Norvig](https://norvig.com/21-days.html#answers), so serve near the user).
- 99.99% availability; **availability > consistency** (a few seconds' staleness on a new link is fine).
- Scale: 1B URLs, 100M DAU.

🗣 = say it out loud (it drives a decision). Other rows: preparation, answer if asked.

| Quantity | Assumption | Result *(est.)* | Say? / decision it drives |
|---|---|---|---|
| Avg read QPS | 100M DAU × 5 redirects/day ÷ 86,400 s | ≈ 5.8k/s | 🗣 Read-heavy → caching |
| Peak read QPS | × 100 viral spike (HI's factor) | ≈ 580k/s | 🗣 DB can't take it → cache + CDN |
| Write QPS | ~100k new URLs/day *(HI summary; verify)* | ≈ 1/s | 🗣 "Writes are trivial: one Postgres primary, no sharding" |
| Storage | 1B rows × 500 B; RF 3 | 500 GB raw, ≈ 1.5 TB with replicas | Fits one primary + replicas → no sharding |
| Bandwidth (peak) | 580k/s × ~500 B response | ≈ 290 MB/s ≈ 2.3 Gbps | Mostly served by CDN; origin sees cache misses only |
| Concurrent requests | Little's Law: 580k/s × ~10 ms | ≈ 5.8k in flight | A handful of stateless redirect servers behind an LB |
| Memory: cache | Hot 20% of 1B × 500 B *(skew assumption)* | ≈ 100 GB | 🗣 2–3 Redis nodes sharded by code; grow on hit rate |
| Code length | 62⁶ ≈ 56.8B, 62⁷ ≈ 3.5T | 6 chars covers 1B with ~50× room | Fixed-length if counter starts at 62⁵ |

## 3. Architecture
Two paths share one table: a rare write path that mints a unique code, and a hot read path that is cached twice (CDN, then Redis) before it ever reaches Postgres.

```mermaid
flowchart LR
  C@{ shape: stadium, label: "Client<br/>browser / app<br/>clicks + creates links" }
  CDN@{ shape: hex, label: "CDN / edge<br/>PoPs near users<br/>caches 302s for hot codes" }
  GW@{ shape: hex, label: "API gateway + LB<br/>TLS, rate limits<br/>routes by method" }
  W@{ shape: rect, label: "Write service<br/>validates long URL<br/>mints code, inserts row" }
  R@{ shape: st-rect, label: "Redirect service fleet<br/>stateless, scaled out<br/>cache-aside lookup → 302" }
  ID@{ shape: rect, label: "ID source<br/>Postgres SEQUENCE CACHE 1000<br/>(or Redis INCRBY, separate node)" }
  RC@{ shape: cyl, label: "Redis cache<br/>~100 GB, LRU<br/>TTL ≤ link expiry" }
  DB@{ shape: cyl, label: "Postgres primary<br/>urls table, UNIQUE short_code<br/>system of record" }
  RR@{ shape: cyl, label: "Read replicas<br/>serve cache misses<br/>async replication" }
  K@{ shape: h-cyl, label: "Click event log (Kafka)<br/>async, off the hot path<br/>feeds analytics" }
  AN@{ shape: rect, label: "Click aggregator<br/>batch counts per code<br/>writes stats store" }
  EX@{ shape: rect, label: "Expiry sweeper<br/>finds expired links<br/>deletes + purges caches" }

  C -->|POST /urls| GW
  GW --> W
  W --> ID
  W --> DB
  C -->|GET /code| CDN
  CDN -->|miss| GW
  GW --> R
  R --> RC
  R -->|cache miss| RR
  DB -.->|replicate| RR
  R -.->|click event| K
  K -.-> AN
  EX -.-> DB
  EX -.->|purge| CDN

  style AN stroke-dasharray: 5 5
  style EX stroke-dasharray: 5 5
  linkStyle 0,1,2,3 stroke:#2563eb,stroke-width:2px
  linkStyle 4,5,6,7,8 stroke:#16a34a,stroke-width:2px
  linkStyle 9,10,11,12,13 stroke:#ea580c,stroke-width:2px
```
**Legend:** 🟦 write path · 🟩 read path · 🟧 control / async / audit. Shapes: pill = client · hexagon = edge/gateway · rectangle = service · stacked = scaled-out fleet · dashed = batch job · pipe = log/queue · cylinder = data store.
Read it left to right twice: once along the blue arrows (create a link), once along the green ones (click a link), where each hop only happens on a miss at the hop before.

## 4. Request flows
**Write (create link)**
1. Client sends `POST /urls {long_url, custom_alias?, expires_at?}` (owner: client).
2. Gateway terminates TLS, applies a per-user/IP rate limit, routes to the write service (gateway).
3. Validate the URL: syntax, length cap, optional safe-browsing check (write service).
4. Take the next ID from the locally leased block. If the block is empty, lease 1,000 more from the ID source (write service → ID source).
5. Encode in base62 (optionally permute first, against enumeration) → `short_code` (write service).
6. `INSERT` with UNIQUE `short_code`. For a custom alias, the UNIQUE violation means "taken" → 409 (Postgres).
7. Return `201 {short_url}`. No cache write; the first click fills it (write service).

**Read (redirect)**
1. Client sends `GET /1If` to the nearest CDN PoP. A hit returns the cached 302 (CDN).
2. On a miss, forward to gateway → redirect service (CDN → gateway).
3. Look up `1If` in Redis. A hit returns the long URL (redirect service → Redis).
4. On a Redis miss, read a replica, then `SET` it in Redis with TTL = min(default, expires_at − now) (redirect service).
5. Unknown → 404. Expired → 410. Otherwise `302 Location: long_url` (redirect service).
6. Fire-and-forget a click event to Kafka; never block the redirect on it (redirect service).

**Admin / control (delete or disable a link)**
1. Owner or trust & safety calls `DELETE /urls/{code}` (admin API).
2. Mark the row deleted in Postgres (write service).
3. `DEL` the Redis key; issue a CDN purge for `/{code}` (write service).
4. Until the purge completes, PoPs may serve the old 302 for up to their TTL: keep the CDN TTL short (minutes).

**Batch / reconciliation**
1. The expiry sweeper scans `expires_at < now()` in pages (sweeper job).
2. Delete or tombstone the rows; purge Redis and the CDN (sweeper).
3. The click aggregator consumes Kafka, counts per code per hour, and writes a stats table (aggregator).
4. Reconcile: CDN-log click counts vs Kafka counts, to catch dropped events *(own knowledge)*.

## 5. APIs and data model
| Endpoint | Caller | Notes |
|---|---|---|
| `POST /urls` `{long_url, custom_alias?, expires_at?}` → `201 {short_url}` | User / app | Rate-limited; 409 if the alias is taken; 400 on an invalid URL |
| `GET /{code}` → `302 Location` | Anyone (browser) | 404 unknown, 410 expired ([HI](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly)); 302 not 301, to keep control and analytics |
| `DELETE /urls/{code}` → `204` | Owner / admin | Purges Redis + CDN |
| `GET /urls/{code}/stats` | Owner | Reads the aggregated stats store (extension) |

| Table | Columns | Store |
|---|---|---|
| `urls` | `short_code` PK/UNIQUE, `long_url`, `user_id`, `created_at`, `expires_at` NULL, `is_custom`, `status` | Postgres (primary + replicas) |
| cache entry | key `short_code` → value `long_url`; TTL ≤ expiry | Redis |
| `click_stats` | `short_code`, `hour`, `count` | Postgres or columnar (extension) |
| ID source | sequence `url_id_seq` `CACHE 1000` | Postgres (or Redis key on a dedicated node) |

## 6. Deep dives

### 6.1 Database choice
**Problem:** Pick a system of record that guarantees uniqueness and survives a read storm. The wrong pick means either fighting consistency (NoSQL for custom aliases) or sharding for no reason.
**Solution:** Postgres with a UNIQUE constraint on `short_code`. 500 GB raw (≈1.5 TB with RF 3) and ~1 write/s fit one primary. Read replicas take cache misses; Redis + CDN take the peak. The access pattern is a single key lookup, so DynamoDB is equally defensible ([HI DynamoDB](https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb)); Postgres wins on the UNIQUE constraint for aliases and on simplicity.

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Store | Postgres: UNIQUE, transactions, familiar | DynamoDB/Cassandra: effortless horizontal scale, key-value fits | Postgres: data fits one box; uniqueness is free |
| Scale reads | Read replicas | Shard the DB | Replicas + cache; sharding is unnecessary at 500 GB |
| Replica lag | Read primary on miss (fresh) | Read replica (may lag ms–s) | Replica; on a miss for a just-created code, retry the primary |

**Likely follow-ups**
1. **Q:** Why not Cassandra? **A:** Its strength is huge write throughput; we have ~1 write/s. Custom aliases need check-and-insert, which in Cassandra means lightweight transactions (Paxos, "use sparingly" [docs](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html)).
2. **Q:** When would you shard? **A:** If the data outgrew one primary (multi-TB hot data) or writes jumped by orders of magnitude. Shard key = hash(short_code), never date.
3. **Q:** A new link 404s right after creation. Why? **A:** Replica lag on the cache-miss path. Fall back to the primary on a miss, or have the write service populate Redis on create.
4. **Q:** How do you back it up? **A:** Continuous WAL archiving + snapshots; the replicas are not backups *(own knowledge)*.

### 6.2 Short-code generation
**Problem:** Many servers create codes concurrently; two links must never get the same code, and codes should be short.
**Solution:** Atomic counter → base62. Lease blocks (`CACHE 1000` on a Postgres sequence, or `INCRBY 1000` on Redis) so the ID source sees 1/1000th of the traffic. Gaps after a crash are fine. 6 chars = 56.8B codes. HI picks Redis `INCR`; at ~1 write/s a Postgres sequence is simpler and durable ([Postgres](https://www.postgresql.org/docs/current/functions-sequence.html)). Keep the UNIQUE constraint as a safety net. See [unique-id-generation](unique-id-generation.md).

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Generator | Counter + base62 (unique by construction) | Hash/random + UNIQUE + retry (unguessable) | Counter; add a permutation if privacy matters |
| Counter home | Postgres sequence (durable, no new system) | Redis INCR (fast; can lose ~1 s on crash) | Postgres at this write rate |
| Code length | 6 chars (56.8B) | 7 chars (3.5T) | 6, roll to 7 when near capacity |

**Likely follow-ups**
1. **Q:** The Redis counter crashes and restarts lower? **A:** It would reissue codes. The UNIQUE constraint rejects the duplicate; on recovery, set the counter to max(id) + one block. Or avoid the problem with a Postgres sequence.
2. **Q:** Codes are guessable. **A:** XOR hides the count but neighbours stay neighbours. Use a keyed permutation (a small block cipher), which stays one-to-one *(own knowledge)*.
3. **Q:** Why not Snowflake IDs? **A:** 64 bits means up to 11 base62 chars; short codes are the product. Coordination-free IDs aren't needed at 1 write/s.
4. **Q:** Same long URL submitted twice? **A:** Default: issue a new code (per-user analytics, different expiry). Optional dedup via an index on hash(long_url) per user.

### 6.3 Read path: caching
**Problem:** 580k/s at peak would melt any single database; the latency target leaves no room for disk on every hit.
**Solution:** Cache-aside in Redis: memory ~100 ns vs SSD ~0.1 ms (HI). LRU eviction keeps the hot set automatically; size ≈ 100 GB on 2–3 nodes sharded by code. TTL = min(default, expiry). Redirect servers are stateless, so scale them horizontally.

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Pattern | Cache-aside (fill on miss) | Write-through (fill on create) | Cache-aside; most links are rarely clicked |
| Eviction | LRU | LFU | LRU (simple); LFU if one-hit wonders pollute the cache *(own knowledge)* |
| Topology | Redis Cluster sharded by key | One big node + replica | Cluster: 100 GB + hot-key spread |

**Likely follow-ups**
1. **Q:** One link goes viral: a hot key on one Redis shard? **A:** The CDN absorbs it first; also an in-process LRU in each redirect server for the top few thousand codes *(own knowledge)*.
2. **Q:** Cache stampede when a hot key expires? **A:** Request coalescing (one DB fetch per key) and jittered TTLs.
3. **Q:** Redis down? **A:** Fall back to the replicas at reduced capacity; the CDN still serves hot links; shed load via the gateway.
4. **Q:** How do you know the cache is big enough? **A:** Watch the hit rate and miss latency; add memory until the DB miss load is comfortable.

### 6.4 CDN / edge and redirect code
**Problem:** Users are global; one cross-ocean round trip (~150 ms) already breaks <100 ms.
**Solution:** Cache 302 responses at CDN PoPs with a short TTL, or run an edge function (Cloudflare Workers / Lambda@Edge) against an edge KV store. Use 302, not 301: browsers typically cache 301s, so you lose click data and the ability to change or expire links (HI). Purge the CDN on delete.

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Status | 301 (browser caches: least load) | 302 (every click reaches you or your CDN) | 302: control + analytics |
| Edge | Cache 302 at PoP (simple) | Edge function + edge KV (full logic at edge) | Cache at PoP first; edge function at bigger scale |
| CDN TTL | Long (more offload) | Short, minutes (fresher) | Short + purge on delete |

**Likely follow-ups**
1. **Q:** Doesn't the CDN break click analytics? **A:** Collect CDN logs, or emit events from the edge function.
2. **Q:** 301 would save money. Why not? **A:** You can't purge browsers; one bad link would stay redirected forever on users' devices.
3. **Q:** Phishing link: how fast can you kill it? **A:** DB status → Redis `DEL` → CDN purge, typically seconds to minutes *(own knowledge)*; short TTLs cap the worst case.
4. **Q:** What does the edge function need? **A:** A replicated KV of code → URL for hot links, falling back to origin.

### 6.5 Expiration and deletion
**Problem:** Expired links must stop redirecting, but caches at three layers may still hold them.
**Solution:** Check `expires_at` on the read path (410 Gone). Cache TTL ≤ remaining lifetime. A background sweeper deletes or tombstones rows in batches and purges caches. Don't reuse expired codes *(own knowledge: reuse would send old shared links somewhere new)*.

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Enforce | Check at read time | Rely on sweeper deletion | Read-time check; sweeper only cleans up |
| Delete | Hard delete | Tombstone (status) | Tombstone: auditable, blocks reuse |
| Reuse codes | Yes (save space) | Never | Never: 56.8B codes is plenty |

**Likely follow-ups**
1. **Q:** Why 410 not 404? **A:** 410 says "existed, now gone", so clients and crawlers can drop it (HI uses 410).
2. **Q:** Sweeper load on the primary? **A:** Paginated, off-peak, small batches; or partition by month and drop old partitions *(see [data-store-choice](data-store-choice.md))*.
3. **Q:** Clock skew between servers? **A:** Expiry granularity is minutes, so NTP-level skew is irrelevant.
4. **Q:** Extend expiry? **A:** Update the row, `DEL` the cache key; the next miss refills with the new TTL.

### 6.6 Custom aliases
**Problem:** Users choose codes; two users may want `/sale` at once, and an alias may collide with a future counter code.
**Solution:** Insert with the UNIQUE constraint and treat a violation as 409 (no read-then-write race). Keep namespaces apart *(own knowledge)*: counter codes are fixed 6–7 chars from a reserved range; custom aliases need a different length or a prefix, or are checked against the counter range. Block reserved words (`api`, `admin`).

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Check | SELECT then INSERT | INSERT, catch UNIQUE violation | INSERT + catch: atomic |
| Namespace | Shared | Separate rules (length/prefix) | Separate: counter can't collide |

**Likely follow-ups**
1. **Q:** Two users submit `/sale` in the same ms? **A:** One INSERT wins; the other gets a UNIQUE violation → 409.
2. **Q:** Could the counter later generate `sale`? **A:** Not if aliases use lengths or characters the counter never produces, or the generator skips existing codes.
3. **Q:** Offensive or brand aliases? **A:** Blocklist + trust & safety review.
4. **Q:** Case-sensitive? **A:** Base62 is case-sensitive; normalize aliases to lowercase to avoid look-alike confusion.

### 6.7 Abuse and safety
**Problem:** Shorteners hide destinations, so they attract phishing, malware and spam; sequential codes let scrapers enumerate every link.
**Solution:** Rate limits per IP/user at the gateway; a safe-browsing check on create (and periodically re-scan popular links); a fast kill switch (status flag + cache purge); unguessable codes if private links matter; a CAPTCHA for anonymous bulk creation *(own knowledge)*.

| Choice | Option A | Option B | Pick |
|---|---|---|---|
| Scan | Synchronous on create | Async after create | Sync for anonymous users; async for trusted accounts |
| Codes | Sequential (short) | Random/permuted (private) | Permuted counter: short and unguessable |

**Likely follow-ups**
1. **Q:** Someone scripts 10k creates/s? **A:** Token-bucket rate limit at the gateway; API keys for bulk users.
2. **Q:** A link turns malicious after creation? **A:** Periodic re-scan of popular links; an interstitial warning page; the kill switch.
3. **Q:** Scraping by enumeration? **A:** A permuted ID space plus rate limits on 404s per IP.
4. **Q:** Legal takedown? **A:** Admin API → tombstone → purge; audit log.

## 7. Gotchas to mention
| Gotcha | What goes wrong | What to say |
|---|---|---|
| 301 instead of 302 | Browsers cache it; no analytics, can't expire or kill a link | "302 keeps control; the CDN gives the speed" |
| Per-day vs per-second | 100M DAU read as 100M/s: 170× over-design | "100M × 5 ÷ 1e5 ≈ 5k/s" |
| Shared Redis for cache + counter | LRU evicts the counter key → duplicate codes | Separate node, or a Postgres sequence |
| Redis counter after crash | `everysec` AOF can lose ~1 s → reissued IDs | UNIQUE safety net; bump counter on recovery |
| Cache TTL > link expiry | Expired link keeps redirecting | TTL = min(default, expires_at − now) |
| Replica lag | Fresh link 404s on cache miss | Fall back to primary, or warm the cache on create |
| CDN staleness | Deleted phishing link still served | Short TTL + purge on delete |
| Cache stampede | Hot key expires, thousands of DB reads at once | Request coalescing, jittered TTL |
| Hot key | One viral code overloads one Redis shard | CDN + in-process LRU |
| Sequential codes | Enumeration of everyone's links | Keyed permutation; 404 rate limits |
| Alias vs counter collision | Counter later mints a user's alias | Separate namespaces by length/prefix |
| Read-then-insert alias check | Race: two users both "succeed" | INSERT and catch UNIQUE violation |
| Blocking on analytics | Kafka hiccup slows redirects | Fire-and-forget; never on the hot path |
| Sharding by date | All new links on one shard | Shard by hash(code), if ever |
| Code reuse after expiry | Old shared links point somewhere new | Never reuse; space is plentiful |

## 8. Trade-offs and extensions
**Deliberate trade-offs**
- **Availability over consistency:** a new link may take a moment to be visible everywhere; redirects must never be down.
- **302 over 301:** more traffic to us, in exchange for analytics, expiry and the kill switch.
- **Postgres sequence over Redis counter:** one fewer system and durable, at the cost of a DB dependency on writes (fine at 1/s).
- **No sharding:** 500 GB fits; complexity is spent on the read path instead.
- **Sequential IDs + permutation over random codes:** no collision retries, still unguessable.

**At 10× (1B DAU, ~6M/s peak reads)**
- The CDN/edge does most of the work: edge function + edge KV for the hot set.
- Redis cluster grows with the hot set (≈1 TB *(est.)*); add in-process caches.
- Storage reaches 5 TB raw → shard Postgres by hash(short_code), or move to DynamoDB.
- The analytics pipeline becomes its own system (Kafka → Flink → columnar store).

**Multi-region**
- Redirects: serve from every region (edge + regional Redis + regional read replicas). Reads tolerate staleness, which fits the availability > consistency choice.
- Writes: one primary region for minting is simplest (1 write/s, cross-region latency on create is acceptable). Or give each region its own ID range (region bits / range lease) so regions mint independently *(own knowledge)*.
- Replication lag: a just-created link may 404 in another region for a second; retry the origin region on a miss.
