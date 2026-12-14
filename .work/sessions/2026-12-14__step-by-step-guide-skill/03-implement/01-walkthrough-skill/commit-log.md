# Ticket 01: walkthrough-skill

**Status:** ✅ Done

## Local Test Result

Ran the ticket's Verification Step (`node -e …` structural check), output in `.scratch/tests/2026-12-14__step-by-step-guide-skill/01-verify.txt`:

```
lines 156
name true
desc true 680 true
dmi false
link assets/step-card.md true
link assets/saved-guide.md true
link assets/step-card.md true
link assets/saved-guide.md true
step-card.md true
saved-guide.md true
```

## Review Notes

Base: `8fb02628277a9ad0c6c74a7845173fe1c264c5f7`. Pre-existing changes: only gps session bookkeeping under `.work/sessions/2026-12-14__step-by-step-guide-skill/` (owned by the scripts). Inline mode; Ticket review `risk` does not apply (Markdown-only skill, no security, migration or public API change, automated verification passed), so the diff was assessed directly.

Checked against the Acceptance Criteria:
- Frontmatter: `name: walkthrough`, description 680 chars, starts "Use when", names the three triggers, ends "Not for a scripted bash wizard the user runs alone (use mattpocock-skills `wizard`).", no `disable-model-invocation`.
- 156 lines; uses Walkthrough, Overview, Step card, Work mode (Shared / Solo), Saved guide as defined in `.work/GLOSSARY.md`.
- Seven numbered sections, each ending on a **Done when** condition: check the facts (*(unverified)* marking), Overview (map with 👤/🤖, Work mode question via the host question tool after showing the Overview in full, else ending the turn on it), one Step card per turn with no tool call after it, check before advancing in both modes, Stuck recovery (3a/3b, updated map, other routes after two failed recoveries), guardrail, finish with recap and Saved guide offer.
- Per-step overrides: reply table covers do it / I'll do it (this step only) and skip (⏭ in the map).
- Guardrail section covers deleting, overwriting, paying, publishing, sending, pushing, merging, account/permission changes; a decline becomes a 👤 step. Project rules win stated at the top.
- `assets/step-card.md` and `assets/saved-guide.md` carry `__PLACEHOLDERS__` and a legend comment; both linked from SKILL.md and resolving.

Design choice made during implementation: in Shared mode, consecutive 🤖 steps run in one turn with a one-line ✅ report each, and the turn ends on the next 👤 Step card, to avoid a round trip per agent step. Fixed one template glitch (`__ENVIRONMENT___` merged with an italic underscore).

## Blockers / Challenges

None.

## Commits

- 1971215 feat: add walkthrough skill (ticket 01)

## Time Spent

2m (ticket-start.js to ticket-complete.js)
