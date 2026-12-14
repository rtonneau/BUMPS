# Ticket 01: skill-text

**Model:** medium
**Effort:** medium

**Acceptance Criteria:**
- [ ] Step 2 says uncommitted work (tracked edits and untracked files) is never staged, committed or pushed before the user answers the step-4 question, and that the question is asked before any checkout or rebase that tracked edits would block (replacing the old commit/stash/leave ask).
- [ ] Step 4 has a bullet for uncommitted work: the agent groups the files into logical commits shown in the question (files + message), lists risky files (likely secrets, large binaries nothing references, build output) separately and leaves them out by default, and offers commit + PR then merge / commit + push to default / commit locally only / leave untouched, recommending an option with the existing rule. A rejected push falls back to PR. The question is asked in the same question-tool call as the other step-4 questions.
- [ ] Step 5 reports commit ids, where they landed, and the risky files left out.
- [ ] SKILL.md under 200 lines; frontmatter description still meets AGENTS.md rules (mentions uncommitted work if it fits under 1024 chars).
- [ ] CHANGELOG.md Unreleased → Changed entry; README Skills row mentions uncommitted work.

**Files to Touch:**
- `skills/git-tidy/SKILL.md`
- `CHANGELOG.md`
- `README.md`

**Verification Step:**

Run:
```bash
wc -l skills/git-tidy/SKILL.md && grep -n -i "uncommitted work\|risky" skills/git-tidy/SKILL.md CHANGELOG.md README.md
```

Expected:
Line count under 200; matches in steps 2, 4 and 5 of SKILL.md, in CHANGELOG.md Unreleased and in the README row.

**Notes:**

Use the glossary terms exactly: "uncommitted work", "risky file" (.work/GLOSSARY.md). Keep the hard guardrail: ask before anything outward-facing; project rules (AGENTS.md/CLAUDE.md) win.
