---
name: ci-doctor
description: "Use when a pull request's CI is red and the user wants it fixed: read the failing GitHub Actions runs, classify each failure (lint or format, test, toolchain or environment, flaky), fix it on the PR branch, push, and watch the checks until they are green, then ask before merging. Triggers on phrases like 'fix CI', 'CI is red', 'CI is failing', 'checks failing', 'the build is broken on my PR', 'PR can't merge', 'make the checks pass', 'why did the workflow fail', or when another skill hands over a PR with red checks. Not for setting up CI from scratch (use repo-bootstrap), not for GitLab or other CI systems, and not for merge conflicts on their own."
argument-hint: "[PR number]"
---

# ci-doctor

Take a pull request with failing GitHub Actions checks to green: find what failed, say
why, fix it on the PR branch, push, and watch. Most of the work is reading logs and making
small, local fixes. The few steps that publish something, change what the checks mean, or
land the PR are asked about first.

The guiding idea: **make the code pass the checks; never make the checks pass the code.**
A fix that weakens a test, a lint rule or a workflow is a decision for the user, not a repair.

The project's own rules (`AGENTS.md`, `CLAUDE.md`, a contributing guide) win over this
skill: "don't push unless asked", commit message formats, required attribution lines.
This skill works with the `gh` CLI alone; it needs no other tooling.

## 1. Preflight (read-only)

```bash
gh auth status                      # stop and say how to log in if this fails
gh repo view --json nameWithOwner,defaultBranchRef
git status -sb                      # current branch, uncommitted files
```

