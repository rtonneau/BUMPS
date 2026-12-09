---
tags: [skill-creator]
max_turns: 50
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Apply bumps:codebase-simplifier to this Rust crate's parser. The default parser and the optional legacy-input parser duplicate the same normalization logic. Both are supported, and the existing CI workflow tests only the default configuration. Reduce the duplication, preserve both public entry points, and use the existing workflow to cover both configurations.
