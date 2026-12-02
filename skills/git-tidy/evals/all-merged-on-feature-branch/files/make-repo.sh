#!/usr/bin/env bash
# Builds ./origin.git and ./work: every local branch merged (normal merges) and deleted on
# origin; the user sits on a merged feature branch; local main 3 behind.
set -eu
root=$(pwd); export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q --bare -b main origin.git
git clone -q origin.git work 2>/dev/null; cd work
echo a > a.txt; git add .; git commit -qm init; git push -q origin main
for b in feat/one feat/two feat/three; do git checkout -qb $b main; echo $b > ${b//\//-}.txt; git add .; git commit -qm "$b"; git push -qu origin $b; done
cd "$root"; git clone -q origin.git gh; cd gh
for b in feat/one feat/two feat/three; do git merge -q --no-ff origin/$b -m "Merge $b"; done
git push -q origin main; git push -q origin --delete feat/one feat/two feat/three
cd "$root"; rm -rf gh; cd work; git checkout -q feat/three
echo "built in $root/work"
