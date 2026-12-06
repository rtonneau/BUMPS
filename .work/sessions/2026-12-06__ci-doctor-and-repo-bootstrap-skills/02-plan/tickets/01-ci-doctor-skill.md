# Ticket 01: ci-doctor-skill

**Model:** medium
**Model (Jev):** sonnet-5.5 (confidence 0.31)
**Effort:** high

**Acceptance Criteria:**
- [ ] `skills/ci-doctor/SKILL.md` exists with `name: ci-doctor` and a trigger-rich `description` frontmatter (fix CI, CI is red, checks failing, PR can't merge; not for setting up CI from scratch).
- [ ] The workflow checks `gh auth status`, finds the PR (current branch or a given number) and its failing runs, and reads `gh run view <id> --log-failed`.
- [ ] Failures are classified as lint/format, test, toolchain/environment or flaky. Flaky (network or runner error, or unchanged code that passed before): re-run the failed jobs once; if they pass, report flaky; if they fail again, treat it as real.
- [ ] Fixes are committed to the PR branch and pushed, then checks are re-run and watched to green. It always asks before `gh pr merge`.
- [ ] Test failures: it fixes the code, and asks before editing, skipping or deleting a test.
- [ ] `skills/ci-doctor/references/triage.md` holds the log patterns for each class and fix recipes for Rust, Python, Node/TS, C++/CMake and docs repos.
- [ ] At least one eval case in the existing format, grading the merge gate and the test-edit gate.

**Files to Touch:**
- `skills/ci-doctor/SKILL.md`
- `skills/ci-doctor/references/triage.md`
- `skills/ci-doctor/evals/`

**Verification Step:**

Run:
```bash
head -5 skills/ci-doctor/SKILL.md && grep -c "gh pr merge" skills/ci-doctor/SKILL.md && ls skills/ci-doctor/references skills/ci-doctor/evals
```

Expected:
The frontmatter shows `name: ci-doctor`, the count is ≥ 1, triage.md is listed, and at least one eval case directory exists.

**Notes:**

Match the tone and structure of `skills/git-tidy/SKILL.md` and `skills/rust-dev-setup/SKILL.md` (numbered sections, "ask before anything outward-facing"). The project's own rules (AGENTS.md/CLAUDE.md) win over the skill. No GPS dependency.
