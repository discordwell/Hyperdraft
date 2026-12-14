# T4 r1 p0 integrator notes

- Lane: yard-trunk-lanes/only-skating/gameplay at e6b091188. All unit work uncommitted at start.
- Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/integrator
- Late notes read at start: 50 rows LN257..LN361.
- Fixed keys.ts fight() hyphen ids (contract). Freed the grab in landing.ts land, dropped landedOn test in foes.ts settleFoes; re-planted ride.test's grab break.
- Tier 0 Incoming: packages/sim/src/bot.ts holds any payload != none to its plan; regression packages/sim/test/contract/tier0-payload.test.ts (fails before fix). ride.test promise 8 restated: intents show the ride (none).
- Game tests + sim contract: 540 pass. Checkpoints committed: contract e7ccfc6, line-turn 31edfa3, line-ride 28dff14, line-foes c50c432, line-words 6bb2f81, line-value a75a101, debt-fight 0aa3ded, debt-hub 71014a9, pack b2ddd48, acts d3cd4c2, forks cf2b2bd, docs f6d8947, integrator e45c808.
- Late notes reread: still 50 rows.
- Next: remaining contract asks (quick-line landing per, scalesSaid grabs, progress memory, closeIn export, a1-walker Wrights' act, keys STATUS/STOP_KINDS, docs weigh sentence), then pnpm game and the gate.
- Checkpoint 35728dd (integrator: the units contract asks): value.ts readers priced through readerAt (quick-line seven); plan scalesSaid + grabs arm; progress memory LineState.mostTaken; closeIn exported, counts uses it; LINE_EV.saved for Marble + cue words; Walking Cathedral opens with a seize (acts KNOWN emptied, priests' ask = seize); Slate Grip Hold and curveAt720 into LineTuning; page amends (weigh cost sentence, cue cell, closing in As built); names rows merged into research/names/searched.json (+ Strongbox searched).
- Regression tests: tier0-payload.test (sim), value.test x2 (reader step, mender progress) each shown failing on the old code; ride.test saved event.
- Running pnpm game --game only-skating in background (scratch game-1.log). Late notes: 50 rows.
- pnpm game --game only-skating at 35728dd: ok in 809 s (fast tests 6315 pass; waited on T5 jobs' worker slots).
- Built the Cook's pot 22 while grabbed: LineFoeEv squeeze (foes.ts), Cook's Into the Pot [hit 8, squeeze 14]; test foe tf_squeeze + example; promise 30 reading counts a squeeze said in the intent while grabbed.
- Page As built notes added: section 9 (53 not 48), section 10 (follow-ups' kind). Answered ask T4-incoming-payload (closed by gameplay).
- Running game.soak + offer sweep on 1 worker (scratch soak-1.log). Late notes: 50.
- Checkpoint eeee640 (Cook pot squeeze, free-flip arm dropped, page notes). Gate at head 10/10 pass; pnpm game at head ok in 598 s (game-2.log); soak file 10/10 and offer sweep pass on 1 worker (soak-1.log).
- Report written: run/results/T4/r1/p0/integrator.md. Late notes at last read: 50 rows. Done.
