# __PROJECT__: rules for agents

__ONE_LINE_DESCRIPTION__

- Commit in small steps, on a branch; after the first commit, never directly on the default branch.
- Don't push unless the user asks.
- __PROJECT_RULES__

## Commands

| Task | Command |
|---|---|
| Build | `__BUILD_COMMAND__` |
| Test | `__TEST_COMMAND__` |
| Lint and format | `__LINT_COMMAND__` |

## Where things live

| Path | What |
|---|---|
| `__PATH__` | __WHAT__ |
| `.github/workflows/ci.yml` | CI: the `fast` check on every PR (the only required check) |
| `.github/workflows/nightly.yml` | Nightly: full test suite on Windows and Linux, also by hand (`gh workflow run nightly.yml`) |
