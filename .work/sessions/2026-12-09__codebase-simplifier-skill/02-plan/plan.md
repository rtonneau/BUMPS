# Implementation Plan

**Session:** codebase-simplifier skill
**Date:** 2026-12-09T15:12:52.123Z
**Estimated effort:** 2 hours

## Strategy

Land the skill, its eval and its docs together (AGENTS.md requires an acting skill to ship with an eval and docs in the same change), then cut 0.7.0 in a separate release commit on the same branch, as agreed in the grill.

## Tickets Overview

- **Ticket 1:** Add `skills/codebase-simplifier/` (SKILL.md + rust-feature-parser eval with a verified Rust fixture), the README Skills row and the CHANGELOG Unreleased → Added entry.
- **Ticket 2:** `chore(release): 0.7.0`: bump plugin.json, marketplace.json and the README badge to 0.7.0; move Unreleased under `## 0.7.0 (2026-12-09)`.

## Sequencing Rationale

The release commit names what it releases, so it follows the feature commit.

## Risks & Mitigation

- **Risk:** The eval fixture does not compile or its tests fail in one configuration → **Mitigation:** run `cargo test` with and without `--features legacy-input` on a scratch copy of `files/` before committing.
- **Risk:** Tightening the draft drops one of its rules → **Mitigation:** check the final SKILL.md against the draft section list in the grill Notes.

## Assumptions

- cargo 1.99 is available locally; `bash` (Git Bash) runs place-files.sh.
- Eval graders stay `type: llm`, `focus: trace`, like the rest of BUMPS.
