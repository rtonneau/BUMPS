<p align="center">
  <img src="assets/banner.svg" alt="BUMPS: Claude Code skills for software development at the University of Namur" width="100%">
</p>

<p align="center">
  <img alt="Version 0.7.0" src="https://img.shields.io/badge/version-0.7.0-41454F?style=flat-square">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-4EB848?style=flat-square">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-5A6065?style=flat-square">
</p>

**BUMPS**: **BUMP** + **S**kills. It packages [Claude Code](https://claude.com/claude-code) skills for software development as one plugin.

*BUMP* is the [*Bibliothèque Universitaire Moretus Plantin*](https://www.unamur.be/fr/bump), the UNamur university library.

---

## Install

```text
/plugin marketplace add rtonneau/BUMPS
/plugin install bumps@bumps
```

The skills are then available as `bumps:<skill-name>`. To update:

```text
/plugin marketplace update bumps
```

## Skills

| Skill | Use it to |
| --- | --- |
| [`ci-doctor`](skills/ci-doctor/SKILL.md) | Fix a pull request's red GitHub Actions checks: read the failing runs, fix them on the PR branch, watch until green, then ask before merging. |
| [`codebase-simplifier`](skills/codebase-simplifier/SKILL.md) | Review or apply behavior-preserving code reductions using the project's existing tests and CI. |
| [`git-tidy`](skills/git-tidy/SKILL.md) | Clean up git branches so local and origin match: delete merged and squash-merged branches, fast-forward the default branch, and land or park leftover work, including uncommitted work. |
| [`repo-bootstrap`](skills/repo-bootstrap/SKILL.md) | Set up or retune a GitHub repo: create and publish it, protect the default branch, delete branches on merge, write AGENTS.md/CLAUDE.md, and add a fast PR check plus nightly Windows/Linux CI (Rust, Python, Node/TS, C++/CMake and docs/plugin profiles). Rust also gets local limits on `target/` size and CPU use. Re-run it with `update` to add what is new. |
| [`walkthrough`](skills/walkthrough/SKILL.md) | Get guided through any task in chat, one step at a time: an Overview with a numbered map, then one Step card per turn, with each result checked, recovery when stuck, and the agent doing the steps it can if you want. |
| [`work-map`](skills/work-map/SKILL.md) | Draw a project's work items in Done / Now / Next / Later / Open lanes (`.work/work-map.json` rendered to `.work/work-map.html`). |

## Works with grill-plan-ship

These skills pair with **[grill-plan-ship (GPS)](https://github.com/rtonneau/grill-plan-ship)**, a resumable workflow that takes a change through design, plan, implementation and delivery, with its session state kept on disk. `work-map` reads GPS sessions and Ideas to fill its lanes. BUMPS does not require GPS.

```text
/plugin marketplace add rtonneau/grill-plan-ship
/plugin install grill-plan-ship@grill-plan-ship
```

## Layout

```text
.claude-plugin/
  plugin.json        # plugin manifest
  marketplace.json   # lets this repo act as its own marketplace
assets/              # README artwork
skills/
  <skill-name>/
    SKILL.md         # frontmatter: name, description
    scripts/         # optional helpers the skill runs
    references/      # optional docs the skill loads on demand
    assets/          # optional templates
    evals/           # optional eval cases
    tests/           # optional script tests
```

## Contributing

1. Add `skills/<skill-name>/SKILL.md` with `name` and `description` frontmatter, following the skill rules in [AGENTS.md](AGENTS.md) (`SKILL.md` under 200 lines, description starting with "Use when", references one level deep, evals for skills that act).
2. Add a row to the Skills table above.
3. Bump `version` in `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and the version badge.
4. Run the tests: `node --test skills/work-map/tests/*.test.js`.
5. Commit and push, then run `/plugin marketplace update bumps`.

To try a working copy without installing it:

```text
claude --plugin-dir /path/to/BUMPS
```

## License

[MIT](LICENSE). The colours are taken from the UNamur logo.
