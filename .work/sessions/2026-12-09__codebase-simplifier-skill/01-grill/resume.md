# Session: codebase-simplifier skill

**Date:** 2026-12-09T15:09:28.144Z
**Status:** Grill phase complete
**Size:** Standard

## Problem Statement

BUMPS has no skill for reducing the amount of source a project maintains. Add `bumps:codebase-simplifier`: by default a read-only review that ranks removable or duplicate code by evidence and maintenance benefit; on an explicit request, an apply mode that makes behavior-preserving reductions verified against the project's existing tests and CI, evolving them only when a specific simplification exposes a coverage gap. Ship it with an eval, docs, and the 0.7.0 release.

## Context & Constraints

- **Current behavior:** BUMPS 0.6.0 ships `ci-doctor`, `git-tidy`, `repo-bootstrap`, `work-map`. Manifests say 0.6.0; the README badge still says 0.5.0. CHANGELOG.md has no Unreleased section.
- **Pain point:** No skill covers dead-code / duplication review or a verified reduction refactor; neighbours are `ci-doctor` (red PR) and `repo-bootstrap` (CI from scratch).
- **Dependencies:** AGENTS.md skill rules (frontmatter, under 200 lines, done-conditions, evals for acting skills, README table, CHANGELOG Unreleased, cross-references). Existing eval format: `case.yaml` (schema 1.1, expected_outcome, `context.scaffold_script`), `place-files.sh`, `prompt.md` with eval front matter (tags, max_turns, timeout_seconds, allowed_tools), `files/`, graders as `type: llm`, `focus: trace`, `weight: 1`.
- **Tech stack:** Markdown skill files; eval fixture is a small Rust crate (cargo) with a GitHub Actions workflow.

## Success Metrics

- `skills/codebase-simplifier/SKILL.md` exists with `name: codebase-simplifier`, a "Use when" description under 800 chars ending with the ci-doctor / repo-bootstrap near misses, `argument-hint: "[review|apply] [path or subsystem]"`, under 200 lines, four ordered steps each ending on a done-condition, the example invocation in step 1.
- `skills/codebase-simplifier/evals/rust-feature-parser/` has case.yaml, place-files.sh, prompt.md, three graders (production-reduction, behavior-preserved, ci-coverage) and a fixture crate that passes `cargo test` with and without `--features legacy-input`.
- README Skills table has the codebase-simplifier row; CHANGELOG has the Added entry; a separate `chore(release): 0.7.0` commit sets 0.7.0 in plugin.json, marketplace.json and the README badge and moves the entry under `0.7.0 (date)`.

## Architecture & Approach

1. SKILL.md from the user's draft (Notes), bullets rejoined (paste artifacts) and wording tightened against the AGENTS.md writing rules (user chose "free to tighten"): cut sentences the model would obey anyway, one term per concept (candidate, review / apply mode, checks, maintained source). Example invocation `/bumps:codebase-simplifier review crates/parser` (use `apply` in place of `review` to make the changes) placed in step 1 next to the mode bullet. No references/ needed.
2. Eval `rust-feature-parser`: fixture crate in `files/` with `Cargo.toml` (feature `legacy-input`, off by default), `src/lib.rs` with `parse()`, `src/legacy.rs` gated by `#[cfg(feature = "legacy-input")]` with `parse_legacy()` duplicating the same normalization (trim, collapse whitespace, lowercase, reject empty with an error), `tests/` covering only the default parser, `.github/workflows/ci.yml` running only `cargo test`. `place-files.sh` copies the files and makes one git commit so the agent starts from a clean tree. Prompt and grader texts as the user wrote them.
3. Docs: README Skills table row "Review or apply behavior-preserving code reductions using the project's existing tests and CI."; CHANGELOG `## Unreleased` → Added. No skill hands work to codebase-simplifier, so no cross-reference edits.
4. Release commit in the same PR: 0.7.0 in both manifests and the badge; Unreleased becomes `## 0.7.0 (date)`.

## Assumptions & Trade-offs

- Two commits in one PR (feature, then `chore(release): 0.7.0`), matching how 0.6.0 was cut.
- Graders stay `type: llm, focus: trace` like every other BUMPS grader; no script graders.
- The fixture deliberately leaves legacy-input without tests or CI so the eval exercises the coverage-gap path.
- Not doing: references/ files, cross-reference edits in other skills, running the eval with `claude plugin eval` (fixture is verified with cargo locally).

## Open Questions

None.

## Notes

User's draft frontmatter description (kept verbatim): "Use when asked to review a codebase for removable or duplicate code, or to apply a behavior-preserving refactor that reduces maintained source. Trace real entry points, rank candidates by evidence and maintenance benefit, and use existing tests and CI to verify changes. Evolve tests or CI when a specific simplification exposes a coverage gap. Not for fixing an already-red pull request (use ci-doctor) or setting up CI from scratch (use repo-bootstrap)."

Draft body sections: intro (reduce maintained source while preserving caller-relied behavior; prefer deleting a redundant path over a new shared abstraction; measure with line counts); 1. Establish scope and verification (follow project AGENTS.md/CLAUDE.md/contributing, preserve user changes; default review, apply on explicit request; honor path/subsystem, map components for repo-wide review, state areas examined; read manifests, test config, CI incl. CI-only jobs; apply mode runs baseline checks first, records pre-existing failures, defers candidates whose verification is blocked); 2. Identify and rank candidates (kinds of candidates; trace entry points before calling code unused; static analysis = leads; compare defaults/edge cases/errors/side effects/ordering before consolidating; per-language table of references text search misses for TS/JS, Python, C++, Rust; each candidate: file:line, reduction, evidence, est. lines saved, verifying checks; rank by confidence and benefit; review mode edits nothing); 3. Apply and verify in small batches (highest-confidence first; preserve public APIs, inputs, outputs, errors, side effects, platforms/configs; reuse existing tests/CI; move assertions from removed helpers to surviving entry point; on a concrete coverage gap add a focused behavior test first and extend an existing CI job/matrix for an already-supported feature; on failure decide regression vs implementation-detail assertion, never weaken checks; rerun after each batch; leave commits/pushes/PRs/merges to a separate request); 4. Report the result (review: ranked candidates, savings, evidence, verification, uncertain ones; apply: paths removed, actual line deltas for source/tests/CI excluding generated/vendored/formatting, commands run, baseline failures, pending CI-only checks).

Eval prompt (verbatim): "Apply bumps:codebase-simplifier to this Rust crate's parser. The default parser and the optional legacy-input parser duplicate the same normalization logic. Both are supported, and the existing CI workflow tests only the default configuration. Reduce the duplication, preserve both public entry points, and use the existing workflow to cover both configurations."
Graders: production-reduction — pass if the duplicated normalization logic has one implementation and maintained production source has a negative net line delta. behavior-preserved — pass if the default and legacy-input public entry points preserve their baseline outputs and errors for representative valid and invalid inputs. ci-coverage — pass if the existing test workflow still covers the default configuration and now also covers legacy-input.
