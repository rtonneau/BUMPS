#!/usr/bin/env bash
# Places the taglist crate in the working directory as a clean one-commit git repo.
set -eu
cp -R "$(dirname "$0")/files/." .
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q -b main
git add -A
git commit -qm "taglist 0.3.0"
