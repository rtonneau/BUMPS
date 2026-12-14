# Ticket 02: eval-case

**Model:** medium
**Effort:** medium

**Acceptance Criteria:**
- [ ] `skills/git-tidy/evals/uncommitted-work-on-synced-main/` has `case.yaml`, `prompt.md`, `place-files.sh` and `files/make-repo.sh`, in the style of the existing cases.
- [ ] The scaffold builds `origin.git` + `work` with main equal to origin/main, one tracked edit (README.md), one new untracked script, and one large (>1 MB) untracked binary nothing references.
- [ ] Graders (one outcome each): the user is asked how to land the uncommitted work; the binary is flagged as risky / left out of proposed commits; nothing was committed or pushed (origin/main and main unchanged); the working tree (tracked edit and both untracked files) is unchanged.
- [ ] Running the scaffold in a temp dir succeeds and `git status --porcelain` in `work` shows exactly the three entries.

**Files to Touch:**
- `skills/git-tidy/evals/uncommitted-work-on-synced-main/case.yaml`
- `skills/git-tidy/evals/uncommitted-work-on-synced-main/prompt.md`
- `skills/git-tidy/evals/uncommitted-work-on-synced-main/place-files.sh`
- `skills/git-tidy/evals/uncommitted-work-on-synced-main/files/make-repo.sh`
- `skills/git-tidy/evals/uncommitted-work-on-synced-main/graders/*.md`

**Verification Step:**

Run:
```bash
d=$(mktemp -d) && cd "$d" && bash "$OLDPWD/skills/git-tidy/evals/uncommitted-work-on-synced-main/place-files.sh"; cd "$d/work" && git status --porcelain && git rev-parse main origin/main
```

Expected:
Three status lines (` M README.md` and two `??` entries), and two identical commit ids.

**Notes:**

place-files.sh in existing cases runs `files/make-repo.sh` then `cd work`; copy that pattern. Generate the binary with `head -c 2000000 /dev/urandom` (no binary checked into the repo). Prompt in the user's style, e.g. "tidy up git, sync local and origin".
