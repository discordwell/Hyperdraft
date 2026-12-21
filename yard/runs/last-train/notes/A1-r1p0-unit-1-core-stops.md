# A1 r1 p0: unit-1-core-stops notes

- Started. Read worker.md, brief, architect report, late notes (LN209..LN414; only LN360 is A1's and mine in part: loseForRun after-fight case, dropFromRun).
- Lane: yard-trunk-lanes/last-train/gameplay. Scratch: lanes' scratch/A1/r1/p0/unit-1-core-stops.
- Built (uncommitted, lane): mechanic.ts stopActHere/stopOffers/stopSays + hubOffers lists the stop's offers on the board; map.ts enterMechStop (forced single taken, then endDay), playSceneAct, standOnStop, markActed, saysOf mech + MapStopView.offers, StopKindDef.acts in spacingOf(rules, act)/countsOf/makeMap/mapFaults; days.ts scene acts in startDay, board mech marks acted, act's end via dropFromRun; zones.ts dropFromRun + loseForRun closed form (EncSim.closed set by finishEncounter); fence via dropFromRun; examples run.ts stop/scene/offered/inDeck; sim policy doesFeatures mech. tsc core/sim/discover/protocol clean.
- Decision: stopActHere moved from map.ts to mechanic.ts (hubOffers calls it; mechanic.ts imports nothing of run/, so no cycle). Day semantics: entering a mech stop ends its day (as rest); offers listed while day === row+2.
- Next: tests in packages/core/test/run + examples, sim test; run core/sim suites; last-train tsc.
- Tests written: packages/core/test/run/stops.ts (fixture), map-stop-acts.test.ts (12), lost-for-run.test.ts (3; fails without the closed form), packages/core/test/examples/stop-forms.test.ts (8), packages/sim/test/stop-acts.test.ts (4).
- dropFromRun moved to engine/lookup.ts (beside createCard): importing zones.ts from days.ts reordered module evaluation and broke the mocked pool-draws-129 test.
- Suites: core 64 files / 622 green; sim+protocol 132 files green (2 load timeouts, both pass alone); discover 48 / 215 green.
- Next: games' tsc (last-train, stub-map, others), first game's examples + wiki, contract check, harness ask A1-stop-act.
- HubAt stop member gained `opening: false` (only-skating's standsOn read at.opening off every non-board screen). Cost: unit chart's test helper atStop (games/last-train/test/runstate.test.ts:152) needs `opening: false`.
- Ask A1-stop-act filed to harness in run/asks.jsonl.
- Final: core 64/622, plus sim stop/hub tests: 69 files 642 green; tsc clean across packages, harness, loops, other games. Report written: run/results/A1/r1/p0/unit-1-core-stops.md. Done.
