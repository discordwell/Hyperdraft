# T1 r1 p0, unit-1-tools: notes

- Lane: yard-trunk-lanes/words. Paths: docs/yard/beast/research/tools/**.
- Late notes read at start: LN6 to LN12. None names the tools; LN6 (the hero is "the Beast") feeds D5 (no "beast" match string).
- Baseline: delve's tags.py on delve's 10 files (check.md left out) lists 22 untagged, 0 unresolved; with check.md, 52 untagged. Its tests: 35 pass.
- Plan: readers.py (blocks kept; map per game; path-form citations; first References table; addresses), tags.py, belongs.py, test_tools.py.
- Written: tools/readers.py, tags.py, belongs.py, test_tools.py. 28 tests pass.
- Parity: `tags.py --map delve` on delve's 11 files prints exactly what delve's tags.py prints (52 lines; 22 without check.md), diffed.
- Beast map on delve's files: 921 address lines, all real hosts (checked by hand, grouped by host); no file name or abbreviation listed.
- Mutation probes: 17 breaks of the tools (tag word, first table, addresses off, Not reached, path tokens, git fallback, TLD list, normalise, References skip, owner clash, lower-case, hero word, mechanic, wrap line, section prefix, cited vs prose x2); all 17 turn a test red.
- Late notes re-read: LN6 to LN12, no new rows.
- Finished: report written, T1-tools filed, late notes LN6 to LN12 at last read.
