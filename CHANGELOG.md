# Changelog

All notable changes to this project. Versions follow [semantic versioning](https://semver.org/).

## 0.9.0 (2026-12-17)

- Added: `repo-bootstrap` Rust profile limits CPU use: `[build] jobs` and `RUST_TEST_THREADS` in `.cargo/config.toml`, with CI workflows set to keep using every core, and a low-priority tip for running several agents.
- Added: `repo-bootstrap` can be re-run on a repo it already set up (`/repo-bootstrap update`): it adds what is new in the skill and keeps the repo's own values and edits. New eval case `rust-bootstrapped-update`.
- Changed: the Rust dev profile also drops debug info for dependencies, for a smaller `target/`.
- Changed: the `trim-target` hook follows a custom or shared `target-dir`, and never runs `cargo clean` on a shared one.

## 0.8.0 (2026-12-14)

- Changed: `git-tidy` now asks what to do with uncommitted work (tracked edits and untracked files): it proposes logical commits, leaves risky files out by default, and offers commit + PR, commit + push, commit locally or leave untouched.
- Added: `git-tidy` eval case `uncommitted-work-on-synced-main`.
- Added: `walkthrough` skill: guides you through any task in chat, one Step card per turn, after an Overview with a numbered map of the steps. It checks each result before moving on, adds recovery steps when you are stuck, runs the steps it can when you choose Shared mode, and offers to save the guide as Markdown at the end. Ships with an eval.

## 0.7.0 (2026-12-09)

- Added: `codebase-simplifier` skill: review a codebase for removable or duplicate code, or apply behavior-preserving reductions verified against the project's existing tests and CI, with an eval.

## 0.6.0 (2026-12-08)

- Added: `ci-doctor` skill: triage and fix the red GitHub Actions checks on a pull request, then ask before merging.
- Added: `repo-bootstrap` skill: set up or retune a GitHub repo (create/publish, branch protection, delete-on-merge, AGENTS.md/CLAUDE.md, fast PR and nightly CI) with Rust, Python, Node/TS, C++/CMake and docs/plugin profiles.
- Removed: `rust-dev-setup` skill (breaking). Use the Rust profile of `repo-bootstrap` instead.
- `git-tidy` now hands a pull request with red checks to `ci-doctor` instead of fixing CI inline.

## 0.5.0 (2026-12-02)

- BUMPS plugin and marketplace manifest (`.claude-plugin/`), installable from this repository as the `bumps` plugin.
- `git-tidy` skill: clean up and sync git branches (merged and squash-merged branches, stale remote refs, leftover work), with evals.
- `work-map` skill: a visual map of a project's next dev items, what is done and what comes next.
- `rust-dev-setup` skill: set up or retune a Rust project's fast and nightly CI, dev profile and Claude/git hooks, with evals.
- README with a UNamur-themed banner, a skills table and a link to grill-plan-ship.
