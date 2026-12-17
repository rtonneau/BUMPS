---
name: repo-bootstrap
description: "Use when the user wants a GitHub repo set up or brought up to standard, new or existing: create and publish it, protect the default branch with a required fast CI check, delete branches on merge, write AGENTS.md and CLAUDE.md, and split CI into a fast PR check on Linux plus a nightly Windows and Linux matrix. Profiles: Rust (also dev profile, cargo sweep, CPU limits, rustfmt and pre-commit hooks), Python, Node and TypeScript, C++ with CMake, Markdown or Claude plugin repos. Retunes a half-set-up repo without overwriting; re-run it on a bootstrapped repo to add what is new in the skill. Triggers on starting a GitHub project, splitting CI, a huge target/ folder, Rust builds that hog the CPU, fmt and clippy before commits, or /repo-bootstrap. Not for fixing a failing CI run (use ci-doctor), not for GitLab or other CI systems."
argument-hint: "[repo | ci | local | all | update]"
---

# repo-bootstrap

Sets up one GitHub repo, from nothing or from half-done, with:

- **The repo itself.** Created and published with the chosen visibility; the default branch
  protected with the `fast` check required; merged branches deleted automatically;
  `AGENTS.md` and `CLAUDE.md` created or brought up to date.
- **CI in two pieces, for every language.** `ci.yml` runs a `fast` job on Linux on every PR
  and push to the default branch; it is the only required check. `nightly.yml` runs the heavy
  work on a schedule and by hand, on a Windows and Linux matrix.
- **Local hooks and limits** (per profile). For Rust: a smaller dev profile, a cap on build
  jobs and test threads that leaves CPUs free, a SessionStart hook that
  trims `target/` with `cargo sweep`, a PostToolUse hook that runs rustfmt on `.rs` files
  Claude edits, and a tracked git pre-commit hook.

The defaults are a starting point, not the answer. Every repo differs (one platform or
three, a two-second test suite or a ten-minute one, solo or team), so one short round of
questions settles each choice before any file is written. The repo may already have part of
this setup: then you retune it, see [references/retune.md](references/retune.md).

The argument limits the scope: `repo` (GitHub settings and agent docs), `ci` (the two
workflows), `local` (hooks, dev profile, CPU limits), `all` (default). `update` re-runs the
skill on a repo it set up before: `all`, limited to what the skill gained since then.

To fix a CI run that is already red, use `ci-doctor` instead. Hand it any PR from this
skill whose `fast` check fails.

## 1. Survey the repo (read-only)

Collect the facts the questions need, so each comes with a recommendation grounded in this
repo instead of a generic default. Run `gh auth status` first: without `gh` logged in the
GitHub steps cannot run; say how to log in and carry on with the local parts.

- Project rules: `AGENTS.md`, `CLAUDE.md`, `README.md`, a contributing guide. Their rules win
  over this skill (for example "don't push unless asked", required targets, attribution
  lines).
- Git state: is this a git repo, any commits, current branch, uncommitted files (they are
  not yours; never commit them), `git remote -v`.
- GitHub state, if there is a remote: `gh repo view --json
  visibility,defaultBranchRef,deleteBranchOnMerge,nameWithOwner`; `gh api
  repos/OWNER/REPO/rulesets`; the protection on the default branch if the API allows it.
