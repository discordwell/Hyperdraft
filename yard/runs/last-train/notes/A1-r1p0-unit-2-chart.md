# A1 r1 p0 unit-2-chart: notes

- Started. Lane: gameplay lane of last-train. Scratch made.
- Read: worker.md, brief, architect report, late notes (64 rows, LN209-LN414; LN360 placed at A1). No notes of my own before.
- My paths (architect, unit chart): content/{map,fights,seams,keys,index}.ts; mechanics/types.ts, train/{tuning,runstate}.ts; players/record.ts, variants/**; test/{chart (new), runstate, pack, game, game.soak, story (only where broken)}.test.ts, test/helpers/**.
- core-stops is filling map.ts/mechanic.ts concurrently: stopActHere in mechanic.ts, a mech stop ends its own day and its offers stand on the next day's board (day = row + 2). My hub reads `at.screen === "stop"`.
- Plan: CHART (11 rows, width 2-4; kinds open/fight/hard[1,3]/pickup/deal[2]/find/water/shop; through 0 open, 10 water; counts hard 3 ways 2 [acts 1,3], pickup 2 ways 2, deal 1 [act 2]); marks from trouble in story chart/mark words; caseRows from story days; 7 row scenes (a1-free left: its free pick, content firstChoice, is not built).
- Built: content/map.ts CHART (+ SCENES), fights.ts marks (markOf, story chart/mark) and OWN_ROWS, seams.ts ROW_SCENES/rowPictures and PEOPLE over row scenes, index.ts map: CHART (daysPerAct 12, no days off), runstate.ts trainHub (stop acts pick-up/offer, scene acts pick-up/back-car, says, leave.worth), dropped pickUps (types, tuning) and the fight-close Pick-up; core loseForRun/dropFromRun used.
- map census: 1500 maps, 0 faulty, every kind 100% of runs. Route means per act (random routes): fight 4.6, hard 0.93, water 1.94 (incl. row 11), shop 0.92, find 0.93, pickup 0.64.
- Tests: chart.test.ts (11, through step), runstate (20), pack (11), game, story pass; soak passes (179 s file). run.test.ts 2 failures are Coupling Rod (unit words' rod-ends), not mine.
- Greedy, Hard, 30 dev runs: chart act-1 boss flatcars 5.0 [4,6], act-2 5.7; base lead board 5.0 and 6.0 (T5's four Pick-ups). Progress like base (lost 30 both; acts reached 11/16/3 vs 13/15/2).
- Amended synthesis 11 (As built A1; Find a choice of two).
- Read the Text game: day 2 board shows The First Switch; Daisy's line had no speaker -> content narration "marked" (regression test in chart.test.ts). The Offer lists "Sell <card> (<price> scrip)" beside the way on.
- goldSpread (LN540) tried and reverted: broke unit examples-ash-stops' exact-gold checks; left to A4/A6.
- swap doc line in types.ts mended (unit words' ask). runstate test atStop has opening: false (core-stops' HubAt).
- Asks: T7-scene-days answered (closed); A1-row-scene-art filed to harness (art handoff misses row scenes' pictures). Art handoff on the lane: 0 changes.
- Greedy 60 dev runs Hard: act-1 boss flatcars 4.97 [4,6] (Pick-ups 1.97), act-2 5.89 [4,7] (0.84); T5's 5 and 6.
- Report written: run/results/A1/r1/p0/unit-2-chart.md. Late notes re-read: 64 rows, unchanged.
