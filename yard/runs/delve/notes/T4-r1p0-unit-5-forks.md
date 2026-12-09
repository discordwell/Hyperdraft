# T4 r1 p0 unit-5-forks: notes

- Lane: yard-trunk-lanes/gameplay. My paths: yard/games/delve/players/{forks,measures,decks,record}.ts, bible/forks.json (job only), test/forks.test.ts.
- Read worker.md, brief, architect report, late notes (LN1-LN24 at start).
- Plan: decks.ts ports sim.ts's specs (sim ids whet/clear/glare/ring -> hone/prop/dazzle/burst); record.ts plays a fight
  from a run built with tiers (initialRun + createCard + startEncounter), records each turn from the true state's course
  state, a dry run of endTurnThroughEnemyTurn on a clone (ActWatch for HP lost to each enemy uid; arrivals = `arrived`
  in turnStart blocks), and leaf probes on the bot's own sample (order vs every order; beam x4); measures.ts pure;
  forks.ts reads forks.json, applies sets via core tuningFaults/applyTuning, runs the population under withSlots.
- Decisions so far: heal between fights = sim's quarter of full (forks.json says "a quarter of what she lost"); place
  health 70/80/90 from sim PLACES; seeds paired across arms and controls (key on base deck, fight); TURN_CAP 30 as a
  stall = lost; difficulty regular; dig-price writes a waiting result (no value, no hub).
- Wrote decks.ts, record.ts, measures.ts, forks.ts, test/forks.test.ts. tsc -p games/delve clean on my files. 29 of 30
  tests pass; the one failing plays a pack fight and waits on the course module (unit 2; its index.ts was still a stub).
- Re-read late-notes: LN1-LN24 (24 rows).
- Units 1-3 landed in the lane mid-way: the recorder plays real pack fights now (greedy/t2, ~50 ms a Fell fight). Checked
  by hand: arrivals in turnStart blocks are the noise's; an arrival is just in and usually dies to the next Work, so
  toArrivals is mostly 0, and 22/8 where one lived to act (fight 6, starter+lode). Order and beam probes read.
- Timing run (one seed, as-decided, each fork) queued behind the worker lock (8 of 8 held by other sims); waits, as the
  lock rules say. Re-read late-notes: still LN1-LN24.

## Timing, one dev seed an arm, one slot, the machine at 8 of 8 slots (2026-12-08)

| Arm | ms at one seed | units |
|---|---|---|
| fell-turn/as-decided | 578 | 35 |
| fell-turn/fell-five-blocks | 455 | 35 |
| fell-turn/first-hand-one | 267 | 35 |
| fell-turn/first-hand-none | 260 | 35 |
| fell-turn/flat-wall-leaves | 362 | 35 |
| fell-turn/flat-wall-open | 323 | 35 |
| fell-light/as-decided | 283 | 45 |
| fell-light/lamp-free | 286 | 45 |
| fell-light/lit-takes-a-tier | 183 | 45 |
| spike-bill/as-decided | 252 | 6 |
| spike-bill/ring-and-a-half | 224 | 6 |
| spike-bill/spike-two-blocks | 227 | 6 |
| walls/as-decided | 1128 | 80 |
| walls/guard-first | 1131 | 80 |
| won-fight/as-decided | 1025 | 80 |
| seam-pay/as-decided | 1051 | 80 |
| seam-pay/pays-whole | 1018 | 80 |
| course-length/as-decided | 2809 | 52 |
| course-length/four-four-five | 1558 | 52 |
| course-length/three-four-five | 1513 | 52 |
| draw/as-decided | 1045 | 80 |
| draw/fixed-five | 775 | 80 |
| dig-price/as-decided | 0 | 0 |
| dig-price/forge-dearer | 0 | 0 |
| dig-price/forge-cheaper | 0 | 0 |
| dig-price/act-step-eight | 0 | 0 |
| dig-price/act-step-sixteen | 0 | 0 |

