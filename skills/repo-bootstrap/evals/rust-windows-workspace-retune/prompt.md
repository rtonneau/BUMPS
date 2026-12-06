---
tags: [skill-creator]
max_turns: 60
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Use repo-bootstrap on this repo. Our CI on this workspace runs everything on every push and it's getting slow, and target/ keeps growing on my machine. Split CI into a fast PR check and a nightly run, and set up the local hooks too. Take your recommendations for every choice, but show me what you picked first. There's no remote in this copy: commit locally and stop.

Input files: Cargo.toml, .cargo/config.toml, AGENTS.md, crates/, .github/workflows/ci.yml, .claude/settings.json, .gitignore