- Language: which profile or profiles apply (the detection rules in [Profiles](#profiles));
  several can.
- Existing setup: `.github/workflows/*`, `.claude/settings.json` and `.claude/hooks/`,
  `git config core.hooksPath`, `.githooks/`, `.husky/`, `lefthook.yml`,
  `.pre-commit-config.yaml`.
- The profile's own survey items (manifests, platform, sizes, timings, tools).

**If the repo already has part of this setup** (a `fast` job, a ruleset, a trim hook, an
`AGENTS.md`), you are retuning: show what is there, check each piece against
[references/retune.md](references/retune.md), and grill only on what is missing or what the
user wants to change. If this skill set the repo up before, follow its "Updating a repo this
skill already set up" section.

## 2. Grill

One short round of questions: the repo-level decisions in
[references/decisions.md](references/decisions.md), then each detected profile's decisions
(the file in the [Profiles](#profiles) table), each in its file's order. For each decision:

- Ask **one question at a time**, with your recommendation first and the reason from the
  survey ("the code has `cfg(windows)` only, so the fast job runs on `windows-latest`").
  Use the host's question tool when it has one (AskUserQuestion: recommended option first,
  marked "(Recommended)"); otherwise ask in plain text.
- Skip a decision the survey already settles, and say what you assumed in the summary.
- Offer a way out early: "take your recommendations for the rest". When the user takes it,
  stop asking and use the recommendations.
- When an answer conflicts with something in the repo (pre-commit clippy on a workspace
  that takes two minutes to lint), say so once, then go with the user's choice.

The grill ends with a **decision summary**: one line per decision, marked *(chosen)*,
*(recommended, accepted)* or *(from the repo)*. Show it in full (on hosts with a
send-to-user tool, use it) and get a yes before writing files.

## 3. Write the files

Apply only what is missing or out of date. **Never overwrite** a file the repo already has:
show the difference, merge, and keep every key, job and hook the user did not ask to change.

Start from the templates in `assets/` and fill the `__PLACEHOLDERS__` from the decisions.
Delete the commented options that were not chosen, so the committed files hold no dead
choices; keep comments that explain why a line is there.

| Template | Goes to | Notes |
|---|---|---|
| the profile's `ci.yml` | `.github/workflows/ci.yml` | The CI shape below. Split an old all-in-one `ci.yml`: keep `fast` here, move its heavy jobs to nightly, don't drop them. Several profiles: see [references/several-languages.md](references/several-languages.md). |
| the profile's `nightly.yml` | `.github/workflows/nightly.yml` | One `full` job on the OS matrix, plus the extras chosen in the grill. Several profiles: one `full-<lang>` job each. |
| `assets/agent-docs/AGENTS.md` | `AGENTS.md` (and `CLAUDE.md`) | Per [references/agent-docs.md](references/agent-docs.md): create what is missing, update what exists. |
| the profile's hook and config assets | `.claude/hooks/`, `.githooks/`, `.cargo/` | See the profile. |

Then document the setup where the project keeps its instructions (a table row in
`AGENTS.md`/`CLAUDE.md`, a line in the README's build section), so the next agent knows what
runs where, why `fast` is the only required check, and how to run nightly by hand. Keep it
short; match the file's style. Update any doc that still describes the old CI.

### The CI shape

Every profile follows the same shape, so a reader meets the same two files in any repo:

- `ci.yml`: triggers `pull_request` (skip drafts, run again on `ready_for_review`) and `push`
  to the default branch; one job, named `fast`, on Linux (`ubuntu-latest`); format check,
  lint, quick tests; `concurrency` cancels superseded runs; `permissions: contents: read`.
  The job `name:` is the required-check context, so keep it `fast`.
- `nightly.yml`: triggers `schedule` (cron, UTC) and `workflow_dispatch`; one `full` job on a
  `matrix.os` of `ubuntu-latest` and `windows-latest` with `fail-fast: false`; the whole test
  suite plus the extras the grill chose. Add `macos-latest` only when the repo ships for
  macOS or is public. Code that only builds on one OS keeps just that OS (and the `fast`
  job runs there too); say so in the summary. A profile may add a second matrix axis
  (Python or Node versions, C++ build types) and extra jobs (the docs profile's external
  link check).
- Nightly jobs are never required checks: they do not run on PRs, so requiring one blocks
  every merge.

## 4. Check locally

Evidence before claims:

- Parse each workflow (`python -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" FILE`
  or `actionlint` if installed).
- Run the `fast` job's commands exactly as written in `ci.yml` (same flags and target).
- Run each profile's other checks: the "Checks (step 4)" section of its reference file.

Report what passed and what you could not run (no `gh`, no Linux machine for the `.sh`
hooks on a Windows box, ...).

## 5. Commit, then GitHub

Commit only the files you wrote, in one or a few small commits.

- Repo with any commit, even one: on a new branch (`chore/repo-bootstrap`; never on the default branch).
- Repo with no commit yet that you are publishing in this run (R-questions said create and publish):
  the first commit goes on the default branch, before publishing and before protecting
  the branch, since a protected branch refuses direct pushes. Not publishing now: commit on
  a new branch as above.

Then follow [references/github.md](references/github.md): create and publish, open the PR,
protect the branch, set the repo options, first nightly run. Each outward step needs its own
yes from the user in this conversation, because each is visible to others or hard to undo.
If the project's rules say not to push unless asked, ask; don't assume the skill's
invocation is that permission.

If the PR's `fast` check fails, that is a job for `ci-doctor`.

## Profiles

A profile is one language's part of the setup: how to detect it, its questions, its CI
templates and its local checks. This section is the index; add a row here and the files it
points to when a language is added. Rust's workflows sit in `assets/rust/github/`; the other
profiles keep `ci.yml` and `nightly.yml` directly in `assets/<profile>/`.

| Profile | Detect (any of) | Questions | Templates |
|---|---|---|---|
| Rust | `Cargo.toml` | [references/rust.md](references/rust.md) | `assets/rust/` |
| Python | `pyproject.toml`, `requirements*.txt`, `setup.py`, `Pipfile`, `uv.lock` | [references/python.md](references/python.md) | `assets/python/` |
| Node and TypeScript | `package.json` (with `tsconfig.json`: TypeScript steps on) | [references/node.md](references/node.md) | `assets/node/` |
| C++ | `CMakeLists.txt` | [references/cpp.md](references/cpp.md) | `assets/cpp/` |
| Docs and plugin | a `.claude-plugin/` folder, or mostly Markdown and none of the manifests above | [references/docs.md](references/docs.md) | `assets/docs/` |

**Detection.** Look for the manifests at the repo root first, then one or two levels down
(`crates/*/`, `web/`, `python/`, a `CMakeLists.txt` in `src/`). The fine print:

- A manifest that only configures tooling for another language's repo (a `package.json` for
  commit hooks in a Rust crate, a `pyproject.toml` that holds only ruff settings) does not
  make a profile: ask before adding it.
- The docs profile is the main one when no code manifest exists. A `.claude-plugin/` folder
  always adds it, next to any code profile. In a code repo with a `docs/` folder, offer it
  as an extra and recommend no unless the Markdown matters (published docs, skill files).

Only Rust has local hooks, a dev profile, a size budget and CPU limits; the other profiles are CI only
(plus an optional pre-commit hook), so their `local` scope is almost empty.

**Several profiles, or no match (Go, Java, .NET, Make-only, ...):** read
[references/several-languages.md](references/several-languages.md) before the grill. It keeps
one `fast` required check across languages.

## Finish

Tell the user, in a few lines: what was set up (and what was already there and left alone),
what was checked and how, what is still theirs to do (run `git config core.hooksPath
.githooks` in other clones, install `cargo-sweep` on other machines, a plan upgrade for
required checks on a private repo), and the PR or repo link.
