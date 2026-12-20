# A1 r1 p0: integrator

Stage A1 (rules and engine) of `last-train`, round 1, shape `build`. Lane: the gameplay lane of `last-train`, branch
`yard/last-train/A1`. Paths are from the lane's root. `game/` is `yard/games/last-train/`.

**In one line.** The eight units' work is one change in ten checkpoints. On top of it I mended the five items unit rules
left open in finished units' files: three rule sentences that said less than the game plays, a Coupling Rod's swap that
no event told (so the page's fold lost the cars), and a dead alias. I also took LN540: a fight's gold is now a range,
and the chart says it. GATE_LINE

## Checkpoints

| Unit | Commit | Files |
|---|---|---|
| architect's shape (`game/tsconfig.json`) | 212a61854 | 1 |
| core-stops | 72e740be5 | 18 |
| chart (with `--amends` on `docs/yard/last-train/mechanic/synthesis.md`) | 9bb3bd63c | 15 |
| words | d2c284410 | 11 |
| client (with `--shrinks` on `game/client/test/ahead.test.tsx`: the lead board it tested is gone) | 9b94709b5 | 21 |
| examples-train | 176b52384 | 1 |
| examples-foes | 35ab1870d | 1 |
| examples-ash-stops | cd1bca321 | 2 |
| rules | 212498922 | 9 |
| integrator mends | 0354f7853 | 17 |

No unit's work broke the loop: `pnpm game --game last-train` at the rules checkpoint was ok (1,717 s at load 20 to 70,
on the one worker the lock granted; every step that failed under load passed when run again alone).

## What I changed

1. **Three rule sentences said less than the game plays** (L52; examples-train finding 1, examples-foes' finding, unit
   rules' Open 1, 2 and 4). In `game/mechanics/train/words.ts` `rulesAt`, synced into `game/bible/rules.json`:
   - `train.again` said "A card fires a given car at most once a pass". Under the closed fork `chain: loop`, two Double
     Shifts fire one Coal Shovel three times a pass. The cap is a chain's: "A card fires a given car at most once in a
     chain: all that one car's own fire, one card you play or one car leaving sets off."
   - `train.leaves` named three ways off the train. The Devil's Reach pulls a car off as a fourth: "knocked loose,
     hooked, pulled off by a foe, or uncoupled by a card. A car knocked loose or pulled off goes to your discard pile".
   - `train.aim` named no place for a foe aboard that stands on no car: "first on a foe standing on a car, the frontmost
     first, then on the first foe ahead, then on the first foe alongside, then on any other foe". `train.foes` now says a
     foe aboard "climbs onto a car", since one may stand on none yet.
   - Regression tests: `game/test/words.test.ts`, "the rules say what the module plays". Each plays the case through the
     module (each `leave` way, two Double Shifts, the aim with an unboarded foe) and reads the sentence. All three fail on
     the old sentences.
2. **A Coupling Rod's swap was told by no event** (examples-train finding 2, unit rules' Open 3). The text game never
   said two cars changed places. The page's fold kept each car on its old flatcar, so the shell's replay ended on "the
   presented cars differ" and snapped.
   - `game/mechanics/train/acts.ts` `swapCars` emits `swap` (about the nearer flatcar, n the other). `words.ts` tells it:
     "Cars 2 and 4 change places." `game/client/engine.tsx` `foldTrain` moves the two cars and their boarders.
     `game/client/beats.tsx` gives it a hold.
   - rod-fires-no-rod's events now hold its four swaps (`game/examples/train.ts`, a `swaps` helper).
   - Regression tests: `game/test/acts.test.ts` "tells each swap..." and `game/client/test/engine.test.tsx` "a Coupling
     Rod's swap on the page" (rod-fires-no-rod's turns by the page's keys, each step's fold against `present`). Both fail
     with the emit removed.
   - Read in the text game (`pnpm play --game last-train --example rod-fires-no-rod`): the whistle says "Cars 2 and 4
     change places. Cars 1 and 3 change places." before the fires.
