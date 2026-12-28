# Retention after a 20-day gap: framework and bandwidth held; 0b content and memory formula did not

Closed-book warm-up, 20 days after session 0b (spoken).
- **Held:** clarify → entities → simple high-level design → deep dives aimed at NFRs → Q&A. Placed estimates *inside* the deep dive, which matches the agreed estimate-at-point-of-decision policy. Bandwidth formula now correct (payload × avg/s × peak factor, per second). Storage shape correct (per-day × retention × RF), bytes factor left implicit.
- **Lost:** API phase, failure + abuse phase. Latency numbers. Most of session 0b: no reason given for "don't shard by date"; believed Cassandra is "schemaless" (it has typed tables; it lacks joins/transactions); picked Postgres for a billions-of-messages chat app (Cassandra is the textbook fit: Discord).
- **Memory formula wrong a third time** (rate × size). Reframed via units (bytes/s is a flow = bandwidth; memory is a stock) and Little's Law (in flight = rate × hold time). Lesson 0003's cache-sizing drill targets this.

**Implications**: 0b content needs re-spacing: put a data-store item in every warm-up. If the memory formula fails again in the Q1 mock, give it a dedicated 5-minute drill. Gaps of ~3 weeks wipe out content seen only once, so prefer short reviews between sessions.