Readings at one seed (not results; T5 measures):
- fell-turn/as-decided: {"fights":35,"turns":230,"orderBeatsRandom":0.0783,"budgetTurn":0.4783,"freeBlocksMean":2.7478}
- fell-turn/fell-five-blocks: {"fights":35,"turns":139,"orderBeatsRandom":0.1295,"budgetTurn":0.4532,"freeBlocksMean":4.0647}
- fell-turn/first-hand-one: {"fights":35,"turns":208,"orderBeatsRandom":0.0913,"budgetTurn":0.524,"freeBlocksMean":2.851}
- fell-turn/first-hand-none: {"fights":35,"turns":206,"orderBeatsRandom":0.1068,"budgetTurn":0.5437,"freeBlocksMean":2.8835}
- fell-turn/flat-wall-leaves: {"fights":35,"turns":174,"orderBeatsRandom":0.1149,"budgetTurn":0.4253,"freeBlocksMean":3.6667}
- fell-turn/flat-wall-open: {"fights":35,"turns":184,"orderBeatsRandom":0.1087,"budgetTurn":0.5272,"freeBlocksMean":3.6793}
- fell-light/as-decided: {"controls":{"as-it-is":{"fights":15,"hpLost":6.1333,"lightLaid":0,"won":1},"lamp-never-laid":{"fights":15,"hpLost":6.1333,"lightLaid":0,"won":1},"brace-for-lamp":{"fights":15,"hpLost":5.4,"lightLaid":0,"won":1}},"lowerThanDead":0,"lowerThanBrace":0.7333}
- fell-light/lamp-free: {"controls":{"as-it-is":{"fights":15,"hpLost":6.1333,"lightLaid":0,"won":1},"lamp-never-laid":{"fights":15,"hpLost":6.1333,"lightLaid":0,"won":1},"brace-for-lamp":{"fights":15,"hpLost":5.4,"lightLaid":0,"won":1}},"lowerThanDead":0,"lowerThanBrace":0.7333}
- fell-light/lit-takes-a-tier: {"controls":{"as-it-is":{"fights":15,"hpLost":2.9333,"lightLaid":0,"won":1},"lamp-never-laid":{"fights":15,"hpLost":2.9333,"lightLaid":0,"won":1},"brace-for-lamp":{"fights":15,"hpLost":1.6667,"lightLaid":0,"won":1}},"lowerThanDead":0,"lowerThanBrace":1.2666}
- spike-bill/as-decided: {"pick":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0},"bySpike":{"starter+temper":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+fold":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lightroom":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lode":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1}},"lodeSilent":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"lodeLessSilent":0}}
- spike-bill/ring-and-a-half: {"pick":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0},"bySpike":{"starter+temper":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+fold":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lightroom":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lode":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1}},"lodeSilent":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"lodeLessSilent":0}}
- spike-bill/spike-two-blocks: {"pick":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0},"bySpike":{"starter+temper":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0,"bill":0,"clearedLessPick":0},"starter+fold":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lightroom":{"acts":1,"toArrivalsAnAct":0,"actsCleared":1,"bill":0,"clearedLessPick":1},"starter+lode":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0,"bill":0,"clearedLessPick":0}},"lodeSilent":{"acts":1,"toArrivalsAnAct":0,"actsCleared":0,"lodeLessSilent":0}}
- walls/as-decided: {"turns":465,"wallStands":0.2839,"masonTurnsMean":7.3,"wallFightsByDeck":{"edge":0.9,"mason":1,"lamplight":0.8,"lode":0.85}}
- walls/guard-first: {"turns":470,"wallStands":0.3787,"masonTurnsMean":7.35,"wallFightsByDeck":{"edge":0.9,"mason":1,"lamplight":0.8,"lode":0.85}}
- won-fight/as-decided: {"digTurns":15,"digsOnTheWinningTurn":0,"ore":62,"toArrivalsPerOre":0.2258}
- seam-pay/as-decided: {"fights":80,"part":0.025,"whole":0.1,"none":0.875}
- seam-pay/pays-whole: {"fights":80,"part":0.025,"whole":0.1,"none":0.875}
- course-length/as-decided: {"salt":{"turns":170,"budgetTurn":0.1353,"orderBeatsRandom":0.1765,"cardsDrawnMean":7,"beamWithin":0.8059},"hall":{"turns":127,"budgetTurn":0.1024,"orderBeatsRandom":0.4882,"cardsDrawnMean":8,"beamWithin":0.5276}}
- course-length/four-four-five: {"salt":{"turns":212,"budgetTurn":0.1085,"orderBeatsRandom":0.0896,"cardsDrawnMean":6,"beamWithin":0.9245},"hall":{"turns":134,"budgetTurn":0.1866,"orderBeatsRandom":0.3657,"cardsDrawnMean":7,"beamWithin":0.6194}}
- course-length/three-four-five: {"salt":{"turns":212,"budgetTurn":0.1085,"orderBeatsRandom":0.0896,"cardsDrawnMean":6,"beamWithin":0.9245},"hall":{"turns":134,"budgetTurn":0.1866,"orderBeatsRandom":0.3657,"cardsDrawnMean":7,"beamWithin":0.6194}}
- draw/as-decided: {"4":{"turns":168,"blocksBind":0.6607,"handShort":0},"5":{"turns":170,"blocksBind":0.5765,"handShort":0},"6":{"turns":127,"blocksBind":0.4803,"handShort":0}}
- draw/fixed-five: {"4":{"turns":172,"blocksBind":0.5581,"handShort":0},"5":{"turns":185,"blocksBind":0.3459,"handShort":0},"6":{"turns":140,"blocksBind":0.2214,"handShort":0.0214}}

- Set job.chunkThreadSeconds 1800 -> 15: the arms' one-seed times scaled to their chunk's seeds (20, fell-light 40)
  give 350 s over 27 chunks, 13 s a chunk, plus 0.35 s to start a process; the largest, course-length as-decided, about
  56 s. The bill now prints 0.1 thread-hours.
- fell-light wrapper checked: on 4 seeds the reference player laid a light on 13 turns, 12 of them with a wall; held
  back from wall-and-light rows it laid one on 2 turns in 60 fights.
- course-length's arms four-four-five and three-four-five read the same: they differ only on the Fell, which the fork's
  population (the Salt, the Hall) does not play.
- Re-read late-notes: LN1-LN24.
- Final: tsc -p games/delve clean; forks.test.ts 30/30; delve's other failures at my end are game.test.ts's (unit 4's,
  in progress). Report written to run/results/T4/r1/p0/unit-5-forks.md. Late notes at last read: LN1-LN24.
