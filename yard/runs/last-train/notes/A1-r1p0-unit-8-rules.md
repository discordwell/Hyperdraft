# A1 r1 p0: unit-8-rules notes

- Started 2026-12-20. Read worker.md, the brief, the architect's report. Late notes: 64 rows (LN209 to LN414).
- Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/A1/r1/p0/unit-8-rules.
- All 8 units started about the same time (scratch folders 11:56-11:57); I work beside them and sync last.
- Wrote yard/games/last-train/bible/sync-rules.ts (beast's, renamed), test/rules-file.test.ts (beast's plus: a test-held
  promise's named title must be a running it/describe; rules speak to "you"; edge fields), test/examples.test.ts (beast's).
- rules.json promise 14's test now names acts.test.ts's describe title (the old title was in no file).
- Census plan: sim-runs --runlog with the measuring rung (no fitted run policy, so the search rung + p4 + run search),
  then replay each log with a module-load hook that wraps acts.ts doOne and counts acts whose resolution changed nothing.
- 12:30: census tool works on greedy logs (0 resolutions outside the step's own state). Timing the measuring rung now.
- Loop finder (2000 trials) on the shape: 10 loops, none flagged; all energy-neutral draw loops with no damage.
- couple-twice: first coupling cycles 9 of 10, +2 Block a pass; second cycles 8, +2 more (4). Second >= first.
- Late notes: 64 rows at this read.
- 12:40: all 45 examples land and pass (examples.test.ts 46 of 46); rules-file.test.ts 8 of 8; sync --check in step.
- Sibling edges, probed in scratch (tools/edges.ts): Double Shift on flatcar 1, Cut Loose at the rear, Open Her Up at
  the rear fire/uncouple nothing (Open Her Up still throws its Cinder: its own act); Coupling Rod at the front swaps and
  fires the two nearest (words unit's change). Edges written on train.again and train.pick-up-cap (Long Siding past cap).
- Measuring-rung timing: ~5 min a run a thread under load 47; a replay on changed code is refused, so the census runs
  once the units stop editing.
- 12:35: mended run.ts fireCar: the `fire` line names the flatcar the car stands on when its fire ends (examples-train
  finding 2, words open 4). Regression test in test/run.test.ts (fails without the fix, checked). Promise 7's rod numbers
  in run.test.ts updated to the rod-ends rule (words open 1). rod-fires-no-rod's three `fire` ends updated in
  examples/train.ts (examples-train's file; its unit had finished; a `fires` helper default arg `endsOn`).
- Left for the owners: train.again's "at most once a pass" (words.ts trainRules; examples-train finding 1); a swap is
  never told (acts.ts swapCars; finding 2's other half).
- 12:55: census done: 48 Hard runs on dev seeds 0-47 by the measuring rung (search rung, p4, run search; no fitted run
  policy so no reference rung), 17 won; all 48 replayed, none refused, 0 resolutions outside the step's state;
  1,184 of 26,811 act resolutions did nothing (4.4%). Greedy cross-check: 200 runs, 0 won.
- Loop finder at 20000 trials: 30 loops, none flagged. Text game played rod-fires-no-rod by --example: lines name where
  each car stands now.
- index.ts reads trainHub (chart's ask); the berthHub alias and its one test use stay with the chart's files.
- Game tests 515 of 515, tsc clean, sync in step; mechanic.contract, promise-examples, text-from-data, player-text-words,
  owner-numbers pass.
- Late notes re-read: 64 rows, unchanged.
- 13:00: edge added on train.car-hit (a hit on a gone car lands on you; hook/pull take nothing; boarder takes nearest).
- Report written: run/results/A1/r1/p0/unit-8-rules.md. Late notes at last read: 64 rows (LN414 the newest), unchanged.
