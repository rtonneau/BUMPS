# Rust profile: the decisions

The Rust part of the grill, after the repo-level decisions in [decisions.md](decisions.md).
One entry per decision, in the order to ask them. For each: what to look at in the survey,
the recommendation rule, and the trade-off to say in one line when asking. Skip a decision
when the survey already settles it (say so in the summary instead), and skip a whole group
the user left out of scope. Templates: `assets/rust/github/` (workflows) and
`assets/rust/hooks/`.

Contents: Detect and survey · Templates · A. Fast CI · B. Nightly CI · C. Local: build size ·
D. Local: hooks · E. GitHub · Checks (step 4)

## Detect and survey

On top of SKILL.md step 1:

- `Cargo.toml`: workspace members and `default-members`, edition, `rust-version`,
  `[features]`, existing `[profile.*]`. Library or binary crates.
- Platform: `cfg(windows)`/`cfg(unix)`, Windows-only deps, `.cargo/config.toml`
  (`build.target`, `target-dir`), `rust-toolchain.toml`.
- Sizes and timings: `du -sm target`; time `cargo test --lib` and `cargo test` if the user
  is fine waiting (say how long a cold build may take first).
- Tools: `command -v cargo-sweep rustfmt gh`.

## Templates

Fill the placeholders from the decisions below:

| Template | Goes to | Notes |
|---|---|---|
| `assets/rust/github/ci.yml` | `.github/workflows/ci.yml` | The `fast` job: fmt, clippy, tests. |
| `assets/rust/github/nightly.yml` | `.github/workflows/nightly.yml` | One `full` job plus the extras chosen in B2. |
| `assets/rust/hooks/trim-target.sh` or `.ps1` | `.claude/hooks/` | Per D1. Commit `.sh` with mode 100755 (`git update-index --chmod=+x`). |
| `assets/rust/hooks/rustfmt-edit.sh` or `.ps1` | `.claude/hooks/` | `__EDITION__` from `Cargo.toml`. |
| `assets/rust/hooks/settings.json` | `.claude/settings.json` | **Merge** into an existing file: keep every other key and hook. Drop the entries the user declined. PowerShell scripts: see D1 for the command. |
| `assets/rust/hooks/pre-commit` | `.githooks/pre-commit` | Mode 100755. Then `git config core.hooksPath .githooks` (local config, so tell the user each clone needs it once). |
| (none) | `Cargo.toml` `[profile.dev]` | Per C1, with a one-line comment on why and how to get full debug info back. |

## A. Fast CI (`ci.yml`, runs on every PR)

**A1. Runner for the `fast` job.**
- Look at: `cfg(windows)` / `cfg(unix)` code, `windows`/`windows-sys`/`winapi` deps without a
  non-Windows path, `build.target` in `.cargo/config.toml`, project docs that say "Windows only".
- Recommend `ubuntu-latest` for portable code (fastest, cheapest minutes, 1x billing on private
  repos). Recommend the one OS the product needs when it is single-platform (`windows-latest`
  bills 2x and `macos-latest` 10x on private repos).

**A2. Target flag.** Only if the project pins a target (`.cargo/config.toml` `build.target`,
docs, a `rust-toolchain.toml` `targets` list). Recommend passing `--target <triple>` to
clippy and test, and installing it with `targets:` in the toolchain step, so CI checks the
same build the product ships.

**A3. Test scope in `fast`.**
- Look at: time `cargo test --lib` and `cargo test` locally (cold numbers are fine; say what
  you measured). Count integration tests (`tests/`), doc tests, slow or ignored tests.
- Options: `--lib` (unit tests only), `--workspace` without `--all-features`, or plain
  `cargo test` (default members).
- Recommend `--lib` when the full suite takes more than ~2 minutes locally or needs
  something CI lacks; recommend the full `cargo test` when it is quick: a fast job that skips
  integration tests catches less for little gain. Note `--lib` errors on a package with no
  library target if that package is selected alone (`-p`); on a workspace it is fine.

**A4. Draft PRs.** Recommend skipping drafts (`if: draft == false` plus the
`ready_for_review` trigger already in the template). Only ask if the user mentioned drafts.

**A5. Toolchain.** If `rust-toolchain.toml` exists, the pinned toolchain wins over the
`@stable` the action installs (rustup reads the file). Say so; recommend keeping the file as
the single source. If no file: recommend `stable`. Offer an MSRV job (A9) only if
`rust-version` is set in `Cargo.toml` or the crate is published.

## B. Nightly CI (`nightly.yml`)

**B1. OS matrix.** Portable code: recommend `[ubuntu-latest, windows-latest]` (the nightly
shape for every profile); add `macos-latest` only when the repo ships for macOS or is public
(10x minutes on private repos). Single-platform code: one OS, no matrix noise (keep the
`matrix` with one entry or drop it).

