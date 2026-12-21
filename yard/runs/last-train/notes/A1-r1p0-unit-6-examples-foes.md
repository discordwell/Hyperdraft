# A1 r1 p0 unit-6-examples-foes: notes

- Started. Lane: the gameplay lane of last-train. My path: `yard/games/last-train/examples/foes.ts` (13 ids).
- Late notes read at start: LN209..LN414 (64 rows), none adds to this unit beyond the brief's rows.
- Runner and probe in my scratch (`run-foes.ts`, `probe.ts`): runExample over FOE_EXAMPLES, and a stepper that prints the fight.
- Written and green on the pack as it plays: boarder-sits, drag-two, aim-aboard-first, aim-played (a2_town: the car hits the model ahead, the played Headbutt the Town), ahead-lays-drag (a2_gang, Drag 1 then 2), alongside-hits-car (a1_heelers: the first Nip knocks the rear car loose, the second finds it gone and bites Daisy), aboard-boards (a3_coyotes: the second boards the car nearest the rear).
- hit-held / hit-past moved off the architect's "hit of 8 at Block 8 / 7": the Heeler's Nip is 9 on turn 2 (its ramp), and at 1 past Daisy takes nothing, so "Daisy takes the rest" would show 0. Built on the Brand Inspector's brand, 16 on the car he stands on, turn 3: Block 16 holds; Block 5 lets 11 past, the car takes 10, Daisy 1.
- Core mid-edit by core-stops (days.ts imports dropFromRun before zones.ts has it): runs wait on it.
- Snapshot of the lane in my scratch (`snapshot.sh`, taken when the lane loaded and ran green), so neighbours' half-written files do not stop my runs; `sync.sh` copies only examples/foes.ts in.
- All 13 written and green, in the snapshot and in the lane through test/examples.test.ts (42 of 45 pass there; the 3 failing are the stop examples, unit examples-ash-stops, waiting on chart and core-stops).
- Planted breaks, each caught: boarders not sitting out, Drag ignored, boarder not first in the aim, a car hit's overflow passed whole to Daisy, a car knocked loose with nothing past Block, the hook's Strength kept, the smoke kept after a hit, the models left standing, the hooked card not dropped, hook arm `run`, carHit arm `hold`.
- tsc -p games/last-train: no error in examples/; one in test/rules-file.test.ts (unit rules, in progress).
- Found: train.leaves says a car leaves "only when it is knocked loose, hooked, or uncoupled by a card", but the Devil's Reach pulls a car off to the discard pile (foes.ts `pull`; probe: a3_devil turn 3, events [pull:0@0/Butt, run:0], flatcar 1 free). The sentence's owners: words.ts trainRules (unit words), rules.json (unit rules).
- Preview reading (LN446): on the 22 ends of turn in my examples, the screen's incoming-after-Block equals Daisy's loss in 16; the 6 others are each Block a car laid that turn gives at the whistle, or Runaway Boiler's clause, which the end's forecast carries and the incoming line cannot before a payload is picked.
- Late notes re-read before finishing: still LN209..LN414, 64 rows.
