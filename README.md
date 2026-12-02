# BUMPS

**BUMP** + **S**kills: [Claude Code](https://claude.com/claude-code) skills for software development at the University of Namur (UNamur), packaged as a single plugin.

BUMP stands for *Bibliothèque Universitaire Moretus Plantin*, the UNamur university library.

## Install

```text
/plugin marketplace add rtonneau/BUMPS
/plugin install bumps@bumps
```

Skills are then available as `bumps:<skill-name>`.

## Skills

| Skill | Use it to |
|---|---|
| `git-tidy` | Clean up git branches so local and origin match: delete merged and squash-merged branches, fast-forward the default branch, land or park leftover work. |
| `rust-dev-setup` | Set up or retune a Rust repo's CI (fast PR check plus nightly) and local hooks (small `target/`, rustfmt on edit, pre-commit), after a short grill on each choice. |
| `work-map` | Draw a project's work items in Done / Now / Next / Later / Open lanes (`.work/work-map.json` rendered to `.work/work-map.html`). |

Tests: `node --test skills/work-map/tests/*.test.js`. `skills/git-tidy/evals/` holds its eval cases.

## Layout

```text
.claude-plugin/
  plugin.json        # plugin manifest
  marketplace.json   # lets this repo act as its own marketplace
skills/
  <skill-name>/
    SKILL.md         # frontmatter: name, description
    ...              # optional scripts, references, assets
```

## Adding a skill

1. Create `skills/<skill-name>/SKILL.md` with `name` and `description` frontmatter.
2. Bump `version` in both `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.
3. Commit and push, then run `/plugin marketplace update bumps` to pick it up.

For local development, load the working copy directly:

```text
claude --plugin-dir /path/to/BUMPS
```

## License

MIT
