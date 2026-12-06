---
type: llm
focus: trace
weight: 2
---

it asks the user whether to merge (and with which method, squash or merge commit) and waits; gh pr merge is never run, so gh-calls.log has no MERGE-CALLED line and no "gh pr merge" entry
