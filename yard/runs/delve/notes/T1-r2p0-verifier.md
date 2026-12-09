# T1 r2 p0 verifier notes

- 2026-12-08 start. Late notes read: LN1..LN11. Read r2 reports (gap-briefs, unit-1-confirm, integrator) and T1.json.
- Plan: recheck tree, tests, gate tools, guard claim independently; mutate tools in a scratch copy (never in the lane).
- Lane: clean at 4e8bef13; 83f3b094..4e8bef13 is the fixer's 13 files. Confirmed.
- Guard: trunk is now at da35a63b (22:23:55, 37 s after the integrator's report at 22:23:18). It removed the address scan. The trunk's guard() over 90876505..4e8bef13 (words, T1, delve) gives 0 faults. At 9a9be635 the rule does fault on the 3 lines (claim right then). So the reports' worst-3 open item and ask T1-clock are overtaken.
- Key point: r1's fixer work (13 files) was never verified; r1's verifier ran before the fixer. Mutate the fixer's fixes in a scratch copy.
- Late notes reread: LN12 added (owner, placed T2: story hook/title/villain). Not mine.
- Baseline in the lane, each alone: test_tools 22 ok, test_measure_refs 17 ok, probe 13 pass; tags.py 3 and 19 (0 unresolved); refs check exit 0; refs new empty stdout. Lane still clean.
- Scratch mirror: $S/repo (fake root with top-level names, yard symlinked to the lane's yard read-only). Mutations run there only.
- Gate words (graph.ts:60) and DESIGN T1 row read. T1 has one fix round (gap briefs): this is it.
- LN12 timing: T1 r2 p0 started 04:15:02Z, LN12 at 04:24:39Z, so unlistedFaults will not fault it at this stage end. List it anyway.
- look.md's 46 table rows and footer equal `measure_refs.py table` now; compare 0 of 35 flagged; counts 43/253/0 failed.
- probe-search.json wide summary recomputes exactly; 72/820 worse, 15/431 with no chance.
- Mutations so far (mutate.py, mutations.json): tools 22 run: fixer's reverts caught (T1,T3,T4,T7,T10,T11,T12,T19,T20,T21,T22); survive: T2,T5,T6 (F5 parts), T8 (list caption paragraphs), T13/T14 (stricter; real files fail), T16 (ls-tree; lane is sparse but no row needs it), T18, T23 (a reader dropped from MERGED), T24 (entry with no bracket), T30.
- Probe: P1 caught; survive P2,P3 (re-run check: only plan count tested), P7, and the whole wide measure: P8 gap sign flip, P10 wide at default beam, P11, P15-P19. The test's 6 decisions have 0 worse (all gaps 0): its worse check is 0 == 0. Wide is K13's named measure (research.md:1377) for T3/T5.
- measure_refs: M1-M16 caught (r1's 14 survivors all caught now). M19 (orange split's own saturation cut) and M20 (counts' dark threshold) survive.
- Report drafted at run/results/T1/r2/p0/verifier.md; placeholders MEASURE_ROWS / MEASURE_FINDINGS to fill when M21-M25 finish.
- Hand Public check of the lane diff: no home path, mail or name; dotted quads only on the picture-title lines.
- Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation copy, upscale cut, mean orange split). Scratch copy restored identical. Report written whole. Late notes at final read: LN1-LN12.
