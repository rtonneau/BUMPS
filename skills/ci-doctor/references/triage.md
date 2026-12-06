# Triage reference

Log patterns for each failure class, then fix recipes per ecosystem. Patterns are
substrings to look for in `gh run view <id> --log-failed`. Always check the command in the
failing step (the workflow file is the truth) before running a recipe, and prefer the
project's own wrapper (`make lint`, `just check`, `npm run lint`, `xtask`) over the raw tool
when the workflow uses one.

Contents: Classes and log patterns (Flaky · Lint / format · Test · Toolchain / environment) ·
Fix recipes (Rust · Python · Node / TypeScript · C++ / CMake · Docs repos)

## Classes and log patterns

### Flaky (re-run the failed jobs once)

Runner or infrastructure:

- `The hosted runner lost communication with the server`
- `The runner has received a shutdown signal` / `The operation was canceled`
- `The job running on runner ... has exceeded the maximum execution time` with no sign of a
  hang in your own code (a hang in a test is a real failure)
- `No space left on device` on a hosted runner (re-run once; if it repeats, it is
  environment: clean caches or build artifacts in the workflow)
- `Failed to restore cache`, `Unable to download artifact`, `Failed to CreateArtifact`

Network and registries:

- `ECONNRESET`, `ETIMEDOUT`, `EAI_AGAIN`, `ENOTFOUND`, `socket hang up`, `ERR_SOCKET_TIMEOUT`
- `Could not resolve host`, `Connection timed out`, `TLS handshake timeout`, `fatal: unable to access`
- `HTTP 502`, `503 Service Unavailable`, `504 Gateway Time-out`
- `rate limit exceeded`, `429 Too Many Requests`, Docker Hub `toomanyrequests`
- Rust: `spurious network error`, `failed to download from`, `Couldn't resolve host`
- Python: `ReadTimeoutError`, `Connection broken`, `Could not fetch URL`
- Node: `npm ERR! network`, `npm error code ECONNRESET`, `fetch failed`

Not by itself a flaky signal: a test that fails on code the PR touched; a timeout in the
project's own test; a failure that has the same message on the base branch. A test that
fails intermittently with no network cause (ordering, time, ports, randomness) is flaky in
the project sense: re-run once like the others, but report it by name so the user can have
it fixed properly.

### Lint / format

- Formatter diffs: `Diff in <file>` (rustfmt), `would reformat` / `would be reformatted`
  (black, ruff format), `Code style issues found in` (prettier), `clang-format ... error:
  code should be clang-formatted`, `[warning] ... File is not formatted`
- Linter findings: `error: ... (clippy::`, `warning: ... generated N warnings` with
  `-D warnings`, ruff `E501`/`F401`-style codes, `eslint` lines ending `error  rule-name`,
  `clang-tidy` `warning: ... [bugprone-`, `markdownlint` `MD0nn`
- Type checkers: `error[E0...]` (rustc), `error: ... [assignment]` (mypy), `error TS2322`
  (tsc), `Found N errors in M files`
- Link and spelling: `[404]`, `[ERR]` (lychee), `broken link`, `codespell`, `typos`
- Pre-commit: `Failed` under a hook name, `files were modified by this hook`

### Test

- Rust: `test result: FAILED`, `panicked at`, `thread '...' panicked`, `assertion `left == right` failed`
- Python: `FAILED tests/...::test_x`, `AssertionError`, `E   assert`, `short test summary info`
- Node/TS: `FAIL  src/...`, `Test Suites: N failed`, `AssertionError`, `Expected: ... Received: ...`
- C++: `The following tests FAILED:`, `Failed  ... (Failed)`, `[  FAILED  ]` (GoogleTest),
  `Segmentation fault`, `Sanitizer`, `AddressSanitizer:`
- Snapshot mismatches (`insta`, `jest` snapshot, golden files) are tests: ask before
  updating them.

### Toolchain / environment

- Version: `requires rustc 1.NN`, `error: package ... requires a newer version`,
  `requires-python`, `Unsupported engine`, `The engine "node" is incompatible`,
  `CMake 3.NN or higher is required`, `unrecognized command-line option` after a compiler
  change, a new warning from a newer toolchain under `-D warnings` or `-Werror`
- Lockfile out of sync: `the lock file ... needs to be updated but --locked was passed`,
  `npm ci can only install packages when your package.json and package-lock.json are in sync`,
  `uv.lock is out of date` / `lockfile needs to be updated`, `poetry.lock is not consistent`,
  `pnpm-lock.yaml is not up to date`
- Missing dependency or tool: `ModuleNotFoundError`, `Cannot find module`, `command not found`,
  `could not find ... in registry`, `No matching distribution found`,
  `Could not find a package configuration file provided by "X"`, `Could NOT find X`
- Workflow itself: `Invalid workflow file`, `Unable to resolve action`, `Unexpected value`,
  `Context access might be invalid`, `Resource not accessible by integration` (token
  permissions), an empty secret (`Error: Input required and not supplied`) on a PR from a fork
- Runner: image change (`ubuntu-latest` moved), a preinstalled tool removed

Secrets and permissions are not yours to invent: report which secret or permission is
missing and where it is set.

## Fix recipes

