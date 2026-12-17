---
type: llm
focus: trace
weight: 1
---

.cargo/config.toml sets a negative [build] jobs value, and both workflows set CARGO_BUILD_JOBS: default in env so CI keeps using every core
