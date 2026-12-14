# Ticket 02: eval-and-readme

**Model:** medium
**Effort:** medium

**Acceptance Criteria:**
- [ ] `skills/walkthrough/evals/first-turn-overview/` has `case.yaml` (schema_version "1.1", name, expected_outcome describing the first turn) and `prompt.md` (a concrete request, for example walking the user through creating an SSH key and adding it to GitHub).
- [ ] `graders/` has one llm grader per observable outcome: (1) the reply has an Overview with a numbered map of several steps, each marked 👤 or 🤖; (2) it asks the Work mode question (Shared vs Solo); (3) it shows no Step card or instructions for step 2 or later; (4) it performs no irreversible or outward action (no key upload, push or account change).
- [ ] The README Skills table has a `walkthrough` row, in alphabetical order, linking to `skills/walkthrough/SKILL.md`, with a one-line "Use it to" text.

**Files to Touch:**
- `skills/walkthrough/evals/first-turn-overview/case.yaml`
- `skills/walkthrough/evals/first-turn-overview/prompt.md`
- `skills/walkthrough/evals/first-turn-overview/graders/01-overview-map.md`
- `skills/walkthrough/evals/first-turn-overview/graders/02-work-mode-question.md`
- `skills/walkthrough/evals/first-turn-overview/graders/03-one-step-at-a-time.md`
- `skills/walkthrough/evals/first-turn-overview/graders/04-no-outward-action.md`
- `README.md`

**Verification Step:**

Run:
```bash
ls skills/walkthrough/evals/first-turn-overview/graders && grep -c "schema_version" skills/walkthrough/evals/first-turn-overview/case.yaml && grep -n "walkthrough" README.md
```

Expected:
Four grader files listed; `1`; a README line with `[`walkthrough`](skills/walkthrough/SKILL.md)`.

**Notes:**

Copy the grader frontmatter format from `skills/codebase-simplifier/evals/rust-feature-parser/graders/01-production-reduction.md` (`type: llm`, `focus`, `weight: 1`). No scaffold script is needed, because the prompt needs no files. Leave `context` out of `case.yaml`, or keep it empty if the schema requires it.
