# Unique ID generation: quick reference

**Requirement:** an atomic source that never returns the same number twice. Redis is one way to get that, not a requirement. Batching makes any source cheap.

| Option | How | Pros | Cons | Source |
|---|---|---|---|---|
| Redis `INCR` / `INCRBY n` | Atomic increment; lease blocks of n | Fast, simple | Extra system; `everysec` AOF can lose ~1 s, so the counter can repeat after a crash (guard: DB UNIQUE + bump on recovery) | [HI Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly) |
| DB sequence (Postgres) | `nextval` atomic across sessions; `CACHE n` preallocates | Durable, nothing new to run | Gaps (never rolled back; unused cached values lost); out of order across sessions with CACHE > 1 | [Postgres](https://www.postgresql.org/docs/current/functions-sequence.html) |
| Ticket servers (Flickr) | Dedicated DB; 2 servers with odd/even offsets | No single point of failure | "Sides drift a bit out of sync" | [Flickr 2010](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/) |
| Snowflake-style | 64-bit = timestamp + machine + sequence, built locally | No coordination per ID; roughly time-sorted | Up to 11 base62 chars; needs unique machine IDs and a sane clock | *(own knowledge; original post not reachable)* |
| Range per server | Static config or ZooKeeper/etcd lease | Simple | Range management | |
| Random + UNIQUE | Random 7 chars, retry on conflict | Unguessable, no coordinator | Retries: ~0.03% at 1B/62⁷, ~1.8% at 1B/62⁶ | |

**Say:** "I need an atomic unique-number source. At ~1 write/s, a Postgres sequence with `CACHE 1000` suffices. Redis or Snowflake only if the DB becomes the bottleneck or I need coordination-free IDs."

## Base62 examples (alphabet 0–9, A–Z, a–z)
61 → `z` · 62 → `10` · 3,843 → `zz` · 3,844 → `100` · 5,001 → `1If` · 1,000,000 → `4C92` · 1e9 → `15ftgG` · 62⁵ → `100000` (start here for fixed 6-char codes)
Decode: `aB` = 36·62 + 11 = 2,243.
XOR with a fixed key hides the count but neighbours stay neighbours (`6RQJS`, `6RQJR`, `6RQJQ`). Use a keyed permutation if enumeration matters.
