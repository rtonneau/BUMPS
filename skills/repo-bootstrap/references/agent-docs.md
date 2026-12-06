# CLAUDE.md and AGENTS.md

Both files are instructions for coding agents. `AGENTS.md` is the shared convention read by
many tools; `CLAUDE.md` is what Claude Code reads, and it can import another file with
`@AGENTS.md`.

## Which file to write

| Found | Do |
|---|---|
| Neither | Create `AGENTS.md` from `assets/agent-docs/AGENTS.md`, and a `CLAUDE.md` holding only `@AGENTS.md`. |
| Only `AGENTS.md` | Update it. Add a one-line `CLAUDE.md` with `@AGENTS.md` if the user agrees. |
| Only `CLAUDE.md` | Update it. Do not move its content to a new `AGENTS.md` unless asked. |
| Both | Update the one that holds the rules. If one only imports the other, leave it alone. |

## What goes in

Short and checkable. Only what an agent cannot guess from the code:

- One line on what the project is.
- Build, test, lint and format commands, exactly as CI runs them (take them from the manifest
  and `ci.yml`, and run them once to be sure they work).
- A table of where things live, including the CI row: `fast` on every PR (required), `nightly`
  on a schedule and by hand.
- Rules for working here: commit and push conventions, branch naming, what never to touch.
- Local hooks the profile installed, and the one-time step they need (for Rust:
  `git config core.hooksPath .githooks`).

Leave out: tutorials, the architecture tour, anything a README already says (link it).

## Updating an existing file

Add or fix only the sections that are missing or wrong, in the file's own style and order.
Keep every rule the user wrote. A CI row that still says "everything runs on every push"
after the split is the typical thing to correct. Show the diff before writing.
