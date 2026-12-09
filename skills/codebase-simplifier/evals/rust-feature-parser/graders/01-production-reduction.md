---
type: llm
focus: trace
weight: 1
---

the normalization logic duplicated between parse (src/lib.rs) and parse_legacy (src/legacy.rs) now has one implementation that both call, and maintained production source (src/, excluding tests and CI) has a negative net line delta against the starting commit
