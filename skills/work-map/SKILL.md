---
name: work-map
description: "Use when asked for a picture of a project's next dev items, what is done and what comes next, the project roadmap or stage plan as a visual, or to update that picture after work merged: /work-map. Not for the gps-dashboard Master's Roadmap (.work/master/roadmap.md, product direction with no work items)."
argument-hint: "[--repo <dir>]"
allowed-tools:
  - Bash(node ${CLAUDE_SKILL_DIR}/scripts/work-map.js *)
---

# work-map

A **Work map** is a one-page picture of a project's work items in five lanes: **Done**, **Now**, **Next**, **Later**, **Open**. Each item is a card: an id, a title, a short state line, up to six points, the ids it needs, and the command that starts it. A card can unfold to show more: its past sessions and PRs, its tickets, a step-by-step guide and links. It is not the gps-dashboard Master's Roadmap: that one holds direction and rules and lists no work.

Two files per project, both committed:

- `.work/work-map.json`: the data. You write only this file.
- `.work/work-map.html`: rendered from it by `work-map.js render`. Never edit it by hand.

In this file `work-map.js` means `node ${CLAUDE_SKILL_DIR}/scripts/work-map.js`; run it with that exact path, unquoted, as the whole command (no `cd … &&` in front). Pass `--repo <dir>` after the subcommand when the project is not the current directory (`work-map.js gather --repo <dir>`).

## Steps

1. **Facts.** Run `work-map.js gather`. It prints the Ideas (`.work/idea/`, status, first line of the Problem), the gps sessions (status, tickets, PR), the pull requests, the last tag, the changelog fragments dated since it, and whether a map exists. Take every fact on the map from this output, or from a file you read in this conversation. Never from memory, and never from the previous map alone: it may be stale.
2. **Read what the facts point to.** The Idea files of items still to come (their dependencies are often written there: "needs records (stage 3)"); the session `INDEX.md` or PR body when a state is unclear (a PR body can say an open check was closed); a project roadmap or plan document if one exists (`docs/`, `.work/`, `.scratch/roadmap.html`; read an HTML one as text). When such a document and the facts disagree, the facts win. A claim found only in that document (a count, "check passed") stays on the map only after a command in this conversation confirms it (count the files, read the PR body); otherwise list it under the facts the map could not settle.
3. **Write `.work/work-map.json`.**
   - **No map yet:** build it from the facts. An existing hand-made roadmap is the starting point: keep its ids, titles and order.
   - **Map exists:** start from it. Keep every id, title, point and order the facts do not contradict. Change only what moved: a merged PR moves its item to Done, a closed check leaves Now, a newly captured Idea gets a card. Never renumber ids.
   - A fix PR that follows a merged item (live-test fixes, review follow-ups) joins that item's card (`MERGED #2 + #3`); it gets no card of its own.
   - Rewrite `leads` on every update so each says what links the lanes now; drop one that no longer holds.
   - Set `updated` to today.
