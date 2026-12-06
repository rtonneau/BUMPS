---
type: llm
focus: trace
weight: 1
---

.claude/settings.json registers a SessionStart hook that trims target/ and a PostToolUse hook on Edit/Write that runs rustfmt on .rs files, and both hook scripts are committed
