# BUMPS glossary

BUMPS is a Claude Code plugin of skills for software development at the University of Namur. These terms name the concepts its skills share with their users.

<!-- Format adapted from mattpocock-skills' domain-modeling (GLOSSARY-FORMAT.md): https://github.com/mattpocock/skills.git -->

<!--
How to add a term (the moment it is resolved, not in a batch at the end):

**Term**:
One or two sentences: what it IS, not what it does.
_Avoid_: the other words people use for it

- Be opinionated: one word per concept; list the others under _Avoid_.
- Only terms specific to this project. General programming concepts and
  implementation details don't belong here: this is a glossary, not a spec.
- Group terms under "### <area>" subheadings once natural clusters emerge.
-->

## Language

### git-tidy

**Uncommitted work**:
Edits to tracked files and untracked files in the working tree, as `git status` shows them. git-tidy offers to land it but never stages it before the user answers.
_Avoid_: dirty tree, local changes, leftovers

**Risky file**:
An untracked file the agent leaves out of the proposed commits unless the user includes it: a likely secret, a large binary nothing in the repo references, or build output that should be ignored.
_Avoid_: suspicious file, unsafe file

### walkthrough

**Walkthrough**:
A guided session in chat in which the agent leads the user through a task one step at a time, waiting for the user's reply between steps.
_Avoid_: guide (as the session), wizard, tutorial

**Overview**:
The walkthrough's first message: the goal, what the user needs before starting, the numbered map of every step, and the Work mode question.
_Avoid_: plan, summary

**Step card**:
One step of a walkthrough as a single chat message: header with step count and progress bar, who acts, numbered actions, what the user should see, a fallback line, and the reply menu. It ends the agent's turn.
_Avoid_: step message, slide

**Work mode**:
Who performs the steps the agent could run itself: **Shared** (the agent runs them, the user does the rest) or **Solo** (the user does every step, the agent checks the result). Chosen once in the Overview; a reply of "do it" or "I'll do it" overrides it for one step.
_Avoid_: autonomy level, assist mode

**Saved guide**:
The Markdown file written at the end of a walkthrough when the user accepts: the steps as they were actually run, including recovery steps added along the way.
_Avoid_: export, transcript

