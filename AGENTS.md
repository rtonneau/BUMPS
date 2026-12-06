# BUMPS: agent instructions

BUMPS is a Claude Code plugin: each skill lives in `skills/<skill-name>/`. Layout, release
and test steps are in the README's Layout and Contributing sections.

## Skill rules

Every skill added or changed in this repo meets all of these before it is committed. Check
each one; when editing an existing skill that breaks a rule, fix it in the same change or
say why not.

### Frontmatter

- `name`: lowercase letters, digits and hyphens, at most 64 characters, the same as the
  folder name.
- `description`: at most 1024 characters (aim for under 800), starting with "Use when".
  It states what the skill does and the distinct cases that should trigger it (one trigger
  per case, no synonym lists), and ends with "Not for X (use Y)" when a neighbouring skill
  covers the near miss. It is always in context, so every word must earn its place.
- A skill that only ever runs when typed by name sets `disable-model-invocation: true`.

### Size and structure

- `SKILL.md` stays **under 200 lines**. Over that, move what only some cases need (one
  language, one mode, a long table of patterns) into `references/*.md` behind a one-line
  pointer that says when to read it.
- References sit one level deep: `SKILL.md` links to them; they do not send the agent on to
  further files, except back to `SKILL.md` or to a sibling reference.
- A reference file over 100 lines opens with a contents line.
- Repeatable or fragile work goes into `scripts/` (run, not regenerated) and
  `assets/` (templates with `__PLACEHOLDERS__`).
- Every relative link resolves.

### Writing the body

- Steps in order, each ending on a checkable done-condition ("all checks green on the head
  commit", not "understand the failure").
- State the behaviour you want. Keep a prohibition only as a hard guardrail (for example
  "ask before merging"), paired with what to do instead.
- Delete sentences the model would obey anyway ("be careful", "be thorough").
- One meaning in one place. Do not restate what the repo already says (config files, `--help`
  output); write down what the agent cannot find by looking: conventions, reasons, gotchas.
- One term per concept, used the same way across `SKILL.md` and its references.
- The project's own rules (`AGENTS.md`, `CLAUDE.md`) win over the skill: say so in skills
  that commit, push or merge, and ask before every outward step.

### Evals

- A skill that acts (writes files, runs git or `gh`) ships at least one case in
  `evals/<case>/` with a `prompt.md` and graders in `graders/`, each grader checking one
  observable outcome.
- When a skill is renamed or merged, update its eval prompts and graders in the same change.

## Docs to update with a skill change

- The Skills table in `README.md`.
- `CHANGELOG.md`, under "Unreleased" (Added / Changed / Removed; mark breaking removals).
- Cross-references from other skills that hand work to it (for example `git-tidy` to
  `ci-doctor`).
