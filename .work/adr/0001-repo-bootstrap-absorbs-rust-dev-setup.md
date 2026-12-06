# repo-bootstrap absorbs rust-dev-setup

_ADR 0001, recorded 2026-12-06 (session 2026-12-06__ci-doctor-and-repo-bootstrap-skills)._

<!-- Format adapted from mattpocock-skills' domain-modeling (ADR-FORMAT.md): https://github.com/mattpocock/skills.git -->

`rust-dev-setup` set up CI and local hooks for Rust repos only, while the new `repo-bootstrap` sets up GitHub repos for Rust, Python, Node/TypeScript, C++/CMake and docs/plugin repos. We fold `rust-dev-setup` into `repo-bootstrap` as its Rust profile and remove the old skill outright in 0.6.0, with no redirect stub. This keeps one skill and one CI pattern (a fast PR check on Linux plus a nightly Windows/Linux matrix) instead of two overlapping skills. The cost is a breaking change: anyone who invoked `bumps:rust-dev-setup` must switch to `bumps:repo-bootstrap`.
