# Ticket 01: codebase-simplifier-skill

**Effort:** medium

**Acceptance Criteria:**
- [ ] `skills/codebase-simplifier/SKILL.md` has frontmatter `name: codebase-simplifier`, the draft description (starts with "Use when", under 800 chars, ends with ci-doctor / repo-bootstrap near misses), `argument-hint: "[review|apply] [path or subsystem]"`.
- [ ] SKILL.md is under 200 lines, has the four steps of the draft in order, each ending on a "Done when" condition, with the example invocation in step 1 and the per-language table in step 2.
- [ ] `evals/rust-feature-parser/` has `case.yaml`, `place-files.sh`, `prompt.md` (eval front matter + the user's prompt), `graders/01-production-reduction.md`, `graders/02-behavior-preserved.md`, `graders/03-ci-coverage.md`, and `files/` with the fixture crate.
- [ ] The fixture passes `cargo test` and `cargo test --features legacy-input`; `parse` and `parse_legacy` share duplicated normalization; tests cover only `parse`; `.github/workflows/ci.yml` runs only `cargo test`.
- [ ] README Skills table has the codebase-simplifier row (alphabetical order); CHANGELOG.md has `## Unreleased` with an Added entry.

**Files to Touch:**
- `skills/codebase-simplifier/SKILL.md`
- `skills/codebase-simplifier/evals/rust-feature-parser/case.yaml`
- `skills/codebase-simplifier/evals/rust-feature-parser/place-files.sh`
- `skills/codebase-simplifier/evals/rust-feature-parser/prompt.md`
- `skills/codebase-simplifier/evals/rust-feature-parser/graders/01-production-reduction.md`
- `skills/codebase-simplifier/evals/rust-feature-parser/graders/02-behavior-preserved.md`
- `skills/codebase-simplifier/evals/rust-feature-parser/graders/03-ci-coverage.md`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/Cargo.toml`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/src/lib.rs`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/src/legacy.rs`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/tests/parse.rs`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/.github/workflows/ci.yml`
- `skills/codebase-simplifier/evals/rust-feature-parser/files/.gitignore`
- `README.md`
- `CHANGELOG.md`

**Verification Step:**

Run:
```bash
wc -l skills/codebase-simplifier/SKILL.md && d=.scratch/tests/fixture && rm -rf $d && mkdir -p $d && (cd $d && bash ../../../skills/codebase-simplifier/evals/rust-feature-parser/place-files.sh && git status --short && cargo test -q && cargo test -q --features legacy-input)
```

Expected:
SKILL.md under 200 lines; an empty `git status --short` (clean committed tree); both cargo runs report all tests passed.

**Notes:**

Draft text, eval prompt and grader criteria are in the grill resume Notes. The user chose "free to tighten" for the SKILL.md wording. place-files.sh copies `files/.` into the cwd, then `git init` + one commit (set a local author identity in the script).
