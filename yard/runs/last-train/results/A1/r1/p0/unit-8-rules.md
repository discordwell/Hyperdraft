# A1 r1 p0: unit-8-rules

Stage A1 (rules and engine) of `last-train`, round 1, unit `rules` of the architect's plan. Lane: the gameplay lane of
`last-train`. Nothing is committed. Paths are from the lane's root. Short forms: `bible/`, `examples/`, `mechanics/` and
`test/` are under `yard/games/last-train/`.

**In one line.** The rules file is read by two new tests, kept in step by a sync script, and holds edges on three rules.
All 45 examples pass through the real `step`. One defect in my paths is mended with a regression test. The three
measures are taken. Three rule sentences in another unit's file are still wrong, and are listed under Open.

## What was done

- **The sync.** `bible/sync-rules.ts` is beast's thin script over core `syncRules`. `--check` writes nothing. It reports
  the file in step with the modules and the plan.
- **`test/rules-file.test.ts`** (8 tests). It checks that:
  - the file parses, and `rulesFileFaults` is empty;
  - each test-held promise names a running `it` or `describe` of `test/` by its whole title;
  - every exported example plays a rule;
  - the file is as the sync writes it;
  - every rule speaks to "you" and never names Daisy;
  - no sentence runs over `text.rule-sentence`, and none holds workshop words;
  - the rules the edge measure found differing carry an `edge`.
- **`test/examples.test.ts`** runs all 45 examples through core `runExample`. Each test's title names its rules and
  promises. 46 of 46 pass.
- **`bible/rules.json`**:
  - promise 14's test now names the title `test/acts.test.ts` really holds. The old title was in no file.
  - `edge` added on `train.again`, `train.car-hit` and `train.pick-up-cap` (see the measures).
- **`mechanics/train/index.ts`** reads `trainHub`, as unit chart asked.

## Defects mended

1. **A car's fire was told on the flatcar where its fire started** (examples-train's finding 2; words' open item 4).
   - A second Coupling Rod fired inside a rod's fire can move that rod. The text game then said "Car 3 fires." of a rod
     standing on flatcar 1. The client also drew the pose on the wrong car.
   - **The mend:** `mechanics/train/run.ts` `fireCar` tells `fire` on the flatcar the car stands on when its fire ends.
     The car's own `carHit` is left out at that flatcar.
   - **The regression test:** `test/run.test.ts`, "a car's fire is told on the flatcar it stands on when its fire ends,
     after a second rod fired inside it moved it". It fails without the fix: I reverted the line and checked.
   - **The example:** rod-fires-no-rod (`examples/train.ts`) held the old flatcars. Its three `fire` ends are updated,
     with an `endsOn` argument on the file's `fires` helper. That file is unit examples-train's. Its unit had finished,
     and its report asked the owner of the mend to update the example. See Decisions.
   - **Checked in the text game:** `pnpm play --game last-train --example rod-fires-no-rod`, played by typed ends of
     turn. Each "Car N fires." line now names the car where it stands.
2. **Promise 7's rod numbers** (`test/run.test.ts`, my file) still held the old rule at the train's ends. They now hold
   the rod-ends rule that unit words built: fires `[1, 2, 1, 2, 3, 4]`; cars `{1: 3, 2: 1, 3: 2, 4: 4}`; Heat 6;
   repeats 3. The break under `chain: none` still fails, as it should.

## The promises: rule, example, test

Every example runs in `test/examples.test.ts`, under a title that names its rules and its promises.

