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
