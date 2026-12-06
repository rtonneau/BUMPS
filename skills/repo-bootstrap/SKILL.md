---
name: repo-bootstrap
description: "Set up a GitHub repo, new or existing, in one short round of questions: create and publish it (gh repo create, visibility), protect the default branch with the fast CI check required, delete branches on merge, write or update CLAUDE.md and AGENTS.md, and add CI as a fast PR check on Linux plus a nightly Windows and Linux matrix. Profiles: Rust, Python, Node and TypeScript, C++ with CMake, Markdown or Claude plugin repos; several can apply. Rust also gets a dev profile and hooks (cargo sweep, rustfmt, pre-commit). Retunes a repo that has some of this: proposes only what is missing, never overwrites. Use when the user starts a project and wants it on GitHub with protection, agent docs and CI, asks to set up or split CI into fast and nightly, complains that target/ is huge, wants fmt and clippy before commits, or says /repo-bootstrap. Not for fixing one failing CI run (use ci-doctor), not for GitLab or other CI systems."
argument-hint: "[repo | ci | local | all]"
---

# repo-bootstrap

Sets up one GitHub repo, from nothing or from half-done, with:

- **The repo itself.** Created and published with the chosen visibility; the default branch
  protected with the `fast` check required; merged branches deleted automatically;
  `AGENTS.md` and `CLAUDE.md` created or brought up to date.
- **CI in two pieces, for every language.** `ci.yml` runs a `fast` job on Linux on every PR
  and push to the default branch; it is the only required check. `nightly.yml` runs the heavy
  work on a schedule and by hand, on a Windows and Linux matrix.
- **Local hooks** (per profile). For Rust: a smaller dev profile, a SessionStart hook that
  trims `target/` with `cargo sweep`, a PostToolUse hook that runs rustfmt on `.rs` files
  Claude edits, and a tracked git pre-commit hook.

The defaults are a starting point, not the answer. Every repo differs (one platform or
three, a two-second test suite or a ten-minute one, solo or team), so one short round of
questions settles each choice before any file is written. The repo may already have part of
this setup: then you retune it, see [references/retune.md](references/retune.md).

