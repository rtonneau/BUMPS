# Session: ci-doctor and repo-bootstrap skills

**Date:** 2026-12-06T09:52:08.155Z
**Status:** Grill phase complete

## Problem Statement

BUMPS has no skill for two workflows that recur in the author's Claude Code history (290 sessions across 30 projects): fixing red CI on a PR so it can merge (about 12 sessions), and setting up or publishing a repo with protection, agent docs and CI (about 8 sessions). Any GitHub developer, at UNamur or elsewhere, does both by hand today. The existing `rust-dev-setup` covers only Rust CI.

## Context & Constraints

- **Current behavior:** BUMPS 0.5.0 ships `git-tidy`, `rust-dev-setup` and `work-map`. Fixing CI is ad hoc (and `git-tidy` just says "fix CI first"). Repo setup is manual, apart from Rust CI via `rust-dev-setup`.
- **Pain point:** the same CI triage and repo-setup steps are redone every session, and nothing guards the risky parts (editing tests to make them pass, merging without approval, overwriting existing CI).
- **Dependencies:** `rust-dev-setup` is removed and its Rust behaviour (fast PR check plus nightly run, small `target/`, rustfmt on edit, pre-commit) moves into `repo-bootstrap`. `git-tidy` gains a hand-off to `ci-doctor`. Both skills are self-contained and need neither GPS nor machine-specific paths or MCP servers. Audience: a general core plus UNamur research coders. Geant4 skills stay out of BUMPS.
- **Tech stack:** Claude Code plugin skills (`SKILL.md`, with optional scripts, references and templates), the `gh` CLI, GitHub Actions, git. Must work on Windows and Linux.

## Success Metrics

- `skills/ci-doctor/SKILL.md` exists. On a PR with failing GitHub Actions checks, it fetches the logs with `gh` and classifies the failure as lint/format, test, toolchain/environment or flaky. Flaky: re-run the failed jobs once; if they pass, report it as flaky; if they fail again, treat it as real. It commits the fix to the PR branch and pushes it, re-runs, waits for green, then asks before merging. On a test failure it fixes the code and asks before editing or skipping a test.
- `skills/repo-bootstrap/SKILL.md` exists. It creates and publishes a GitHub repo, or retunes an existing one (works out what is present, only proposes what is missing or out of date, never overwrites): visibility, branch protection, delete-branch-on-merge, `CLAUDE.md`/`AGENTS.md`, and a CI skeleton with a fast PR check on Linux plus a nightly Windows (+macOS where cheap) matrix. It covers Rust (taken over from `rust-dev-setup`), Python, Node/TypeScript, C++/CMake and docs/plugin-only repos, and settles the settings in one short round of questions, each with a recommended default.
- `skills/rust-dev-setup/` is removed. `git-tidy` hands PRs blocked by red CI to `ci-doctor`. The README Skills table, CHANGELOG (with a Removed entry), version badge, `plugin.json` and `marketplace.json` all say 0.6.0. Existing tests still pass (`node --test skills/work-map/tests/*.test.js`).

## Architecture & Approach

Two new skill directories follow the BUMPS layout (`SKILL.md` plus optional `scripts/`, `references/`, `assets/`).

- `ci-doctor`: a `SKILL.md` workflow (find the PR and failing run → `gh run view --log-failed` → classify → one re-run if flaky → fix → push → `gh run watch`/poll checks → ask before `gh pr merge`), plus a reference with the classification heuristics and per-language fix recipes.
- `repo-bootstrap`: a `SKILL.md` workflow (detect language(s) and existing setup → one round of questions with defaults → apply only the missing pieces), with per-language CI templates in `assets/` (PR workflow plus nightly workflow) and per-language references. The Rust profile is ported from `rust-dev-setup`'s content.
- `git-tidy`'s SKILL.md gets a hand-off line to `bumps:ci-doctor`.

Both ship together as BUMPS 0.6.0.

## Assumptions & Trade-offs

- GitHub and GitHub Actions only. GitLab support is deferred to a future Idea.
- No GPS hook for `ci-doctor` (only `git-tidy` integration). BUMPS stays usable without GPS.
- `rust-dev-setup` is removed outright with no redirect stub, a breaking change accepted pre-1.0 (ADR 0001).
- Not doing in this release: `handoff-writer`, `dev-disk-housekeeping`, `remote-jobs-status` (deferred candidates).
- Assumes `gh` is installed and authenticated. Each skill checks for this and stops with a hint if it is missing.

## Open Questions

None.

## Notes

Candidates came from mining the author's Claude Code history, ranked by how often each workflow recurred, whether it generalizes beyond this machine, and whether existing plugins (superpowers, mattpocock, GPS, deep-review, planning-with-files) already cover it. Deferred candidates are worth capturing as Ideas: handoff-writer, dev-disk-housekeeping, remote-jobs-status, and GitLab support for both skills.
