# Ticket 03: repo-bootstrap-language-profiles

**Model:** heavy
**Model (Jev):** opus-5.5 (confidence 0.2)
**Effort:** high

**Acceptance Criteria:**
- [ ] Profiles for Python (uv or pip, ruff, pytest), Node/TypeScript (npm ci, lint, node --test or the repo's test script), C++/CMake (configure, build, ctest) and docs/plugin (markdown lint and link check), each with `assets/<lang>/ci.yml` (PR-fast, ubuntu-latest) and `assets/<lang>/nightly.yml` (schedule and workflow_dispatch, Windows and Linux matrix, macOS where cheap).
- [ ] `references/<lang>.md` per language, with detection signals, survey items and questions with defaults.
- [ ] SKILL.md lists the detection rules (Cargo.toml, pyproject.toml/requirements.txt, package.json, CMakeLists.txt, Markdown-only or a `.claude-plugin/` folder) and handles multi-language repos.
- [ ] Every template parses as YAML.

**Files to Touch:**
- `skills/repo-bootstrap/SKILL.md`
- `skills/repo-bootstrap/assets/{python,node,cpp,docs}/`
- `skills/repo-bootstrap/references/{python,node,cpp,docs}.md`

**Verification Step:**

Run:
```bash
for f in skills/repo-bootstrap/assets/*/*.yml; do node -e "const s=require('fs').readFileSync(process.argv[1],'utf8'); if(!/^on:/m.test(s)||!/^jobs:/m.test(s)) {console.error('bad '+process.argv[1]); process.exit(1)}" "$f" || exit 1; done; python -c "import sys,yaml,glob; [yaml.safe_load(open(f)) for f in glob.glob('skills/repo-bootstrap/assets/*/*.yml')]; print('yaml ok')"
```

Expected:
No `bad` lines, then `yaml ok` (if PyYAML is missing, the node check alone must pass and the report says so).

**Notes:**

Pin major versions of well-known actions only. The docs/plugin profile should fit a repo like BUMPS itself.
