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

## Gaps (to find primary sources before the relevant session)
- Primary sources for matching engines: LMAX architecture write-up, exchange protocol specs (e.g. Nasdaq ITCH / MoldUDP64, CME MDP 3.0).
- Book-grade foundations: *Designing Data-Intensive Applications* (Kleppmann); Alex Xu *System Design Interview* Vol 1 & 2 (Vol 2 reportedly has a stock exchange chapter, to be confirmed).
- Tick-store references (kdb+ docs, Parquet/ClickHouse time-series guidance).

## Wisdom (Communities)
- To find: high-signal places to swap mock interviews (e.g. peer mock platforms) and trading-systems engineers' forums. Ask user before suggesting.
