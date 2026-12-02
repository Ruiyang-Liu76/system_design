# Mermaid shape test

Checks whether GitHub renders the shape key. If a block shows an error, that syntax isn't supported.

## A. Mermaid v11 shape syntax
```mermaid
flowchart LR
  C@{ shape: stadium, label: "Client" }
  G@{ shape: hex, label: "Gateway" }
  S@{ shape: rect, label: "Service" }
  F@{ shape: st-rect, label: "Fleet (stacked)" }
  B@{ shape: rect, label: "Batch job" }
  Q@{ shape: h-cyl, label: "Log / queue" }
  D@{ shape: cyl, label: "Data store" }
  C --> G --> S --> Q --> F --> D
  B -.-> D
  style B stroke-dasharray: 5 5
  linkStyle 0,1 stroke:#2563eb,stroke-width:2px
  linkStyle 2,3,4 stroke:#16a34a,stroke-width:2px
  linkStyle 5 stroke:#ea580c,stroke-width:2px
```

## B. Classic fallback
```mermaid
flowchart LR
  C([Client]) --> G{{Gateway}} --> S[Service] --> F[[Fleet]] --> D[(Data store)]
  B[Batch job] -.-> D
  style B stroke-dasharray: 5 5
```
