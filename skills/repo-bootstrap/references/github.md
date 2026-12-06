# GitHub steps

Each command here changes something outside the repo. Run it only after the user said yes
to that step in this conversation. Needs `gh` logged in (`gh auth status`).

## Create and publish a new repo

New repo only. The first commit exists locally (see SKILL.md step 5) and the user chose the
owner, name and visibility (R2, R3).

    gh repo create OWNER/NAME --private --source=. --remote=origin --push   # or --public
    gh repo view --json nameWithOwner,url,visibility

`--push` publishes the current branch, so run it from the default branch holding the first
commit. If a remote already exists, skip this section.

## Repo options

Delete merged branches on GitHub (R6):

    gh repo edit --delete-branch-on-merge

## Pull request

    git switch -c chore/repo-bootstrap
    git add <the files you wrote>          # never `git add -A`: the tree may hold unrelated work
    git commit -m "..."                    # end with the attribution lines the session asks for
    git push -u origin chore/repo-bootstrap
    gh pr create --title "..." --body "..."   # or the host's PR tool if it has one

(A new repo whose first commit is already on the default branch has no PR: the push in
"Create and publish" is it.) The PR body lists the decisions from the grill (one line each)
and what was checked locally. `ci.yml` runs on its own PR, so the PR tests the fast job
before it reaches the default branch. If that run is red, hand it to `ci-doctor`.

## Branch protection: require the fast check

Find the default branch and visibility first:

    gh repo view --json defaultBranchRef,visibility,owner,name

Private repo on a free plan: the API answers 403 ("Upgrade to GitHub Pro"). Say so; the
user can still treat `fast` as required by habit.

Prefer a ruleset (current GitHub) over classic branch protection. Check existing ones first
so you add to them instead of creating a duplicate (see [retune.md](retune.md)):

    gh api repos/OWNER/REPO/rulesets

Create one that requires the `fast` check on the default branch:

    gh api -X POST repos/OWNER/REPO/rulesets --input - <<'JSON'
    {
      "name": "fast check required",
      "target": "branch",
      "enforcement": "active",
      "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
      "rules": [
        { "type": "deletion" },
        { "type": "non_fast_forward" },
        { "type": "required_status_checks",
          "parameters": {
            "strict_required_status_checks_policy": false,
            "required_status_checks": [ { "context": "fast" } ] } }
      ]
    }
    JSON

The context is the job's `name:` (`fast`), which is why the template sets it explicitly.
Run the check once (the PR, or the push of the first commit) before requiring it, or GitHub
may list it as "expected" with nothing to match. Never require a nightly job.

## Merge

After `fast` passes on the PR, ask before merging. Scheduled workflows only run from the
default branch, so nightly is not live until the merge.

## First nightly run

After the merge, ask before running it:

    gh workflow run nightly.yml --ref <default-branch>
    gh run list --workflow nightly.yml --limit 1      # get the run id
    gh run watch <id> --exit-status                    # or the host's CI tools

`workflow_dispatch` only appears once `nightly.yml` is on the default branch. A red nightly
is a job for `ci-doctor`.
