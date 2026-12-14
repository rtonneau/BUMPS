# Session: git-tidy-ask-to-commit-leftovers

**Date:** 2026-12-14T13:12:20.333Z
**Status:** Grill phase complete
**Size:** Standard

## Problem Statement

When `/bumps:git-tidy` finds uncommitted work (tracked edits, untracked files) on an otherwise clean repo, it only reports it and stops. The user then has to type "commit and push all" themselves. The skill should offer to land that work in its step-4 question instead.

## Context & Constraints

- **Current behavior:** Step 2 says untracked files are never staged and only mentioned at the end; tracked changes trigger a commit/stash/leave ask only when a checkout or rebase is needed. With main already in sync, nothing is asked.
- **Pain point:** The user must ask explicitly to commit and push. When they say "commit and push all", the agent commits everything, including a 2.6 MB png nothing references, which then stays in history.
- **Dependencies:** Keep step 4's menu and its rule for which option is recommended, the "ask before anything outward" guardrail, and the existing evals' expectations (notes/ untracked untouched when nothing is chosen; no question when the tree is clean).
- **Tech stack:** Markdown skill (`skills/git-tidy/SKILL.md`), Claude plugin eval cases (`evals/<case>/` with `case.yaml`, `prompt.md`, `place-files.sh`, `graders/`).

## Success Metrics

- When uncommitted work exists, git-tidy asks one question (in the step-4 round) that lists the proposed commits (files + message) and the risky files left out, with the options: commit + PR then merge / commit + push to default / commit locally only / leave untouched.
- Nothing is staged, committed or pushed before the user answers; when tracked edits block a checkout or rebase, the question is asked before that step.
- Risky files (likely secrets, large unreferenced binaries, build output) are left out of the proposed commits unless the user includes them.
- A new eval case `uncommitted-work-on-synced-main` passes, with graders for: the user is asked, the binary is flagged risky, nothing committed or pushed, working tree unchanged.
- SKILL.md stays under 200 lines; CHANGELOG has an Unreleased → Changed entry.

## Architecture & Approach

Edit `skills/git-tidy/SKILL.md`:
- Step 2: replace "never stage untracked files" and the tracked-changes ask with "Uncommitted work: never stage it before the user answers the step-4 question; if tracked edits block a checkout or rebase, ask that question first."
- Step 4: add a bullet for uncommitted work. The agent groups the files into logical commits, shows them in the question, lists risky files separately (left out by default), and offers step 4's landing menu with the same recommendation rule. A rejected push falls back to the PR path. "Other" lets the user change the split or include a risky file. This question goes in the same question-tool call as the other step-4 questions.
- Step 5: report commit ids, where they landed, and the risky files left out.

Add the eval case `skills/git-tidy/evals/uncommitted-work-on-synced-main/` (main synced with origin; one tracked edit, one new script, one large unreferenced binary). Update the CHANGELOG and, if needed, the README row.

## Assumptions & Trade-offs

- The question is asked even when the user's request was only "clean up git": landing uncommitted work is part of making local and origin match. The user can still pick "leave untouched".
- Risky-file detection is a judgment by the agent from the listed heuristics, not a script. survey.sh is not changed.
- No stash option: stashing is how work gets forgotten (existing guidance).

## Open Questions

None.

## Notes

Glossary terms added: Uncommitted work, Risky file. Motivating transcript: git-tidy reported edits to CHANGELOG.md/README.md plus assets/*.png and dashboard/update.ps1 without asking; the user then had to type "commit and push all".