| # | Rules | Examples | Tests that name it |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; payload.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts; payload.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; whistle.test.ts, example.test.ts |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; module.test.ts, example.test.ts |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; run.test.ts, module.test.ts |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; run.test.ts, probes-t5.test.ts |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts; run.test.ts |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts; run.test.ts, example.test.ts |
| 9 | train.highball | highball-runs-all | examples.test.ts; whistle.test.ts, example.test.ts |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts; ash.test.ts, example.test.ts |
| 11 | ash.apart | ash-apart | examples.test.ts; ash.test.ts |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts; foes.test.ts, probes-t5.test.ts |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts; run.test.ts |
| 14 | none | none | acts.test.ts "promise 14: each of the owner's eight does what his words say when coupled"; words.test.ts, module.test.ts |
| 15 | none | none | game.test.ts "promise 15: ..."; foes.test.ts |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts; payload.test.ts, probes-t5.test.ts |
| 17 | none | none | module.test.ts "promise 17: ..." |
| 18 | none | none | game.soak.test.ts "promise 18: ..."; foes.test.ts, value.test.ts |
| 19 | train.smoke | smoke-lifts | examples.test.ts; foes.test.ts |
| 20 | train.end | town-falls | examples.test.ts; foes.test.ts, value.test.ts |
| 21 | none | none | module.test.ts "promise 21: ..." |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts; chart.test.ts, runstate.test.ts, probes-t5.test.ts |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts; chart.test.ts, runstate.test.ts |
| 24 | train.offer | offer-pays | examples.test.ts; chart.test.ts, runstate.test.ts |

No promise is dropped. The five held by a test are the architect's, for his reasons: 14, 15, 17, 18 and 21.

## The three measures

### 1. Two operations on one zone, at its edge

Each row was read in the module and seen in play: in an example, or in a scratch probe through the real `step`.

| Zone | At its edge | Same? |
|---|---|---|
| The draw pile | The turn's draw and a card's draw are both core `drawCards`. They shuffle the discard in when the pile is empty, and draw nothing at a full hand. Cinders land on top, even of an empty pile, and are drawn before the reshuffle (cinders-shuffle). A Berth's card goes on top of the full pile at the fight's start. | Same: "on top" is the top in all three. |
| The train's ends | Double Shift on flatcar 1, Cut Loose's car at the rear, the hook with no car, and a played Cut Loose or Double Shift with no car act on no car. Open Her Up's car at the rear fires no car, and still throws its own Cinder. Drag past the cars sits every car out (ahead-lays-drag). A Coupling Rod at an end swaps and fires the two cars nearest it. | Differs: the rod. `edge` on `train.again`: the rod's words name two carriages, not a side. |
| The named car | A hit on a car that has already left lands on you (alongside-hits-car). A hook or a pull with no car takes nothing. A boarder climbs onto the car nearest the one named (aboard-boards). | Differs. `edge` on `train.car-hit`: a hit is damage and always lands somewhere; a hook takes a car; a boarder needs one to stand on. |
| The flatcars | A lay on a taken flatcar, or past the last one, is refused (three-flatcars, marked-until-whistle). A Pick-up at eight pays 15 scrip (pick-up-cap). Long Siding's two flatcars go past eight. | Differs: Long Siding. `edge` on `train.pick-up-cap`: the fitting pays with a card fewer drawn each turn. |
| Heat | A spender short spends nothing and does its "without" act, if it has one (spend-short). Firebox Blast at 0 spends 0 and deals 0. Runaway Boiler at 0 doubles nothing. | Same rule (`train.spend`). |
| Block | Steer Into It played loses all your Block and deals from it, so at 0 it does nothing. Its car spends 5 or does nothing, and keeps the Block when short. | Same rule. Each face says how much it spends. |
| The hand's Cinders | Ash Hopper burns every Cinder, and Clinker's Rake burns one. With none, each played face does its "without" act, and each car does nothing. | Same rule. Each face says how many it burns. |

### 2. The second use against the first (`stack.second-use`)

The target's value is null ("at least its value once"), so each row compares the second use with the first.
`train.coupled` is the stacking rule: coupling is this game's deck manipulation (L26).

| Reading | First use | Second use | Second ≥ first |
|---|---|---|---|
| couple-twice, the share of the 10-card deck drawn each turn | 5/10 → 5/9 (+0.056) | 5/9 → 5/8 (+0.069) | yes |
| couple-twice, Block each pass | 0 → 2 (+2) | 2 → 4 (+2) | yes, equal |
| T5 fork F7, health a fight, no payoff: Salvage Crew; Mail Car | -1.82; -1.78 | -0.26; -0.48 | yes |
| T5 fork F7, health a fight, with Whistle Stop: Salvage Crew; Mail Car | -0.07; -0.42 | +0.19; +0.23 | yes |

The F7 numbers are T5's (`run/results/T5/r1/p1/triage.md`, the stacking row).

