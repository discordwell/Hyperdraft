# A1 r1 p0: unit-9-examples-spikes (notes)

- Unit: examples-spikes. Paths: yard/games/delve/examples/spikes.ts (lane gameplay). 16 ids owed.
- Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-9-examples-spikes.
- Late notes read at start (LN1..LN150). A1 rows are other units' (course, noise, words, run); mine: none placed directly; LN34 (WORDS) applies to my titles.
- 02:46Z..: wrote examples/spikes.ts, all 16 ids. Scratch runners: run-mech.ts (own MechCheck impl, traces), run-core.ts (core runExample, examples-core's), mutate.ts (each check changed by one is caught: 104/104).
- All 16 pass through core's runExample and my scratch runner. Course unit's emitAbout `about` and endTurn.forecast already in the lane, so events/forecast checks are written to them.
- Decisions: count-rises plays the Cairn road three times (one, two, three Cairns); the Fold's count rising is fold-strike, Temper's is temper-row (one example cannot hold three roads readably). moves-order is the Old Country's dark half; its skip clause cannot meet the dark in this content (only lit front foes can lose a move).
- Fixed: status ids via content/statuses.ts (RISE, RAVENOUS) for tsc; dropped shy-once's intent "Hesitate" check (core's word, which delve never shows a player; hp 46 and shied events hold the lost move).
- Verified: tsc on games/delve clean; vitest test/examples.test.ts 48/48 (my 16 titled with their rules and promises); text game plays --example temper-forecast.
- mechanic.contract fails on the lane: the course's new forecast has a fire at -1 (beside the course) and tiers over topTier; filed ask A1-forecast-bounds to harness (my temper-forecast and temper-set forecasts hold those fires).
- rules.test.ts reds are sentence sync (rules unit's), none on my ids.
- 03:07Z report written; examples re-run green; late notes 136 rows at last read.
