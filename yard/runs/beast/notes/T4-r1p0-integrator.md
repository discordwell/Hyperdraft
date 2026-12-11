# T4 r1 p0 integrator notes

Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T4`, base `a6e4a37e2`. Scratch:
`yard-trunk-lanes/beast/scratch/T4/r1/p0/integrator`.

## Start

- Read worker.md, the brief, late-notes (LN6 to LN40), the architect's report and the eight units' reports.
- All units' work is uncommitted in the lane. Join order: architect's contract, press, words, pen, dare, map, pack,
  forks, docs.
- Contract changes asked: unit 1 (`burstNow` call `burstPen`; a `walked` event), unit 3 (port's `emit` names things
  through `penSayIn`), unit 4 (`DareState.mat`; `bestShut` comment), units 6 and 7 (the pen reads the case's hiders),
  unit 6 (`people` in the pack), unit 8 (notes to correct where bodies differ).

## Joined

- Checkpoints: architect 74bfa7fa3, press 263d0b56a, words 2d800edf5, pen 81a32895c, dare 6ed4218d1, map f49e4f6e7,
  pack f16183c6c, forks ae3595ba6, docs 6a695db4b.
- `pnpm game --game beast` at the docs checkpoint: ok in 108.6 s (4561 fast tests, 1 expected fail).
- Late notes re-read: still LN6 to LN40.

## Fixes

- The pen read hiders from a thing's data only; the map lists them on the case. Now `pen/data.ts` `hidersIn` reads
  both, `penCheck` checks a case's list, `record.ts`'s copy is gone. Regression: game.test "promise 14 on the probe
  pack" and forks.test's hider test fail without it. Checkpoint 297dd7aa2.
- The units' contract asks: the port names the things in each event's line (`penSayIn`); `walked` added to
  `PenEvent` for the High Ceiling's walk-out (press.test reads it); `DareState.mat` and the `bestShut` comment,
  `DareFight` gone. Unit 1's `burstNow` ask was already done by unit 2 (`burstPen`). The pack's `people` was already
  set. Checkpoint f43dfb1f9.
- 19.3's breaks: three had no test. Added: promise 22 through the engine (the `draw` read from the draw pile alone,
  caught: 3 where 8); promise 9's day card on an empty pen (`days: "any-pen"`, caught); `progress` falling at a burst
  by `mechanic.contract`'s probe is NOT caught: the probe's walks see 119 fight states and none with a thing held.
  Filed ask `T4-probe-held`; the test is an `it.fails` named by it. Checkpoint 7502f06f6.
- Docs notes corrected (statuses, `walked`, the door's name, hiders on the case). Checkpoint bb63807ae.
- Gate at f43dfb1f9: all five gates and both advisories pass.
- Loop at bb63807ae: ok (530 s under load). Soak: 4 passed. Gate at bb63807ae: all pass. Fork hidden at one seed now
  reads 36% of intents hidden.
- Report written: run/results/T4/r1/p0/integrator.md. Late notes at the last read: LN6 to LN40.
