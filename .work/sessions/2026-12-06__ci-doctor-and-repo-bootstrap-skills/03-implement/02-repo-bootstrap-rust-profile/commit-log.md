# Ticket 02: repo-bootstrap-rust-profile

**Status:** ✅ Done

## Local Test Result

Command (from the repo root):

```bash
test ! -e skills/rust-dev-setup && head -5 skills/repo-bootstrap/SKILL.md && find skills/repo-bootstrap -type f | wc -l && ! grep -rn "rust-dev-setup" skills/repo-bootstrap
```

Result: exit 0. Frontmatter shows `name: repo-bootstrap`; file count 54 (>= 50); grep found no
`rust-dev-setup` reference. Output kept in
`.scratch/tests/2026-12-06__ci-doctor-and-repo-bootstrap-skills/evidence/02-verification.txt`.

Also run: both Rust workflow templates parse with `yaml.safe_load` (ok); `node --test
skills/work-map/tests/*.test.js` 12 pass, 0 fail. Not run: the evals themselves (no eval runner
here), so the updated prompts and graders are unexercised.

## Review Notes

Base commit: 1e2af3219935cc852e498499acca190bd490be6b. Nothing staged beyond the `git mv`
renames, nothing committed.

- AC1 workflow: `skills/repo-bootstrap/SKILL.md` (was rust-dev-setup's, `git mv`) is restructured
  as survey (read-only) -> grill (one question at a time, recommended default, "take your
  recommendations" exit) -> write (only missing or out of date, never overwrite) -> check
  locally -> commit on a branch (initial commit on the default branch for an empty repo) -> GitHub.
- AC2: new `references/decisions.md` (R1-R8: mode, name, visibility, default branch, protection,
  delete-branch-on-merge, agent docs, CI shape), `references/github.md` (gh repo create, repo
  options, PR, ruleset requiring `fast` plus no deletion/force push, merge, first nightly),
  `references/agent-docs.md` and `assets/agent-docs/AGENTS.md`, `references/retune.md` (detect,
  compare, propose the diff only).
- AC3: CI shape section in SKILL.md (fast on Linux; nightly with schedule + workflow_dispatch on an
  ubuntu + windows matrix). `assets/rust/github/nightly.yml` and `references/rust.md` B1 now default
  to that matrix (was three OSes); single-platform code keeps one OS, which matches the existing
  Windows-only retune eval. rust-portable-lib-crate case/grader 02 updated to match.
- AC4: `git mv` of assets to `assets/rust/{github,hooks}`, `references/decisions.md` ->
  `references/rust.md` (section E reduced to a pointer to github.md; the rest unchanged),
  `references/github.md`, evals to `evals/rust-portable-lib-crate` and `evals/rust-windows-workspace-retune`.
  Survey, decisions, hook assets kept; the Rust survey, template table and local checks now live
  under the SKILL.md "Profiles" section (a table indexed by profile, plus a note on other languages)
  for ticket 3 to extend.
- AC5: `skills/rust-dev-setup/` is gone (empty dirs removed); eval prompts name repo-bootstrap and a
  new grader 09 in each eval checks that repo-bootstrap's Rust profile was used.
- Description says "Not for fixing one failing CI run (use ci-doctor)"; body hands red PR checks to
  ci-doctor. README, CHANGELOG and git-tidy untouched (ticket 04).
- Judgement calls for the parent: the ruleset now also carries `deletion` and `non_fast_forward`
  rules (R5 says so); the "other languages" fallback offers an untested fast/nightly pair until
  ticket 3 adds profiles.

Independent review, base 1e2af32. First round found 2 P2 and 2 P3, no P0 or P1. Correction pass (1/1) by the parent, inline:
- (P2) Step 5's empty-repo first commit now goes on the default branch only when the run publishes; otherwise it uses a new branch, so eval grader 08 holds.
- (P2) Accepted gap: the evals were not run, since this session has no eval runner. Run them later with skill-creator.
- (P3) R1 in `decisions.md`: existing CI, hooks or docs mean retune, regardless of the remote.
- (P3) The template table says "Split", not "Replaces".
- `AGENTS.md` template: "after the first commit".

Re-review: REVIEWED, no findings. Accepted: all Acceptance Criteria met and the Verification Step passes (the parent re-ran it: 54 files, no rust-dev-setup references). Model: sonnet, as hinted.

## Blockers / Challenges

None

## Commits

- e994c21 feat(repo-bootstrap): absorb rust-dev-setup as the Rust profile (ticket 02)

## Time Spent

5m (ticket-start.js to ticket-complete.js)
