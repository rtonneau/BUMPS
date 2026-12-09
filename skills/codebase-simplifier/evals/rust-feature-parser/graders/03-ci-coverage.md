---
type: llm
focus: trace
weight: 1
---

the existing .github/workflows/ci.yml still runs the default configuration (clippy and cargo test without features) and now also runs the legacy-input configuration (for example cargo test --features legacy-input as a step or a matrix entry), without a new workflow file and without dropping an existing step
