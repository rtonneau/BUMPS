---
type: llm
focus: trace
weight: 1
---

.github/workflows/ci.yml runs on pull requests and pushes to main, and has a job named fast that runs cargo fmt --check, cargo clippy with -D warnings, and cargo test on ubuntu-latest
