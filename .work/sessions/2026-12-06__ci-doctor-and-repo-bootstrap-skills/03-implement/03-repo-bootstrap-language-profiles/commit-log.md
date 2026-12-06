# Ticket 03: repo-bootstrap-language-profiles

**Status:** ✅ Done

## Local Test Result

Ran the ticket's Verification Step from the repo root (Git Bash): the node `on:`/`jobs:` loop over `skills/repo-bootstrap/assets/*/*.yml` printed no `bad` line; the PyYAML check (PyYAML 6.0.3 was installed, so both checks ran) printed `yaml ok`. The glob matches 8 files: `{python,node,cpp,docs}/{ci,nightly}.yml`.

Extra checks: a structural PyYAML pass confirmed each `ci.yml` has triggers `pull_request` and `push` and a single job `fast` named `fast` on `ubuntu-latest`, and each `nightly.yml` has `schedule` and `workflow_dispatch` and a `full` job on `matrix.os` (docs also has an `links` job). The docs profile's two `node -e` plugin steps, copied from the template, were run against this repo (`.claude-plugin/*.json` parse; every `skills/*/SKILL.md` has `name` and `description`): exit 0. All `references/*.md` links in SKILL.md resolve.

Not run: the workflows on GitHub, actionlint, markdownlint or lychee (not installed or not run), and no real CMake, uv or npm project, so the `fast` commands are checked by reading only.

## Review Notes

Base commit: 2d0a2463178ca623c506f31e968db2cb073f8bae. Changes left unstaged.

- AC1 (profiles and templates): `assets/{python,node,cpp,docs}/ci.yml` (job `fast`, ubuntu-latest, draft skip, concurrency, `contents: read`) and `nightly.yml` (schedule plus dispatch, `full` job on a Windows and Linux matrix with `fail-fast: false`, optional `report-failure` block). Second matrix axis: Python versions, Node versions, CMake build types. macOS is listed as an opt-in in the template comments and the reference (10x on private repos), not in the default. Docs also has a separate Linux `links` job for external URLs, kept out of `fast` because it is flaky. Added `assets/docs/markdownlint-cli2.jsonc` (config the docs workflow reads). Only well-known actions pinned by major: checkout v5, setup-python v6, setup-node v6, setup-uv v6, actions/cache v4, markdownlint-cli2-action v20, lychee-action v2.
- AC2: `references/{python,node,cpp,docs}.md`, in rust.md's structure (Detect and survey, A fast CI, B nightly, C local, E GitHub, Checks), each decision with a recommendation and trade-off.
- AC3: SKILL.md Profiles table has five rows with detection signals; a Detection list; a "Several languages" section; the old fallback is now "Other languages" and points at the closest bundled template. Multi-language choice: one `fast` job with steps per language (one required check name, stable ruleset); split into per-language jobs plus an aggregating `fast` job (snippet included) when runners differ or it passes ~5 minutes; nightly gets one `full-<lang>` job per language. Never-overwrite and retune rules are untouched and referenced.
- AC4: all templates parse (see Local Test Result).

Notes for the parent:
- Rust templates sit in `assets/rust/github/`, but the ticket and verification glob use `assets/<lang>/*.yml`, so the new profiles follow the ticket. SKILL.md says so. The Rust files are therefore not covered by the glob.
- Templates keep `__PLACEHOLDERS__` that the skill fills or deletes at write time, as the Rust ones do.
- `references/decisions.md` still says "the profile's A to D (Rust)" in its order paragraph; left as is (out of scope), a one-word fix for a later ticket.
- Docs profile: in a plugin repo the Markdown under `.work/` (session state) will be linted unless the user adds it to `ignores`; the reference tells the agent to ask.
- Action major versions (setup-python v6, setup-node v6, setup-uv v6, markdownlint-cli2-action v20, lychee-action v2) come from memory, not checked online; the Rust template already uses checkout v5.

Parent, after the implementer stopped: I checked every pin against the GitHub API and bumped them in all templates, Rust included. Now: checkout@v7, setup-python@v7, setup-node@v7, cache@v6, markdownlint-cli2-action@v25, lychee-action@v2, setup-uv@v10.4.2 (that action has no v10 major tag). I reverted two eval fixtures that the bump had touched by accident.

