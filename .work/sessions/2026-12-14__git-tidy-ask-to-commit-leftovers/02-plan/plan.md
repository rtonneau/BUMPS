# Implementation Plan

**Session:** git-tidy-ask-to-commit-leftovers
**Date:** 2026-12-14T13:20:37.569Z

## Strategy

First change the skill text, so git-tidy asks how to land uncommitted work. Then add the eval case that pins down the new behaviour.

## Tickets Overview

- **Ticket 1:** git-tidy SKILL.md offers to land uncommitted work in step 4 (risky files flagged, proposed commits shown), plus CHANGELOG/README.
- **Ticket 2:** New eval case `uncommitted-work-on-synced-main` with a scaffold and graders.

## Sequencing Rationale

The eval grades the behaviour the skill text describes, so the text comes first. Each ticket leaves the repo consistent.

## Risks & Mitigation

- **Risk:** The new question fires in existing eval cases that expect no question (all-merged-on-feature-branch) → **Mitigation:** Check that existing scaffolds leave no tracked edits; untracked notes/ in squash-merged-and-local-commit is already behind a question there. Keep its "notes/ unchanged" grader valid, since nothing is staged before an answer.
- **Risk:** SKILL.md goes over 200 lines → **Mitigation:** Fold the old tracked-changes ask into the new bullet rather than add to it; check with `wc -l`.

## Assumptions

- Eval cases run through `claude plugin eval` as the existing ones do; the agent's question ends the run, so "nothing committed or pushed" is observable.
