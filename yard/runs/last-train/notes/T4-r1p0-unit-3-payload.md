# T4 r1 p0 unit-3-payload notes

- Started. Lane: yard-trunk-lanes/last-train/gameplay. Paths: yard/games/last-train/mechanics/train/payload.ts, yard/games/last-train/test/payload.test.ts.
- Late notes read at start: LN209-LN225, LN275-LN280, LN284-LN290 (30 rows).
- Read: architect report, types.ts, cards.ts, fake-port.ts, whistle/run/acts/index headers, core mechanic.ts EndTurnPayloads, delve row.ts/forecast.ts, sim grow-order.ts, X4 contract (growth in every order, forecast, read), contract.check.ts read/forecast probe, promise-examples check regex.
- Plan: pure layer over TrainCtx (problem/menu/seeds/grow/forecast) + thin trainPayloads over es. Forecast records each fire as `run.fired[flatcar]` rising (types.ts RunTally), watched by a proxy on ctx.s: TrainPort has no per-fire member. Ask the integrator for an optional `TrainPort.fired` (delve's form) in the result.
- `game` param of trainPayloads unused (every member reads es); say so for the module unit.
- menu/seeds list ":hb" alone only when payable and it would do something (a car coupled or Drag above 0).
- Copies canonicalised in grow (a kind's copies take flatcars in hand order), so two orders of one kind are one payload.
- Built payload.ts (pure layer + trainPayloads) and test/payload.test.ts: 26 tests pass (2.5 s), the siblings' whistle/run/module/pack already in. Engine forecast == step's endTurn-block `fire` events on section 9's fight (4 turns). growthOrderFaults on the pack: none; after-only grow: search.one-order.
- Fire unit writes `s.run.fired` before acts (pre-order) and emits `fire` after acts (post-order): the forecast lists fires as they start; the narration tells an activated car first. Say so to the integrator.
- t2 bot on section 9's fight: ~1 s a fight with this search.
- tsc clean; `pnpm yard check --stage T4` in the lane: 10 of 10 pass. Report written: results/T4/r1/p0/unit-3-payload.md. Late notes at last read: 30 rows, unchanged.
- Late notes re-read before finishing: 32 rows (LN304, LN305 new, both not mine).
