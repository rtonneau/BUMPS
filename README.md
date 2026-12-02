# claude-skills

Custom [Claude Code](https://claude.com/claude-code) skills, packaged as a single plugin.

## Install

```text
/plugin marketplace add rtonneau/claude-skills
/plugin install claude-skills@claude-skills
```

Skills are then available as `claude-skills:<skill-name>`.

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
3. Commit and push, then run `/plugin marketplace update claude-skills` to pick it up.

For local development, load the working copy directly:

```text
claude --plugin-dir /path/to/claude-skills
```

## License

MIT
