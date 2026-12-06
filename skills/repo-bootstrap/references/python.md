# Python profile: the decisions

The Python part of the grill, after the repo-level decisions in [decisions.md](decisions.md).
One entry per decision, in the order to ask them. For each: what to look at in the survey,
the recommendation rule, and the trade-off to say in one line when asking. Skip a decision
when the survey already settles it (say so in the summary instead), and skip a whole group
the user left out of scope. Templates: `assets/python/ci.yml`, `assets/python/nightly.yml`.

## Detect and survey

- Detect: `pyproject.toml`, `requirements*.txt`, `setup.py`, `setup.cfg`, `Pipfile`, `uv.lock`,
  `poetry.lock`. A `pyproject.toml` that only holds tool config (ruff, black) counts
  only when the repo has `*.py` sources; otherwise ask, as in SKILL.md's detection rules.
  Next to those: a `pyproject.toml` next to `Cargo.toml` is usually maturin
  or PyO3 glue: say it is a Rust and Python repo (see [several-languages.md](several-languages.md)).
- Manager: `uv.lock` or `[tool.uv]` means uv; `poetry.lock` means Poetry (keep it: replace
  the install step with `pipx install poetry` and `poetry install`); only `requirements.txt`
  means pip.
- Versions: `requires-python`, `.python-version`, classifiers, `tox.ini`/`noxfile.py` matrix.
- Dev tools: are ruff and pytest declared as dependencies? Look in `[dependency-groups] dev`
  (uv installs that group by default), `[project.optional-dependencies]` (an extra such as
  `dev` or `test`), `requirements-dev.txt`. The `fast` job runs `uv run ruff` and
  `uv run pytest`, which fail with "command not found" when they are not installed.
- Tools: `[tool.ruff]` or `ruff.toml`, `[tool.pytest.ini_options]`/`pytest.ini`, `mypy`/
  `pyright` config, `conftest.py` markers (`slow`, `integration`), `pre-commit` config.
- Sizes and timings: the test count (`pytest --collect-only -q | tail -1`), and the time of
  `pytest -x -q` if the user is fine waiting.
- Platform: `sys.platform`/`os.name` branches, `pywin32`, `fcntl`, native extensions.
- Tools on this machine: `command -v uv ruff pytest`.

## A. Fast CI (`ci.yml`, runs on every PR)

**A1. Installer.** Recommend uv when `uv.lock` exists, or when the repo has no lock and the
user has no preference (one action, built-in cache, honours `requires-python`). Keep pip with
`actions/setup-python` for a plain `requirements.txt` repo that nobody wants to migrate; keep
Poetry for a `poetry.lock` repo. Trade-off: uv is fastest, pip needs nothing the repo lacks.
Without a `uv.lock`, drop `--locked` from `uv sync`.

**A2. Python version.** With uv, no version is set: uv reads `.python-version` or
`requires-python`. With pip, recommend the version in `.python-version`, else the newest one
inside `requires-python`.

**A3. Lint and format.** Recommend ruff, installed with the project: if the survey finds
ruff or pytest missing from the dev dependencies, propose `uv add --dev ruff pytest` (it
edits `pyproject.toml` and `uv.lock`, so ask first), or `uvx ruff` for the format and lint
steps if the user would rather not touch the project. With pip, add the dev requirements to
the install step (`-r requirements-dev.txt` or the `dev` extra). Commands: `ruff format --check .` and `ruff check .`. If the
repo uses black, flake8 or isort instead, keep them (a repo that deliberately differs: record
it as *(from the repo)*) and offer ruff as a later swap. If there is no `[tool.ruff]` section
yet, ruff runs on its defaults; ask only whether to add a config. Type check (mypy, pyright)
only when the repo already configures one; a first run on untyped code is a wall of errors.

**A4. Test scope in `fast`.** pytest needs the same dev-dependency check as A3. Look at the time of `pytest` and at markers. Recommend the
whole suite when it takes under ~2 minutes; otherwise `-m "not slow"`, a `tests/unit`
directory, or `-x --maxfail=5`. A fast job that skips integration tests catches less for
little gain when the suite is quick.

**A5. Draft PRs.** Recommend skipping drafts (`if: draft == false` plus the
`ready_for_review` trigger already in the template). Only ask if the user mentioned drafts.

## B. Nightly CI (`nightly.yml`)

**B1. OS matrix.** Pure Python: recommend `[ubuntu-latest, windows-latest]`; add
`macos-latest` only when the repo ships for macOS or is public (10x minutes on private
repos). Code that only runs on one OS (`fcntl`, `pywin32`): keep that OS only.

**B2. Python versions.** Recommend the lowest and the highest version in `requires-python`
(or the classifiers), as the `python-version` matrix. Library: test every supported minor
instead when the suite is fast. Application: only the version it deploys on.

**B3. What nightly runs.** Default: the whole `pytest` suite, no marker filter. Ask which
extras to add (multi-select): `uv build` (the package builds), dependency audit
(`pip-audit`), a run against the newest dependency versions (`uv sync --upgrade` without
`--locked`), docs build. Recommend the build for libraries, the audit for deployed apps,
nothing else without a reason in the repo.

**B4. Time and failure notice.** Default `0 2 * * *` (02:00 UTC); GitHub may delay scheduled
runs and disables schedules after 60 days without activity (public repos). Solo repo:
nothing more. Team repo: the `report-failure` job in the template.

## C. Local

No dev profile or build-size step for Python. Optional: a git pre-commit hook running
`ruff format --check` and `ruff check` (recommend it only if the user commits often from
the command line; CI already runs both). If `.pre-commit-config.yaml` exists, add ruff there
instead of a second system.

## E. GitHub

Same as the repo-level steps in [github.md](github.md): the required context is the `fast`
job's `name:` (`fast`), never a nightly job; the first nightly run is
`gh workflow run nightly.yml`.

## Checks (step 4)

Run the `fast` steps locally in the same order: `uv sync --locked`, `uv run ruff format
--check .`, `uv run ruff check .`, `uv run pytest <scope>`. A repo with failures already on
the default branch makes the first `fast` run red: report them, and let the user choose
between fixing, narrowing the scope or a baseline (`ruff check --add-noqa`), instead of
loosening a rule yourself.
