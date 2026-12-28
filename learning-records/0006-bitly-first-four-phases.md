# Bitly first four phases: good design instincts; read estimate pulled from nowhere

Spoken attempt (cut off mid-sentence in the HLD).
- **Strong:** both FRs; NFR latency <100 ms tied to cross-region distance unprompted; uniqueness NFR; 1 write/s → "not a concern" (a number with its so-what); cache for reads; Redis counter justified by atomicity → base62; relational DB justified by low write rate; raised the right next question (what lives in cache vs DB).
- **Gaps:** only 2 NFRs (missing availability > consistency and scale). **Read rate stated as 100M/s with no derivation.** Likely 100M DAU mistaken for a per-second rate, the same per-day/per-second slip as LR-0002/0003. Real figure ≈ 5.8k/s avg, ≈ 580k/s peak. API given as prose: no paths, methods or status codes (POST /urls, GET /{code} → 302, 410). CDN not proposed despite the cross-region insight. Same Redis used as cache and counter without noticing that eviction can drop the counter.

**Implications**: Every estimate must be *derived on the spot* from a stated driver (DAU × actions ÷ 1e5). Coach: "where did that number come from?" API phase needs a table-like answer: method, path, body, response code.
