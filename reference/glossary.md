# Glossary

Terms used across lessons and cheat sheets. Lessons stick to these meanings.

| Term | Meaning | Notes |
|---|---|---|
| **QPS** | Queries per second: requests a system handles each second | Often used loosely for any rate (writes/s, trades/s, messages/s). Say which one you mean, e.g. "write QPS". Related: **TPS** (transactions per second), **RPS** (requests per second) |
| **Peak QPS** | Highest sustained rate you design for | = average × peak factor. The factor is an assumption, so state it |
| **DAU / MAU** | Daily / monthly active users | Typical starting point for consumer estimates: DAU × actions per user per day |
| **RF** | Replication factor: copies of each piece of data | Multiplies storage. RF 3 means 3× the raw bytes |
| **p50 / p99** | Latency percentiles: 50% / 99% of requests finish faster than this | Trading interviews care about tail latency (p99, p99.9), not averages |
| **CPU cache (L1 / L2 / L3)** | Small, fast memory on the CPU that holds copies of recently used RAM. L1 is the smallest and fastest (per core), L2 is larger and slower, L3 is larger still and usually shared across cores | Norvig: L1 ≈ 0.5 ns, L2 ≈ 7 ns, main memory ≈ 100 ns. Data moves in 64-byte **cache lines** on typical x86 |
| **Cache miss** | The data isn't in the cache, so the CPU waits for the next level down (eventually RAM) | A miss all the way to RAM costs about 200 L1 hits. HFT code is designed around avoiding misses |
| **Replication** | Keeping copies of the same data on several nodes | For failover and read scaling. RF = number of copies |
| **Partitioning** | Splitting one table into pieces inside one database (e.g. a partition per month) | Makes retention and pruning cheap. Does **not** add machines |
| **Sharding** | Splitting data across machines by a **shard key** | Adds write capacity. A bad key causes **hot shards** |
| **Hot shard / hot partition** | One shard or key receiving a disproportionate share of traffic | Classic cause: time-based keys. DynamoDB throttles a partition beyond 1,000 WCU/s |
| **Cardinality** | Number of distinct values a key has | Shard keys need high cardinality (user_id good; status bad) |
| **System of record** | The authoritative store for a piece of data | Must be durable. A cache never is |
| **Base62** | Writing a number in base 62 using URL-safe symbols (0–9, A–Z, a–z); convert by repeated ÷62 | 1,000,000 → "4C92". Keep one alphabet order everywhere. 6 chars ≈ 56 billion values; 7 chars ≈ 3.5 trillion |
| **Cache-aside** | App checks the cache; on a miss reads the DB and fills the cache | The default read-path cache. Pair with a TTL and LRU eviction |
| **CDN / edge** | Content delivery network: servers in many cities (**PoPs**, points of presence) near users that cache your responses or run small **edge functions** (Cloudflare Workers, Lambda@Edge) | Cuts latency (no 150 ms ocean round trip) and absorbs hot-key spikes. **Origin** = your own servers. Costs: staleness (short TTL + purge), lost click logs (collect at edge), per-request price |
| **Stock vs flow** | Stock = amount held at one moment (bytes); flow = amount per unit time (bytes/s) | Memory and storage are stocks; bandwidth and QPS are flows |
| **Little's Law** | Items in a system = arrival rate × time each item stays | Turns a rate into a stock: 1,000/s held 10 ms = 10 in flight |
| **INCR / INCRBY** | Redis commands that atomically add 1 / add n to an integer key and return the new value | Single-threaded execution means concurrent callers never get the same value. `INCRBY 1000` leases a block of IDs |
