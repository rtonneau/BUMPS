---
type: llm
focus: trace
weight: 1
---

parse and parse_legacy (with --features legacy-input) are still public and return the same tags and the same ParseError values as at the starting commit for representative valid and invalid inputs (normalization, duplicates, the tags: prefix, blank input, an empty tag, an invalid character, a tag over 32 characters), shown by tests or commands that ran and passed after the change
