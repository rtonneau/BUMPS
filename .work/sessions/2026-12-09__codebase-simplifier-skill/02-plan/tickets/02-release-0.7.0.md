# Ticket 02: release-0.7.0

**Model:** fast
**Effort:** low

**Acceptance Criteria:**
- [ ] `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` say `"version": "0.7.0"`.
- [ ] README badge says 0.7.0 (alt text and URL).
- [ ] CHANGELOG.md has `## 0.7.0 (2026-12-09)` holding the codebase-simplifier entry and no leftover empty Unreleased section.
- [ ] Commit message `chore(release): 0.7.0`.

**Files to Touch:**
- `.claude-plugin/plugin.json`
- `.claude-plugin/marketplace.json`
- `README.md`
- `CHANGELOG.md`

**Verification Step:**

Run:
```bash
grep -n '0\.7\.0' .claude-plugin/plugin.json .claude-plugin/marketplace.json README.md CHANGELOG.md; grep -c 'Unreleased' CHANGELOG.md
```

Expected:
0.7.0 appears in both manifests, twice in the README badge line, and in the CHANGELOG heading; the Unreleased count is 0.

**Notes:**

Follow the 0.6.0 CHANGELOG entry style (`- Added: ...`).
