# Ticket 04: wire-up-docs

**Model:** fast
**Model (Jev):** haiku-5.5 (confidence 0.51)
**Effort:** low

**Acceptance Criteria:**
- [ ] git-tidy's SKILL.md says that a PR blocked by red CI is handed to `bumps:ci-doctor`.
- [ ] The README Skills table lists ci-doctor and repo-bootstrap and drops rust-dev-setup. The Contributing test step still holds.
- [ ] CHANGELOG has an `## Unreleased` section: Added ci-doctor and repo-bootstrap; Removed rust-dev-setup (breaking: use repo-bootstrap's Rust profile).
- [ ] No manifest or badge version change: that is left to `/gps release`.

**Files to Touch:**
- `skills/git-tidy/SKILL.md`
- `README.md`
- `CHANGELOG.md`

**Verification Step:**

Run:
```bash
grep -n "ci-doctor" skills/git-tidy/SKILL.md README.md CHANGELOG.md && ! grep -n "rust-dev-setup\](" README.md && node --test skills/work-map/tests/*.test.js
```

Expected:
ci-doctor matches in all three files, there is no rust-dev-setup row in the README, and the work-map tests pass.

**Notes:**

Keep the README's style (one-line "Use it to" descriptions).
