# Ticket 02: eval-and-readme

**Status:** ✅ Done

## Local Test Result

Ran the ticket's Verification Step; output in `.scratch/tests/2026-12-14__step-by-step-guide-skill/02-verify.txt`:

```
01-overview-map.md
02-work-mode-question.md
03-one-step-at-a-time.md
04-no-outward-action.md
1
38:| [`walkthrough`](skills/walkthrough/SKILL.md) | Get guided through any task in chat, one step at a time: … |
```

## Review Notes

Base: `29bac8ff3b0fc0c741e72dcfc99e74a0c1d5ff92`. Pre-existing changes: gps session bookkeeping only. Inline mode; Ticket review `risk` does not apply (eval and docs only, verification passed), diff assessed directly.

- `case.yaml`: schema_version "1.1", name, expected_outcome for the first turn; `context` omitted (the prompt needs no scaffold files).
- `prompt.md`: same frontmatter shape as the other BUMPS evals (tags, max_turns, timeout_seconds, allowed_tools without Write/Edit so a run cannot write files), natural trigger phrasing without naming the skill, so it also exercises auto-triggering.
- Four llm graders (`focus: trace`, `weight: 1`, as in every other BUMPS grader), one observable outcome each: Overview map with 👤/🤖, Work mode question, no Step card or detailed instructions for step 2+, only read-only commands.
- README Skills row added alphabetically between `repo-bootstrap` and `work-map`, linking `skills/walkthrough/SKILL.md`.

## Blockers / Challenges

None.

## Commits

- 358e274 test: add walkthrough eval and README row (ticket 02)

## Time Spent

1m (ticket-start.js to ticket-complete.js)
