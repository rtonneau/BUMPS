# Several languages, or none bundled

Read when the survey finds more than one profile, or a language with no bundled profile.
Both cases keep [the CI shape](../SKILL.md#the-ci-shape).

## Several languages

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
  keep what is there (see [retune.md](retune.md)).

## Other languages

No profile is bundled for the language (Go, Java, .NET, Make-only, ...). Do the repo-level
steps (settings, agent docs), then offer a `fast` and `nightly` pair that follows the CI
shape, built from the repo's own build and test commands (start from the closest bundled
`ci.yml`), and say plainly that it is not a tested template. A repo with a bundled language
plus an unsupported one: the bundled profile for its part, the repo's own commands as extra
steps of the same `fast` job.
