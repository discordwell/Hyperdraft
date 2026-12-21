# A1 r1 p0: unit-5-examples-train

Stage A1 (rules and engine) of `last-train`, round 1, unit examples-train of the architect's plan. Lane: the gameplay
lane of `last-train`. I wrote one path: `yard/games/last-train/examples/train.ts`, uncommitted.

**In one line.** The 21 train examples are written. Each plays a fight of the pack through the real `step`, and all 21
pass. Planted breaks of the train's rules are each caught.

## What the file holds

`TRAIN_EXAMPLES` holds the 21 ids its header owes. Each id is a `ModuleExample` on a fight of the pack, on Regular,
with Daisy at 80. A check reads its numbers from the pack: card acts from `KINDS`, foe health from `FOES`, and rules from
`TRAIN_TUNING`. A retuned card therefore moves the check with it, not against it. Each fight is chosen so that nothing
but the rule shown touches the train in the turns it plays:

- the Drovers: their first move hits only Daisy;
- the Company Town: it touches no car before its third move;
- the Yard Bull: its first move lays 2 Drag;
- a Committee Man: his first move hits the front car;
- the Rail Gang: section 9's fight.

| Example | Rules | Promise | Fight | What it shows |
|---|---|---|---|---|
| three-flatcars | train.cars | | Drovers | 3 flatcars, numbered 1 to 3, carried as 3; a lay on 3 is taken, on 4 refused |
| play-or-lay | train.lay | 1 | Drovers | Stoker's Pride costs 2 played or laid: at 1 energy it can be neither, and a Headbutt can still be laid |
| lay-floor | train.lay | 1 | Drovers | Pressure Valve plays for 0 and lays for 1: at 1 energy it lays alone, at 0 it plays but cannot be laid |
| marked-until-whistle | train.lay, train.whistle | 2 | Drovers | the forecast of two lays couples nothing; a plain end couples nothing (`run:0`); a taken flatcar is refused |
| whistle-order | train.whistle | 3 | Drovers | payload `{Hammer}@2,{Shovel}@1`: flatcar 1 fires first, so the Hammer spends the Shovel's 2 Heat for 12 |
| forecast-is-whistle | train.whistle | 16 | Drovers | forecast Shovel, Shift, Shovel x2, Hammer; the whistle's events fire exactly that |
| coupled-out-of-draw | train.coupled | 4 | Yard Bull | the deck of ten draws as nine across a reshuffle; fight won; `inDeck` Brace |
| couple-twice | train.coupled (`twice`) | 4 | Town | second Brace beside the first: the cycle goes 10, 9, 8 across the reshuffle; Block a pass 2, then 4 |
| run-order | train.run | 5 | Town | Hammer coupled on 3, then Shovel on 1: the pass fires 1 then 3, so the Hammer hits for 12 |
| drawn-into-hand | train.run | 5 | Drovers | the Mail Car's draw in the pass after the turn's draw is a sixth card in this turn's hand |
| double-shift | train.again | 7 | Drovers | Double Shift fires the Shovel again: 4 Heat a pass, 1 repeat |
| two-shifts | train.again | 7 | Drovers | Shift2 fires Shift1, which fires the Shovel once more: 6 Heat a pass, 3 repeats |
| rod-fires-no-rod | train.again | 7 | Town | RodA fires RodB; RodB swaps and fires the car ahead of it, but not RodA (at the whistle both ways, then in the pass) |
| highball-runs-all | train.highball | 9 | Yard Bull | under Drag 2 neither car runs; `:hb` taken at 2 energy, a lay beside it refused; the highball runs both and leaves Drag 0 |
| heat-stays | train.heat | 8 | Drovers | a played Shovel's 3 Heat stays through two turns at no cost; a played Hammer then spends 2 of it for 12 |
| spend-short | train.spend | 8 | Drovers | the Hammer car with 1 Heat spends none and hits nothing; with 2 on the next pass it hits for 12 |
| loose-comes-round | train.leaves (`shuffle`) | | Committee | the front car knocked loose goes to the discard pile and is drawn again after the reshuffle |
| cut-loose | train.leaves | | Drovers | Cut Loose takes the rear car to the hand and gives 1 energy |
| switch-fires-all | train.leaves | 13 | Committee | the Switch knocked loose from the front: Shovel and Hammer fire at once and fell the first man; the second man's hit lands on Daisy |
| switch-uncoupled | train.leaves | 13 | Drovers | Cut Loose uncouples the Switch from the rear: Shovel and Hammer fire at once |
| worked-example | train.run, train.whistle, train.highball | | Rail Gang | section 9 card for card, at test/example.test.ts's two shuffles: the Gang at 63, 39, 9, then felled on turn 4 |

The stacking example is couple-twice (L26). The second coupling is played beside what the first arranged, and the
reshuffle that follows deals neither card. The pile example is loose-comes-round, which plays the pile once and then
across a shuffle.

## Checks

- **The examples.** In `test/examples.test.ts` (unit rules' file), all 21 of mine pass on the lane as it stands. At my
  last run that file held 45 tests. The 3 that failed were unit examples-ash-stops' stop drafts (pick-up, pick-up-cap,
  offer-pays), which wait on the chart. The lane already holds unit words' `swapPair` change to the Coupling Rod.
  rod-fires-no-rod was built for it: no Rod fires at an end of the train. My scratch runner, which runs `runExample`
  on `TRAIN_EXAMPLES` alone, is also green.
