# G2 r1 p0 unit-3-run: notes

- 2026-12-17 start. Unit `run` of the architect's plan. Lane: graphics. Paths: client/grid.tsx, client/behind.ts, client/dress.tsx, client/seam.ts, client/test/ahead.test.tsx, client/test/dress.test.tsx, client/test/seam.test.tsx. No earlier notes.
- Read: worker.md, the brief, the architect's report, late notes (131 rows, LN6..LN416, S1-Q1, S1-Q2).
- Read the code: grid.tsx, behind.ts, dress.tsx, seam.ts (stub), fixtures.ts (stub; unit fixtures fills it), shape.tsx G2 section, slice.tsx and views.tsx wiring; core endDay (actEnded/actStarted), panelsOf, MapView; the check map-shows-ahead (leftByContent, waits marks need data-mark-n).
- seam.ts written: seamOf walks the step's log for actEnded/actStarted; seamAt reads the act's closing and opening by panelsOf on the run's flags and kit, null in Act 1 and from day 2 of the act. Lines named as views.tsx scenePictures names them.
- behind.ts: a walked-past room says where its thing waits (this act's last fight, or a later fight by name: the gate); the bar counts this act's and the earlier acts' hard rooms walked past (`earlier`); the last fight's waits read every held flag. Act 1 on the pack reads as before (earlier 0).
- Late notes read again at this append: 131 rows, none new.
- grid.tsx: every content read through gameAt (planOf, stopSays, eitherSays default to gameAt(o); SitePlan takes `game`, else the game planOf read the plan with); the sheet's place and "SHEET n OF N" from the game; data-plan-sheet carries ART.plan(act); GATE_ACT 3: last stop drawn with the `gate` glyph, and the gate's page pinned beside it in the sheet's SVG with the number (gateNumber: a no-flag slot of the last fight named SCP-n); the waits mark is a queue, one `waits` glyph per thing (queueOf caps to the grid's room with a +k count), data-mark-n kept on the whole; cell names from the game.
- dress.tsx: route(o, g = gameAt(o)); placeOf(act, g); the chapter's place from gameAt.
- seam.ts: seamAt(o, g = gameAt(o)) so a test can pass a hand-made second act.
- Tests: test/seam.test.tsx (new, 6 pass, the fixture's step-that-ends-Act-1 among them: 159 greedy steps, seamOf == seamAt); ahead.test.tsx and dress.test.tsx gain the three acts' tests. Both fail to load now on art.tsx line 440 (SMUDGE undefined): unit look's file mid-edit, not mine; retry.
- Neighbours: fight.tsx:171,173 still read behindCount/moreAhead with the pack (`game`); facts.tsx reads behindCount(gameAt(o)), so on Acts 2 and 3 the fight bar's count and the facts' truth differ: for the fight unit or the integrator.
- Late notes read again at this append: 131 rows, none new.
- art.tsx loads again (look unit's SMUDGE landed). My three test files: 41 of 41 pass (seam 6, dress 26, ahead 9). Two regression tests shown to fail without their fixes (the gate's queue with the old waits read; the Route with the pack's acts), then restored.
- behind.ts: a hard room walked past in the run's last act says it waits at the Front Gate by name, not "the boss" (test: Act 1 and Act 3 on the fixture).
- Client suite less sweep-sample: 351 of 356; the 5 failures are facts.test (moments: frames unit), screens.test (G2 frames not yet scripted: frames unit), look.test (data-crowd: look unit). None reads my files.
- Sheet SVG of Act 3 rasterized in scratch (dump/): the page with SCP-3125 pinned left of the gate at 560 and 320 wide; reads right.
- Late notes read again at this append: 131 rows, none new.
- Report written: run/results/G2/r1/p0/unit-3-run.md. Late notes read before finishing: 131 rows, none new. No process left running; nothing committed.
