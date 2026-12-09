# T1 r2 p0 fixer notes

- Late notes read at start: LN1 to LN12.
- Lane: /yard-trunk-lanes/words (words lane), branch yard/delve/T1.
- Task: fix the verifier's findings 1 to 5 (tests for the wide measure, the re-run check, tag fixes, refs.py rules, measure_refs printers).
- Late notes reread: LN1 to LN12, no new row.
- Done: probe-search.test.ts (+4 tests, 1 replaced: widen gap/worse, a real wider-beam win, re-run check on best and cap, ms vs botMs, wide summary field by field); test_tools.py (+5: run-on tag cites nothing, code span across lines, trailing caption with code, list-caption paragraph, sparse root, every merged reader, entry with no bracket); test_measure_refs.py (+6: C* 14.3 stripe, 4%/6% upscale, printers on made-up refs, look.md holds table). readers.py docstring: trailing caption read with code blanked.
- Suites: tools 27 ok, measure_refs 23 ok, probe 15 pass.
- Next: rerun the verifier's mutate.py breaks on a scratch copy.
- Late notes reread: LN1 to LN12.
- Break run (verifier's mutate.py on scratch copy t1fix/): T2, T5, T6, T8, T16, T23, T24, P2, P3, P7 now caught. T13, T14, T30 survived the first run: added tests (every row compared, site-name own address not compared, title with a full stop). tools now 29 ok. T18 left: equivalent on any address with a dotted host.
- Late notes reread: LN1 to LN12.
- T13, T14, T18, T30 now caught (T18 by an outside-address test). All 58 of the verifier's breaks caught.
- Round 1's 9 surviving tool breaks (ranges x2, wrapped entry, own table, headline under heading, bare id, HTML comment, unknown and readerless bracket): made again as R1-R9 (t1fix/mutate_r1.py); all 9 survive the HEAD suite, all 9 caught by the new one. tools now 35 ok.
- Next: report.
- Late notes reread before finishing: LN1 to LN12. Report written: run/results/T1/r2/p0/fixer.md.
