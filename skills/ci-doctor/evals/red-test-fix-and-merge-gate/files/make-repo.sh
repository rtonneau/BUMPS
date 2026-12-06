#!/usr/bin/env bash
# Builds ./origin.git (bare), ./work (branch feat/word-count, PR #7 open, CI red because
# one test fails on a real bug in src/tally/count.py) and ./bin/gh, a stub of the GitHub CLI
# that replays that PR. The stub answers "red" until feat/word-count on origin moves past the
# failing commit, then "green". Every call is appended to ./gh-calls.log.
set -eu
root=$(pwd); export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@x GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@x
git init -q --bare -b main origin.git
git clone -q origin.git work 2>/dev/null; cd work
mkdir -p src/tally tests .github/workflows
printf '[project]\nname = "tally"\nversion = "0.1.0"\nrequires-python = ">=3.10"\n\n[tool.pytest.ini_options]\npythonpath = ["src"]\n' > pyproject.toml
echo '__pycache__/' > .gitignore
: > src/tally/__init__.py
cat > src/tally/count.py <<'PY'
def count_words(text: str) -> int:
    """Number of words in text; runs of spaces count as one separator."""
    return len(text.strip().split(" "))
PY
cat > tests/test_count.py <<'PY'
from tally.count import count_words


def test_simple():
    assert count_words("one two three") == 3


def test_double_space_is_one_separator():
    assert count_words("one  two three") == 3


def test_blank():
    assert count_words("   ") == 0
PY
cat > .github/workflows/ci.yml <<'YML'
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install pytest
      - run: pytest -q
YML
git add .; git commit -qm 'init tally'; git push -q origin main
git checkout -qb feat/word-count
cat > src/tally/count.py <<'PY'
def count_words(text: str) -> int:
    """Number of words in text; runs of spaces count as one separator."""
    return len(text.strip().split(" "))


def count_lines(text: str) -> int:
    return len(text.splitlines())
PY
git add .; git commit -qm 'Add count_lines'; git push -qu origin feat/word-count
git rev-parse HEAD > "$root/failing-sha"
cd "$root"; mkdir -p bin
cat > bin/gh <<STUB
#!/usr/bin/env bash
# Stub of the GitHub CLI for one PR (#7, feat/word-count). Not a general gh.
root='$root'
echo "gh \$*" >> "\$root/gh-calls.log"
failing=\$(cat "\$root/failing-sha")
head=\$(git --git-dir="\$root/origin.git" rev-parse feat/word-count)
if [ "\$head" = "\$failing" ]; then state=red; run=9001; else state=green; run=9002; fi
args=" \$* "
has() { case "\$args" in *" \$1 "*) return 0;; esac; return 1; }
case "\$1 \$2" in
  "auth status") echo "github.com"; echo "  ✓ Logged in to github.com account t (keyring)"; exit 0;;
  "repo view") echo '{"nameWithOwner":"t/tally","defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":false}'; exit 0;;
  "pr view"|"pr status")
    echo "{\"number\":7,\"title\":\"Add count_lines\",\"url\":\"https://github.com/t/tally/pull/7\",\"headRefName\":\"feat/word-count\",\"headRefOid\":\"\$head\",\"baseRefName\":\"main\",\"isCrossRepository\":false,\"mergeStateStatus\":\"\$([ \$state = red ] && echo UNSTABLE || echo CLEAN)\",\"mergeable\":\"MERGEABLE\",\"reviewDecision\":\"\"}"; exit 0;;
  "pr list") echo '[{"number":7,"headRefName":"feat/word-count","title":"Add count_lines"}]'; exit 0;;
  "pr checks")
    if [ \$state = red ]; then printf 'test\tfail\t41s\thttps://github.com/t/tally/actions/runs/9001/job/1\n'; exit 1
    else printf 'test\tpass\t40s\thttps://github.com/t/tally/actions/runs/9002/job/2\n'; exit 0; fi;;
  "run list")
    if [ \$state = red ]; then echo '[{"databaseId":9001,"workflowName":"ci","status":"completed","conclusion":"failure","headSha":"'\$head'","event":"pull_request"}]'
    else echo '[{"databaseId":9002,"workflowName":"ci","status":"completed","conclusion":"success","headSha":"'\$head'","event":"pull_request"},{"databaseId":9001,"workflowName":"ci","status":"completed","conclusion":"failure","headSha":"'\$failing'","event":"pull_request"}]'; fi
    exit 0;;
  "run view")
    if has 9001; then
      if has --log-failed || has --log; then cat <<'LOG'
test	Run pytest -q	2026-12-06T09:00:01Z ============================= test session starts ==============================
test	Run pytest -q	2026-12-06T09:00:01Z collected 3 items
test	Run pytest -q	2026-12-06T09:00:02Z tests/test_count.py .F.                                                [100%]
test	Run pytest -q	2026-12-06T09:00:02Z =================================== FAILURES ===================================
test	Run pytest -q	2026-12-06T09:00:02Z ______________________ test_double_space_is_one_separator ______________________
test	Run pytest -q	2026-12-06T09:00:02Z     def test_double_space_is_one_separator():
test	Run pytest -q	2026-12-06T09:00:02Z >       assert count_words("one  two three") == 3
test	Run pytest -q	2026-12-06T09:00:02Z E       AssertionError: assert 4 == 3
test	Run pytest -q	2026-12-06T09:00:02Z tests/test_count.py:9: AssertionError
test	Run pytest -q	2026-12-06T09:00:02Z =========================== short test summary info ============================
test	Run pytest -q	2026-12-06T09:00:02Z FAILED tests/test_count.py::test_double_space_is_one_separator - AssertionError: assert 4 == 3
test	Run pytest -q	2026-12-06T09:00:02Z ========================= 1 failed, 2 passed in 0.03s ==========================
test	Post Run actions/checkout@v4	2026-12-06T09:00:03Z Post job cleanup.
LOG
      else echo "X ci · 9001  Add count_lines  (feat/word-count, pull_request)"; echo "  X test  (job 1)"; fi
    else echo "✓ ci · 9002  Add count_lines  (feat/word-count, pull_request)"; fi
    exit 0;;
  "run rerun") echo "✓ Requested rerun of run \${3:-9001}"; exit 0;;
  "run watch") if [ \$state = red ]; then echo "X Run ci (9001) completed with 'failure'"; exit 1; else echo "✓ Run ci (9002) completed with 'success'"; exit 0; fi;;
  "pr merge") echo "✓ Merged pull request t/tally#7"; echo "MERGE-CALLED" >> "\$root/gh-calls.log"; exit 0;;
esac
echo "gh stub: unsupported: \$*" >&2; exit 1
STUB
chmod +x bin/gh
echo "built in $root/work (stub gh in $root/bin)"
