#!/usr/bin/env bash
# Builds ./origin.git (bare) and ./work: a squash-merged PR branch and a merge-committed
# branch, both deleted on origin; local main 2 behind; current branch has one unpushed
# commit that conflicts with main in README.md; one untracked folder.
set -eu
root=$(pwd); export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q --bare -b main origin.git
git clone -q origin.git work 2>/dev/null; cd work
printf '# demo\n\n| Path | What |\n|---|---|\n| src/ | code |\n| ci.yml | CI |\n' > README.md
echo 'fn main(){}' > main.rs; git add .; git commit -qm init; git push -q origin main
git checkout -qb feat/lab; for i in 1 2 3; do echo "lab $i" >> lab.rs; git add .; git commit -qm "lab step $i"; done
git push -qu origin feat/lab
git checkout -qb ci/split main; echo 'nightly' > nightly.yml; git add .; git commit -qm 'split CI'; git push -qu origin ci/split
# "GitHub": squash-merge feat/lab (#5), merge-commit ci/split (#6), update README CI row, delete branches
cd "$root"; git clone -q origin.git gh; cd gh
git merge -q --squash origin/feat/lab; git commit -qm 'feat: lab profile (#5)'
git merge -q --no-ff origin/ci/split -m 'Merge pull request #6 from ci/split'
sed -i 's/| ci.yml | CI |/| ci.yml | CI fast job |\n| nightly.yml | nightly |/' README.md; git commit -qam 'docs: CI rows'
git push -q origin main; git push -q origin --delete feat/lab ci/split
cd "$root"; rm -rf gh; cd work
git checkout -qb chore/trim main
sed -i 's/| ci.yml | CI |/| hooks\/trim.ps1 | trims target\/ |\n| ci.yml | CI |/' README.md
echo 'trim' > trim.ps1; git add .; git commit -qm 'Keep target/ small: trim hook'
mkdir -p notes; echo 'private lab notes' > notes/log.txt
echo "built in $root/work"
