# Estimation: framework recalled; per-second vs per-day unit slip

Session 0a retrieval (**open-book**: user disclosed they checked the phases and the estimate checklist before answering, so recall is NOT yet demonstrated). Listed all 7 phases in order with near-correct timings, and the estimate checklist except one item (memory/connections). Spoken trade-capture estimate showed three fixable errors:
1. **Unit slip**: used a per-second figure (10 trades/s × 2 MB = 20 MB/s) as if it were per day, so storage came out ~20,000× too low (20 GB instead of ~430 TB).
2. **Inconsistent load assumptions**: 40/s for 2 peak hours already exceeds the daily total implied by a 10/s average over 6 h. Fix: start from trades/day, then derive average and peak.
3. **No sanity check on record size**: 2 MB per trade is ~1000× a typical trade record and flips the conclusion (PB-scale object store vs. a single partitioned relational DB).

The conclusion named an area ("storage is the challenge") but not a concrete decision.

**Implications**: Open Session 0b with a **closed-book** test: the 7 phases with minutes, the 5 estimate items, and a re-do of this estimate (spaced retrieval). In every mock, check: units written per step (/s vs /day), daily total first, record size sanity-checked, ends with "…so I will / won't do X".
