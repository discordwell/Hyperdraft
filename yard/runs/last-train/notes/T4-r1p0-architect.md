# T4 r1 p0 architect notes

- Started 2026-12-13. Lane: yard-trunk-lanes/last-train/gameplay (branch yard/last-train/T4). Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/architect.
- Late notes read at start: LN209-LN225, LN275-LN280, LN284-LN290 (30 rows).
- Read: worker.md, brief, late notes, T3 synthesis report + document (whole), T3 referee, X4-contract, harness-X4 T4 steps, core mechanic.ts/turn.ts/zones/damage/intents/content map types, Plan type, T5 job reader, beast T4 r1 architect report and plan/forks as template.
- Decisions so far: core is in the gameplay lane's paths, so T4 adds `hooks.afterDraw` to core (answers T3-run-after-draw) instead of a stand-in; draws counted by the train itself (all card draws are train acts), so T3-drawn-this-turn is not needed; probe pack on the lead board (map/Pick-up stop is A1's, waits on T2-scene-stop/T2-herd-count); Devil added to the probe (3 acts); Town's state-based move is one enemyOp whose words state both branches; LN284 Berth: init orders it on top, train couples it after the turn-1 draw; LN285 six forks added; LN286 rules as pure run-state functions + 3 counts declared.
- Late notes re-read before writing contract: unchanged (30 rows).
- Wrote: core `hooks.afterDraw` + `runAfterDraw` + call in engine/turn.ts, test packages/sim/test/contract/after-draw.test.ts (4 pass). Game contract: mechanics/types.ts, train/{tuning,cards}.ts, ash/tuning.ts, content/keys.ts, bible/plan.ts (24 promises), bible/forks.json (12 forks, 27 arms; parses through forksJob + parseSpec), stubs train/{data,port,acts,run,whistle,aim,foes,payload,value,counts,words,scales,runstate,index}.ts, ash/index.ts, test/helpers/fake-port.ts; tsconfig includes players/. tsc -p games/last-train clean. Running pnpm game.
- Late notes re-read: unchanged (30 rows).
- pnpm game first run failed on tsconfig.test (StepOptions.events); fixed in after-draw.test.ts; rerun green (99.6 s). after-draw test fails 3 of 4 with the call removed (checked, restored).
- Gate: fails only on engine.promise-examples and mechanic.contract (build missing), others pass on the scaffold.
- Filed ask T4-after-draw (harness). Report written: results/T4/r1/p0/architect.md. Late notes re-read before finishing: 30 rows, unchanged.
