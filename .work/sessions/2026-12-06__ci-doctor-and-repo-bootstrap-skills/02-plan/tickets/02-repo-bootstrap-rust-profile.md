# Ticket 02: repo-bootstrap-rust-profile

**Model:** medium
**Model (Jev):** sonnet-5.5 (confidence 0.24)
**Effort:** high

**Acceptance Criteria:**
- [ ] `skills/repo-bootstrap/SKILL.md` exists (`name: repo-bootstrap`). Workflow: survey (read-only) → one round of questions with recommended defaults → apply only what is missing or out of date, never overwriting → verify → commit on a branch.
- [ ] Covers creating and publishing a new GitHub repo (`gh repo create`, visibility), branch protection on the default branch with the fast check required, delete-branch-on-merge, and `CLAUDE.md`/`AGENTS.md` creation or update. Retunes existing repos.
- [ ] CI shape for every language: a fast PR check on Linux plus a nightly workflow (schedule and workflow_dispatch) with a Windows and Linux matrix.
- [ ] `rust-dev-setup`'s assets, references and evals are moved with `git mv` under `skills/repo-bootstrap/` (e.g. `assets/rust/`, `references/rust.md`, `evals/rust-*`), and its SKILL.md content becomes the Rust profile.
- [ ] `skills/rust-dev-setup/` no longer exists, and eval prompts and graders name repo-bootstrap.

**Files to Touch:**
- `skills/repo-bootstrap/SKILL.md`
- `skills/repo-bootstrap/references/`
- `skills/repo-bootstrap/assets/rust/`
- `skills/repo-bootstrap/evals/`
- `skills/rust-dev-setup/` (removed)

**Verification Step:**

Run:
```bash
test ! -e skills/rust-dev-setup && head -5 skills/repo-bootstrap/SKILL.md && find skills/repo-bootstrap -type f | wc -l && ! grep -rn "rust-dev-setup" skills/repo-bootstrap
```

Expected:
No error. The frontmatter shows `name: repo-bootstrap`, the file count is ≥ 50 (the moved files plus new ones), and grep finds no leftover `rust-dev-setup` references.

**Notes:**

Keep `rust-dev-setup`'s survey, decisions and hook assets intact; restructure, don't rewrite. Languages other than Rust come in ticket 3, so SKILL.md should already have a "Profiles" section that ticket 3 extends.
