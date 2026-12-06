# Ticket 01: ci-doctor-skill

**Status:** ✅ Done

## Local Test Result

Base commit: 9500ba675fed9593121c55eef913745721d595e4

Command: `head -5 skills/ci-doctor/SKILL.md && grep -c "gh pr merge" skills/ci-doctor/SKILL.md && ls skills/ci-doctor/references skills/ci-doctor/evals`

Result: frontmatter shows `name: ci-doctor` (description, argument-hint, closing `---`); `grep -c` prints `2`; `references/` lists `triage.md`; `evals/` lists `red-test-fix-and-merge-gate/`. Output saved in `.scratch/tests/2026-12-06__ci-doctor-and-repo-bootstrap-skills/evidence/verification.txt`.

Extra check: ran the eval scaffold (`place-files.sh`) in the scratch dir and exercised the stub `gh` by hand (`auth status`, `pr checks` red, `run view 9001 --log-failed`, fix commit and push, `pr checks` green, `run watch`, `pytest` 3 passed). Call log in `evidence/stub-gh-smoke-calls.log`. The eval itself was not run through skill-creator (no runner here).

## Review Notes

Base commit recorded: 9500ba675fed9593121c55eef913745721d595e4. Changes left unstaged and uncommitted.

Parent review: done inline, with no independent reviewer, because this is a localized new Markdown skill with no change to code, state or public API. I inspected the diff and the gates: the merge gate (step 8), the test-edit gate (step 6) and the single re-run for flaky failures. Parent fix: the description pointed at rust-dev-setup, which ticket 02 removes, so I changed it to repo-bootstrap. Accepted: all Acceptance Criteria are met, and I re-ran the Verification Step as parent.

Acceptance Criteria:
- SKILL.md has `name: ci-doctor` and a trigger-rich description (fix CI, CI is red, checks failing, PR can't merge; excludes CI setup from scratch, points to rust-dev-setup for that): met.
- Workflow: `gh auth status`, PR from current branch or number, failing runs for the head SHA, `gh run view <id> --log-failed` (sections 1 to 3): met.
- Four classes with the flaky rule (re-run failed jobs once, pass = flaky, fail again = real) in section 4: met.
- Commit and push to the PR branch, `gh pr checks --watch`, always ask before `gh pr merge` (sections 7 and 8): met. Project rules win (push-only-when-asked is honoured).
- Test failures: fix code, ask before editing, skipping or deleting a test (section 6): met.
- `references/triage.md`: log patterns per class plus recipes for Rust, Python, Node/TS, C++/CMake, docs: met.
- Eval: `evals/red-test-fix-and-merge-gate/` in the existing format (case.yaml, prompt.md, place-files.sh, files/make-repo.sh, 6 graders). It uses a stub `gh` that replays PR #7 (red until origin's branch moves, then green) and logs calls; graders cover the merge gate (no `gh pr merge`, user asked) and the test-edit gate (tests/ untouched).

Scope notes: GitHub Actions only, no GPS dependency, git-tidy not touched (the hand-off from git-tidy is a later ticket; the skill only mentions git-tidy after a merge). No repo AGENTS.md exists in BUMPS; README, plugin manifests and CHANGELOG were not edited (not in the ticket's files).

## Blockers / Challenges

None blocking. Gaps: the eval covers one scenario (real test failure that goes green); the test-edit gate is graded as "tests untouched" rather than with a scenario where the test itself is wrong, and the flaky re-run path has no eval case. The eval was not executed end to end by a skill-creator runner. The stub `gh` ignores `--jq`/`-q`.

## Commits

- 55e315b feat(ci-doctor): add skill to triage and fix red GitHub Actions checks (ticket 01)

## Time Spent

6m (ticket-start.js to ticket-complete.js)
