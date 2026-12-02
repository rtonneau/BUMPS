---
name: rust-dev-setup
description: "Set up or retune a Rust project's CI and local dev hooks after a grill session that settles each choice with the user: a fast GitHub Actions check on every PR (fmt, clippy, tests), a nightly workflow for the heavy work, the required check, a dev profile and a SessionStart hook that keep target/ small (cargo sweep), a rustfmt-on-edit Claude hook, and a git pre-commit hook. Use when the user wants CI for a Rust repo or crate, asks to split CI into fast and nightly, complains that target/ or cargo build folders are huge, wants cargo fmt/clippy run automatically before commits or after Claude's edits, or says /rust-dev-setup, even if they only name one of these parts. Not for non-Rust projects, or for debugging one failing CI run."
argument-hint: "[ci | local | all]"
---

# rust-dev-setup

Sets up one Rust repo with:

- **CI split in two.** `ci.yml` runs a fast `fast` job on every PR and push (fmt, clippy,
  tests); it is the only required check. `nightly.yml` runs the heavy work on a schedule and
  by hand.
- **Local hooks.** A smaller dev profile, a SessionStart hook that trims `target/` with
  `cargo sweep`, a PostToolUse hook that runs rustfmt on `.rs` files Claude edits, and a
  tracked git pre-commit hook.

The defaults are a starting point, not the answer. Every repo differs (one platform or
three, a two-second test suite or a ten-minute one, solo or team), so a short grill settles
each choice before any file is written.

The argument limits the scope: `ci` (sections A, B, E of the grill), `local` (C, D), `all`
(default).

## 1. Survey the repo (read-only)

Collect the facts the grill needs, so each question comes with a recommendation grounded
in this repo instead of a generic default:

- Project rules: `AGENTS.md`, `CLAUDE.md`, `README.md`. Their rules win over this skill
  (for example "don't push unless asked", required targets, attribution lines).
- `Cargo.toml`: workspace members and `default-members`, edition, `rust-version`,
  `[features]`, existing `[profile.*]`. Library or binary crates.
- Platform: `cfg(windows)`/`cfg(unix)`, Windows-only deps, `.cargo/config.toml`
  (`build.target`, `target-dir`), `rust-toolchain.toml`.
- Existing setup: `.github/workflows/*`, `.claude/settings.json` and `.claude/hooks/`,
  `git config core.hooksPath`, `.githooks/`, `.husky/`, `lefthook.yml`,
  `.pre-commit-config.yaml`.
- Sizes and timings: `du -sm target`; time `cargo test --lib` and `cargo test` if the user
  is fine waiting (say how long a cold build may take first).
- Tools: `command -v cargo-sweep rustfmt gh`; `gh repo view --json
  visibility,defaultBranchRef` if there is a GitHub remote.
- Git state: current branch, uncommitted files (they are not yours; never commit them).

**If the repo already has this setup** (a `fast` job, a trim hook), you are retuning: show
what is there, and grill only on what the user wants to change.

## 2. Grill

Walk the user through the decisions in [references/decisions.md](references/decisions.md),
in its order. For each decision:

- Ask **one question at a time**, with your recommendation first and the reason from the
  survey ("the code has `cfg(windows)` only, so the fast job runs on `windows-latest`").
  Use the host's question tool when it has one (AskUserQuestion: recommended option first,
  marked "(Recommended)"); otherwise ask in plain text.
- Skip a decision the survey already settles, and say what you assumed in the summary.
- Offer a way out early: "take your recommendations for the rest". When the user takes it,
  stop asking and use the recommendations.
- When an answer conflicts with something in the repo (pre-commit clippy on a workspace
  that takes two minutes to lint), say so once, then go with the user's choice.

The grill ends with a **decision summary**: one line per decision, marked *(chosen)*,
*(recommended, accepted)* or *(from the repo)*. Show it in full (on hosts with a
send-to-user tool, use it) and get a yes before writing files.

## 3. Write the files

Start from the templates in `assets/` and fill the `__PLACEHOLDERS__` from the decisions.
Delete the commented options that were not chosen, so the committed files hold no dead
choices; keep comments that explain why a line is there.

| Template | Goes to | Notes |
|---|---|---|
| `assets/github/ci.yml` | `.github/workflows/ci.yml` | Replaces an old all-in-one `ci.yml`: move its heavy jobs to nightly, don't drop them. |
| `assets/github/nightly.yml` | `.github/workflows/nightly.yml` | One `full` job plus the extras chosen in B2. |
| `assets/hooks/trim-target.sh` or `.ps1` | `.claude/hooks/` | Per D1. Commit `.sh` with mode 100755 (`git update-index --chmod=+x`). |
| `assets/hooks/rustfmt-edit.sh` or `.ps1` | `.claude/hooks/` | `__EDITION__` from `Cargo.toml`. |
| `assets/hooks/settings.json` | `.claude/settings.json` | **Merge** into an existing file: keep every other key and hook. Drop the entries the user declined. PowerShell scripts: see D1 for the command. |
| `assets/hooks/pre-commit` | `.githooks/pre-commit` | Mode 100755. Then `git config core.hooksPath .githooks` (local config, so tell the user each clone needs it once). |
| (none) | `Cargo.toml` `[profile.dev]` | Per C1, with a one-line comment on why and how to get full debug info back. |

Then document the setup where the project keeps its instructions (a table row in
`AGENTS.md`/`CLAUDE.md`, a line in the README's build section), so the next agent knows the
hooks exist, why `fast` is the only required check, and how to run nightly by hand. Keep it
short; match the file's style. Update any doc that still describes the old CI.

## 4. Check locally

Evidence before claims:

- Run the `fast` job's commands exactly as written in `ci.yml` (same flags and target).
- Parse both workflows (`python -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" FILE`
  or `actionlint` if installed).
- Run the trim hook twice: with `TARGET_LIMIT_MB` far above the current size (it must print
  nothing and exit 0), then, if the user agrees to lose part of the build cache, with the
  real budget.
- Feed the rustfmt hook a sample JSON on stdin (`{"tool_input":{"file_path":"<a .rs
  file>"}}`) and check it exits 0 and leaves a formatted file formatted.
- Run the pre-commit hook once (`.githooks/pre-commit`).
- If you changed the dev profile, rebuild and run the tests: they must still pass.

Report what passed and what you could not run (no `gh`, no Linux machine for the `.sh`
hooks on a Windows box, ...).

## 5. Commit, then GitHub

Commit only the files you wrote, on a new branch, in one or a few small commits. Then follow
[references/github.md](references/github.md). Each outward step needs its own yes from the
user in this conversation, because each is visible to others or hard to undo: push and open
the PR, merge once `fast` passes, start the first nightly run, set the required check.
If the project's rules say not to push unless asked, ask; don't assume the skill's
invocation is that permission.

## Finish

Tell the user, in a few lines: what was set up, what was checked and how, what is still
theirs to do (run `git config core.hooksPath .githooks` in other clones, install
`cargo-sweep` on other machines, a plan upgrade for required checks on a private repo), and
the PR link.