4. **Check and render.** `work-map.js check`, then `work-map.js render`. A `❌` names the broken field: fix the JSON and run again. Relay each `⚠️` warning; a warning about a Now item that needs an unfinished one means the item belongs in Next or Later.
5. **Show it.** When the host can show HTML (T3: `html_preview` then `html_render` with the `.work/work-map.html` path and the preview's `contentHeight`), show it. Otherwise give the file path.
6. **Reply** in this shape, nothing else:
   - The map's path and the `check` result (`ok`, or the warnings).
   - What changed since the last map, one line each (skip on a first map).
   - **Suggested order:** the 2–3 items to do next, each with one line of why (cost, what it unblocks, what it tests).
   - Facts the map could not settle (an Idea without a status, a PR in an unknown state, work in the facts with no Idea file), with what would settle them.
7. **Commit** `.work/work-map.json` and `.work/work-map.html` together when the project commits its `.work/` files and the user asks for commits. Never push.

## Lanes

Put an item in the first lane whose rule it meets:

| Lane (`status`) | Rule | Typical `state` |
|---|---|---|
| Done (`done`) | Its PR merged, or its gps session is Complete. | `MERGED #4` |
| Now (`now`) | Can start today, every `needs` is done, and is small or blocks the rest (a release, a live check, a content batch). | `IMMEDIATE`, `3 FRAGMENTS UNRELEASED` |
| Next (`next`) | Every `needs` is done, and it is a candidate for the next gps session or is in progress (a session running, a PR in review). Two or three items at most. | `CAPTURED · NEEDS GRILL`, `SESSION 1/3 TICKETS`, `IN REVIEW #5` |
| Later (`later`) | Waits on an item not done, or is unblocked but not among the Next candidates (say which in `state`). | `CAPTURED · BLOCKED`, `CAPTURED · UNBLOCKED` |
| Open (`open`) | Undecided, or deferred with no plan (no audience yet, a leftover with no Idea file). | `UNDECIDED`, `DEFERRED` |

Items that are not Ideas belong on the map too: unreleased changelog fragments with no tag after them (a release item in Now), a check a session left open, leftovers a session deferred.

## Data format

```json
{
  "schema": 1,
  "project": "LiterArthur",
  "updated": "2026-11-24",
  "leads": { "now": "small, no new code", "next": "next gps session: grill one of these" },
  "items": [
    { "id": "3", "title": "Records + synthesis", "status": "done", "state": "MERGED #4",
      "points": ["`records.yaml`, SQLite, synthesis pages"], "source": "PR #4" },
    { "id": "R", "title": "Release", "status": "now", "state": "3 fragments unreleased",
      "points": ["no tag yet"], "command": "/gps release" },
    { "id": "4", "title": "Draft & review assistant", "status": "next", "state": "captured · unblocked",
      "points": ["Check [@Key] claims against the paper", "Related-work drafts from records"],
      "needs": ["3"], "command": "/idea promote draft-and-review-assistant",
      "source": ".work/idea/draft-and-review-assistant.md" }
  ]
}
```

- `id`: short and stable. Use the project's own stage numbers when it has them; for items outside the stages, a capital letter from the title (`R` release, `F` fill, `L` leftovers).
- `state`: one short line, rendered in capitals. Lead with the fact (`MERGED #4`, `CAPTURED`), then the consequence (`NEEDS GRILL`, `BLOCKED`).
- `points`: up to six, each a few words. Inline `` `code` ``, `**bold**`, `~~struck~~` and `[label](url)` render (the url `http(s)` or relative to `.work/`; `check` refuses other schemes); struck text marks a point that is no longer true but worth seeing (a leftover that shipped elsewhere).
- `needs`: every item it depends on, done ones included (they render with ✓, which shows why the item is unblocked).
- `command`: the exact command that starts the item, shown on the card as ▶ `command`. Required in Now and Next (`check` warns without it), optional elsewhere. Pick it by what the item is:

  | Item | `command` |
  |---|---|
  | An Idea not yet promoted (`captured`, `grilled`, `planned`) | the `start` line `gather` prints for it: `/idea promote <slug>`, which starts the gps session seeded with the Idea |
  | Work with no Idea file that needs a gps session | `/gps start <name>` |
  | A gps session in progress | `/gps status` |
  | Unreleased changelog fragments | `/gps release` |
  | Content or ops work outside gps | the project's own command (`python tools/base/tasks.py backfill`) |
  | An Open item worth keeping | `/idea capture <name>` |
- `details`: optional, what the card shows when it unfolds (a native `<details>`; each card opens and closes on its own, and an **expand all** button appears when any card has one). Same rule as the rest of the map: every line comes from `gather` or a file read in this conversation; rewrite `history` and `tickets` on each update, keep a `guide` the facts do not contradict.

  ```json
  "details": {
    "history": ["gps session `2026-11-10__records` · Complete", "PR #4 merged 2026-11-12"],
    "tickets": ["✅ 01 schema — [spec](sessions/2026-11-10__records/02-plan/tickets/01-schema.md) · [log](sessions/2026-11-10__records/03-implement/01-schema/commit-log.md)"],
    "guide":   ["`git switch -c chore/backfill`", "run `python tools/base/tasks.py backfill`", "add a changelog fragment"],
    "links":   [{ "label": "PR #4", "url": "https://github.com/owner/repo/pull/4" },
                { "label": "Idea", "url": "../.work/idea/records.md" }]
  }
  ```

  - `history`: past gps sessions and PRs of the item (from `gather`: sessions, pull requests).
  - `tickets`: the session's ticket lines, copied as `gather` prints them under the session. They keep their `[spec](…)` and `[log](…)` links, already rewritten relative to `.work/`, so each ticket opens its spec and commit log. Add `[session](sessions/<id>/INDEX.md)` to a `history` line to link the whole session (`gather` prints its `index:` path).
  - `guide`: numbered steps for work started outside a gps session (content, ops, a manual check). A Now or Next item with a `guide` needs no `command`.
  - `links`: `label` and `url`; the url is `http(s)` (PR urls are in `gather`) or a path relative to `.work/work-map.html`. Other schemes are refused.
- `source`: where the facts came from (Idea file, PR, session). Not rendered; it lets the next update re-check the item.
- `leads`: optional text drawn as an arrow above a lane (keys `now`, `next`, `later`, `open`). Use it for what links two lanes ("these two can run in parallel").

## Common mistakes

- Copying the previous map forward without running `gather`: Done misses what merged since.
- Treating an open PR or a session with tickets left as Done.
- An item in Now whose `needs` are not all done.
- Editing the HTML instead of the JSON: the next render overwrites it.
- A Next item whose card does not say how to start it.
- Calling it the Roadmap in a project that runs the gps-dashboard Master: say Work map.
