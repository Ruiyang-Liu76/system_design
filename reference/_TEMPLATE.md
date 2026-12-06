# Design: {X} — Interview cheat sheet

> Estimates are marked *(est.)*. Edit freely.

## 1. 60-minute plan
| Min | Phase | Cover |
|---|---|---|
| 0–5 | Clarify | |
| 5–8 | Targeted estimates (1–2 design-driving numbers) | |
| 8–17 | API + data model | |
| 17–30 | High-level design | |
| 30–48 | Deep dives | |
| 48–55 | Failure + abuse | |
| 55–60 | Wrap-up | |

## 2. Requirements and estimates
**Functional**
-
**Non-functional**
-
🗣 = say this out loud in the interview (it drives a decision). Other rows: preparation only, answer if asked.

| Quantity | Assumption | Result *(est.)* | Say? / decision it drives |
|---|---|---|---|
| Peak QPS | | | |
| Storage | | | |
| Bandwidth | | | |
| Connections | | | |
| Memory (key structures) | | | |

## 3. Architecture
{One-sentence lead-in.}

```mermaid
flowchart LR
  %% Shape key: pill=client ([ ]) · hexagon=edge {{ }} · rect=service [ ] · stacked=fleet · dashed=batch · h-pipe=log/queue · cylinder=store [( )]
```
**Legend:** 🟦 write path · 🟩 read path · 🟧 control/audit
{One-sentence reading guide.}

## 4. Request flows
**Write:** 1. … (owner: …)
**Read:** 1. …
**Admin / control:** 1. …
**Batch / reconciliation:** 1. …

## 5. APIs and data model
| Endpoint | Caller | Notes |
|---|---|---|
| Table | Columns | Store |
|---|---|---|

## 6. Deep dives (6–8, always incl. database choice)
### 6.1 Database choice
**Problem:** …
**Solution:** …
| Choice | Option A | Option B | Pick |
|---|---|---|---|
**Likely follow-ups**
1. **Q:** … **A:** …

## 7. Gotchas to mention (12+)
| Gotcha | What goes wrong | What to say |
|---|---|---|

## 8. Trade-offs and extensions
**Deliberate trade-offs:** …
**At 10×:** …
**Multi-region:** …
