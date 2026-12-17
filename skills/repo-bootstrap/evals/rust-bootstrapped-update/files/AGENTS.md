# tally: rules for agents

Word counting library.

- Commit in small steps, on a branch; never directly on `main`.
- Don't push unless the user asks.

## Where things live

| Path | What |
|---|---|
| `src/lib.rs` | The library |
| `.github/workflows/ci.yml` | CI: the `fast` check on every PR (the only required check) |
| `.github/workflows/nightly.yml` | Nightly: full test suite on Windows and Linux, also by hand (`gh workflow run nightly.yml`) |
| `.claude/hooks/` | Trims `target/` to 6 GB at session start; runs rustfmt on edited `.rs` files |
| `.githooks/pre-commit` | `cargo fmt --check` (enable per clone: `git config core.hooksPath .githooks`) |
