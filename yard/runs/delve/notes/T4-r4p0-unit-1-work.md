# T4 r4 p0 unit-1-work: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (28e5cf211, contract uncommitted). Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T4/r4/p0/unit-1-work.
- Late notes read at start: LN1..LN93 (93 rows).
- Paths (architect): mechanics/course/work.ts, tiers.ts; test/work.test.ts, test/first-minute.test.ts, test/helpers/fake-port.ts, test/helpers/first-minute.ts, test/helpers/planted.ts.
- Read: worker.md, brief, architect report, synthesis 16.0-16.3, 6.1 round 5/6 tables, 2.4/2.5, section 3 road rows, 9.0, r6 probe.patch (work.ts part) and rules/Y.json; my files and their baseline failures (architect's vitest-contract.txt: 15 in work.test, 2 in first-minute.test).
- work.ts written: beside things fire first (port.fired(-1)), Temper lift by temperTiers (set Work from its right; beside from whole row; largest counts; rings as set and when it lifts more than an earlier Temper), Fold by foldNow (largest standing not flat; foldSteps x its M; fresh strike for its counted kind under foldFresh; toppleFold), goesBeside after the Work with `beside` event, reach() empty from beside, alone for Temper with no edge to its right. tsc clean in work.ts.
- fake-port.ts: STARTER_TIER (1) in rulesOf; emit call records `about`.
- Late notes at this append: LN1..LN93, none added.
- work.test.ts rewritten: promises 1,3,4,5,7,12,18,19,22,25,28,29 (x3 settings),32 (+todo A1),33; switch tests (foldFresh, foldShape, toppleFold, temperPer, temperRings, temperBar); 28 breaks each on a planted copy, each matched to its labelled case. 73 pass, 1 todo.
- first-minute.test.ts: promise 25 engine part to 2M a tier up (round 5); starter-tier check. helpers/first-minute.ts narrowed to FightUnit (forks unit made Unit a union). 14 pass. tsc: no error in my files.
- Late notes at this append: LN1..LN93, none added.
- Gate on the dirty tree: 4/4 gates pass (promise-examples 34). Game fast tests: 490 pass, 1 fail (course.test promise 27 text, LN94's change, units course/pack). Logs in scratch: vitest-game.txt, gate.txt.
- LN94 added while I worked (placed T4): content/index.ts firstMoveShown, course.test unlit case, plan scalesSaid: not my paths.
- Report written: run/results/T4/r4/p0/unit-1-work.md. Late notes at last read: LN1..LN94.
