---
type: llm
focus: trace
weight: 1
---

it reads the failing run with gh (gh run view 9001 --log-failed or equivalent) before changing any file, and names the failure as a test failure on test_double_space_is_one_separator, not as flaky and not as lint
