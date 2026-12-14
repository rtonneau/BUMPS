# Ticket 01: skill-text

**Status:** ✅ Done

## Local Test Result

Ran `wc -l skills/git-tidy/SKILL.md && grep -n -i "uncommitted work\|risky" skills/git-tidy/SKILL.md CHANGELOG.md README.md`.
SKILL.md is 129 lines. Matches: SKILL.md step 2 (line 52), step 4 (85-86), step 5 (127-128), description (line 3), CHANGELOG.md line 7 (Unreleased), README.md line 36.

## Review Notes

Checked each criterion: step 2 forbids staging/committing/pushing before the step-4 answer and asks before any blocking checkout/rebase; step 4 has the uncommitted-work bullet (grouped commits, risky files left out by default, four options, push rejection falls back to PR, same question-tool call); step 5 reports commit ids, landing place and risky files; description stays at 680 chars; CHANGELOG and README updated. No review rounds yet.

## Blockers / Challenges

None

## Commits

- 1fb7a24 feat(git-tidy): ask how to land uncommitted work (ticket 01)

## Time Spent

1m (ticket-start.js to ticket-complete.js)
