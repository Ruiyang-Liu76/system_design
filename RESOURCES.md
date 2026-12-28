# System Design Interview Resources

## Knowledge
- [Hello Interview: System Design in a Hurry](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction)
  Delivery framework, core concepts, key technologies, patterns. Some pages need premium. Use for: framework, big-tech question walkthroughs.
- [Hello Interview: Question Breakdowns](https://www.hellointerview.com/learn/system-design/problem-breakdowns/overview)
  32 worked problems (Easy 4 / Medium 16 / Hard 12), incl. Robinhood, Payment System, Ad Click Aggregator. Use for: Phase 2 + Robinhood.
- [Hello Interview: Delivery Framework](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)
  Requirements ~5 min → entities ~2 → API ~5 → (data flow ~5) → HLD 10–15 → deep dives ~10. Notes that capacity estimation is "often unnecessary" unless it changes the design.
- [GitHub Docs: Creating diagrams (Mermaid)](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) · [Mermaid flowchart syntax](https://mermaid.js.org/syntax/flowchart.html)
  Use for: cheat-sheet diagrams.

### Trading-track (prep-site quality, so verify claims against primary sources before citing)
- [Optiver system design interview (SpaceComplexity)](https://spacecomplexity.ai/blog/optiver-system-design-interview): candidate-reported; mentions backtesting prompt.
- [Citadel system design overview (InterviewLegend)](https://interviewlegend.com/guides/companies/citadel/system-design/sd-overview): candidate-reported loop format.
- [Design a stock exchange walkthrough (DEV)](https://dev.to/gowthampotureddi/design-a-stock-exchange-the-system-design-interview-walkthrough-2446): gateway → sequencer → engine → market data → ledger shape.

### Data stores (verified 2026-12-05, used in lesson 0002)
- [Hello Interview: Data Modeling](https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling) · [Sharding](https://www.hellointerview.com/learn/system-design/core-concepts/sharding): Postgres as default; hash sharding default; time-key hot shards.
- [AWS DynamoDB: partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html) · [uniform load](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-uniform-load.html): per-partition 3,000 RCU / 1,000 WCU; Good/Bad key table.
- [PostgreSQL: Table Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html): range partitioning, DROP/DETACH vs DELETE, pruning.
- [Cassandra: Data modeling intro](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html): query-driven, no joins, denormalization.
- [Redis: Persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/): RDB vs AOF, ~1 s loss with everysec.

- [HI: Cassandra deep dive](https://www.hellointerview.com/learn/system-design/deep-dives/cassandra) · [HI: DynamoDB deep dive](https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb): when to use and limitations. (HI Postgres page's scaling limits are paywalled.)
- [Discord: billions of messages (2017)](https://discord.com/blog/how-discord-stores-billions-of-messages) · [trillions of messages (2023)](https://discord.com/blog/how-discord-stores-trillions-of-messages): best real-world Cassandra case study; use for WhatsApp question.
- [Cassandra CQL DML: BATCH](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html): logged batch semantics.

### Q1 URL shortener / unique IDs (verified 2026-12-27)
- [HI: Design Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly): primary source for Q1. Counter + base62, 302, cache + CDN, 600k/s peak.
- [Postgres sequence functions](https://www.postgresql.org/docs/current/functions-sequence.html) · [CREATE SEQUENCE](https://www.postgresql.org/docs/current/sql-createsequence.html): atomic nextval, gaps, CACHE.
- [Flickr ticket servers (2010)](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/): odd/even ID servers.
- [MDN 301](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/301) · [MDN 302](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/302).

## Gaps
- Twitter Snowflake primary source (blog.x.com returned 403); find an archived copy or the snowflake-2010 tag. (to find primary sources before the relevant session)
- Primary sources for matching engines: LMAX architecture write-up, exchange protocol specs (e.g. Nasdaq ITCH / MoldUDP64, CME MDP 3.0).
- Book-grade foundations: *Designing Data-Intensive Applications* (Kleppmann); Alex Xu *System Design Interview* Vol 1 & 2 (Vol 2 reportedly has a stock exchange chapter, to be confirmed).
- Tick-store references (kdb+ docs, Parquet/ClickHouse time-series guidance).

## Wisdom (Communities)
- To find: high-signal places to swap mock interviews (e.g. peer mock platforms) and trading-systems engineers' forums. Ask user before suggesting.
