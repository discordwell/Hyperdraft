# T4 r2 p0 unit-3-cage notes

- 2026-12-13T07:01:44Z started. Lane: yard-trunk-lanes/harness. Paths: mechanics/cage/{index,port,data}.ts, test/{cage,cage-check,cards}.test.ts, test/helpers/cage-fixture.ts.
- Late notes read: LN6..LN256 (same list as brief).
- port.ts, data.ts, index.ts written; tsc clean on them. port gives `count` and `star` beyond types.ts (rules unit asks the integrator to add CagePort.count and ThingView.star); typed as `Port`/`View` intersections so it holds before and after.
- Decision: case `mech.cage.calls` (enemy ids a boss can call; enemyOp `call` n indexes it). Not in types.ts CaseData; read as `CaseCage` in data.ts. Each comes in at most once; `written` counts them from the start so progress never falls at a call (promise 23).
- Decision: cageCheck bounds a move's mend by the starter's best hand on one thing (scare + Loud, top `draw` cards: 28) and its whole nerve; a move's cuts by the starter's bars (18). Picked words (runNow, lockOne) aimed = "played on one loose thing and not another".
- Decision: added endTurn.read (typed "hold..." -> hold; "End turn", "shut...", "the cage bursts..." -> press).
- Late notes re-read at this append: unchanged (LN6..LN256).
- Tests written: test/cage-check.test.ts (24), test/cage.test.ts (40), test/cards.test.ts (65); all pass on the lane with siblings' rules/words/worth/dare as they stand (~01:25 local). Each break's thrown message read in scratch: each fails for its named cause.
- tsc clean on my files (also with noUnusedLocals).
- Late notes re-read: unchanged.
- mechanic.contract on the pack fails on "a cleared room was held open" (the probe's hp-0 felling under atZero stays): ask T4-cleared-stays, filed by a sibling. With the dare's `cleared` taken off in scratch, the check passes on the pack: the cage's probe (progress, value, JSON) is clean.
- Speed: greedy 12 pack fights 0.14 s, t2 0.29 s; no data cache needed.
- Writing the report. Late notes re-read: unchanged (109 rows).
