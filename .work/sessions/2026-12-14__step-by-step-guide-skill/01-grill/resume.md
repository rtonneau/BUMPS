# Session: step-by-step-guide-skill

**Date:** 2026-12-14T12:57:53.804Z
**Status:** Grill phase complete
**Size:** Standard

## Problem Statement

Users often ask an agent how to do something (set up SSH keys, configure a tool, follow an admin or lab procedure). Today the agent answers with one long wall of steps, and the user is left alone when a step fails. BUMPS needs a skill, `walkthrough`, that guides the user through any task **in chat, one step per turn**. Each step is a well-formatted Step card, the agent checks each result before moving on, and the user can decide how much of the work the agent does.

## Context & Constraints

- **Current behavior:** No BUMPS skill covers this. The closest neighbour is mattpocock-skills `wizard`, which generates a bash wizard the user runs alone, outside the chat.
- **Pain point:** Guides arrive all at once, are not checked against the user's environment, and don't adapt when a step fails.
- **Dependencies:** Follow the skill rules in `AGENTS.md`: frontmatter `name` equal to the folder name, a `description` that starts with "Use when", stays under 800 characters and ends with "Not for … (use …)"; `SKILL.md` under 200 lines; references one level deep; templates in `assets/` with `__PLACEHOLDERS__`; at least one eval for a skill that acts. Docs to update: the README Skills table and a changelog fragment in `.work/changelog/`. The release (version bump) happens later through `/gps release`, not in this session.
- **Tech stack:** Markdown only: SKILL.md, assets templates and evals (`case.yaml`, `prompt.md`, `graders/*.md`, in the format of `skills/codebase-simplifier/evals/`). No scripts.

## Success Metrics

- `skills/walkthrough/SKILL.md` exists, meets every skill rule in AGENTS.md (frontmatter, under 200 lines, "Use when" description ending with "Not for a scripted bash wizard the user runs alone (use mattpocock-skills `wizard`)", every relative link resolves) and does not set `disable-model-invocation`.
- The skill describes the agreed flow: check facts first; an Overview with a numbered map of steps marked 👤/🤖 and the Work mode question (Shared/Solo); one Step card per turn that ends the turn; a check after each step; Stuck recovery with inserted steps 3a/3b and other routes after two failed recoveries; asking before any irreversible or outward action; a recap and an offer to save a Saved guide.
- `assets/step-card.md` and `assets/saved-guide.md` exist with `__PLACEHOLDERS__`, and SKILL.md points to them.
- At least one eval case in `skills/walkthrough/evals/<case>/` with `case.yaml`, `prompt.md` and one grader per observable outcome of the first turn: the Overview has a numbered map, the Work mode question is asked, and no step beyond step 1 is shown.
- The README Skills table has a `walkthrough` row, and a changelog fragment in `.work/changelog/` records "Added: walkthrough skill".

## Architecture & Approach

A new skill, `skills/walkthrough/`:

1. **Check facts first.** Before writing anything, the agent checks what it can: the local environment (OS, installed tools, `--help` output, project files) and the official docs when the task names a tool. Steps it couldn't check are marked *(unverified)* in the map.
2. **Overview** (the first message): the goal, what the user needs before starting, and a numbered map of every step, each marked 👤 (the user does it) or 🤖 (the agent can do it). It ends with the **Work mode** question: **Shared** (the agent runs the steps it can, the user does the rest) or **Solo** (the user does every step and the agent checks). It uses the host question tool when there is one, otherwise a chat question.
3. **Step card**, one per turn, built from `assets/step-card.md`: `### Step N of M · Title`, a progress bar `▰▰▰▱▱▱▱`, who acts and roughly how long, numbered actions with code blocks, **✅ You should see**, **⚠️ If not**, and the reply menu (**done**, **stuck** with what the user sees pasted in, **do it**, **skip**). The card ends the agent's turn, and the user answers in chat. Replying "do it" or "I'll do it" overrides the Work mode for that one step.
4. **Check, then advance.** In both modes, the agent runs a read-only check when one exists before showing the next card.
5. **Stuck.** The agent works out the cause from what the user reported, inserts recovery steps (3a, 3b…) and shows the updated map. After two failed recoveries, it offers other routes.
6. **Guardrail.** Before any irreversible or outward action (deleting, paying, publishing, sending), the agent asks first, even in Shared mode. If the user declines, the action becomes a 👤 step.
7. **End.** A recap of what was done, then an offer to save a **Saved guide** (from `assets/saved-guide.md`: the steps as they were actually run, recovery steps included) at a path the agent suggests.

Docs: a README Skills table row and a `.work/changelog/` fragment.

## Assumptions & Trade-offs

- The guide is shown in chat, not as an HTML page or file. "Good looking" means consistent Markdown Step cards, so interactivity is limited to the reply menu (no checkboxes or localStorage).
- The Work mode is asked once in the Overview, not at every step. Per-step overrides keep it flexible without extra back-and-forth.
- The skill can trigger automatically ("walk me through…", "guide me step by step…"). The near miss, a standalone scripted wizard, goes to mattpocock-skills `wizard`.
- No scripts. The skill is prose plus templates, so the evals check only the first turn (multi-turn behaviour cannot be graded in a single-prompt eval).
- No version bump in this session: the release is a separate `/gps release`.

## Open Questions

None.

## Notes

Glossary terms recorded in `.work/GLOSSARY.md`: Walkthrough, Overview, Step card, Work mode (Shared/Solo), Saved guide. No ADR: nothing here is hard to reverse. The user approved the design and chose `/gps auto`.
