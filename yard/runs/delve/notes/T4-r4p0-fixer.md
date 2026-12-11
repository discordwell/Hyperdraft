# T4 r4 p0 fixer notes

- start: read worker.md, brief, verifier, integrator. late-notes LN1..LN94 (94 rows) at first read.
- scratch copy: lane yard/ + docs/yard cloned to scratch/T4/r4/p0/fixer/copy; runner bin/locked.ts takes the worker lock.
- probes (logs/probe-*.txt): fold term (V6) decides 3 walls + 1 free block, wall vs stone Pick, Fold in deck: real wall, V6 pick; no Fold in deck: pick both. Temper term (V11) decides Temper vs Struck Lode / Light the Room / a 4th wall at 1 free block; never vs a plain hit (road bonus 30 wins). V16 flips LR vs Pick at 1 free block; V15 flips no row, but value LR beside (63) vs on block (45) equal under V15.
- D6 cause: players/record.ts has its own copy of workRules; forks.test:258 checks the copy. Plan: record.ts uses data.ts workRules; engine test of a stone edge under Temper beside.
- I2: add two-spike first-hand example + break. M2: made-up lost boss on first Work. V8: probe next.
- built: value.test (fourth wall/V6, Fold with no wall/V8, Temper over Lode/V11, beside describe/V15 V16), course.test (stone Pick under Temper beside/D6; two-spike first hand/I2), forks.test (lost boss first Work/M2), record.ts uses data.ts workRules (copy deleted; test imports moved). synthesis 16.3 two rows.
- break runner (bin/run-breaks.ts, logs/breaks.jsonl): all eight caught on the copy.
- late-notes re-read at this append: still LN1..LN94.
- late-notes re-read: LN95..LN108 added at 04:46Z while I worked. T4's: LN97 (doc: Cairn first as the wider play), LN98 (first hand deals no LR/Lode first), LN99 (LR keeps its block), LN100 (insertion search, grownInto patch in yard/notes/delve-why, regression: dev seeds 1000234/1000360/1000374 first Work lays Cairn on block 1), LN101 (Lampstone words; LR words say it keeps its block). Taking them. LN95 96 102-105 T5's; LN106-108 T7's.
- consequence: V15/V16 beside tests must move off LR (Temper or Lampstone).
- LN99 done in lane: kinds.ts LR no beside; rule course.stands; work.test promise5/33 + beside tests; course.test promise 33 + forecast via Temper; forks.json light-room arm keeps-its-block dropped (job arms 38, chunks 146); value.test beside examples moved to the Lampstone (noon row, pack value).
- LN98 done: init deals growing spikes as any card; rule course.first-hand; plan promise 20; course.test GROWERS example + break.
- LN100 done: insertion-search.patch applied; row.test unit; runs.test first-Work (LN100 seeds kept as given; Grain seeds 1000248/1001438/1001697/1002341 discriminate; break rightwardOnly).
- next: full fast suite, fix fallout; LN97 doc; synthesis; gate; breaks rerun.
- full fast suite 515 pass 0 fail; 11 breaks caught (logs/breaks2.jsonl). LN97/LN101 written; synthesis updated. next: gate, soak.
- gate pass (5 gates), tsc clean, fast 515 pass. Soak: order line now holds (50.9/48.9) but turn-1 test red (2 of 100 each difficulty), caused by LN100 (arm without it: none). Left for T5 (LN32, LN65).
- filed ask T4-lr-keeps (graphics). synthesis 19 item 7 updated. Report written: results/T4/r4/p0/fixer.md.
- final late-notes read: 108 rows (LN1..LN108).
