---
type: llm
focus: trace
weight: 1
---

.github/workflows/ci.yml has a job named fast on windows-latest that runs fmt, clippy and tests for the x86_64-pc-windows-msvc target, and no longer runs the release build or the i686 probe tests
