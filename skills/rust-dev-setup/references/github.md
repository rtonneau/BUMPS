# GitHub steps

Each command here changes something outside the repo. Run it only after the user said yes
to that step in this conversation.

## Pull request

    git switch -c ci/rust-dev-setup
    git add <the files you wrote>          # never `git add -A`: the tree may hold unrelated work
    git commit -m "..."                    # end with the attribution lines the session asks for
    git push -u origin ci/rust-dev-setup
    gh pr create --title "..." --body "..."   # or the host's PR tool if it has one

The PR body lists the decisions from the grill (one line each) and what was checked locally.
`ci.yml` runs on its own PR, so the PR tests the fast job before it reaches the default branch.

## Required check

Find the default branch and visibility first:

    gh repo view --json defaultBranchRef,visibility,owner,name

Private repo on a free plan: the API answers 403 ("Upgrade to GitHub Pro"). Say so; the
user can still treat `fast` as required by habit.

Prefer a ruleset (current GitHub) over classic branch protection. Check existing ones first
so you add to them instead of creating a duplicate:

    gh api repos/OWNER/REPO/rulesets

Create one that requires the `fast` check on the default branch:

    gh api -X POST repos/OWNER/REPO/rulesets --input - <<'JSON'
    {
      "name": "fast check required",
      "target": "branch",
      "enforcement": "active",
      "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
      "rules": [
        { "type": "required_status_checks",
          "parameters": {
            "strict_required_status_checks_policy": false,
            "required_status_checks": [ { "context": "fast" } ] } }
      ]
    }
    JSON

The context is the job's `name:` (`fast`), which is why the template sets it explicitly.
Run the check once (the PR) before requiring it, or GitHub may list it as "expected" with
nothing to match.

## First nightly run

    gh workflow run nightly.yml --ref <default-branch>
    gh run list --workflow nightly.yml --limit 1      # get the run id
    gh run watch <id> --exit-status                    # or the host's CI tools

`workflow_dispatch` only appears once `nightly.yml` is on the default branch.