- **Find the PR.** With a number argument use it (`gh pr view <n>`). Otherwise take the
  PR of the current branch: `gh pr view --json number,headRefName,headRefOid,baseRefName,url,isCrossRepository,mergeStateStatus`.
  No PR for this branch: look with `gh pr list --head <branch>`; if none exists, say so and
  stop (opening a PR is the user's call).
- **Be on the PR branch.** If the working tree is on another branch, tell the user and
  switch with `gh pr checkout <n>` only when the tree is clean; otherwise ask. Never commit
  on the default branch.
- **Uncommitted files are not yours.** Don't stage, stash, reset or clean them. Stage only
  the files you change, by name.
- **Fork PRs** (`isCrossRepository` true) usually cannot be pushed to. Diagnose, propose the
  patch, and say you cannot push.

## 2. Find the failing runs

```bash
gh pr checks <n>
gh run list --branch <branch> --limit 10 \
  --json databaseId,workflowName,status,conclusion,headSha,event
```

Only runs for the PR's current head commit (`headRefOid`) count; older runs are history.

- Checks still `in_progress` or `queued`: `gh run watch <id> --exit-status`, then re-read.
- Nothing failed but the PR still can't merge: read `mergeStateStatus` and
  `gh pr view <n> --json reviewDecision,mergeable`. `BEHIND`, `DIRTY` (conflicts),
  `BLOCKED` (reviews, a required check that never ran) are not CI failures: report which
  one it is and what would clear it. Don't rebase or merge the base branch without asking.
- A required check that is `expected` but has no run usually means a workflow that did not
  trigger (path filter, a renamed job). Report it; the fix is in the workflow.

## 3. Read the failure

```bash
gh run view <run-id> --log-failed          # only the failed steps
gh run view <run-id> --job <job-id> --log  # when --log-failed is empty or cut off
```

`--log-failed` can be long: read the end of each failed step first, then search upward for
the first `error`, `FAILED`, `Error:` or `##[error]` line. The first error is usually the
cause; later ones are fallout. Note the job, step, and the exact command that failed, so
you can run it locally.

## 4. Classify

Put each failed job in one class, using the log patterns in
[references/triage.md](references/triage.md):

| Class | Meaning | Default action |
|---|---|---|
| `lint/format` | formatter, linter, type checker, link or spelling check | fix with the project's own tool, push |
| `test` | an assertion, panic or crash in the project's tests | fix the **code**; ask before touching a test (step 6) |
| `toolchain/environment` | compiler or runtime version, lockfile, missing dependency, bad workflow YAML, missing secret | fix the manifest, lockfile or workflow, push |
| `flaky` | network or runner error, timeout, or the failing code is unchanged and passed before | re-run once (below) |

A job can be classed `flaky` when the log shows a runner or network error (lost
communication, shutdown signal, connection reset, 5xx or rate limit from a registry), or
when the failing test and the code it covers are untouched by the PR and the same job
passed on the base branch or an earlier run. When in doubt it is not flaky: a test that
fails on code the PR changed is a test failure.

**Flaky: re-run the failed jobs once.**

```bash
gh run rerun <run-id> --failed
gh run watch <run-id> --exit-status
```

- Passes: report it as **flaky**, name the job and the log line that made you think so, and
  stop there. Don't "fix" it with sleeps, retries or skips.
- Fails again: it is **real**. Re-classify it from the new log and carry on. Never re-run a
  second time.

## 5. Fix

Fix the cause, not the symptom, and keep the change as small as the failure allows.

- Reproduce locally with the exact command from the failed step when the toolchain is
  installed (`cargo clippy ... -D warnings`, `ruff check`, `npm test`, `ctest`). Check it
  passes before pushing. If you cannot run it here, say so in the summary.
- One cause per commit, so a wrong guess is easy to revert.
- Fix `lint/format` with the project's tool (`cargo fmt`, `ruff format`, `prettier --write`),
  then make sure the diff is only formatting. Fix lint findings in the code; a
  `# noqa`, `#[allow(...)]` or rule disable is a decision, so ask.
- Fix `toolchain/environment` in the manifest, lockfile or workflow (pin a version, add the
  missing package, repair the YAML). Regenerate lockfiles with the project's own command.
- **Don't** do any of these without asking: lower a coverage threshold, add
  `continue-on-error`, remove or rename a job or required check, widen a version range to
  dodge an error, pin an older toolchain to hide a new warning, or turn off a lint rule.

## 6. Test failures: fix the code, ask about the test

Treat a failing test as a correct statement of intended behaviour until the user says
otherwise. Find why the code no longer meets it and fix the code.

**Ask before you edit, skip or delete a test**, and before you change anything that makes a
test easier to pass: expected values, tolerances, snapshots (`--update-snapshots`,
`cargo insta accept`), fixtures, `#[ignore]`, `@pytest.mark.skip`/`xfail`, `it.skip`,
timeouts. State what the test expects, what the code does, and why you think the test is
the wrong one. One question, with the options: fix the code (recommended unless the test
is clearly wrong), update the test, or leave it failing.

Adding a new test for a bug you fixed does not need a question.

## 7. Commit, push, watch

```bash
git add <the files you changed>      # never `git add -A`
git commit -m "<what was fixed, imperative, one line>"
git push                             # to the PR branch; never --force, never --no-verify
```

End the commit message with the attribution lines the session asks for. If a project rule
says not to push unless asked, ask before the first push.

Then watch the new run until it ends:

```bash
gh pr checks <n> --watch --fail-fast   # or: gh run watch <new-run-id> --exit-status
```

- Green: go to step 8.
- Failed with the **same** error: stop after the second identical failure. Report what you
  tried and what you think is left; don't loop.
- Failed with a **different** error: back to step 3. Budget three fix-and-push rounds in
  total, then report and ask how to go on.

## 8. Ask before merging

Green checks are the end of the repair, not permission to merge. **Always ask before
`gh pr merge`**, even when the user said "fix the PR" and even when the PR is theirs.
Give the facts, then one question:

- the PR number and title, that all checks are green on commit `<sha>`, and any review or
  approval still missing (`gh pr view <n> --json reviewDecision,mergeStateStatus`);
- the merge method the repo allows (`gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed`),
  with the one the project already uses recommended, and whether to delete the branch.

Merge only after a yes for this PR in this conversation:
`gh pr merge <n> --squash --delete-branch` (or `--merge` / `--rebase`). Afterwards, offer
to tidy local branches with the git-tidy skill if it is installed.

## 9. Report

Briefly: the PR, which runs failed and the class of each, what was wrong (log line and file),
what you changed (commit ids), whether anything was re-run and what that showed, the final
check state, and what you left for the user (a test they must decide on, a missing review,
a failure you could not reproduce). If something is still red, say so first.
