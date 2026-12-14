# Implementation Plan

**Session:** step-by-step-guide-skill
**Date:** 2026-12-14T13:06:41.168Z

## Strategy

Build the skill first (SKILL.md plus its two templates), so the behaviour is fixed before anything tests or documents it. Then add the eval case that grades the first turn, and the README Skills row. `/gps finish` writes the changelog fragment, and the version bump waits for a later `/gps release`.

## Tickets Overview

- **Ticket 1:** `skills/walkthrough/` with SKILL.md (the agreed flow) and `assets/step-card.md` and `assets/saved-guide.md` templates.
- **Ticket 2:** An eval case for the first turn (Overview, Work mode question, no step beyond step 1) and a README Skills table row.

## Sequencing Rationale

The eval graders and the README row describe what SKILL.md says, so SKILL.md must be committed first. Each ticket leaves the repo consistent: after ticket 1 the skill is usable, and ticket 2 only adds tests and docs.

## Risks & Mitigation

- **Risk:** SKILL.md grows past 200 lines with the card format, Stuck recovery and Saved guide rules → **Mitigation:** move the card and guide layouts into `assets/` templates and keep SKILL.md to steps and rules. If it still overflows, move the Stuck recovery detail into `references/stuck.md`.
- **Risk:** The description triggers on ordinary "how do I" questions that want a short answer → **Mitigation:** phrase the triggers around a guided, step-by-step session ("walk me through", "guide me step by step", "help me do X one step at a time") and leave quick factual how-to questions out.
- **Risk:** An eval cannot grade multi-turn behaviour → **Mitigation:** grade only observable outcomes of the first turn, one grader each.

## Assumptions

- The eval format follows `skills/codebase-simplifier/evals/rust-feature-parser/` (`case.yaml` schema 1.1, `prompt.md`, `graders/NN-*.md` with an llm grader frontmatter).
- No scripts are needed, so `node --test` covers nothing new. Verification is a structural check of the files.
- The changelog fragment is written by `/gps finish` (`changelog-prepare.js`), not by a ticket.
