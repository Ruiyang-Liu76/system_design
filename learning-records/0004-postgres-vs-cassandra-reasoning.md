# Postgres vs Cassandra: structure right, domain argument missing

Spoken answer to "Why Postgres not Cassandra for trade capture?": led with the write rate (100/s), named Cassandra's one-table-per-query duplication cost, gave a switch condition. Also refined partitioning vs sharding unprompted ("logical vs physical"), corrected to "one machine vs many"; accepted the hot-account case (hashing spreads keys, not traffic).

**Gaps**: omitted the correctness argument (amendments/cancels as transactional single-row updates; ad-hoc compliance queries), which is the strongest point for a trading interviewer. Misused 1,000 writes/s (the DynamoDB per-partition cap) as a Postgres switching threshold. Included a muddled aside ("another primary key is the trade date") that didn't support the argument.

**Implications**: In mocks, check that DB-choice answers lead with domain correctness needs before throughput. Watch for numbers borrowed across contexts. Pronunciation: "trade" transcribed as "tree", so encourage a clear final /d/.
