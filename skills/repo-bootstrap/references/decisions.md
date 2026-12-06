# Repo-level decisions

The first part of the grill, before the questions of each detected profile (the files in the Profiles table of
[SKILL.md](../SKILL.md#profiles)).
Same rules as the profile files: one entry per decision, in order; look at the survey, apply
the recommendation rule, say the trade-off in one line when asking. Skip a decision the survey
already settles (say so in the summary) and every group the user left out of scope (`repo`,
`ci`, `local`).

## R. The repo

**R1. Mode.** Not asked: the survey settles it. CI, hooks or agent docs already in place,
with or without a remote: retune (see [retune.md](retune.md)). Otherwise new repo; offer to
create and publish it only when there is no remote. Say which one you detected in the summary.

**R2. Owner and name.** New repo only. Recommend the folder name under the user's own account
(`gh api user --jq .login`); list organizations (`gh api user/orgs --jq '.[].login'`) only if
the user mentions one.

**R3. Visibility.** New repo only. Recommend **private** unless the user said the code is
meant to be shared: it is easy to open a repo later and hard to take one back. Say what
changes: private repos on a free plan cannot enforce branch protection or rulesets (see R5),
and bill Windows runner minutes at 2x and macOS at 10x. A public repo needs a `LICENSE`:
offer one (MIT or Apache-2.0 for code, CC-BY-4.0 for docs) and never pick one silently.

**R4. Default branch.** New repo: recommend `main`. Existing repo: keep what it has.

**R5. Branch protection.** Recommend a ruleset on the default branch that requires the `fast`
check and forbids force pushes and deletion. Solo repo: do not add required reviews (nobody
could merge). Team repo: ask about one required approval. Private repo on a free plan: the
API answers 403, so say it, skip the ruleset and note it in the final message. Mechanics:
[github.md](github.md).

**R6. Delete branch on merge.** Recommend yes: merged PR branches vanish on GitHub, which
keeps `git-tidy` runs short. It only touches the PR's head branch, after the merge.

**R7. Agent docs.** Look at which of `AGENTS.md` and `CLAUDE.md` exist. Recommend `AGENTS.md`
as the real file and a `CLAUDE.md` that holds only `@AGENTS.md`, so Claude Code and the other
agents read the same rules. Existing files are updated, never replaced: see
[agent-docs.md](agent-docs.md). Ask what goes in only if the repo gives no hint (build and
test commands usually come from the manifest).

**R8. CI shape.** Not asked: it is the skill's pattern (a `fast` check on Linux, a nightly on
Windows and Linux). The profile asks the questions that tune it (runner, scope, extras).

## Order of the questions

R2 to R4 for a new repo, then R5 to R7, then each detected profile's groups, in its file's
order (see the Profiles table in [SKILL.md](../SKILL.md#profiles)), then the push and merge
steps in [github.md](github.md), each of which waits for its own yes.
