# T4 r1 p0 unit-6-module: notes

- 2026-12-13: started. Lane `yard-trunk-lanes/last-train/gameplay`. Scratch `yard-trunk-lanes/last-train/scratch/T4/r1/p0/unit-6-module`.
- Paths: mechanics/train/{index,port,data,runstate}.ts, test/{module,runstate,data}.test.ts, test/helpers/train-fixture.ts.
- Late notes read at start: LN209-225, LN275-280, LN284-290 (30 rows).
- 10:13: wrote data.ts (parse + check), port.ts, runstate.ts, index.ts, test/helpers/train-fixture.ts, test/data.test.ts (18 pass).
  - `train` exported as core `Mechanic` (typed object cast once): `Mechanic<TrainState, TrainRun>` is not assignable to `Mechanics.defining` under strictFunctionTypes. Ash has the same problem (pack's content/index.ts fails tsc on it): ask the integrator.
  - `endTurn`: delegates to `trainPayloads(es.game)`; name-without-fight/cards/read get a NO_GAME proxy (payload unit ignores `_game`).
  - Added `draw` member for Long Siding's draw 1 fewer (8.3), constant LONG_SIDING_DRAW (not in tuning: integrator).
  - Late notes re-read at 10:13: unchanged (30 rows).
- 10:18: runstate.test (13) and module.test (14) pass; data.test 18. Gate in the lane: all pass (first run failed content.board-ways: the foes unit reads `ctx.foe` and `port.foeHit`, not in the contract; I supply both in ctxOf/portOf, typed by foes.ts `FoeReads`/`FoeHit`; regression test in module.test).
  - belongs.py check over my files: exit 0.
  - Late notes re-read 10:18: 30 rows, unchanged.
- 10:21: final. 45 tests pass in my three files; whole game folder 325 pass (lane at 10:18); gate passes. Report: results/T4/r1/p0/unit-6-module.md. Late notes re-read: 30 rows, unchanged.
