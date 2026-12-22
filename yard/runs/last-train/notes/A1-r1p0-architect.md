# A1 r1 p0 architect: notes

- Started. Lane: the gameplay lane of last-train (pnpm yard stage where A1). Scratch made.
- Late notes read at start: 64 rows, LN209 to LN414. Placed at A1: LN360. Rows of this stage held by promise-examples: LN214, LN215, LN218.
- Base gate (running, at e1312b6a3): board-ways, map-made (0), owner-numbers (0), player-text-words, text-from-data pass; promise-examples fails: LN214, LN215, LN218 named by no promise (fix: name each row in the promise that keeps it). fights.every-fight-ends making its reading (sim:ends, 200 Hard runs).
- Found: no rules.json, no examples/, no `examples` export. takeBackCar and takeOffer are never called by the run (promises 23, 24 hold only as pure functions). The run is on the lead board; story 6.1/6.2, synthesis 11 and content/index.ts's header give the chart (a map) to A1; LN360 (placed here) reads marks on map stops. Decision: A1 builds the chart.
- Find as one fitting take-or-leave breaks LN325: a choice of two.
- 12 open asks to gameplay: words ones (highball words, Cinder, rod ends, car words, ear tag, siding cap, cold words, named) are A1's text; scene-days/seam-scenes/closing-lines are A4's (story); expert-loses is A6's tuning.
- Shape written in the lane (uncommitted): core types (StopDoes mech, StopKindDef.acts, RowScene.does, MapState.acted, HubAt stop, HubActs.says; example forms stop, scene, offered, inDeck) with throwing stubs in run/map.ts; content/words.ts (words and Ear Tag moved, unchanged), content/map.ts (CHART null), examples/ skeleton (45 ids over 4 files), bible/rules.json skeleton (23 rules, 24 promises), promises 1, 4, 5 name LN214, LN218, LN215; carNamed from the early slice; words.ts stop-word functions and TrainView.named.
- tsc: core and the game fail only in the four bodies left to core-stops (examples/run.ts toAction and failsMechCheck, map.ts saysOf, sim policy doesFeatures). words, runstate, plan, pack, promises, run tests pass (76). engine.promise-examples passes 24 of 24; mechanic.contract passes.
- Late notes re-read: 64 rows, unchanged.
- Report written: run/results/A1/r1/p0/architect.md (eight units: core-stops, chart, words, client, examples-train, examples-foes, examples-ash-stops, rules).
- Late notes re-read before finishing: 64 rows, unchanged.
- Stopped the base gate's fights.every-fight-ends after 25 min (no command left in the lane). On the shape: page.every-card-renders pass (9628), page.says-true pass (19224).
