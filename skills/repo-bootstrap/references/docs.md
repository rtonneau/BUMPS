# Docs and plugin profile: the decisions

The docs part of the grill, after the repo-level decisions in [decisions.md](decisions.md).
One entry per decision, in the order to ask them. For each: what to look at in the survey,
the recommendation rule, and the trade-off to say in one line when asking. Skip a decision
when the survey already settles it (say so in the summary instead), and skip a whole group
the user left out of scope. Templates: `assets/docs/ci.yml`, `assets/docs/nightly.yml`,
`assets/docs/markdownlint-cli2.jsonc` (goes to `.markdownlint-cli2.jsonc`).

This profile covers repos whose product is Markdown: documentation, notes, and Claude
plugin or skills repos (a `.claude-plugin/` folder, `skills/*/SKILL.md`), like this one.

## Detect and survey

- Detect: no code manifest (`Cargo.toml`, `pyproject.toml`, `package.json`,
  `CMakeLists.txt`) and mostly `*.md` files; or a `.claude-plugin/` folder
  (`plugin.json`, `marketplace.json`), `skills/`, `commands/`, `agents/`. A plugin repo that
  also ships scripts in another language has several profiles: see
  [several-languages.md](several-languages.md).
- Markdown: how many files, any `.markdownlint*` or `.markdownlint-cli2.*` config,
  `.vale.ini`, `cspell.json`, a docs site generator (`mkdocs.yml`, `docusaurus.config.*`,
  `book.toml`): a site generator wants its own build step as a nightly extra.
- Plugin: `.claude-plugin/plugin.json` and `marketplace.json` parse, each `skills/*/SKILL.md`
  has front matter with `name` and `description`.
- Markdown that is not documentation: generated or session files (`.work/`, `.scratch/`,
  `node_modules/`, `CHANGELOG.md` written by a release tool). They go in the lint `ignores`.
- Links: relative links between files and anchors, external URLs, badges, links that need a
  login (private repos, intranets).
- Tools on this machine: `command -v npx markdownlint-cli2 lychee`. Neither is required.

## A. Fast CI (`ci.yml`, runs on every PR)

**A1. Markdown lint rules.** Recommend the permissive config in
`assets/docs/markdownlint-cli2.jsonc` (default rules, line length, inline HTML and
first-heading rules off) and run the linter locally before committing it: fix what is
trivial, add what is deliberate to the config, and tell the user the count of each. A repo
that already has a markdownlint config keeps it (*from the repo*). Trade-off: strict rules
catch more, a first run that fails on every old file gets the job ignored.

**A2. Link check scope.** Recommend local links only (`--offline`) in `fast`: relative
paths and `#anchors` (`--include-fragments`) are deterministic; external URLs make a PR red when a site is down.
External links are checked in nightly. lychee does not read the markdownlint
`ignores`: pass `--exclude-path '<regex>'` for Markdown that is not documentation (this
repo's `.work/` session files, say). A repo with no links at all passes (`failIfEmpty:
false`); keep the step, it costs seconds.

**A3. Plugin checks.** Only when `.claude-plugin/` exists: the two node steps (manifests
parse as JSON, each `SKILL.md` has `name` and `description` in its front matter). Delete
them otherwise. Offer more only on request (a stricter `plugin.json` schema check).

**A4. Paths.** `globs` defaults to every `.md`. Narrow it (`docs/**/*.md`, `*.md`) when
generated Markdown lives elsewhere; prefer an `ignores` entry in the config so local runs
and CI agree.

**A5. Draft PRs.** Recommend skipping drafts (already in the template). Only ask if the user
mentioned drafts.

## B. Nightly CI (`nightly.yml`)

**B1. OS matrix.** Recommend `[ubuntu-latest, windows-latest]` when the docs or skill files
are read or installed on Windows (a plugin repo usually is): the Windows run covers lint
under CRLF checkouts and the plugin checks. Links are not part of the matrix (lychee-action
is Linux-only): local links, including ones that only work on case-insensitive file systems,
are checked in `fast` on Linux. Docs read in one place only: one entry, no matrix noise. Add `macos-latest` only for a public repo that
ships for macOS.

**B2. External links.** The `links` job checks every URL once a night on Linux. Recommend
keeping it, with `--max-retries 2`, and adding `--exclude '<regex>'` per site that blocks
bots or needs a login (ask the user which ones appeared). A GitHub token raises
the rate limit for `github.com` links: add `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}`
to the step's `env` for a repo with many of them.

**B3. Extras.** Multi-select: spell check (cspell, noisy on technical text), prose lint
(Vale), a site build (`mkdocs build --strict`), a check that the README's tables match the
files on disk. Recommend none by default.

**B4. Time and failure notice.** Default `0 2 * * *` (02:00 UTC); weekly (`0 2 * * 1`) is
enough for a docs repo that changes rarely. Solo repo: nothing more. Team repo: the
`report-failure` job in the template.

## C. Local

None needed. Optional: a pre-commit hook running `markdownlint-cli2` on staged files, only if
the user commits from the command line often.

## E. GitHub

As in [github.md](github.md): the required context is `fast`, never a nightly job, and
never the `links` job (flaky by nature); first nightly run: `gh workflow run nightly.yml`.

## Checks (step 4)

Run what you can locally: `npx --yes markdownlint-cli2 "**/*.md"` (network needed on the
first run), `lychee --offline "**/*.md"` if installed, and the two `node -e` plugin steps
exactly as written in `ci.yml`. Report what you could not run (no `npx`, no `lychee`, no
network). The action pins in the workflow (`@v25`, `@v2`) are not checked by this: say so.
