# A1 r3 p0: fixer

Stage A1 (rules and engine) of `last-train`, round 3 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, head 24bb0f1d6, with the fix seat's file and mine uncommitted. Paths are
from the lane's root, or the run folder (`run/...`). Short form: `game/` is `yard/games/last-train/`. Scratch files
named below are in this seat's scratch folder.

**In one line.** Both of the verifier's findings are mended. A test now holds the hand's damage carrying past a felled
foe in the train's value, and the client test's comment names the stages where `art.coverage` runs. The gate's fault
stays gone: the client suite passes 258 of 258. No rule, card, foe or place changed.

## What I changed

1. **The hand's damage carrying past a felled foe** (finding 1). One new test in `game/test/value.test.ts`: "the hand's
   damage carries past a foe it fells to the next foe the train aims at, the Heat it spends and its own plays alike".
   It uses a fake fight with no car, a front foe at 3 and a second foe behind it.
   - The hand spends 10 banked Heat at 1 a Heat. The copy deals 10: 3 to the front foe and 7 to the next.
   - The hand's own play deals 10 a turn against foes at 3 and 7. Both fall in the first turn, so the copy plays one
     run.
   - The two halves read the two calls of `handHit` in `game/mechanics/train/value.ts` `playRuns`: the run's added
     plays and Heat spend, then the hand's own plays.
2. **The comment in `game/client/test/art.test.tsx`** (finding 2). It said the coverage check holds Bright's picture
   "at the next stage that draws the game". It now says `art.coverage` holds it, a gate at G3, J1 and F1, as
   `yard/harness/checks/art/coverage.check.ts` lists its stages.

`game/mechanics/train/value.ts` is unchanged: the code was right, and only its test was missing. `rules.json` is
unchanged. The art handoff was not written again, because no card, relic, foe or place changed. No file shrank, and no
owner's number moved.

## Tests

- `game/test/value.test.ts` "the hand's damage carries past a foe it fells to the next foe the train aims at, the Heat
  it spends and its own plays alike". The verifier's break v-hand-guard-one cuts `handHit`'s loop to one foe. Each half
  of the test catches it alone:
  - the whole test fails with "expected 3 to be 10" (scratch `break-hand-guard-one.txt`);
  - with the first half taken out, the second half fails with 2 runs where 1 is wanted (scratch
    `break-hand-guard-one-second.txt`).

  `value.ts` was restored from a copy after each break, and its diff is empty.

## Verification

- The game's tests: 31 files, 535 of 535 pass (scratch `game-fast.txt`).
- `tsc` is clean on `game/`, `game/client` and `game/client/test`.
- The client suite: 258 of 258 pass (scratch `client-suite.txt`). This is the gate's one fault (`run.client-suite`),
  and it stays gone.
- Checks run in the lane, all passing: `mechanic.contract` (6), `engine.promise-examples` (24) and
  `content.owner-numbers`.
- Not run again: the whole gate, `pnpm sim:ends` and the measures. Only tests and a comment changed, so the engine and
  content hashes do not move, and r2's gate readings of every other check stand (LN378).

## The promises: rule, example, test

Unchanged from r1 and r2, as the fix seat's and the verifier's tables give them.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; words.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts; words.test.ts |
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

No rule changed this round, so r1's readings stand.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`. They differ only on junk cards, and
  `train.offer`'s `edge` says why.
- **The second use against the first** (`stack.second-use`). In couple-twice, the share of the deck drawn each turn
  rises +0.056 with the first use and +0.069 with the second.
- **The fizzle share** (`fizzle.share`). 1,184 of 26,811 act resolutions did nothing (4.4%), over 48 Hard runs, counted
  through the real `step` with a hook on the act interpreter.

## Decisions

- **Finding 1 is mended by a test, with no code change.** The alternative was to rewrite `handHit`'s loop. Evidence:
  the loop already carries the damage on, and the new test passes on it. Only a test that would catch a break was
  missing. To overrule: change `handHit` and keep the test as the bar.

One line on the base: the shop sells 5 cards from the reward pool at a normal fight's odds, against a reward's 3. That
is more cards, but not a different selection (LN538, the verifier's line; A4's fixer judges it).

## Open

Nothing of this round's is open.

## Left

- Bright's words in `game/art/tables.ts` `people` wait on ask `A1-bright-bust` (graphics). `art.coverage` holds his
  picture at G3.
- Ask `A1-art-table-red` (harness) stays open. Nothing in this stage waits on it now.
- Asks `A1-stop-act`, `A1-row-scene-art` and `A1-plant-two-deep` (harness) are left as they stand. So are
  `T7-closing-lines` and `T7-expert-loses` (gameplay, for later stages).
- I did not run the whole `pnpm game --game last-train` loop. Only an integrator runs it. I ran its parts for my paths.
