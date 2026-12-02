# Study plan

2 sessions/week · one question per week · adjust freely.
Each question = **Learn (45 min)** → cheat sheet written between sessions → **Mock (60 + 10 min)**.

## Phase 0 — Foundations (1 week)
| Session | Covers |
|---|---|
| 0a | Delivery framework (60-min plan), back-of-envelope math, numbers to know (ns → ms, incl. trading latencies) |
| 0b | Data-store choice: Postgres vs Cassandra vs DynamoDB vs Redis vs columnar/time-series; sharding, replication, consistent hashing, CAP. Kafka/RabbitMQ only as a quick check (already known) |

## Phase 1 — Trading track (HFT / hedge funds) — priority
| # | Question | New pattern it introduces | Status |
|---|---|---|---|
| 1 | URL shortener (Bitly) | Warm-up for the framework: scaling reads, caching, ID generation | ☐ |
| 2 | Order matching engine / mini exchange | Sequencer, single-threaded deterministic core, order book data structures, replay recovery | ☐ |
| 3 | Market data feed handler & distribution | UDP multicast, A/B line arbitration, gap detection + snapshot recovery, conflation for slow consumers | ☐ |
| 4 | Pre-trade risk gateway / OMS | Microsecond limit checks, rate limiting, kill switch, order state machine | ☐ |
| 5 | Tick data store (time-series) | Columnar storage, partitioning by date/symbol, hot vs cold tiers (kdb+, Parquet, ClickHouse) | ☐ |
| 6 | Backtesting platform | Deterministic replay, fill simulation, fanning out batch compute | ☐ |
| 7 | Real-time P&L / risk aggregation | Stream processing (Kafka + Flink), windowing, exactly-once, late events | ☐ |
| 8 | Trade capture + post-trade reconciliation | Idempotency, multi-step workflows, reconciliation jobs (your home turf, so expect a deep grilling) | ☐ |
| 9 | Retail brokerage (Robinhood) | Consumer scale meets exchange integration; real-time quote fan-out to millions | ☐ |

## Phase 2 — Big-tech track (later)
Ticketmaster (contention) · WhatsApp (real-time) · FB News Feed (fan-out) · Uber (proximity) · Dropbox (blobs) · Rate limiter · YouTube Top K · Job scheduler · Google Docs.
Each one introduces a pattern from Hello Interview's Common Patterns list.

## Mock scorecard (each axis 1–4)
Requirements · Estimates · API & data model · High-level design · Deep dives · Trade-offs · Communication & time management → overall hire signal.