The argument limits the scope: `repo` (GitHub settings and agent docs), `ci` (the two
workflows), `local` (hooks, dev profile), `all` (default).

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
user wants to change.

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
| the profile's `ci.yml` | `.github/workflows/ci.yml` | The CI shape below. Split an old all-in-one `ci.yml`: keep `fast` here, move its heavy jobs to nightly, don't drop them. Several profiles: see [Several languages](#several-languages). |
| the profile's `nightly.yml` | `.github/workflows/nightly.yml` | One `full` job on the OS matrix, plus the extras chosen in the grill. Several profiles: one `full-<lang>` job each. |
| `assets/agent-docs/AGENTS.md` | `AGENTS.md` (and `CLAUDE.md`) | Per [references/agent-docs.md](references/agent-docs.md): create what is missing, update what exists. |
| the profile's hook assets | `.claude/hooks/`, `.githooks/` | See the profile. |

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
- Run the profile's other checks: Rust, the list in its [Rust](#rust) section; every other
  profile, the "Checks (step 4)" section of its reference file.

Report what passed and what you could not run (no `gh`, no Linux machine for the `.sh`
hooks on a Windows box, ...).

## 5. Commit, then GitHub

Commit only the files you wrote, in one or a few small commits.

- Repo with history: on a new branch (`chore/repo-bootstrap`; never on the default branch).
- Empty repo that you are publishing in this run (R-questions said create and publish):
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
- No match (Go, Java, .NET, Make-only, ...): see [Other languages](#other-languages).

Only Rust has local hooks, a dev profile and a size budget; the other profiles are CI only
(plus an optional pre-commit hook), so their `local` scope is almost empty.

### Rust

Survey, on top of step 1:

- `Cargo.toml`: workspace members and `default-members`, edition, `rust-version`,
  `[features]`, existing `[profile.*]`. Library or binary crates.
- Platform: `cfg(windows)`/`cfg(unix)`, Windows-only deps, `.cargo/config.toml`
  (`build.target`, `target-dir`), `rust-toolchain.toml`.
- Sizes and timings: `du -sm target`; time `cargo test --lib` and `cargo test` if the user
  is fine waiting (say how long a cold build may take first).
- Tools: `command -v cargo-sweep rustfmt gh`.

Templates (fill the placeholders from the decisions):

| Template | Goes to | Notes |
|---|---|---|
| `assets/rust/github/ci.yml` | `.github/workflows/ci.yml` | The `fast` job: fmt, clippy, tests. |
| `assets/rust/github/nightly.yml` | `.github/workflows/nightly.yml` | One `full` job plus the extras chosen in B2. |
| `assets/rust/hooks/trim-target.sh` or `.ps1` | `.claude/hooks/` | Per D1. Commit `.sh` with mode 100755 (`git update-index --chmod=+x`). |
| `assets/rust/hooks/rustfmt-edit.sh` or `.ps1` | `.claude/hooks/` | `__EDITION__` from `Cargo.toml`. |
| `assets/rust/hooks/settings.json` | `.claude/settings.json` | **Merge** into an existing file: keep every other key and hook. Drop the entries the user declined. PowerShell scripts: see D1 for the command. |
| `assets/rust/hooks/pre-commit` | `.githooks/pre-commit` | Mode 100755. Then `git config core.hooksPath .githooks` (local config, so tell the user each clone needs it once). |
| (none) | `Cargo.toml` `[profile.dev]` | Per C1, with a one-line comment on why and how to get full debug info back. |

Rust checks, on top of step 4:

- Run the trim hook twice: with `TARGET_LIMIT_MB` far above the current size (it must print
  nothing and exit 0), then, if the user agrees to lose part of the build cache, with the
  real budget.
- Feed the rustfmt hook a sample JSON on stdin (`{"tool_input":{"file_path":"<a .rs
  file>"}}`) and check it exits 0 and leaves a formatted file formatted.
- Run the pre-commit hook once (`.githooks/pre-commit`).
- If you changed the dev profile, rebuild and run the tests: they must still pass.

### Other languages

No profile is bundled for the language (Go, Java, .NET, Make-only, ...). Do the repo-level
steps (settings, agent docs), then offer a `fast` and `nightly` pair that follows
[the CI shape](#the-ci-shape), built from the repo's own build and test commands (start from
the closest bundled `ci.yml`), and say plainly that it is not a tested template. A repo with
a bundled language plus an unsupported one: the bundled profile for its part, the repo's own
commands as extra steps of the same `fast` job.

### Several languages

A repo with more than one profile still gets one `ci.yml` and one `nightly.yml`, and **one
required check, `fast`**. The rule:

- **`ci.yml`: one `fast` job with the steps of every profile, one after the other**, cheapest
  first (docs lint, format and lint, then build and tests). One job means one runner start,
  one name to require and a protection rule that never changes when a language is added or
  removed. Put each step's `working-directory:` when its language lives in a subfolder; move
  workflow-wide `env:` (Rust's `RUSTFLAGS`) onto the steps that need it, so it does not leak
  into the other languages. Take the `fast` job's setup steps from each template once.
- When one language needs another runner, or the combined job exceeds ~5 minutes (say it
  with the numbers), split into one job per language (`fast-rust`, `fast-node`, ...) plus
  an aggregator that is the only required check, and keep its `name:` as `fast`:

  ```yaml
  fast:
    name: fast
    needs: [fast-rust, fast-node]
    if: always() && github.event.pull_request.draft != true
    runs-on: ubuntu-latest
    steps:
      - if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1
  ```

- **`nightly.yml`: one job per language**, `full-rust`, `full-python`, ... each on its own
  `matrix.os` (a language may keep one OS while another runs two). Jobs share the triggers,
  the cron and the optional `report-failure` job (list every `full-*` in its `needs`).
- Ask the grill questions once per profile, but each repo-level and shared question once
  (draft PRs, cron time, failure notice, default branch).
- Retuning: add the new language's steps to the existing `fast` and its job to nightly,
  keep what is there (see [references/retune.md](references/retune.md)).

## Finish

Tell the user, in a few lines: what was set up (and what was already there and left alone),
what was checked and how, what is still theirs to do (run `git config core.hooksPath
.githooks` in other clones, install `cargo-sweep` on other machines, a plan upgrade for
required checks on a private repo), and the PR or repo link.
