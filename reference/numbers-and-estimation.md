# Numbers & estimation: quick reference

> From lesson 0001. Latency figures: [Norvig](https://norvig.com/21-days.html#answers) (2002, so disk rows are dated). Framework: [Hello Interview Delivery](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery).

## 60-minute plan
| Min | Phase | Prove |
|---|---|---|
| 0–5 | Clarify | Top 3 functional, top 3–5 non-functional requirements, written down |
| 5–8 | Targeted estimates | Only the 1–2 numbers that pick the design; say why you skip the rest |
| 8–17 | API + data model | Contract and what's stored |
| 17–30 | High-level design | Working end-to-end, naive is fine |
| 30–48 | Deep dives | **You** lead: hard parts + numbers |
| 48–55 | Failure + abuse | What breaks, blast radius, detection |
| 55–60 | Wrap-up | Deliberate trade-offs, 10×, multi-region |

**Rules** (agreed 2026-12-05):
0. **Every number gets one line of where it came from** (driver × factor ÷ time). A number with no derivation is the first thing an interviewer challenges.
1. Estimate only when it changes the design, and always say what it changes ([Hello Interview](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)).
2. Skip out loud: "Storage is clearly small here, so I'll skip it; the number that matters is peak write rate."
3. **Estimate at the point of decision.** Do the math in the deep dive where the choice is made ("do these partitions fit in RAM?").
4. Exception: trading questions (matching engine, market data). Latency budgets and message rates *are* the design, so spend the time.
5. Keep the full table in each cheat sheet anyway, so you can answer "how much storage?" if asked.

## Formulas
```
avg QPS   = events/day ÷ active seconds     (day ≈ 86,400 ≈ 1e5 s; US equity session 6.5 h = 23,400 s)
peak QPS  = avg × peak factor               (assumption: say it)
storage   = events/day × bytes × days × replication factor
bandwidth = QPS × bytes/request
memory    = hot items × bytes/item
```

## Powers of ten
| | | |
|---|---|---|
| 1e3 = K (thousand) | 1e6 = M (million) | 1e9 = G/B (billion) |
| 1e12 = T (trillion) | 1e15 = P | 1 month ≈ 2.6e6 s · 1 year ≈ 3.2e7 s |

## Latency anchors (orders of magnitude)
| Operation | Time |
|---|---|
| L1 cache | 0.5 ns |
| Mutex lock/unlock | 25 ns |
| Main memory | 100 ns |
| 2 KB over 1 Gbps | 20 µs |
| 1 MB sequential from memory | 250 µs |
| Disk seek (HDD) | 8 ms |
| 1 MB sequential from disk (HDD) | 20 ms |
| US ↔ Europe round trip | 150 ms |

## Worked examples *(all assumptions invented for practice)*
| System | Key result *(est.)* | Decision it drives |
|---|---|---|
| URL shortener: 100M writes/mo, 100:1 reads, 500 B, 5 y, RF 3, peak 3× | ~40 w/s, ~12k r/s peak, ~9 TB | Cache the read path; partition storage; writes are easy |
| Trade capture: 5M/day in 6.5 h, peak 5×, 2 KB, 7 y × 252 d, RF 3 | ~1k w/s peak, ~10 GB/day, ~53 TB, 1 GB intraday index | Focus on correctness + date-partitioned tiered storage; index fits in RAM |

## Hardware anchors (RAM per box)
| Box | RAM | Source |
|---|---|---|
| Laptop | ~16–64 GB | common knowledge |
| "Ordinary" server you'd assume in an interview | ~64–256 GB *(assumption: state it)* | interview convention |
| Big cloud memory-optimized (AWS r7i.48xlarge) | 1,536 GiB | [AWS R7i](https://aws.amazon.com/blogs/aws/new-seventh-generation-memory-optimized-amazon-ec2-instances-r7i) |
| Huge in-memory DB boxes (AWS u7i) | up to 12,288 GiB (u7in: 32,768 GiB) | [AWS memory-optimized specs](https://docs.aws.amazon.com/ec2/latest/instancetypes/mo.html) |

**Rule:** compare the data size to an assumed box. Under ~10% of it → "fits on one box, replicate for failover". Near or over it → shard, or keep only the hot subset in memory.