- **The text game.** I played rod-fires-no-rod and drawn-into-hand by `pnpm play --game last-train --example <id>` and
  read the narration. Findings 2 and 3 come from that reading.
- **Planted breaks.** On a copy of the game, each break is caught:

  | Break | Caught by |
  |---|---|
  | `layFloor` 0 | lay-floor |
  | `firesAtCoupling` false | 13 examples |
  | `chain` none | two-shifts, rod-fires-no-rod |
  | `highball` 1 | highball-runs-all |
  | `startFlatcars` 4 | three-flatcars, marked-until-whistle |
  | Heat reset as a turn starts | run-order, double-shift, two-shifts, heat-stays, spend-short, worked-example |
  | Drag cleared before the pass | highball-runs-all, worked-example |

- **Types.** `tsc -p games/last-train/tsconfig.json` reports no error in `examples/train.ts`. The three errors it reports
  are in other units' half-written tests: `rules-file.test.ts` and `runstate.test.ts`.
- **The stage's checks.** `engine.promise-examples` passes (24 examined) and `mechanic.contract` passes (6), both run in
  the lane.
- `test/rules-file.test.ts` fails only on other units' ids: the six stop examples that are not exported yet, and three
  `probe-*` examples that play no rule.

## Data for the rules unit's measures

- **The second use against the first** (`stack.second-use`, train.coupled), from couple-twice:

  | | Cards that come round | Share of them drawn each turn | Block each pass |
  |---|---|---|---|
  | Before any coupling | 10 | 5/10 = 0.50 | 0 |
  | After the first | 9 | 5/9 = 0.556 (+0.056) | 2 (+2) |
  | After the second | 8 | 5/8 = 0.625 (+0.069) | 4 (+2) |

  On both counts the second use is worth at least the first.
- **The fizzle census.** See finding 3: a draw car's first fire at the whistle draws into a hand that is about to be
  discarded.

## Findings for the units that own the files

By the architect's rule, the unit that owns each file mends it, with a regression test.

1. **train.again's sentence is false as the game plays.** "A card fires a given car at most once a pass" does not hold.
   Under the closed fork `chain: "loop"`, two-shifts shows Double Shift 1 firing Coal Shovel twice in one pass: once in
   its own fire, and again when Double Shift 2 fires it. Promise 7's "in one chain" is what the engine does.
   - The fix: the sentence, not the rule (T5 closed the chain fork).
   - Where: `mechanics/train/words.ts` `trainRules`, then the sync into `bible/rules.json`.
   - Owner: unit words, or unit rules at the sync.
   - Rows: L52.
2. **A swap is never told, and a fire's end names the wrong flatcar.**
   - acts.ts `swapCars` emits no event.
   - `fireCar` emits `fire` with the flatcar the car started on.
   - So after a Coupling Rod's swap, the text game says "Car 3 fires." for a Rod that now stands on flatcar 1. Car 3 then
     holds a Brace. It never says that two cars changed places.
   - The example that shows it: rod-fires-no-rod. Its events hold the `fire` places as the engine emits them, so a fix
     here changes that example's events too.
   - Owners: unit words (`acts.ts`, `words.ts` `TRAIN_TELLS`) and unit rules (`run.ts`).
   - Rows: L52, B5.29-page-says.
3. **A draw car's first fire at the whistle draws a card straight into the discard pile.**
   - The coupling fire runs at the end of the turn, so a Mail Car laid this turn draws a card into a hand that is then
     discarded.
   - drawn-into-hand shows it: the card labelled `Whistle` is drawn and goes to the discard pile unseen.
   - It is fork F1's built arm working as written. It is an operation that does nothing for the player, for unit rules'
     fizzle census (`fizzle.share`).

## Decisions

- **Numbers in the checks are read from the pack, not written in.** Card acts come from `KINDS`, foe health from
  `FOES`, and rules from `TRAIN_TUNING`, so A3's and A6's retuning moves a check with the card. worked-example is the
  exception: it keeps section 9's own numbers, as `test/example.test.ts` does.
  - The alternative: literal numbers, as in the first game.
  - To overrule: inline the constants.
- **The fights are chosen to keep the train untouched.** A Drag or a car hit that the rule does not name stays out of
  the turns an example reads.
  - The alternative: one fight for every example. The Rail Gang's Drag would then sit out the rearmost car in half of
    them.
  - To overrule: change `fightOf`'s room per example.
- **Events checks run through the foes' turn to the next pass.** An end of the turn's events hold the whistle, the
  foes' train events (`build:2`, `loose`) and the next pass. Each list is written whole, with its parts labelled in
  comments.
  - The alternative: observed counts only, which would lose the order the rule is about.
  - To overrule: replace an `events` check with `seen` checks.
- **coupled-out-of-draw uses the `inDeck` check.** Unit core-stops added it, and it is in the lane. It reads "in the
  deck after it" directly.

## Open

None of my own.

## Left

- Findings 1 to 3 wait on unit words and unit rules (the owners above). A fix to finding 2 changes rod-fires-no-rod's
  events, and its owner updates them.
- The three measures, the loop finder (`pnpm sim:loops`) and the final promise table are unit rules' work.
- No card, relic, foe or place is added, renamed or dropped, so the art handoff is not written again.
