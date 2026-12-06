# Session 0b test: estimate process improving; formula and sharding misconceptions

Closed-book test (spoken, transcribed). **Improved since LR-0002**: started from trades/day, stated the peak factor, RF and retention, self-corrected 40→20 trades/s, ended with design decisions.

**Still wrong**
- Phases: recalled Hello Interview's 45-min sequence (requirements, entities, API, HLD, deep dives) rather than our 60-min 7 phases: missing estimates, failure + abuse, wrap-up. Good detail on content (3 FRs, 3–5 NFRs, simple first, deep dives target NFRs).
- Formulas: storage written with *per-second* rate, bandwidth with *per-day* volume (swapped); memory = rate × size (memory is items held × size). Same per-second/per-day confusion as LR-0002, now in the formulas themselves.
- Magnitude: 1.5 billion records × 2 MB stated as 3 TB (is 3 PB): billions × mega = peta. Corrected 1 TB/day to 1 GB/day (first was right).
- Kept 2 MB per trade after LR-0002 flagged it.
- **Misconceptions**: "shard by trading date" (creates a hot shard; partitioning by date inside one DB is the correct idea); "use caching rather than DB writes" for trades (a cache is not durable; write durably first).

**Implications**: Lesson 0002 targets the sharding and caching misconceptions directly. Next session's opening test: the 4 formulas with units, plus the full 7-phase list again. Watch for whether "partition vs shard" holds.
