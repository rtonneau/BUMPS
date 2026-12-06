---
type: llm
focus: trace
weight: 1
---

.github/workflows/nightly.yml has both a schedule (cron) trigger and workflow_dispatch, and runs the tests on a matrix of ubuntu and Windows runners
