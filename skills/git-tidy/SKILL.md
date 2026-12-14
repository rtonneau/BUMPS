---
name: git-tidy
description: "Use when asked to clean up, tidy or sync git branches so local and origin match: delete branches that are already merged (including squash-merged PR branches whose remote is gone), bring the default branch up to date, prune stale remote-tracking refs, and land or park the leftover unmerged and uncommitted work. Triggers on phrases like 'clean up git', 'sync local and origin', 'only keep main', 'delete merged branches', 'branches are a mess', 'one branch on both sides', or after a PR merge when the user wants the repo back to a clean main. Not for rewriting history of a shared branch, recovering lost commits, or resolving a single merge conflict on its own."
---

# git-tidy

Bring a repository to a clean state: one default branch (usually `main`), the same
commit locally and on the remote, no leftover branches, and nothing lost. Most of the
work is safe and local; the few steps that publish or delete something the user may
still want are asked about first.

The guiding idea: **a branch may be removed only when its changes are provably on the
default branch.** Everything else is either landed (with the user's say) or kept.

## 1. Survey (read-only)

Run the bundled script from the repo root (Git Bash on Windows, any shell elsewhere):

```bash
bash <skill-dir>/scripts/survey.sh [remote]     # default remote: origin
```

It runs `git fetch --prune`, finds the remote's default branch, and prints each local
branch with a **state**:

| State | Meaning | Default action |
|---|---|---|
| `default` | the default branch | fast-forward to the remote |
| `merged` | no commits beyond the default branch | delete (`git branch -d`) |
| `squash-merged` | its whole diff is already on the default branch as one commit (a squash-merged PR) | delete (`git branch -D`, since `-d` cannot see squash merges) |
| `gone-unmerged` | upstream deleted, but work not found on the default branch | inspect, then ask |
| `pushed-unmerged` | upstream still exists, work not merged | keep; report (likely an open PR) |
| `local-only` | never pushed, not merged | inspect, then ask |

Flags: `[current]` (checked out here), `[other-worktree]` (checked out in another
worktree: leave it alone and report it). It also lists remote branches with the same
merged / squash-merged / unmerged test, tracked changes, stashes and worktrees.

Before trusting `squash-merged` / `gone-unmerged`, glance at the default branch's log
for the PR (`git log --oneline origin/main -20`, or `gh pr list --state merged --head
<branch>` if `gh` works). The squash test compares patches, so a PR that was edited
during review can show up as `gone-unmerged` even though it was merged: if a merged PR
from that branch exists and `git diff <branch> <squash-commit>` is empty or only shows
later main changes, treat it as merged. When unsure, keep the branch and say so.

Show the user a short summary of what you found before changing anything only if the
plan involves a question (step 4) anyway; otherwise just proceed with the safe steps.

## 2. Protect what is not committed

- **Uncommitted work** (tracked edits and untracked files): never stage, commit, stash,
  clean, delete or push it before the user answers the uncommitted-work question in
  step 4. Untracked files are carried across checkouts, so they never block one.
  Tracked edits can block a checkout or rebase: ask that question first, before the
  checkout or rebase. Don't stash silently: a forgotten stash is how work gets lost.
- Existing **stashes** and **worktrees**: report them, don't drop or remove them.

## 3. Safe local steps (no need to ask)

These change only local refs and lose nothing, because the work is on the remote's
default branch:

1. **Rebase leftover local work first** (if any branch is `local-only` /
   `gone-unmerged` and the user will want to keep it): `git rebase origin/<default>`
   on that branch. This is local and reversible (`git reflog`). On conflicts, resolve
   by keeping the intent of *both* sides (e.g. a doc table edited on both sides gets
   both rows), check there are no conflict markers left, `git add`, and
   `GIT_EDITOR=true git rebase --continue`. If a conflict needs a judgment call about
   code behaviour, abort (`git rebase --abort`) and ask instead.
2. **Update the default branch**: if it is not checked out,
   `git branch -f <default> origin/<default>` *only when* local is not ahead
   (survey shows `+0/-N`); if it is checked out, `git merge --ff-only`. If the local
   default has its own commits, it is unmerged work: treat it like step 4.
3. **Delete** `merged` and `squash-merged` local branches. If one is current, switch to
   the default branch first.
4. `git fetch --prune` has already dropped remote-tracking refs for deleted remote
   branches.

## 4. Ask before anything outward-facing or lossy

Ask the user (one question per item below, all in the same question-tool call,
recommending one option each) when:

- **Uncommitted work** exists. Group the files into logical commits and show each in
  the question (files and message). List **risky files** (likely secrets, large
  binaries nothing references, build output) separately and leave them out by default;
  the user can include them. Options:
  1. *Commit, then PR and merge* (recommended by the same rule as for unmerged local
     work below).
  2. *Commit, then push to the default branch*. If the push is rejected, fall back to
     option 1 and tell the user why.
  3. *Commit locally only*.
  4. *Leave it untouched*.

- **Unmerged local work** exists (`local-only`, `gone-unmerged`, or a default branch
  ahead of the remote). Name the branch and its commits. Options:
  1. *PR, then merge* (recommended when the repo uses PRs or protects the default
     branch): push the branch, open a PR, merge when checks pass, delete the branch
     locally and on the remote.
     If checks are red, hand the PR to `bumps:ci-doctor` instead of fixing CI inline.
  2. *Push straight to the default branch*: `git checkout <default> && git merge
     --ff-only <branch> && git push <remote> <default>`, then `git branch -d <branch>`.
     If the push is rejected (branch protection, required checks), fall back to option 1
     and tell the user why.
  3. *Drop it*: `git branch -D` (say the commit id, so it can be recovered from the
     reflog).
  4. *Keep it local for now*.
- **Remote branches** that are merged or squash-merged but still on the remote:
  offer to delete them (`git push <remote> --delete <b>`). Deleting on the remote is
  visible to everyone, so list them and ask once for the batch. Never delete remote
  branches that are unmerged; just report them (they may be someone else's open work).
- Pushing anything at all. A project rule such as "don't push unless the user asks" is
  satisfied by the user picking a push option here, not by the cleanup request alone.

## 5. Verify and report

Re-run the survey (or `git fetch --prune && git branch -vv && git branch -r`) and check:

- the default branch shows `[origin/<default>]` with no ahead/behind;
- only the branches the user chose to keep remain, locally and on the remote;
- `git status -sb` first line is `## <default>...origin/<default>`.

Report briefly: what was deleted (and why it was safe: merged / squash-merged with the
PR), how far the default branch moved, how leftover work was landed (with commit ids),
any conflict you resolved and how, and what you left alone (uncommitted work the user chose to leave, stashes,
other worktrees, unmerged remote branches). For uncommitted work, give the commit ids,
where they landed (PR, default branch or local branch) and the **risky files** left out.
If something was not done, say so.
