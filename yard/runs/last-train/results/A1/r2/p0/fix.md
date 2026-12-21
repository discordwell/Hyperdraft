# A1 r2 p0: fix

Stage A1 (rules and engine) of `last-train`, round 2 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, on head c82cd2813 (the trunk merged after checkpoint 1b63f0f59), with this
seat's changes uncommitted. Paths are from the lane's root, or the run folder (`run/...`). Short form: `game/` is
`yard/games/last-train/`.

**In one line.** The gate's one fault, the Company Town's soft lock on dev seed 1000171, was the measuring player
misreading the Town fight: the train's own leaf value credited a car's hits on the Town's models, which the Town
replaces. That value is mended, the state now reads "won from there", and the first-time player's arm reads no soft
lock. The trunk merge had also broken the client's types: mended. One client test that the merge brought in waits on
the graphics lane (ask `A1-bright-bust`).

## The fault and its cause

`fights.every-fight-ends`, `fights.soft-lock`, `a2_town`: the first-time player's run on dev seed 1000171, from the
Town's turn 2. Both gate players lost from there, and the strongest player won from the fight's start.

- Turn 2's hand is two Headbutts and Blowdown's two Cinders. The measuring player laid both Headbutts as cars, and both
  Cinders. A car's hits land on a model while one stands, so the Town stood at 83 for four turns and the hand had one
  attack left for the rest of the fight. From the start it plays its Headbutts at the Town and wins.
- Why it laid them: `game/mechanics/train/value.ts` prices the runs past the search's leaf on a copy of the fight. The
  copy's port builds nothing (`addFoe`), so the copy's runs wore the models down and then reached the Town, and each
  point was credited at `FOE_HP`. A Headbutt car read as 2 a run toward the win. In the real fight the Town builds the
  next model as one falls, so those hits take nothing the fight needs. T5 r2's `townModels` had already given back the
  leaf's charge for a model's health. The runs' credit for hitting models was left in.
- So the lock was the player's misread, not a state the rules keep. LN154's answer, an attack played at the Town, was
  there all along.

## What I changed

1. **The train's value** (`game/mechanics/train/value.ts`).
   - `replacedOf`: the Company Town's models, while it stands.
   - In the copy, a run's hit on a model is not counted as damage. A model a run fells counts as felled, at
     `FOE_ALIVE`, as any foe the next run fells does, and then stands again with health that never runs out.
   - The hand's hits pass a model and land on its Town, where a played attack is aimed (promise 18).
   - The Block share prices only the Town's health.
2. **The client's types after the trunk merge** (`game/client/`). The merge gave core's `StopDoes` an `event` kind and
   made `Economy.gold` a `Gold` (a number or a range).
   - `client/chart.tsx` `mapGlyphs` had no case for `event` (TS2366). An event stop now draws the chart's plain stop
     glyph, `on`.
   - `client/test/chart.test.tsx` line 191 did arithmetic on the boss's gold (TS2362, TS2365). It now narrows the
     boss's gold to a number first.
   - The client and its tests typecheck clean.

No card, fitting, foe or place was added, renamed or dropped, so the art handoff was not written again. No file shrank.
No owner's number moved. No rule sentence changed, so `rules.json` is unchanged.

## Verification

