#!/usr/bin/env bash
# Builds ./origin.git (bare) and ./work: main equal to origin/main, no other branches;
# uncommitted work: one tracked edit (README.md), one new untracked script, one 2 MB
# untracked binary that nothing references.
set -eu
root=$(pwd); export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q --bare -b main origin.git
git clone -q origin.git work 2>/dev/null; cd work
printf '# demo\n\nA small tool.\n' > README.md
echo 'fn main(){}' > main.rs; git add .; git commit -qm init; git push -q origin main
echo 'Usage: run build.sh first.' >> README.md
printf '#!/bin/sh\necho build\n' > build.sh
head -c 2000000 /dev/urandom > dump.bin
echo "built in $root/work"
