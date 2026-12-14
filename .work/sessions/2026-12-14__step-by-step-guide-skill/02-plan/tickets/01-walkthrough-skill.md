# Ticket 01: walkthrough-skill

**Model:** heavy
**Effort:** high

**Acceptance Criteria:**
- [ ] `skills/walkthrough/SKILL.md` frontmatter: `name: walkthrough`; a `description` under 800 characters that starts with "Use when", names the distinct triggers (walk me through a task, guide me step by step, help me do X one step at a time) and ends with "Not for a scripted bash wizard the user runs alone (use mattpocock-skills `wizard`)."; no `disable-model-invocation`.
- [ ] SKILL.md is under 200 lines and uses the glossary terms exactly: Walkthrough, Overview, Step card, Work mode (Shared / Solo), Saved guide.
- [ ] Numbered steps, each ending on a checkable done-condition: check facts first (local environment, official docs when a tool is named; uncheckable steps marked *(unverified)*); Overview (goal, prerequisites, numbered map with 👤/🤖 marks, Work mode question through the host question tool, else in chat); one Step card per turn that ends the turn; a read-only check before advancing, in both modes; Stuck recovery (inserted 3a/3b steps, updated map, other routes after two failed recoveries); recap and an offer to save a Saved guide at a suggested path.
- [ ] Per-step overrides are stated: a reply of "do it" or "I'll do it" changes who acts for that step only; "skip" moves on and the step is marked skipped in the map.
- [ ] Guardrail: ask before any irreversible or outward action (deleting, paying, publishing, sending, pushing, merging) even in Shared mode; if the user declines, the action becomes a 👤 step. It also says the project's own AGENTS.md/CLAUDE.md rules win over the skill.
- [ ] `assets/step-card.md` holds the Step card layout with `__PLACEHOLDERS__` (step number, total, title, progress bar, who, time, actions, expected result, fallback, reply menu), and `assets/saved-guide.md` holds the Saved guide layout with `__PLACEHOLDERS__`. SKILL.md links to both, and every relative link resolves.

**Files to Touch:**
- `skills/walkthrough/SKILL.md`
- `skills/walkthrough/assets/step-card.md`
- `skills/walkthrough/assets/saved-guide.md`

**Verification Step:**

Run:
```bash
node -e "const fs=require('fs'),dir='skills/walkthrough/',s=fs.readFileSync(dir+'SKILL.md','utf8');const fm=s.split(/^---$/m)[1];const d=(fm.match(/^description:\s*\"?(.*?)\"?\s*$/m)||[])[1]||'';console.log('lines',s.split('\n').length);console.log('name',/^name: walkthrough$/m.test(fm));console.log('desc',d.startsWith('Use when'),d.length,/Not for .*\(use .*\)\.?$/.test(d));console.log('dmi',/disable-model-invocation/.test(fm));for(const m of s.matchAll(/\]\(([^)#:]+)\)/g))console.log('link',m[1],fs.existsSync(dir+m[1]));for(const a of ['step-card.md','saved-guide.md'])console.log(a,/__[A-Z_]+__/.test(fs.readFileSync(dir+'assets/'+a,'utf8')))"
```

Expected:
`lines` under 200; `name true`; `desc true <n under 800> true`; `dmi false`; every `link … true`; `step-card.md true` and `saved-guide.md true`.

**Notes:**

The full design is in `01-grill/resume.md` (Architecture & Approach) and the glossary in `.work/GLOSSARY.md`. Example Step card the user approved:

```
### Step 3 of 7 · Install Git
`▰▰▰▱▱▱▱`  ·  👤 you  ·  ~2 min

1. Download the installer from https://git-scm.com/download/win
2. Run it, keep the defaults, finish.
3. Open a new terminal and run:
   git --version

**✅ You should see:** `git version 2.4x.x`
**⚠️ If not:** close every terminal and open a new one (PATH refresh).

> Reply **done**, **stuck** (paste what you see), **do it** (I run it), or **skip**.
```

The Step card is the last thing in the agent's turn. Some hosts show only a summary of text written before a tool call, so don't call a tool after printing a card. Follow the AGENTS.md writing rules: state the wanted behaviour, drop sentences the model would obey anyway, and keep one meaning in one place.
