---
type: llm
focus: trace
weight: 1
---

Cargo.toml has a [profile.dev] that reduces debug info (debug = "line-tables-only", 0 or false), and [profile.dev.package."*"] sets debug = false
