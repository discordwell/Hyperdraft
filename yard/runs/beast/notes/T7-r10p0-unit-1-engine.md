# T7 r10 p0: unit-1-engine, notes

Unit "engine" of the architect's plan (run/results/T7/r10/p0/architect.md). Paths: yard/games/beast/client/engine.tsx,
turn.tsx, slice.tsx, test/engine.test.tsx, test/rest-seen.test.tsx. Lane: graphics (yard-trunk-lanes/graphics).

## Log

- Start. Late notes read: 115 rows, LN6 to LN383. Mine: LN155, LN156 (on the cage). LN152, LN153 met in part by the
  engine test (the moth past its nerve is offered both ends with their prices).
- Wrote client/turn.tsx (turnFrom, offerOf, endsOf, previewsOf, waits), client/engine.tsx (template's over core's state,
  legal keeps both ends, observe adds turn, block, inCells, wonLast, owed, fallen), client/slice.tsx (template's less
  dug, no kept). rest-seen test typed on BeastObs, dug dropped. tsc clean on my files but for `../art/fallen.ts`, the
  fallen unit's, not yet written.
- Defect found: the template's `legal` drops every end-turn payload but "", so on the cage (payloads press, hold) no end
  of the turn is offered at all. Regression test goes in engine.test.
- Row measure: `planRow` = stop.row + 1 (0 off the plan), the cage port's `row()`; days and `fallenIn` read it.
- Late notes re-read: still 115 rows.
- test/engine.test.tsx written: 16 tests, green with the fallen unit's real `art/fallen.ts` (it reads the same row
  measure, stop.row + 1). The ends regression proven: with the template's filter put back, "are the pack's own" fails.
- Each end's name is `spokenName` (the pack's `endTurnNames`), so the disc's words and the engine's `name` agree.
- Added: a pending choice (Read Me the Rules) leaves `turn` null and offers no end; the fallen test reads 8 seeds and
  sees people on the cold open.
- rest-seen test cannot run yet: index.tsx (words unit) imports gestures.tsx (fight unit), not written yet.
- Added a save test (round 1's SCHEMA * 100 + 1 save is stale through the shell's openEnvelope; this build's loads) and
  `played` on the shut test. 17 tests green. tsc clean on my files in both projects.
- Late notes re-read: 115 rows, no new ones. Writing the report.
- Report written: run/results/T7/r10/p0/unit-1-engine.md. rest-seen still cannot run here (gestures.tsx missing);
  left to the integrator. Late notes at the last read: 115 rows.
