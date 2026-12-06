# Retuning an existing repo

Most repos already have part of the setup. The rule: **detect, compare, propose only the
difference, never overwrite.** Show the user what is there before showing what you would
change, and leave anything that already does its job alone.

## Detect and compare

| Piece | Present when | Out of date when | Action |
|---|---|---|---|
| `fast` check | a workflow job named `fast` | runs on a heavy matrix, runs the whole suite on every push, lacks a draft skip, no `concurrency` | Propose the edit as a diff. Move heavy jobs to nightly; never drop them. |
| Nightly | a workflow with `schedule` and `workflow_dispatch` | missing one trigger, no Windows and Linux matrix, runs on a single-platform repo's wrong OS | Propose adding the trigger or OS. Keep extra jobs the repo already has. |
| All-in-one CI | one `ci.yml` running everything on each push | always, once a `fast` check is wanted | Split: `fast` stays in `ci.yml`, the rest becomes `nightly.yml`. |
| Ruleset or protection | `gh api repos/OWNER/REPO/rulesets` lists one for the default branch; classic protection via `gh api repos/OWNER/REPO/branches/BRANCH/protection` | `fast` not among the required checks, or a nightly job is required | Add to the existing one with `PUT`/`PATCH`; never create a duplicate. |
| Delete branch on merge | `deleteBranchOnMerge` is true | false | Propose turning it on. |
| `AGENTS.md` / `CLAUDE.md` | the file exists | no build/test commands, no CI table, still describes the old CI | Add or fix those sections only, in the file's own style. |
| `.claude/settings.json` | the file exists | missing a hook the profile wants | **Merge**: keep every other key, permission and hook. |
| Hooks and git hooks | `.claude/hooks/*`, `.githooks/`, `core.hooksPath`, `.husky/`, `lefthook.yml`, `.pre-commit-config.yaml` | a hook the profile wants is absent | Add to the system already in use instead of installing a second one; ask first. |
| Profile pieces | see the profile (Rust: `[profile.dev]`, `rust-toolchain.toml`) | see the profile | See the profile. |

## How to present it

One block per piece: what is there, what you would change, why (one line). Group the
"nothing to do" pieces in a single line. The decision summary then lists only the changes,
plus "left as is: ..." for the rest. A repo that already matches the pattern ends with
"nothing to change", not with churn.

## Things that are the user's call

- Anything that **lowers** a safeguard: dropping a required check, loosening a lint, turning
  off a rule. Say it once and wait for a yes.
- Renaming a job that is a required check: the ruleset still names the old one, so update
  both together or merges block.
- A repo that deliberately differs (a Windows-only product on a Windows runner, a long test
  suite kept in the PR check): keep it and record it as *(from the repo)*.
