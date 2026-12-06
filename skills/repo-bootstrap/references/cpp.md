# C++ and CMake profile: the decisions

The C++ part of the grill, after the repo-level decisions in [decisions.md](decisions.md).
One entry per decision, in the order to ask them. For each: what to look at in the survey,
the recommendation rule, and the trade-off to say in one line when asking. Skip a decision
when the survey already settles it (say so in the summary instead), and skip a whole group
the user left out of scope. Templates: `assets/cpp/ci.yml`, `assets/cpp/nightly.yml`.

## Detect and survey

- Detect: `CMakeLists.txt` at the root (or in a subfolder, see
  [several-languages.md](several-languages.md)). `Makefile`-only, Meson or Bazel repos are not covered by this profile: fall back
  to "Other languages" in [several-languages.md](several-languages.md).
- CMake: `cmake_minimum_required`, `enable_testing()`/`add_test`/`include(CTest)`,
  `CMakePresets.json` (use its presets in CI), `option()` switches, `FetchContent`,
  `find_package` calls (the dependencies CI must provide).
- Dependencies: `vcpkg.json` (vcpkg manifest) or a `CMAKE_TOOLCHAIN_FILE` in the presets,
  `conanfile.*`, system packages named in the README. Large simulation or physics toolkits
  (Geant4, ROOT) are usually not installable on a hosted runner in reasonable time: ask
  what the `fast` job can build without them (the library and unit tests), and what stays
  local or nightly. Never write an install path into the workflow; the runner's
  paths come from the environment.
- Tests: `ctest -N` (needs a configured build) to count them, labels (`ctest --print-labels`),
  time `ctest` if the user is fine waiting.
- Platform: `if(WIN32)`/`if(UNIX)`, MSVC-only flags, `#ifdef _WIN32`, compiler minimum.
- Existing: `.clang-format`, `.clang-tidy`, `.github/workflows/*`, `ccache` use.
- Tools on this machine: `command -v cmake ctest ninja ccache clang-format`.

## A. Fast CI (`ci.yml`, runs on every PR)

**A1. Runner and compiler.** Recommend `ubuntu-latest` with the default compiler (GCC) for
portable code. Single-platform code (MSVC-only, macOS-only): the one OS it needs (Windows
bills 2x and macOS 10x on private repos). A repo that must build with both GCC and Clang: put
the second compiler in nightly.

**A2. Presets or plain flags.** With `CMakePresets.json`, recommend its CI-suitable preset
(`cmake --preset`, `--build --preset`, `ctest --preset`): it is the repo's own definition of
a build. Without presets, the template's plain `cmake -S . -B build` commands.

**A3. Dependencies.** Packages from the runner's `apt-get` for a few system libraries (add the
step); vcpkg when a `vcpkg.json` manifest exists. vcpkg is optional: the runner already has
it (`VCPKG_INSTALLATION_ROOT`), the manifest installs at configure time, and a binary cache
(`actions/cache` on the cache directory, keyed by `vcpkg.json`) keeps reruns short. If the
repo uses `CMAKE_TOOLCHAIN_FILE` in a preset, do not add a second one.

**A4. Build type and warnings.** Recommend `Release` for `fast` (it is what ships; optimized
builds expose more warnings). Add `-DCMAKE_COMPILE_WARNING_AS_ERROR=ON` (CMake 3.24+) or the
project's own `-Werror` option only if the repo builds warning-free already: otherwise the
first run is a wall of red.

**A5. Test scope in `fast`.** Whole `ctest` when it takes under ~2 minutes; otherwise a
label or name filter (`-L fast`, `-E slow`), and the rest in nightly. A repo with no tests
registered: say it, and still build (a build that compiles is the minimum check); delete
the `ctest` step, since it would pass without checking anything. Once tests exist, add
`--no-tests=error` so a lost `enable_testing()` fails instead of passing silently.

**A6. Formatting and static analysis.** `clang-format --dry-run --Werror` on changed files
only when a `.clang-format` exists. clang-tidy is slow: recommend nightly, not `fast`.

**A7. Draft PRs.** Recommend skipping drafts (already in the template). Only ask if the user
mentioned drafts.

## B. Nightly CI (`nightly.yml`)

**B1. OS matrix.** Portable code: recommend `[ubuntu-latest, windows-latest]`; add
`macos-latest` only when the repo ships for macOS or is public. Code that only builds on
one OS keeps that OS only; say so in the summary. Note that Windows uses a multi-config
generator by default (Visual Studio): the template passes `--config`/`-C` for it.

**B2. Build types.** Recommend `Release` and `Debug` (Debug enables assertions and
different code paths). One type when the build takes long (a half-hour compile): `Release`.

**B3. What nightly runs.** Default: configure, build, the whole `ctest`. Extras
(multi-select): sanitizers (ASan/UBSan, Linux), clang-tidy, a second compiler, cppcheck,
an install-and-consume test, a dependency-free build. Recommend sanitizers for any repo with
raw pointers or manual memory, nothing else without a reason in the repo.

**B4. Time and failure notice.** Default `0 2 * * *` (02:00 UTC). Solo repo: nothing more.
Team repo: the `report-failure` job in the template.

## C. Local

Optional: a pre-commit hook running `clang-format` on staged files, only if the repo has a
`.clang-format`. If `core.hooksPath`, `.husky/` or `.pre-commit-config.yaml` exist, add there.
Do not touch the user's build directories or toolchain configuration.

## E. GitHub

As in [github.md](github.md): the required context is `fast`, never a nightly job; first
nightly run: `gh workflow run nightly.yml`.

## Checks (step 4)

Run the `fast` commands as written, in a scratch build directory: configure, build, ctest.
They need the toolchain, so say what you could not run (no compiler, no vcpkg, a dependency
that needs a machine you lack). A repo already red on the default branch: report, and let
the user choose between fixing and narrowing the scope.
