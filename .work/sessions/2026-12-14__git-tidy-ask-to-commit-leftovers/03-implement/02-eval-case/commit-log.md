# Ticket 02: eval-case

**Status:** ✅ Done

## Local Test Result

Ran the ticket's Verification Step (scaffold in a mktemp dir, then `git status --porcelain && git rev-parse main origin/main`).
Output: ` M README.md`, `?? build.sh`, `?? dump.bin`; main and origin/main both f2c5801f1bd3a9fa7d8dba5fc556ae323f637449. `dump.bin` is 2000000 bytes; only branch is main.

## Review Notes

All four criteria checked: 4 files plus 4 graders (one outcome each, type: llm / focus: trace) mirror the existing cases. Files are chmod +x on disk, but the existing cases are indexed 100644 in git, so the parent decides on `git update-index --chmod=+x` (parent asked for +x). No review rounds.

## Blockers / Challenges

None

## Commits

- 4aad76d test(git-tidy): add uncommitted-work eval case (ticket 02)

## Time Spent

1m (ticket-start.js to ticket-complete.js)