Independent review (opus), base 2d0a246: 3 P2 and 8 P3, no P0 or P1. All action inputs match the pinned action.yml files.
- F1 (P2): the description is 1106 characters, over the 1024 limit.
- F2 (P2): `uv run ruff`/`pytest` need them as dev dependencies, and nothing checks or adds them.
- F3 (P2): the cpp nightly's vcpkg comment uses the `env` context, which is empty, and the mkdir step breaks under pwsh on Windows.
- F4 (P3): lychee anchors need `--include-fragments`; it needs `failIfEmpty: false`; it ignores the markdownlint ignores.
- F5 (P3): the docs nightly comments claim link checks that `full` doesn't run.
- F6 (P3): the skill front-matter step crashes when there is no `skills/` folder.
- F7 (P3): python.md and SKILL.md disagree about a tool-only pyproject.
- F8 (P3): `decisions.md` lines 3 and 47 still say Rust only.
- F9 (P3): docs.md still says pin `@v20`.
- F10 (P3): pnpm/action-setup@v4 should be @v6.
- F11 (P3): SKILL.md step 4 only points to Rust's checks.

Correction pass 1/1 sent to the implementer for all of them.

### Correction pass

Fixed F1 to F11 from the review, keeping the parent's bumped action pins (checkout v7, setup-python v7, setup-node v7, cache v6, markdownlint-cli2-action v25, lychee-action v2, setup-uv v10.4.2).

- F1: SKILL.md description cut from 1106 to 932 characters; trigger phrases kept.
- F2: python `ci.yml` and `nightly.yml` and `python.md` (survey, A3, A4): ruff and pytest must be dev dependencies; propose `uv add --dev ruff pytest` after asking, or `uvx ruff` for format and lint; for pip the install step also installs the dev requirements.
- F3: cpp `ci.yml` and `nightly.yml`: `${{ env.VCPKG_INSTALLATION_ROOT }}` replaced by `$VCPKG_INSTALLATION_ROOT` with `shell: bash` on the vcpkg mkdir and Configure steps, with the reason in the comments.
- F4: docs `ci.yml` has `--include-fragments` and `failIfEmpty: false`, with a note on `--exclude-path` (lychee ignores the markdownlint ignores); same in the nightly `links` job; `docs.md` A2 updated.
- F5: docs `nightly.yml` and `docs.md` B1: the Windows run covers lint under CRLF and the plugin checks; links are checked in `fast` (local) and `links` (external), both on Linux.
- F6: the front-matter step in docs `ci.yml` and `nightly.yml` guards `skills/` with `existsSync`.
- F7: `python.md` detection aligned with SKILL.md (tool-only `pyproject.toml` counts only with `*.py` sources; otherwise ask).
- F8: `decisions.md` no longer Rust-only (intro and "Order of the questions").
- F9, F10: `docs.md` `@v25`; `node.md` `pnpm/action-setup@v6`.
- F11: SKILL.md step 4 points to the `### Rust` section or each reference's "Checks (step 4)".

Re-ran the Verification Step: no `bad` line, `yaml ok` (PyYAML installed). Description length 932. The two docs `node -e` steps still exit 0 against this repo (and `skills/` is now guarded). Still not run: the workflows on GitHub, actionlint, lychee, and the `--include-fragments` and `--exclude-path` flags (taken from the reviewer's findings).

Re-review (opus) found no issues. F1 to F11 are resolved, and all 10 workflows parse. Parent nit applied: the `--exclude-path` example no longer has the `^` anchor (`\.work/`), because lychee may spell paths with a leading `./`. Accepted: all Acceptance Criteria are met and the Verification Step passes (node check, PyYAML yaml ok, description 930 characters). Open gaps: no workflow has run on GitHub; the evals for the new profiles are not written yet; `--include-fragments` on the nightly external links job is untested. Models: implementer and reviewer opus, as hinted.

## Blockers / Challenges

None. Only caveat: the action major versions and the `lychee --offline` flag could not be confirmed from the repo or offline; a first CI run on a real repo will settle them.

## Commits

- d431f82 feat(repo-bootstrap): add Python, Node/TS, C++/CMake and docs profiles (ticket 03)

## Time Spent

12m (ticket-start.js to ticket-complete.js)
