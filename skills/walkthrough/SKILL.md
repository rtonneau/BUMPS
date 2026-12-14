---
name: walkthrough
description: "Use when the user wants to be guided through a task in chat rather than handed a finished answer: 'walk me through…', 'guide me step by step…', 'help me do X one step at a time'. Any kind of task: installing or configuring software, an admin or lab procedure, an everyday how-to. The agent checks the facts it can, shows an Overview with a numbered map of steps, then sends one Step card per turn. It checks each result before moving on, adds recovery steps when the user is stuck, and runs the steps it can do itself when the user wants that. At the end it offers to save the guide as Markdown. Not for a scripted bash wizard the user runs alone (use mattpocock-skills `wizard`)."
argument-hint: "<the task to be guided through>"
---

# walkthrough

A **Walkthrough** guides the user through a task in chat, one step per turn. You check the
facts before writing a step and wait for the user's reply after it. You check the result
before moving on, and change the route when something goes wrong.

- **Overview**: the first message. It gives the goal, the prerequisites, a numbered map of
  every step and the Work mode question.
- **Step card**: one step as one chat message, laid out from
  [assets/step-card.md](assets/step-card.md). It ends your turn.
- **Work mode**: who does the steps you could run yourself. **Shared**: you run them and
  the user does the rest. **Solo**: the user does every step and you check the results.
- **Saved guide**: the optional Markdown file written at the end, laid out from
  [assets/saved-guide.md](assets/saved-guide.md).

The project's own rules (`AGENTS.md`, `CLAUDE.md`) win over this skill.

## 1. Check the facts

Before you write any step, find out what you can:

- **The goal.** Pin down the end state the user wants. If the request leaves a real choice
  open (which OS, which account, which version), ask it now with the host question tool,
  giving concrete options.
- **The environment**, when the task depends on it and you can see it: the OS, the shell,
  installed tools (`<tool> --version`), the relevant config files and the project's files.
  Only read here; change nothing.
- **Current sources**, when the task names a tool, service or product whose steps change
  over time (installers, web consoles, CLI flags). Prefer the vendor's own docs and
  `--help` output over memory. Note the URL behind each step.

Mark every step you could not check against the environment or a source as
*(unverified)*.

**Done when** every step of the route is either checked or marked *(unverified)*.

## 2. Show the Overview

Write one message, in this order:

1. **Goal**: one sentence on what will work at the end and how the user will know.
2. **Before you start**: what the user needs at hand (accounts, access rights, hardware,
   time). Include what you already found ("Git 2.47 is already installed").
3. **The map**: numbered steps, one line each. Aim for 3 to 12, grouping small actions
   into one step. Mark each step:
   - 👤 when only the user can do it: clicks in a web page or app, logins, anything that
     needs their credentials, physical actions.
   - 🤖 when you can run it here.

   Add *(unverified)* where step 1 left it.
4. **Work mode question**: Shared (recommend it when the map has 🤖 steps) or Solo.

The user must see the whole Overview before answering. If the host can show a message in
full during your turn (T3 Code: `send_to_user`), send the Overview that way, then ask with
the host question tool. Otherwise, end your turn on the Overview, with the question as its
last line.

**Done when** the user has picked a Work mode. "Go" or "start" with no choice means Shared.

## 3. Send one Step card per turn

Fill [assets/step-card.md](assets/step-card.md) for the current step:

- **Actions**: numbered, one physical action each. Commands go in code blocks the user can
  copy. Write UI labels exactly, in bold (**Settings → SSH and GPG keys**). Write values the
  user must replace as `<your-email>`.
- **✅ You should see**: the concrete result that shows the step worked (an output line, a
  message, a new item in a list).
- **⚠️ If not**: the most likely failure and its fix, in one line.
- **Reply menu**: drop **do it** on a 👤 step.

The card is the last thing in your turn: make no tool call after it, because some hosts
show only a summary of text written before a tool call. Then wait for the reply.

**Shared mode, 🤖 steps:** run them yourself, without a card. Report each one as a single
line (`✅ Step 2 · Installed the CLI: gh --version → 2.63.0`) and end the turn on the next
👤 Step card. A run of 🤖 steps can share one turn. The rules in step 6 still apply.

**Solo mode:** every step gets a Step card. You run only read-only checks.

**Done when** the turn ends on a Step card, or on the recap of step 7.

## 4. Read the reply and check the step

| Reply | What you do |
|---|---|
| **done** | Check the result (below), then send the next Step card. |
| **stuck**, or pasted output that shows a failure | Go to step 5. |
| **do it** | Run this step yourself, for this step only (step 6 applies), then check it. |
| **I'll do it**, on a 🤖 step | Send it as a 👤 Step card, for this step only. |
| **skip** | Mark the step ⏭ in the map. Name any later step that depends on it, then move on. |
| a question or anything else | Answer it, then repeat only the reply menu of the current step. |

**Checking**, in both Work modes: run a read-only check when one exists (a version, a file
that should now exist, a config value, a service that answers, `git remote -v`). When you
cannot check from here, ask for the one observable thing that proves the step ("paste the
last line `ssh -T git@github.com` prints"). A passing check opens the next card with one
line (`✅ Step 3 checked: …`). A failing check means the user is stuck.

**Done when** the step is ✅ checked or ⏭ skipped, or you are in step 5 with it.

## 5. When the user is stuck

1. Find the cause from what the user pasted or described. If that is not enough, ask for
   one exact thing: the full output of a named command, or a screenshot of a named window.
2. Confirm the cause when you can: read the log or config, or rerun the read-only check.
3. Insert recovery steps right after the current one, numbered 3a, 3b and so on. Show the
   updated map (✅ done, ⏭ skipped, ▶ current, then the rest) above the first recovery
   Step card.
4. After two failed recoveries on the same step, stop patching. Offer 2 or 3 other routes
   (another install method, another tool, asking an administrator), each with what it
   costs, through the host question tool.

**Done when** the step is ✅ checked, or the user has chosen another route and the map shows
it.

## 6. Ask before outward or irreversible actions

Before you run anything that cannot be undone or that reaches beyond this machine, ask
first, in every Work mode. Name the exact command or action and its effect. That covers:
deleting files or data, overwriting config without a backup, paying, publishing, sending
messages, pushing, merging, and changing accounts or permissions. If the user says no, turn
the action into a 👤 Step card. In Solo mode you run nothing but read-only checks.

**Done when** every such action ran only after the user said yes, or became a 👤 step.

## 7. Finish

1. **Recap**: the map with each step's final mark, what works now and the check that
   proves it, and anything left open (skipped or *(unverified)* steps).
2. **Offer the Saved guide**: ask whether to save it, suggesting a path. In a repository
   with a `docs/` folder use `docs/guides/<task-slug>.md`; otherwise use
   `<task-slug>-guide.md` in the current directory.
3. **On yes**, fill [assets/saved-guide.md](assets/saved-guide.md) with the steps as they
   were actually run. Fold each recovery into its step: the fix becomes part of the actions
   or of its ⚠️ line, so the next reader avoids the failure. List skipped steps and sources.
   Write the file; commit it only if the user asks.

**Done when** the recap is shown and the save offer is answered (and, on yes, the file
exists).

## Common mistakes

- Sending several steps in one message, or the whole guide at once.
- Calling a tool after a Step card, so the user sees only a summary of it.
- Moving on after "done" without the check of step 4.
- Stating a UI label, menu path or flag from memory without marking it *(unverified)*.
- Running a 👤 step through a workaround (scripting a web login, using a stored credential)
  instead of letting the user do it.