3. **`berthHub` dropped** (unit rules' Open 5): the alias nothing read. Its test reads `trainHub`.
4. **LN540, taken.** A fight paid a flat 15, an elite 30, the boss 100.
   - `game/content/index.ts` `goldSpread` 5 each tier, with a dated comment naming LN540: 10 to 20, 25 to 35, 95 to 105,
     Slay the Spire's ranges (LN541). Core draws it on the fight's own stream.
   - The chart said "pays 15". `game/client/chart.tsx` `goldOfStop` reads the tier's range, and `paysLine` says "pays 10
     to 20 and a card", as core's own `rewardText` does. Test: `game/client/test/chart.test.tsx` "says the range of gold
     each fight ahead pays".
   - The stop examples check a won fight's 15 scrip before the stop. Each now states its fight's gold roll at the range's
     middle (`game/examples/stops.ts` `MID_GOLD`), since the stop is what it shows.
5. **Ask T7-seam-scenes answered.** The act seams have been declared since T5 r1 (`content/seams.ts` `seamsOf` in each
   act). At this head, Acts 1 to 3 carry 1/0, 1/1 and 0/2 closing and opening pictures.

The art handoff was written again into `run/`: 0 keys added, dropped, renamed or reworded since unit words' run. That
run listed 7 keys added by the chart's content: `bust.ox`, `bust.stoker`, `bust.yokemate`, `scene.a1-close`,
`scene.a2-close`, `scene.a2-open`, `scene.a3-open`. The row scenes' pictures are not listed. Ask A1-row-scene-art to
the harness covers them.

## Verification

At 0354f7853 unless said:

- `tsc` is clean on `game/`, `game/client` and `game/client/test`.
- The game's fast tests pass: 30 files, 508 tests. `game.soak.test.ts` passes: 11 of 11, in 365 s.
- The client suite passes: 23 files, 249 tests, none skipped.
- `node games/last-train/bible/sync-rules.ts --check`: in step.
- `pnpm yard check --check mechanic.contract --game last-train`: pass, 6 examined.
GATE_BLOCK
LOOP_BLOCK

## The promises: rule, example, test

Every example runs in `game/test/examples.test.ts`, whose test titles name its rules and promises. The examples are
the units'. `rules.json` holds this table, and `game/test/rules-file.test.ts` holds it true.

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
| 14 | none | none | acts.test.ts "promise 14: ..."; words.test.ts, module.test.ts |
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

No promise is dropped, and none is one the engine cannot keep. Promises 14, 15, 17, 18 and 21 are held by a test, for
the architect's reasons: each is a claim over a whole class, or a rule no module states.

## The three measures

Unit rules took them (`run/results/A1/r1/p0/unit-8-rules.md`, with every row). My mends change no rule's play. LN540
changes only what a fight pays.

- **Sibling edges.** The draw pile, Heat, Block and the hand's Cinders behave the same at their edges. Three zones
  differ, and each rule says why in its `edge`:
  - the train's ends (`train.again`): a Coupling Rod at an end swaps the two cars nearest it;
  - the named car (`train.car-hit`): a hit always lands, while a hook or a pull takes a car and a boarder needs one;
  - the flatcars (`train.pick-up-cap`): Long Siding goes past eight and costs a card drawn.
- **The second use against the first** (`stack.second-use`, at least the first). `train.coupled` is the stacking rule:
  coupling is this game's deck manipulation (L26). In couple-twice, the share of the deck drawn each turn rises
  +0.056, then +0.069, and Block a pass rises +2, then +2. In T5's fork F7, the second Salvage Crew or Mail Car is
  worth more than the first, with or without Whistle Stop. Second ≥ first on every reading.
- **The fizzle census** (`fizzle.share` has no value).
  - How it was counted: 48 Hard runs of the measuring rung on dev seeds 0 to 47, replayed through the real `step` with
    a hook on the one act interpreter. An act counts as doing nothing when everything it can touch is the same after it.
  - Result: 1,184 of 26,811 act resolutions did nothing (4.4%). The readers and spenders of a stock their train does
    not make do nothing most: a Cinder burner with no Cinder (63% to 75%), Heat spenders at 0 Heat (57%), Runaway
    Boiler at 0 Heat (55%).
  - Every such act does what `train.spend` says when the stock is short. The owner's Steam Hammer car does nothing on
    47% of its fires, which is data for A3 and A6.

The loop finder (`pnpm sim:loops`, 20,000 trials) flags no loop. Its pile examples are loose-comes-round and
cinders-shuffle.

## Decisions (each reversible)

- **LN540 is taken here, not left to A4 and A6** as unit chart left it.
  - The evidence: the owner's row is a kept instruction read by A1's verifier. Core already draws a range
    (`goldSpread`, only-skating's). The only cost was the stop examples' exact gold, which a stated roll keeps.
  - To overrule: delete `goldSpread` in `game/content/index.ts`. The examples' stated roll then goes unread, and the
    chart says the one figure again.
- **The stop examples state their fight's gold roll at the middle**, not check a range. The alternative is a range
  check, which core's `gold` check lacks. To overrule: drop `rolls` from `base` in `game/examples/stops.ts` and check
  the drawn figures.
- **A swap is its own event, `swap`, about the nearer flatcar with the other as `n`.** The alternative was to fold the
  cars from each `fire`'s place, which says nothing in the narration. To overrule: remove the emit in `swapCars`. The
  fold test then fails.
- **The sentences were mended at the integrator, in unit words' file**, since that unit had finished.
- **`train.aim` lists "any other foe" last.** That is `aim.ts`'s fallback after the three places: a foe aboard who
  stands on no car. To overrule: name the place ("then on a foe aboard").
- **T7-seam-scenes was answered as already done**, not left to A4. To overrule: reopen it with `pnpm yard ask`.

## Open

OPEN_BLOCK

## Left

- T7-closing-lines (A4's story words) and T7-expert-loses (A6's tuning data), as the architect left them.
- First One's Free, the run's opening choice (content `firstChoice`), is a pool and economy decision (unit chart).
- LN538: the shop (the Cash Cow) sells 5 cards and 2 fittings against a reward's 3 cards, at a normal fight's odds
  (`fence.odds` unset). Whether that is "a wider and different selection" is for A3's and A4's pool work.
- The rod's new strength at the train's ends (unit words) and the census's readers without makers are A6's tuning data.
- `inDeck` cannot name a card made in the fight, so cinders-gone checks the dealt Cinder only (unit examples-ash-stops).
