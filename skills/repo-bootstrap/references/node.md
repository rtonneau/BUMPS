# Node and TypeScript profile: the decisions

The Node part of the grill, after the repo-level decisions in [decisions.md](decisions.md).
One entry per decision, in the order to ask them. For each: what to look at in the survey,
the recommendation rule, and the trade-off to say in one line when asking. Skip a decision
when the survey already settles it (say so in the summary instead), and skip a whole group
the user left out of scope. Templates: `assets/node/ci.yml`, `assets/node/nightly.yml`.

## Detect and survey

- Detect: `package.json` at the root (or in a subfolder: a monorepo, see
  [several-languages.md](several-languages.md)). A `package.json` that only holds tooling for a repo of another language
  (a docs site, commit hooks) does not make it a Node project: ask.
- Package manager: `package-lock.json` means npm (`npm ci`); `pnpm-lock.yaml` means pnpm,
  `yarn.lock` yarn, `bun.lock` bun. Without any lockfile, `npm ci` fails: recommend
  generating `package-lock.json` first (`npm install`), say it is a repo change, and ask.
- `package.json`: the `scripts` (`lint`, `test`, `build`, `typecheck`), `engines.node`,
  `type`, `workspaces`, test dependencies (`jest`, `vitest`, `mocha`).
- Node version: `.nvmrc`, `.node-version`, `.tool-versions`, `engines.node`.
- TypeScript: `tsconfig.json` (and `tsconfig.*.json` for build or test); `typescript` in
  the dev dependencies.
- Lint and format: `eslint.config.*`/`.eslintrc*`, `.prettierrc*`, `biome.json`.
- Tests: the `test` script, or `*.test.js`/`test/` files with no runner dependency (then
  Node's built-in `node --test`). Time the suite if the user is fine waiting.
- Platform: shell-only scripts in `package.json` (`rm -rf`, `export X=`) that break on
  Windows, native addons (`node-gyp`), path separators.
- Tools on this machine: `command -v node npm`, `node -v`.

## A. Fast CI (`ci.yml`, runs on every PR)

**A1. Node version.** Recommend `node-version-file: .nvmrc` (or `.node-version`) when the
file exists, so CI and the repo agree; else the current LTS, or the lowest `engines.node`
major if the repo supports an older one. Trade-off: the lowest version catches
compatibility breaks, the LTS matches what people run.

**A2. Package manager.** Follow the lockfile. npm: `npm ci`. pnpm: add
`pnpm/action-setup@v6` before `setup-node`, with `cache: pnpm`, and `pnpm install
--frozen-lockfile`. yarn: `corepack enable`, `cache: yarn`, `yarn install --immutable`. Keep
the package manager the repo already uses: switching it is not this skill's job.

**A3. Lint.** Recommend `npm run lint --if-present` (runs the repo's own script, skips when
there is none). With ESLint or Biome configured but no `lint` script, offer to add the
script (a repo change) rather than call the tool by hand in the workflow.

**A4. Typecheck.** Only when `tsconfig.json` exists: `npx tsc --noEmit`. Use the project's
`typecheck` script if there is one (`npm run typecheck`). With project references
(`"references"` in `tsconfig.json`) use `npx tsc -b` instead: `--noEmit` does not combine
with build mode. Delete the step otherwise.

**A5. Tests.** Recommend the repo's own `npm test`: it knows the runner and any build step.
No `test` script and `*.test.js` files exist: `node --test` (Node 20+; it discovers
`*.test.*` and `test/`); give it a path (`node --test test/`) when the layout is odd. Slow
suite (over ~2 minutes): narrow it (a `test:unit` script) and leave the rest to nightly.

**A6. Draft PRs.** Recommend skipping drafts (`if: draft == false` plus the
`ready_for_review` trigger already in the template). Only ask if the user mentioned drafts.

## B. Nightly CI (`nightly.yml`)

**B1. OS matrix.** Portable code: recommend `[ubuntu-latest, windows-latest]`; add
`macos-latest` only when the repo ships for macOS or is public (10x minutes on private
repos). A package whose scripts only work in a POSIX shell: say so, and recommend fixing
them (`cross-env`, Node scripts) or keeping Linux only.

**B2. Node versions.** Recommend the lowest supported major and the current LTS (a CLI or
library). An app that deploys on one version: that version only.

**B3. What nightly runs.** Default: `npm ci`, `npm run build --if-present`, `npm test`
(whole suite). Extras (multi-select): `npm audit`, an end-to-end suite (Playwright),
bundle-size check, a run with the newest dependencies (`npm update` first). Recommend audit
for deployed apps, the others only with a reason in the repo.

**B4. Time and failure notice.** Default `0 2 * * *` (02:00 UTC). Solo repo: nothing more.
Team repo: the `report-failure` job in the template.

## C. Local

Optional: a git pre-commit hook running lint (lint-staged or `npm run lint`). If `.husky/`
or `lefthook.yml` exists, add there instead of a second system.

## E. GitHub

As in [github.md](github.md): the required context is `fast`, never a nightly job; first
nightly run: `gh workflow run nightly.yml`.

## Checks (step 4)

Run the `fast` steps locally in the same order: `npm ci`, `npm run lint --if-present`,
`npx tsc --noEmit` if kept, the test command. A repo that is already red on the default
branch: report the failures and let the user choose between fixing and narrowing the
scope; do not drop a lint rule yourself.
