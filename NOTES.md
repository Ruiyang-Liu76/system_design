# Teaching notes

## Preferences
- **Vary example domains** (chat, feeds, URLs, ticketing, metrics, trading). Don't anchor every example on trade capture; trading leads only on trading questions. User feedback 2026-12-05: "I'm learning system design for different systems."
- **After every session: commit and push to GitHub (main).** Standing instruction from user, 2026-12-03.
- English is not the user's native language. Saying numbers aloud is hard. Practise spoken phrasing in every estimate drill; keep the `reference/speaking-numbers.md` sheet current.
- User wants to be **tested** at the start of each session (closed-book). User self-reports when they peek, so ask them to answer without looking.
- Lesson 0001 format (structure + drills with real numbers + so-what) was rated "incredibly useful": keep that shape.
- Cheat sheets: Markdown in `reference/`, viewed on github.com. Diagrams in Mermaid (renders on GitHub). Lessons stay HTML (interactive), open locally.
- Cheat sheet always follows the 8-section template in `reference/_TEMPLATE.md` (user-specified, keep the order).
- Flag every estimate as an estimate. Name technologies with reasons and say which alternatives get rejected and why.
- Plans are adjustable: "we can adjust if necessary."

## Estimation policy (agreed 2026-12-05)
- In interviews: targeted estimates (2–3 min), only design-driving numbers, skip the rest out loud; estimate at the point of decision. Trading questions are the exception: latency/message-rate numbers are the design.
- Cheat sheets keep the full table, with a 🗣 column marking which rows to say.
- Drills continue: the skill must be fast and correct when it matters.

## Session format (agreed 2026-12-01)
- One question per week. Session 1 (45 min): spaced-recall quiz on last question → new pattern → learner starts the design, teacher corrects.
- Between sessions: teacher writes the full cheat sheet; learner reviews/edits.
- Session 2: 60-min mock (teacher = interviewer, timed by phase) + 10-min debrief with scorecard → `mocks/NN-<question>.md` + learning record.
- From question 3 onward, mocks include a 5-min curveball from an earlier question (interleaving).

## Diagram conventions (verified on GitHub 2026-12-01)
- GitHub renders Mermaid v11 shape syntax. Use: stadium=client, hex=edge/gateway, rect=service, st-rect=fleet, rect + `stroke-dasharray: 5 5`=batch, h-cyl=log/queue, cyl=data store.
- Colour paths with `linkStyle`: write #2563eb (blue), read #16a34a (green), control/audit #ea580c (orange). Example: `reference/_mermaid-shape-test.md`.

## Watch list
- 2026-12-03: asked what L1 cache means. CPU-cache / memory-hierarchy basics may need explicit coverage before the HFT questions (matching engine, market data). Check depth in Session 0a chat.