### 3. The fizzle census (`fizzle.share`)

**How it was counted.** No tool counts it, so I wrote one in the seat's scratch folder.

- **Runs.** 48 whole runs on Hard, on dev seeds 0 to 47. The player is the measuring rung, as `harness/jobs/ladder.ts`
  `measuringRung` gives it: `--bot p4 --policy prior`, with the run search. The game has no fitted run policy, so it
  has no reference rung. The runs ended 17 won and 31 lost, with none capped.
- **Real steps only.** Each run was recorded as a run log (`--runlog`), then replayed through the real `step`. A
  load hook wrapped the train's one act interpreter (`mechanics/train/acts.ts` `doOne`), so it saw each act's
  resolution. A resolution counted only on the step's own state, so no forecast or search copy was counted. 0 fell
  outside. All 48 logs replayed, and none was refused.
- **What counts as nothing.** These were the same after the act as before it: the train's cars, Holds, Heat, Drag,
  boarders, hook and aim; the turn's boilers and Cinders thrown; the run's repeat fires; your state; the foes; the piles;
  and the fight's outcome.
- **What was left out.** The listener `on`: its `then` is counted where it runs.
- **Total.** 1,184 of 26,811 act resolutions did nothing (4.4%).

`fizzle.share` has no value yet. So this lists every act that did nothing at least once, with the state it was in most
often:

| Act (cards) | Nothing / resolutions | Share | Most often |
|---|---|---|---|
| burn 1, coupled (Spark Shower 102 of 135, Clinker's Rake 1 of 3) | 103 / 138 | 75% | no Cinder in hand |
| burn all, coupled (Ash Hopper) | 120 / 192 | 63% | no Cinder in hand |
| spend, coupled (Steam Hammer 177 of 380, Scalding Jet 85 of 136, Pressure Valve 93 of 111) | 355 / 627 | 57% | Heat 0 under 2 or 3 |
| doubleHeat, coupled (Runaway Boiler) | 65 / 119 | 55% | Heat 0 |
| hitPer, played (Flywheel 146 of 191, Whistle Stop 1 of 94) | 147 / 285 | 52% | no repeat fire yet this turn; Flywheel's own hit lands |
| hitPer, coupled (Flywheel 140 of 194, Whistle Stop 90 of 267) | 230 / 461 | 50% | no repeat fire yet this run; no card drawn past the hand |
| blockPer, coupled (Armour Plate) | 87 / 176 | 49% | no car named by a foe's intent |
| aim weakest, coupled (Semaphore) | 2 / 7 | 29% | already aiming at the weakest |
| doubleHeat, played (Runaway Boiler) | 6 / 29 | 21% | Heat 0 |
| swap sides, coupled (Coupling Rod) | 18 / 314 | 6% | the rod alone on the train |
| fire ahead, coupled (Double Shift) | 9 / 186 | 5% | no car ahead of it |
| swap ends, played (Coupling Rod) | 1 / 22 | 5% | no car coupled |
| burn all, played (Spark Shower 9 of 16; Ash Hopper 0 of 247, whose "without" hit lands) | 9 / 263 | 3% | no Cinder in hand |
| spend, played (Pressure Valve 30 of 91; Steam Hammer and Scalding Jet 0, their "without" hits land) | 30 / 1,167 | 3% | Heat 0 under 3 |
| draw, a heard Salvage Crew | 2 / 383 | 1% | draw pile and discard empty |

Every other act did something every time. These include `hit` (10,622), `block` (8,233), `heat` (766), `draw` (802),
`energy` (861), `throw` (323), `boiler` (148), `hitAll` (552), `fireAll`, `loose` and `uncouple`. The acts that fizzle
are the readers and spenders of a stock that their train does not make: Heat, Cinders, repeat fires, cards drawn past
the hand, and named cars. Each does what its rule says when the stock is short (`train.spend`). How often a deck holds
the reader without its maker is for the pool and the player to read (A3, A6), and no rule is wrong in it.

The owner's Steam Hammer does nothing in 47% of its car's fires on these runs. That is a fact for A3 and A6's tuning.

A cross-check on the greedy rung (200 Hard runs, dev seeds 0 to 199): 0 runs were won, and its decks hold few cards
beyond the starter. Its census holds the same kind of act: Pressure Valve's car did nothing 90 of 90 times, and Clinker's
Rake's car 126 of 133. It adds one edge the measuring rung never met: Cut Loose's car at the rear, with no car behind
it, did nothing 7 of 16 times.

## Other checks

- **The loop finder** (`pnpm sim:loops --game last-train`, 20,000 trials) runs on this game. It finds 30 loops with the
  play limit lifted. None is flagged: none gives back both more energy and more cards than it uses. The smallest are
  draw loops of a thin deck (Dining Car ×2, Mail Car+ ×2). Some gain energy (Blowdown, Dining Car and Salvage Crew:
  +13 energy over the last 20 plays). None deals damage by itself. The pile rules' examples are `train.leaves`'
  loose-comes-round and `ash.throw`'s cinders-shuffle.
- **The stage's checks I ran** pass: `mechanic.contract` (6), `engine.promise-examples` (24 of 24),
  `engine.text-from-data` (63), `engine.player-text-words` (238) and `content.owner-numbers`. I did not run the whole
  gate. `fights.every-fight-ends` is the integrator's reading.
- **Types and tests.**
  - `tsc -p games/last-train/tsconfig.json` is clean.
  - The game's tests pass: 515 of 515 in 31 files.
  - The client tests that read `fire` events pass: `beats`, `engine` and `fight`, 68 of 68.
- **Art.** I added, renamed and dropped no card, relic, foe or place, so the art handoff is unchanged.

## Decisions

- **The rod-fires-no-rod example's three `fire` ends are edited in unit examples-train's file.**
  - Why: the mend in my path changes them. That unit had finished, and its report asked the mend's owner to update the
    example. Leaving it would leave the game red.
  - The alternative: leave `run.ts` unmended and the defect open.
  - To overrule: revert the `endsOn` argument in `examples/train.ts` and the `now` line in `run.ts` `fireCar`.
- **The census reads the measuring rung**, because the game has no reference rung.
  - To overrule: fit `games/last-train/players/run-policy.json`, then run the census again with `--bot t2 --policy` set
    to it.
- **The census counts acts, not cards.** A card whose floor lands (Flywheel's hit, Steam Hammer's "without" hit) still
  shows its reader act as doing nothing. The table names those floors.
- **The sentences of `train.again`, `train.leaves` and `train.aim` are left to their owner.** They live in
  `mechanics/train/words.ts` `trainRules`, which is unit words' path. See Open.
- **A test-held promise's named test must match a title exactly.** Beast's test only looked for "promise N:". The
  exact match caught promise 14's stale title.

## Open

1. **`train.again` says "A card fires a given car at most once a pass", and the game does otherwise** (examples-train's
   finding 1, L52).
   - two-shifts shows it: under the closed fork `chain: loop`, Double Shift 1 fires Coal Shovel in its own fire, and again
     in Double Shift 2's chain.
   - The sentence wants "in one chain" (promise 7's words): for example, "A card fires a given car at most once in a
     chain: what one car's fire, or one card you play, sets off."
   - It lives in `mechanics/train/words.ts` `trainRules` (unit words). Then run `node games/last-train/bible/sync-rules.ts`.
2. **`train.leaves` names three ways a car leaves. The Devil's Reach is a fourth**: it pulls a car to the discard pile
   (examples-foes' finding; `mechanics/train/foes.ts` `pull`). The same file and sync as item 1.
3. **A swap is never told** (examples-train's finding 2, its other half). `mechanics/train/acts.ts` `swapCars` emits no
   event, so neither the text game nor the screen says that two cars changed places. Its owner is unit words, with
   `words.ts` `TRAIN_TELLS`.
4. **`train.aim` leaves one case unsaid**: a foe that stands on no car, with no foe ahead or alongside. The cars hit him
   (examples-foes' finding). The same file and sync as item 1.
5. **`berthHub` is an alias nothing in the module reads now.** Its comment in `mechanics/train/runstate.ts` says the
   index reads it. It and its one use in `test/runstate.test.ts` can go (unit chart's files).

## Left

- The five items under Open, each in another unit's file.
- The whole gate, `pnpm game --game last-train` and the client's full suite are the integrator's.
