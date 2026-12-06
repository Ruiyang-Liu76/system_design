# Data store choice: quick reference

> From lesson 0002. Default: **Postgres**. Hello Interview: "Most of the time, the right answer is a relational database" ([Data Modeling](https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling)). Leave it only when an access pattern forces you to, and say which pattern.

| Access pattern | Store | Cost you accept |
|---|---|---|
| Relational, transactions, moderate writes | Postgres | Single write primary; scale with replicas → partitioning → sharding |
| Huge writes, key-only access, queries known up front | Cassandra / DynamoDB | No joins; one table per query; denormalize ([Cassandra docs](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_rdbms.html)) |
| Sub-ms hot reads, can lose a little | Redis (cache) | `everysec` AOF can lose ~1 s; RDB-only can lose minutes ([Redis docs](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)) |
| Large files | S3 / object store | DB keeps metadata + pointer |
| Time-range scans over huge tick data | Columnar (kdb+, ClickHouse) | See Q5 |

## Replication vs partitioning vs sharding
| | Does | Solves |
|---|---|---|
| Replication | Same data on N nodes | Failover, read scale |
| Partitioning | Split a table inside one DB, on one machine (each partition is still a physical table) (e.g. by month) | Fast retention (`DROP`/`DETACH` ≫ bulk `DELETE`, no VACUUM); partition pruning ([Postgres](https://www.postgresql.org/docs/current/ddl-partitioning.html)) |
| Sharding | Split data across machines by a key | Write throughput / size beyond one box |

## Shard key rules
- **High cardinality + hash** → even spread. Hash sharding is "the default and most common" ([Hello Interview](https://www.hellointerview.com/learn/system-design/core-concepts/sharding)).
- **Time as shard key = hot shard**: "All new writes go to the most recent shard." AWS rates day-rounded creation date **Bad** ([DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-uniform-load.html)).
- DynamoDB per-partition cap: **3,000 RCU/s, 1,000 WCU/s** ([docs](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html)), so a hot key caps you there.
- **Hashing spreads keys, not traffic.** One huge account (e.g. 30% of volume) on `account_id` = one hot shard. Fixes: shard by `trade_id` (per-account queries then hit every shard), or salt the hot key (`account_id#0..N`) and gather on read.
- **Vocabulary trap:** Cassandra/DynamoDB call their shards "partitions". Say "across nodes" vs "within one database".
- Say: *"Shard by hash(trade_id or account_id); partition by date inside each shard."*

## Write path rule
**Write durably first (DB commit or replicated log), cache only to speed up reads.** A cache on the write path is a way to lose trades.

## When to leave Postgres for Cassandra / DynamoDB
**Switch when (A or B) and C:**
- **A.** Estimated writes or data size exceed one tuned primary (state an assumed figure + "I'd benchmark"; no universal number).
- **B.** Multi-region writes or no-failover-downtime availability required.
- **C.** Access is by known keys (+ time order); no joins, no ad-hoc queries.
Alternative to name: shard Postgres yourself, then ask whether access is simple enough that NoSQL is less work.

**Fits:** chat messages, activity feeds, event logs, IoT/metrics: append-heavy, read by key + time.
**Poor fit:** money/ledgers, amendments, multi-row transactions, ad-hoc analytics. Cassandra "does not offer transaction support or any notion of ACID" ([HI](https://www.hellointerview.com/learn/system-design/deep-dives/cassandra)); logged batches complete "eventually … (or none will)" but are isolated only within one partition ([docs](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html)).
**Failed multi-table write ≠ backfill:** a failure leaves *one row* inconsistent → retry/repair it. A *new query* needs a new table → backfill history.

**Real example: Discord messages.** 2017: 120M+ msgs/day, 12 nodes, RF 3, ~1 TB/node, partition key `channel_id`, ~50/50 read/write, chose availability over consistency ([2017](https://discord.com/blog/how-discord-stores-billions-of-messages)). 2022: 177 nodes, trillions of msgs; hot partitions + compaction lag → moved to ScyllaDB, 72 nodes ([2023](https://discord.com/blog/how-discord-stores-trillions-of-messages)).
**DynamoDB in interviews:** "you can often justify using DynamoDB for almost any persistence layer needs"; downsides: AWS lock-in, cost at hundreds of thousands of writes/s, weak joins/aggregations ([HI](https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb)).

## Amendments in Cassandra: supported, but painful
Every write is an upsert, newest timestamp wins (from CQL knowledge). A single-row update is cheap. Pain points:
1. **Every denormalized copy must change.** Logged batch = eventual all-or-nothing, isolated only per partition.
2. **Can't update key columns.** Changing a partition key means delete + re-insert (e.g. a trade moved to another account).
3. **Last-write-wins, no read-modify-write.** Conditional `UPDATE … IF` = lightweight transaction (Paxos), "should be used sparingly" ([docs](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html)).
4. **Deletes = tombstones.** Discord scanned "millions of message tombstones"; an edit/delete race left a row with only the primary key + text ([Discord](https://discord.com/blog/how-discord-stores-billions-of-messages)).

**Say:** "Cassandra can amend, but it's last-write-wins with no cross-table isolation, so frequently-amended, must-be-consistent data (trades, orders, bookings) goes to Postgres; append-mostly data (messages, events) suits Cassandra."
