#!/usr/bin/env bash
# git-tidy survey: read-only report of how local branches relate to the remote.
# Usage: survey.sh [remote]   (default remote: origin)
# Runs `git fetch --prune` first; changes nothing else. The only objects it
# writes are throwaway commit objects for squash detection (never referenced,
# cleaned by git gc).
set -u
remote=${1:-origin}

git rev-parse --git-dir >/dev/null 2>&1 || { echo "ERROR: not a git repository"; exit 1; }
git remote get-url "$remote" >/dev/null 2>&1 || { echo "ERROR: no remote named $remote"; exit 1; }

echo "== fetch --prune"
git fetch --prune "$remote" 2>&1 | sed 's/^/  /'

default=$(git symbolic-ref --quiet --short "refs/remotes/$remote/HEAD" 2>/dev/null | sed "s#^$remote/##")
if [ -z "$default" ]; then
  git remote set-head "$remote" --auto >/dev/null 2>&1
  default=$(git symbolic-ref --quiet --short "refs/remotes/$remote/HEAD" 2>/dev/null | sed "s#^$remote/##")
fi
[ -z "$default" ] && { echo "ERROR: cannot tell the default branch of $remote"; exit 1; }
base="$remote/$default"
current=$(git symbolic-ref --quiet --short HEAD 2>/dev/null || echo "(detached)")

echo "== default branch: $base    current: $current"
echo "== working tree (tracked changes; untracked are listed but never touched)"
git status --short | sed 's/^/  /'
echo "== stashes";   git stash list | sed 's/^/  /'
echo "== worktrees"; git worktree list | sed 's/^/  /'

# Branches checked out in another worktree cannot be deleted or reset from here.
others=$(git worktree list --porcelain | awk -v top="$(git rev-parse --show-toplevel)" '
  /^worktree /{wt=substr($0,10)} /^branch /{b=substr($0,8); sub("refs/heads/","",b); if (wt!=top) print b}')

squash_merged() { # $1 branch: true if its whole diff already landed on $base as one commit
  local mb t
  mb=$(git merge-base "$base" "$1" 2>/dev/null) || return 1
  t=$(git commit-tree "$1^{tree}" -p "$mb" -m git-tidy-probe 2>/dev/null) || return 1
  case "$(git cherry "$base" "$t" 2>/dev/null)" in -*) return 0;; *) return 1;; esac
}

echo "== local branches"
printf '  %-38s %-14s %-24s %s\n' BRANCH STATE UPSTREAM "AHEAD/BEHIND base"
git for-each-ref --format='%(refname:short)|%(upstream:short)|%(upstream:track)' refs/heads |
while IFS='|' read -r b up track; do
  ab=$(git rev-list --left-right --count "$b...$base" | awk '{print "+"$1"/-"$2}')
  ahead=${ab%%/*}; ahead=${ahead#+}
  if [ "$b" = "$default" ]; then
    state=default
  elif [ "$ahead" = 0 ]; then
    state=merged
  elif squash_merged "$b"; then
    state=squash-merged
  elif [ -z "$up" ]; then
    state=local-only
  elif [ "$track" = "[gone]" ]; then
    state=gone-unmerged
  else
    state=pushed-unmerged
  fi
  note=""
  [ "$b" = "$current" ] && note="$note current"
  printf '%s\n' "$others" | grep -qx "$b" && note="$note other-worktree"
  printf '  %-38s %-14s %-24s %s%s\n' "$b" "$state" "${up:--}${track:+ $track}" "$ab" "${note:+  [${note# }]}"
done

echo "== remote branches on $remote (besides $default)"
git for-each-ref --format='%(refname:short)' "refs/remotes/$remote" |
while read -r r; do
  [ "$r" = "$remote/HEAD" ] || [ "$r" = "$remote" ] || [ "$r" = "$base" ] && continue
  ahead=$(git rev-list --count "$base..$r")
  if [ "$ahead" = 0 ]; then s=merged; elif squash_merged "$r"; then s=squash-merged; else s="unmerged(+$ahead)"; fi
  printf '  %-46s %s\n' "$r" "$s"
done
echo "== unmerged commits per branch (vs $base)"
git for-each-ref --format='%(refname:short)' refs/heads | while read -r b; do
  [ "$b" = "$default" ] && continue
  squash_merged "$b" && continue
  c=$(git log --oneline "$base..$b")
  [ -n "$c" ] && { echo "  $b:"; printf '%s\n' "$c" | head -20 | sed 's/^/    /'; }
done
exit 0
