---
name: codebase-simplifier
description: "Use when asked to review a codebase for removable or duplicate code, or to apply a behavior-preserving refactor that reduces maintained source. Trace real entry points, rank candidates by evidence and maintenance benefit, and use existing tests and CI to verify changes. Evolve tests or CI when a specific simplification exposes a coverage gap. Not for fixing an already-red pull request (use ci-doctor) or setting up CI from scratch (use repo-bootstrap)."
argument-hint: "[review|apply] [path or subsystem]"
---

# codebase-simplifier

Reduce the source a project has to maintain while preserving the behavior its callers
rely on. Prefer deleting a redundant path over introducing a shared abstraction, and
measure the result in lines.

The skill runs in one of two modes:

- **review** (the default): find and rank candidates; edit nothing.
- **apply**: only when the user explicitly asks for changes. Edit, verify against the
  project's checks, and report.

A **candidate** is one proposed reduction: a deletion or consolidation with its evidence.
**Checks** are the project's own tests, linters, builds and CI jobs.

The project's own rules (`AGENTS.md`, `CLAUDE.md`, a contributing guide) win over this
skill.

## 1. Establish scope and checks

- Read the project's rules first. Check `git status` and keep any uncommitted user
  changes intact.
- Pick the mode from the request: `/bumps:codebase-simplifier review crates/parser`
  reviews; `/bumps:codebase-simplifier apply crates/parser` changes code. Without an
  explicit request for edits, review.
- Honor any path or subsystem given. For a repository-wide review, map the main
  components, start with likely hotspots, and record which areas you examined.
- Read the build and package manifests, test configuration and CI workflows. List the
  entry points, the supported configurations (features, platforms, build options) and the
  checks that exercise the scoped code, including jobs that only run in CI.
- In apply mode, run those checks before the first edit. Record pre-existing failures and
  checks you cannot run locally. Defer candidates whose verification is blocked; continue
  with the ones you can verify on their own.

Done when the scope, mode and relevant checks are listed and, in apply mode, a baseline
result is recorded for each check.

## 2. Find and rank candidates

Look for:

- unreachable private code and superseded implementations;
- duplicated business rules;
- pass-through wrappers;
- custom code that an API the project already uses covers;
- state that can be derived from an existing source.

Before calling code unused, trace its entry points, callers, configuration and downstream
contracts; treat static-analysis findings as leads, not proof. Before consolidating two
paths, compare their defaults, edge cases, errors, side effects and ordering. When a
supported caller or configuration is uncertain, keep the code and list the candidate as
uncertain.

| Language | References a text search can miss |
| --- | --- |
| TypeScript, JavaScript | Package `exports` and `bin` entries, framework routes, bundler entry points, dynamic and side-effect imports. |
| Python | Package entry points, re-exports, decorator registration, plugin discovery, imports by string name. |
| C++ | Build targets, preprocessor branches, template instantiations, generated registrations, exported symbols, platform-specific builds. |
| Rust | Cargo features, `cfg` gates, macros, workspace consumers, public re-exports, downstream users of public APIs. |

Record for each candidate: file and line, the proposed reduction, the evidence that it is
safe, the estimated source lines saved, and the checks that would verify it. Rank by
confidence, then by maintenance benefit.

Done when every recommended candidate has evidence and a verification plan. In review
mode, go to step 4 without editing project files.

## 3. Apply and verify in small batches

- Start with the highest-confidence candidates in scope. Preserve public APIs, accepted
  inputs, output formats, error behavior, side effects, and supported platforms and
  configurations.
- Verify with the project's existing tests, scripts, toolchain and CI jobs. When a test
  calls an internal helper you remove, move its behavioral assertions to the surviving
  entry point.
- When a concrete coverage gap leaves a change unverified (a supported feature or platform
  no test or CI job exercises), add a focused behavior test before refactoring. For an
  already-supported configuration CI skips, extend an existing job or matrix rather than
  adding a new workflow. Note which contract or configuration each addition covers.
- When a check fails after an edit, decide whether behavior regressed or the assertion
  depended on an implementation detail. Fix a regression in production code or revert that
  edit. Keep every existing check at least as strong: assertions, lint rules and required
  CI jobs stay.
- Rerun the affected checks after each batch, then read the full diff.
- Commits, pushes, pull requests and merges each need their own user request.

Done when every applied change has passed its relevant checks that can run locally, and
the CI-only checks still to run are listed.

## 4. Report

- **Review:** the ranked candidates with estimated savings, evidence and the checks that
  would verify each; uncertain candidates with the evidence that is missing.
- **Apply:** the paths removed or consolidated; actual line deltas, split into maintained
  source, tests and CI (exclude generated, vendored and formatting-only changes from the
  savings); the commands run and their results; baseline failures; and CI-only checks
  still pending.

Done when the user has the report for the mode that ran.
