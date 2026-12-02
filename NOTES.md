# Teaching notes

## Preferences
- Cheat sheets: Markdown in `reference/`, viewed on github.com. Diagrams in Mermaid (renders on GitHub). Lessons stay HTML (interactive), open locally.
- Cheat sheet always follows the 8-section template in `reference/_TEMPLATE.md` (user-specified, keep the order).
- Flag every estimate as an estimate. Name technologies with reasons and say which alternatives get rejected and why.
- Plans are adjustable: "we can adjust if necessary."

## Session format (agreed 2026-12-01)
- One question per week. Session 1 (45 min): spaced-recall quiz on last question → new pattern → learner starts the design, teacher corrects.
- Between sessions: teacher writes the full cheat sheet; learner reviews/edits.
- Session 2: 60-min mock (teacher = interviewer, timed by phase) + 10-min debrief with scorecard → `mocks/NN-<question>.md` + learning record.
- From question 3 onward, mocks include a 5-min curveball from an earlier question (interleaving).

## Open items
- Check whether GitHub renders Mermaid v11 `@{ shape: ... }` syntax (needed for stacked-rect / h-pipe shapes). Fall back to classic shapes + classDef if not.
