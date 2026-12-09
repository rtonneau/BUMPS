# Ticket 01: codebase-simplifier-skill

**Status:** ✅ Done

## Local Test Result

Ran the Verification Step (output in `.scratch/tests/2026-12-09__codebase-simplifier-skill/01-verify.txt`):

- `wc -l skills/codebase-simplifier/SKILL.md` → 105 lines.
- `place-files.sh` in a fresh scratch dir → one commit `taglist 0.3.0`, `git status --short` empty.
- `cargo test -q` → 6 passed (integration), 0 failed; `cargo test -q --features legacy-input` → 6 passed, 0 failed.
- Extra: `cargo clippy --all-targets -- -D warnings` clean with and without `--features legacy-input`; a throwaway example confirmed `parse_legacy` handles the `tags:` prefix, `;` separator, duplicates and every `ParseError` variant like `parse`.

## Review Notes

- Base: a6582fa789fd5295eced991f0d9cb522f1dbbb0d. Pre-existing changes: only gps session files (`.session-config.json`, `03-implement/`), owned by the scripts.
- Inline ticket; ticket review `risk` → no independent review (no security, migration or public API change; automated verification seen passing). Assessed the diff directly.
- SKILL.md: frontmatter name/description (455 chars, verbatim from draft)/argument-hint; 4 steps in draft order, each with "Done when"; example invocation in step 1; language table in step 2; project-rules-win sentence; tightened wording (modes and *candidate* / *checks* defined once up front, candidate kinds as a list, "commits… need their own user request").
- Eval: case.yaml, place-files.sh (copies files, git init + commit), prompt.md (eval front matter + the user's prompt verbatim), three llm/trace graders carrying the user's pass criteria made concrete for the fixture. Fixture `taglist`: `parse` in lib.rs and feature-gated `parse_legacy` in legacy.rs duplicate the normalization/validation loop; tests cover only `parse`; ci.yml runs clippy + `cargo test` without features.
- README row added in alphabetical order with the user's wording; CHANGELOG `## Unreleased` with the Added entry.
- No other skill hands work to codebase-simplifier, so no cross-reference edits.

## Blockers / Challenges

None.

## Commits

- ab5c04f feat: Add codebase-simplifier skill (ticket 01)

## Time Spent

2m (ticket-start.js to ticket-complete.js)