- **Regression tests** (`game/test/value.test.ts`). Each fails on HEAD's `value.ts` and passes with the mend.
  - "while the Company Town stands, the runs' hits on its models take nothing, ...": on a fake fight, a Headbutt car
    behind a model deals nothing countable (HEAD: 24). The hand's hits reach the Town, and a model the next run fells
    is worth `FOE_ALIVE`. With no model, the Town takes the car's hits. I undid each part of the mend in place, and
    each turned this test red.
  - "the Company Town's turn 2 of dev seed 1000171's first-time player: ...": the state built whole (deck, fittings,
    Third Berth's Brace, 71 health, the draw order, turn 1 as played). The gate's measuring player (`measuringRung`)
    plays both Headbutts at the Town and lays neither. HEAD: `endTurn:1@1,2@2,12@4,11@5`.
- **The seed** (scratch `probes/trap1.ts`). Seed 1000171's arm reads `none`: from turn 2 the strongest player and the
  player 5 times as wide both win, in 14 turns.
- **The first-time player's arm**, with the gate's players and settings: 30 dev runs on Hard, cap 100 (scratch
  `probes/traps30.ts`). The result: 0 soft locks, 10 lost positions, 20 won from there. The r1 lane read 1, 10 and 19.
- **The Town from its start** (scratch `probes/townab.ts`): 120 fights with the same decks on both arms (the starter,
  the Ear Tag and 3 to 7 pool cards), Hard, 80 health, the measuring player.

  | value | won | lost | mean turns | health when won |
  |---|---|---|---|---|
  | HEAD | 82 (68%) | 38 | 13.9 | 23.0 |
  | mended | 108 (90%) | 12 | 11.8 | 32.5 |

- **The Town in whole runs** (scratch `probes/towns.ts` saves each run's Town start, and `probes/replay.ts` plays it;
  the list is `probes/all-ab.txt`). There are 78 Town starts, from the measuring player's runs on dev seeds 0 to 119.
  - HEAD's value won 67 of them and the mended value won 68.
  - 5 starts flip from won to lost and 6 from lost to won. These are a heuristic player's flips in long fights. On
    1000234, for example, an ash deck lays Ash Hopper on the rear flatcar, which the Town shells.
  - Where both won, the hero ends with 43.5 health on average under HEAD's value, and 48.5 with the mend.
  - So on decks a run has built, the mend wins as often and keeps more health. On thin decks, like the first-time
    player's, it wins far more often (the table above).
- **`sim:ends` on the lane** (40 dev runs, the gate's player; scratch `fight-ends-40.json`, 1465 s). No fight cannot
  end. 67 end slowly and 2 are the player's. The gate's reading on the same 40 seeds held 0, 68 and 2. The Town's slow
  fights fell from 15 to 14.
- **Checks run in the lane**: `mechanic.contract` (6), `engine.promise-examples` (24), `engine.text-from-data` (63),
  `engine.player-text-words` (238), `content.owner-numbers`, `page.every-card-renders` (9648) and `page.says-true`
  (19348) all pass.
- **Types**: `tsc` is clean on `game/`, `game/client` and `game/client/test`.
- **The game's fast tests**: 30 files, 518 tests pass (scratch `game-tests2.log`).
- **The client suite**: 257 of 258 pass (scratch `client-tests.log`). The one that fails is open item 1.

## The promises: rule, example, test

Unchanged from r1. Each example runs in `game/test/examples.test.ts`, whose test titles name its rules and promises.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; words.test.ts |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; words.test.ts |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts |
| 9 | train.highball | highball-runs-all | examples.test.ts |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts |
| 11 | ash.apart | ash-apart | examples.test.ts |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts |
| 14 | none | none | acts.test.ts "promise 14: ..." |
| 15 | none | none | game.test.ts "promise 15: ..." |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts |
| 17 | none | none | module.test.ts "promise 17: ..." |
| 18 | none | none | game.soak.test.ts "promise 18: ..." |
| 19 | train.smoke | smoke-lifts | examples.test.ts |
| 20 | train.end | town-falls | examples.test.ts |
| 21 | train.berth | berth-turn-one | examples.test.ts; module.test.ts |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts |

## The three measures

No rule of an act changed this round, so r1's readings stand.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`. They part only on junk, and
  `train.offer`'s `edge` says why. The other seven zones are unchanged.
- **The second use against the first** (`stack.second-use`). In couple-twice, the share of the deck drawn each turn
  rises +0.056 with the first use and +0.069 with the second.
- **The fizzle share** (`fizzle.share`). 1,184 of 26,811 act resolutions did nothing (4.4%), over 48 Hard runs. The
  count was read through the real `step` with a hook on the act interpreter.

## Decisions

- **The lock was mended in the player's reading, not in the Town's rules.** The alternative was a rules change, such as
  models that cost the Town health. Evidence: on the exact turn-2 state, the measuring player lays its attacks only
  because of the credit for hitting models, and with the credit gone it wins. A Town rules change would mend a misread
  the rules do not cause. To overrule: name `a2_town` as a rules fault in the next round's work.
- **The Town was not retuned.** In whole runs the mend leaves its fell rate as it was (67 and 68 of 78). On thin decks
  it rises from 68% to 90%. Tuning is A3's and A6's. To overrule: retune `company_town` in `game/content/foes.ts`
  here.
- **An event stop draws the plain stop glyph.** The alternative was the unknown stop's glyph. Evidence: core's `event`
  is the game's own acts between fights, and the chart draws a module's other acts with `on`. To overrule: change the
  `event` case in `client/chart.tsx` `mapGlyphs`.
- **Ask `A1-plant-two-deep` stays open.** This game no longer needs it: the Town's state is won by the strongest player
  itself. The Taunt plant is still won by a two-action line, which the harness may want to know.

## Open

1. **`run.client-suite`: `client/test/art.test.tsx` "gives every person of the pack a bust to paint, ..." fails at
   this head** ("yokemate: expected false to be true"). Bright speaks in the row scene a2-late, so since A1 r1
   `content/seams.ts` makes him a person of the pack. The art tables (`game/art/tables.ts`, the graphics lane's) have no
   words for him. The test came in with the trunk merge. Ask `A1-bright-bust` (graphics).

Data for the tuning stages, not a defect: from its start with a thin deck, the measuring player now fells the Company
Town in 90% of fights (68% before). In whole runs the rate is unchanged (86% to 87%).

## Left

- The whole gate (`pnpm yard check --stage A1 --game last-train`) and the full `sim:ends` reading (200 runs) were not
  run again. The stage end makes the reading: the train's mechanics are in the engine hash, so the old one is stale.
- The whole `pnpm game --game last-train` loop was not run. I ran its parts for my paths: the game's tests, the
  client's typecheck and suite, and the in-lane checks.
- No other ask to the gameplay lane is closed by this round. `A1-stop-act` and `A1-row-scene-art` (harness), and
  `T7-closing-lines` and `T7-expert-loses` (gameplay, for A4 and A6), stay as the integrator left them.
