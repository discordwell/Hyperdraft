# T4 r2 p0 fixer notes

- 2026-12-13T08:33:27Z started. Lane yard-trunk-lanes/harness, branch yard/beast/T4. Scratch yard-trunk-lanes/beast/scratch/T4/r2/p0/fixer.
- Read worker.md, brief, late notes (LN6..LN256, 109 rows), verifier and integrator reports.
- Verifier findings 1-16 are the work. Finding 1: gate fails on mechanic.contract (harness probe, ask T4-cleared-stays open, no answer on trunk). Plan: delete the dare's `cleared` say (it brings no one, changes no outcome; run.close judges the same dares), make game.test it.fails plain, reword 13.2/13.4/13.5/promise 19.
- Findings 2,4-10,12,13: tests through the engine that catch each surviving break. Finding 3: real defect (call twice), fix + regression test. Finding 11: rounding vs sim.py. 14-16: asks.
- Base gate at 6e996a13d: all pass but mechanic.contract (cleared). Gate takes ~2 s.
- Decision: delete dare `cleared` say. T3 r5 referee G3 itself names "its cleared say or run.close". run.close runs in finishEncounter before closeCase (after encounterEnded). Update dare.test (say-specific test, deafToTheMiddle, withoutSay), game.test (unsaid, it.fails), synthesis 13.2/13.4/13.5/promise 19.
- Finding 14 already has ask T7-close-true (to gameplay, stage A1). 15, 16: file harness asks.
- Finding 11: synthesis states no rounding for Cornered; sim.py int() truncates -> corneredStacks floor (architect rule: follow sim.py where words leave it open).
- 2026-12-13T08:41:40Z finding 1 done: dare say deleted, game.test plain pass, dare.test updated, synthesis+plan reworded. call-twice fixed (CageState.called). Cornered floor. tsc clean, beast tests 412 pass + 1 expected fail.
- 2026-12-13T08:46:54Z regression tests written for findings 2-13: rules.test (corners), cage.test (engine port), dare.test (carried dare, standing bars), counts.test (claims both ways), value.test (door term), pack.test (rest heal, cell row), forks.test (arms in play). Next: full suite, mutation check on a clone, asks 15/16, report.
- 2026-12-13T08:50:14Z mutation check: 25 breaks (21 verifier survivors re-run, i-call-twice and the Cornered rounding re-expressed on the fix, the say put back, the close's judging cut) all caught (scratch muts.tsv). Filed asks T4-nan-order, T4-incoming-hold (harness). Finding 14 waits on T7-close-true (A1).
- 2026-12-13T08:52:41Z final: tsc clean, beast 436 pass + 1 expected fail, soak 6/6, harness/core tests reading beast 494 pass, gate all pass at 6e996a13d+dirty. Writing report.