**B2. What nightly runs.** Defaults: `cargo test --workspace --all-features`. Ask which of
these extras to add (multi-select): release build, `cargo doc` with warnings as errors,
non-default workspace members or other targets (harnesses, wasm, i686), `cargo-deny`/`cargo
audit` (supply chain), MSRV build. Recommend release build for apps, docs for libraries;
everything else only when there is a reason in the repo.
- `--all-features` breaks when features are mutually exclusive: check the `[features]`
  tables; if two exclude each other, recommend testing each feature set separately.

**B3. Time.** Default `0 2 * * *` (02:00 UTC). Ask only if the user cares (time zone,
shared runners). GitHub may delay scheduled runs at busy times and disables schedules after
60 days without repo activity (public repos).

**B4. Failure notice.** GitHub emails the person who last changed the cron line. Solo repo:
recommend nothing more. Team or shared repo: recommend the `report-failure` job in the
template (opens an issue on a failed scheduled run), or a Slack step if they use Slack.

## C. Local: build size

**C1. Dev-profile debug info.** Options: `"line-tables-only"` (file:line in panics and
backtraces; debuggers lose variables), `0`/`false` (smallest, no line info), keep full.
Recommend `"line-tables-only"`; the user can get full info for one session with
`CARGO_PROFILE_DEV_DEBUG=full`. If `[profile.dev]` already sets `debug`, show it and ask
whether to keep it. On Linux/macOS, `split-debuginfo = "unpacked"` also helps; MSVC already
writes `.pdb` files, so skip it there.

**C2. Size budget for `target/`.** Measure the current size (`du -sm target`). Rule of
thumb from the user: if a cold build takes a few minutes, 5-10 GB is reasonable. Recommend
10 GB (`10240`) for a mid-size workspace, 5 GB for a single small crate.

**C3. cargo-sweep.** Check `command -v cargo-sweep`. If missing, ask before running
`cargo install cargo-sweep`: it is a user-wide tool, not a repo change. Without it the hook
falls back to `cargo clean`, which throws away the warm build.

**C4. Shared `target-dir`.** Several projects sharing one `target-dir` in
`~/.cargo/config.toml` share compiled dependencies. It is a user-wide change; this skill
sets up one repo, so recommend no and mention it only if the user asked about disk use
across projects.

## D. Local: hooks

**D1. Hook language for Claude hooks.** Claude Code runs hook commands through bash (Git
Bash on Windows), so `bash ".../x.sh"` works on Windows and Linux from one committed
`.claude/settings.json`. Recommend bash scripts for any repo that may be cloned on
Linux/macOS. For a Windows-only repo, PowerShell scripts are fine if the user prefers them
(command: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$CLAUDE_PROJECT_DIR/..."`).

**D2. target/ trim hook (SessionStart).** Recommend yes when C2 is set. Matcher `startup`
only: not on resume or after compaction, so it never runs mid-task.

**D3. rustfmt-on-edit hook (PostToolUse).** Formats each `.rs` file Claude writes, so diffs
stay clean and the pre-commit check never trips on Claude's edits. Recommend yes. The
edition comes from `Cargo.toml` (`[workspace.package] edition` or the package's); if a
`rustfmt.toml` sets `edition`, rustfmt uses that and the flag only has to agree.

**D4. Git pre-commit hook.** Options: fmt check only, fmt + clippy, none. Recommend fmt
only: it takes a second, while clippy on a workspace can take a minute per commit and CI
already runs it. Stored in `.githooks/pre-commit`, enabled per clone with
`git config core.hooksPath .githooks`. If `core.hooksPath` is already set or `.husky/`,
`lefthook.yml` or `.pre-commit-config.yaml` exist, add to that system instead of replacing
it, and ask.

## E. GitHub

The required check, merge and first nightly run follow the repo-level steps in
[github.md](github.md). Rust specifics: the required context is the `fast` job's `name:`
(`fast`), never a nightly job, and the first nightly run is `gh workflow run nightly.yml`.

## Checks (step 4)

On top of SKILL.md step 4:

- Run the trim hook twice: with `TARGET_LIMIT_MB` far above the current size (it must print
  nothing and exit 0), then, if the user agrees to lose part of the build cache, with the
  real budget.
- Feed the rustfmt hook a sample JSON on stdin (`{"tool_input":{"file_path":"<a .rs
  file>"}}`) and check it exits 0 and leaves a formatted file formatted.
- Run the pre-commit hook once (`.githooks/pre-commit`).
- If you changed the dev profile, rebuild and run the tests: they must still pass.
