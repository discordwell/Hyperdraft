# A1 r1 p0: unit-5-examples-train notes

- Unit: examples-train. Path: `yard/games/last-train/examples/train.ts` (21 ids in its header).
- Read: worker.md, brief, architect report, late-notes (LN209..LN414, 64 rows).
- Read the core example runner (packages/core/src/examples/run.ts, types.ts, checks.ts), the train module (index, run, whistle, acts, payload, words observe), cards, foes, keys, fights, test/example.test.ts.
- Plan: foes chosen per example so nothing else touches the train in the turns shown: the Drovers (a3_drovers: T1 Stampede only), the Company Town (a2_town: no train effect until T3's whistle), the Yard Bull (a1_gate: Drag 2 at T1), Committee Men (a2_committee: front car hit at T1), the Rail Gang for section 9.
- coupled-out-of-draw uses `inDeck` (core-stops fills failsMechCheck); rod-fires-no-rod laid so no Coupling Rod fires at an end (unit words changes the rod at an end, T7-early-rod-ends).
- Late notes re-read: 64 rows, unchanged.
- Wrote examples/train.ts: the 21 ids. All pass through runExample (scratch run.ts) and in test/examples.test.ts on the lane as it stands (words' swapPair change in).
- Plants (scratch mutate.ts), each caught: layFloor 0 -> lay-floor; firesAtCoupling false -> 13 examples; chain none -> two-shifts, rod-fires-no-rod; highball 1 -> highball-runs-all; startFlatcars 4 -> three-flatcars, marked-until-whistle; Heat reset at turnStart -> 6; Drag cleared before the pass -> highball-runs-all, worked-example.
- Findings for other units: (1) train.again's sentence "A card fires a given car at most once a pass" is false under chain loop: two-shifts shows Double Shift 1 firing Coal Shovel twice in one pass (words unit, words.ts trainRules). (2) A swap is never told (acts.ts swapCars emits nothing) and a fire's `fire` event names the flatcar the car started on, so after a Coupling Rod's swap the text game says "Car 3 fires." for a car now on flatcar 1 (rod-fires-no-rod; text game output in scratch rod-play.txt). (3) A Mail Car's first fire at the whistle draws a card into a hand that is then discarded (drawn-into-hand's Whistle card): a resolution that does nothing, for the fizzle census.
- Late notes re-read: 64 rows, unchanged.
- Report written: run/results/A1/r1/p0/unit-5-examples-train.md. Final run: examples.test.ts green; late notes re-read before finishing: 64 rows, unchanged.
