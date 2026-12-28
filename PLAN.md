# Study plan

2 sessions/week · one question per week · adjust freely.
Each question = **Learn (45 min)** → cheat sheet written between sessions → **Mock (60 + 10 min)**.

## Phase 0 — Foundations (1 week)
| Session | Covers |
|---|---|
| 0a ✅ | Delivery framework (60-min plan), back-of-envelope math, numbers to know (ns → ms, incl. trading latencies) |
| 0b ✅ | Data-store choice: Postgres vs Cassandra vs DynamoDB vs Redis vs columnar/time-series; sharding, replication, consistent hashing, CAP. Kafka/RabbitMQ only as a quick check (already known) |

## Phase 1: Interleaved questions (trading ↔ general)
Interleaving domains builds transfer: the same patterns show up in different clothes. Order agreed 2026-12-05.

| # | Question | Domain | New pattern / tech it introduces | Status |
|---|---|---|---|---|
| 1 | URL shortener (Bitly) | General | Scaling reads, caching, ID generation | Learn ✅ · [cheat sheet](reference/q01-url-shortener.md) · mock ☐ |
| 2 | Ticketmaster | General | Contention: holds, locks, reservation expiry | ☐ |
| 3 | Order matching engine / mini exchange | Trading | Sequencer, single-threaded deterministic core, order book data structures, CPU cache, replay recovery | ☐ |
| 4 | WhatsApp | General | Real-time updates (WebSockets), presence, delivery guarantees, Cassandra-style message store | ☐ |
| 5 | Market data feed handler & distribution | Trading | UDP multicast, A/B line arbitration, gap recovery, conflation for slow consumers | ☐ |
| 6 | FB News Feed | General | Scaling writes, fan-out on write vs read, celebrity problem | ☐ |
| 7 | Uber | General | Proximity search (geohash/H3), matching under contention | ☐ |
| 8 | Pre-trade risk gateway / OMS | Trading | Microsecond limit checks, rate limiting, kill switch, order state machine | ☐ |
| 9 | Ad click aggregator | General | Stream processing (Kafka + Flink), windowing, exactly-once | ☐ |
| 10 | Real-time P&L / risk aggregation | Trading | Applying stream processing to positions, late/corrected events | ☐ |
| 11 | Dropbox | General | Large blobs, presigned URLs, chunked upload | ☐ |
| 12 | Tick data store | Trading | Columnar / time-series storage, hot vs cold tiers | ☐ |
| 13 | Rate limiter | General | Token bucket vs sliding window, Redis + Lua | ☐ |
| 14 | Backtesting platform | Trading | Deterministic replay, fill simulation, batch fan-out | ☐ |
| 15 | Trade capture + reconciliation | Trading | Idempotency, multi-step workflows, reconciliation (home turf: expect a grilling) | ☐ |
| 16 | Robinhood | Trading × consumer | Consumer scale + exchange integration, quote fan-out | ☐ |

**Stretch / extra mocks:** YouTube Top K · Job scheduler · Google Docs · Web crawler · Distributed cache · LeetCode.

## Mock scorecard (each axis 1–4)
Requirements · Estimates · API & data model · High-level design · Deep dives · Trade-offs · Communication & time management → overall hire signal.
