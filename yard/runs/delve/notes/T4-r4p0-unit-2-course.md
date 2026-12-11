# T4 r4 p0 unit-2-course notes

- Lane: yard-trunk-lanes/gameplay (branch yard/delve/T4, base 28e5cf211). Scratch: yard-trunk-lanes/delve/scratch/T4/r4/p0/unit-2-course.
- Paths (architect): mechanics/course/{index,data,port,words,forge,forecast}.ts; test/{course,course-check,scales}.test.ts, test/helpers/course-fixture.ts, test/probes-{findings,r2,r3,r4}.test.ts.
- Started: read worker.md, brief, architect report.
- Read late notes LN1-LN93 (93 rows). Read synthesis 2, 3, 6.1, 9.0, 16. Baseline: my 7 files 13 fail / 152 pass (scratch vitest-start.txt); tsc errors in words.ts (op.per), scales.test.
- Plan: index.ts init (spike first), RULES (spike, count, fold-strike, temper-row, stands, first-hand); words.ts roads + spikes (T7-spike-words) + walls (T7-wall-mend-words) + beside lines; port fired at -1; observe beside n/grows; tests course/course-check/scales/probes.
- courseText gets optional 5th param `starter` (default stone) so pack.test's 4-arg call still matches cardText.
- Done (21:3x): words.ts (roads, spikes, walls, beside lines, fireText -1), index.ts (init spike first, RULES spike/count/fold-strike/temper-row/stands/first-hand, observe grows+beside n), port/forecast comments. Tests: scales (rewritten, 12 pass), course-check (+7 tests, 23 pass), course.test (promise 20 r6, 28/29 mason+smith via engine, 30 forecast + blind break, 33 Light the Room x3 places + keeps-block break, beside fire -1, roads words/switches/rules), probes r2/r3/r4 updated. All 7 my files pass with work's current Work.
- LN94 arrived (03:15Z) after start: course.test promise 27 unlit case now expects the first move marked on the opening turn, plus a break (pack without firstMoveShown). Fails in the lane until the trunk's HR (core firstMoveShown, 7c8d0c516 via 35ea5240b) is merged in and content/index.ts (pack's path) sets firstMoveShown: true. plan scalesSaid is the contract's (integrator).
- Final: report at results/T4/r4/p0/unit-2-course.md. My files 210 pass / 1 fail (LN94, waits on trunk HR merge). All fast delve tests 490 pass, same 1 fail. Gate: 4 gate checks + 2 advisories pass in the lane. Late notes at last read: 94 rows.
