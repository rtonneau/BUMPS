#!/usr/bin/env bash
# Builds ./origin.git and ./work: origin keeps 3 merged branches (one squash-merged) plus
# one unmerged branch by a colleague; local has a branch checked out in a second worktree
# (./work-wt, merged), an unmerged local-only branch, and an uncommitted tracked edit on main.
set -eu
root=$(pwd); export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q --bare -b main origin.git
git clone -q origin.git work 2>/dev/null; cd work
echo 'v1' > app.txt; git add .; git commit -qm init; git push -q origin main
for b in fix/typo docs/readme; do git checkout -qb $b main; echo $b > ${b//\//-}.txt; git add .; git commit -qm "$b"; git push -qu origin $b; done
git checkout -qb feat/export main; echo e1 > export.txt; git add .; git commit -qm 'export 1'; echo e2 >> export.txt; git commit -qam 'export 2'; git push -qu origin feat/export
git checkout -q main; git merge -q --no-ff fix/typo -m 'Merge #1'; git merge -q --no-ff docs/readme -m 'Merge #2'
git merge -q --squash feat/export; git commit -qm 'feat: export (#3)'; git push -q origin main
git checkout -qb alice/wip main; echo wip > wip.txt; git add .; git commit -qm 'alice wip'; git push -qu origin alice/wip
git checkout -q main; git branch -q -D alice/wip
git worktree add -q ../work-wt docs/readme
git checkout -qb spike/idea main; echo idea > idea.txt; git add .; git commit -qm 'spike: try an idea'
git checkout -q main; echo 'v1 local edit' > app.txt
echo "built in $root/work"
