# Implementation Plan

**Session:** ci-doctor and repo-bootstrap skills
**Date:** 2026-12-06T10:13:41.508Z
**Estimated effort:** 1 day

## Strategy

Build `ci-doctor` first. It is independent and git-tidy's hand-off points to it. Then create `repo-bootstrap` by moving `rust-dev-setup` into it as the Rust profile (keeping its assets, references and evals), so the removal and the absorption land in one reviewable change. Next, add the other language profiles. Finally, wire up git-tidy, the README and the CHANGELOG. The 0.6.0 version bump (manifests, badge, tag) is left to `/gps release --version 0.6.0` after the PR merges, since gps release owns the versioned files.

## Tickets Overview

- **Ticket 1:** `ci-doctor` skill: triage red GitHub Actions checks on a PR, fix them, re-run, and ask before merging.
- **Ticket 2:** `repo-bootstrap` skill core plus its Rust profile, absorbing and removing `rust-dev-setup`.
- **Ticket 3:** Python, Node/TypeScript, C++/CMake and docs/plugin profiles for `repo-bootstrap`.
- **Ticket 4:** git-tidy hand-off to ci-doctor, README Skills table, and CHANGELOG Unreleased entries.

## Sequencing Rationale

Ticket 1 stands alone. Ticket 2 must come before 3, because the language profiles plug into the core and copy the Rust profile's PR-fast plus nightly shape. Ticket 4 documents what 1–3 created, so it goes last.

## Risks & Mitigation

- **Risk:** Moving rust-dev-setup loses eval or asset content → **Mitigation:** use `git mv` and verify that the file count under the Rust profile matches the old skill.
- **Risk:** CI templates for languages we can't run here contain invalid YAML or wrong actions → **Mitigation:** parse every template as YAML in the verification step, and pin only well-known actions (actions/checkout, actions/setup-python, actions/setup-node, astral-sh/setup-uv).
- **Risk:** ci-doctor merges or edits tests without consent → **Mitigation:** SKILL.md has explicit stop-and-ask gates, and evals grade them.

## Assumptions

- `gh` is installed and authenticated on users' machines. The skills check this and stop with a hint if it is missing.
- GitHub and GitHub Actions only. GitLab is deferred.
- Evals follow the existing `evals/<case>/{case.yaml,prompt.md,graders/,place-files.sh}` format and aren't run in this session.