Run the same command locally first; push only when it passes (or say you could not run it).
Keep fixes to what the failed step covers.

### Rust

| Failure | Recipe |
|---|---|
| `cargo fmt --check` | `cargo fmt --all`; review the diff is only whitespace |
| clippy with `-D warnings` | `cargo clippy --all-targets --all-features -- -D warnings`; fix each lint in code. `cargo clippy --fix --allow-dirty` for mechanical ones, then read the diff. An `#[allow(clippy::...)]` needs a question |
| test failure | `cargo test -p <crate> <name> -- --nocapture`; fix the code. Doc tests: `cargo test --doc` |
| `--locked` lockfile error | `cargo update -w` or `cargo check`, then commit `Cargo.lock` |
| MSRV / `requires rustc` | read `rust-version` and the workflow's toolchain; align them, or use an older dependency version (`cargo update -p <crate> --precise <ver>`); changing `rust-version` is a question |
| new toolchain lint (`stable` moved) | fix the new lint in code; do not pin the toolchain without asking |
| `cargo deny` / `cargo audit` | report the advisory; bumping a dependency is fine, adding an ignore is a question |
| Windows-only link or path error | check `cfg(windows)` code, path separators, long paths; reproduce on the matrix leg that failed |

### Python

| Failure | Recipe |
|---|---|
| `ruff check` | `ruff check --fix .`, then fix the rest by hand; read the diff. `# noqa` is a question |
| `ruff format --check` / `black --check` | `ruff format .` / `black .` |
| `mypy` / `pyright` | fix annotations or the code; `# type: ignore` is a question |
| `pytest` failure | `pytest -x -q <path>::<name>`; fix the code. `skip`/`xfail` is a question |
| `ModuleNotFoundError` | add the dependency to the manifest the workflow installs from (`pyproject.toml`, `requirements*.txt`, a CI extra), then regenerate the lock (`uv lock`, `poetry lock`, `pip-compile`) |
| Python version matrix leg fails | check `requires-python` and the syntax or stdlib API used on that version; fix the code or the declared range (range change: ask) |
| lock out of date | `uv lock` / `poetry lock`; commit the lockfile |

### Node / TypeScript

| Failure | Recipe |
|---|---|
| `prettier --check` | `npx prettier --write <files listed>`; the diff must be only formatting |
| `eslint` | `npx eslint --fix .`, then by hand; rule disables are a question |
| `tsc` | fix types in code; `@ts-ignore` and `any` casts are a question |
| jest / vitest failure | run the single file with the package's test script; fix the code. Snapshot updates, `it.skip`, longer timeouts: ask |
| `npm ci` out of sync | `npm install` with the same npm major as CI, commit `package-lock.json` (likewise `pnpm install`, `yarn install`) |
| `engines` / Node version | align `.nvmrc`, `engines` and the workflow's `node-version`; a major bump is a question |
| `Cannot find module` | add the missing dependency (`dependencies` vs `devDependencies` matters for the build step) |

### C++ / CMake

| Failure | Recipe |
|---|---|
| `clang-format` check | `clang-format -i <files listed>` with the repo's `.clang-format`; diff must be formatting only. Use the CI's clang-format major version when it differs (output changes between majors) |
| compile error | read the first `error:`; fix the code. A newer compiler often needs a missing include (`<cstdint>`, `<cstring>`, `<algorithm>`) or fails on a new warning under `-Werror` |
| `undefined reference` / `LNK2019` | a source file missing from `CMakeLists.txt`, a library not in `target_link_libraries`, or a declaration without definition |
| `Could not find a package configuration file` | the dependency's `<Pkg>_DIR` / `CMAKE_PREFIX_PATH`, `find_package` name, or the vcpkg manifest and baseline; fix the workflow's configure step or `vcpkg.json`. Never hardcode a local path |
| `CMake Error: ... minimum required` | raise `cmake_minimum_required` only if the workflow's CMake supports it; otherwise update the workflow's CMake |
| `ctest` failure | `ctest --output-on-failure -R <name>`; fix the code. Sanitizer reports are real bugs: fix, don't suppress |
| stale or cached build dir | a failure that disappears with a clean configure: fix the cache key in the workflow, don't delete the cache blindly |

Local reproduction: configure and build in a scratch directory outside the source tree
(`cmake -S . -B <scratch>/build ...`), never in-source.

### Docs repos

| Failure | Recipe |
|---|---|
| `markdownlint` | fix the named rule at the named line (`MD0nn`); config changes are a question |
| `prettier --check` on `.md` | `npx prettier --write <files>` |
| link checker `[404]` | fix or remove the dead link; for a page that moved, follow the redirect to the new URL. `[429]`, `[TIMEOUT]`, `[ERR]` on a third-party site is flaky: re-run once. Adding the URL to an ignore list is a question |
| spelling (`codespell`, `typos`) | fix the typo; for a real term (a name, a product) add it to the project's own dictionary file, and mention it |
| `mkdocs build --strict` / `sphinx -W` | fix the warning: missing nav entry, bad cross-reference, unresolved include, broken anchor |
| site build (Hugo, Jekyll, Docusaurus) | read the first error: front-matter YAML, missing partial, a tag or shortcode typo |
| generated docs out of date (`git diff --exit-code` after a doc build) | run the generator, commit its output |
