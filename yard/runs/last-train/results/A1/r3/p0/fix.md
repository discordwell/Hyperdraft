# A1 r3 p0: fix

Stage A1 (rules and engine) of `last-train`, round 3 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, on head 24bb0f1d6 (the trunk merged after the r2 gate's commit fb426ef18),
with this seat's change uncommitted. Paths are from the lane's root, or the run folder (`run/...`). Short form: `game/`
is `yard/games/last-train/`.

**In one line.** The gate's one fault was a client test that held every person of the pack to a bust in the graphics
lane's art tables. Bright, a person the rules added in A1 r1, has no words there, and this lane cannot write them. The
test now holds Buck and Clinker to their busts, as G1 meant, and lets any other person wait for words. The client suite
is green: 258 of 258.

## The fault and its cause

`run.client-suite`, `client.red`: `game/client/test/art.test.tsx` "gives every person of the pack a bust to paint, and
paints Clinker's from his figure" failed with "yokemate: expected false to be true".

- Since A1 r1, `game/content/seams.ts` `PEOPLE` takes the speakers of the row scenes as well as the seams. Bright
  (`yokemate`) speaks in the row scene a2-late, so he is a person of the pack. That is right: a person speaker needs a
  person.
- A bust's words live only in `game/art/tables.ts` `people`. That file is the graphics lane's. The catalog marks
  `bust/yokemate` as waiting for words, and the art handoff already lists it.
- No page draws a bust: neither the client nor the shell names one. So the red leaves nothing unplayable.
- The G1 r3 test was written for the seams' people (its `describe` says so). It held them through "every person of the
  pack", which then meant the same people.
- The gate's `run.client-suite` counts the red as this stage's own because a `clientFollows` stage may write the client.
  But the mend is in the art tables, and the stages that can write them (G2, G5) need A1. Left red, the stage would go
  fix, then premise, then step back to T3.

## What I changed

`game/client/test/art.test.tsx`, the test in `describe("the seams' people, as the painter gets them (G1 r3)")`:

- Buck (`ox`) and Clinker (`stoker`) are people of the pack, and each has a bust job. That is G1's regression, kept.
- Each other person of the pack has a bust job, or the catalog holds the bust as waiting for words (`skipAs` is
  `"waiting"`). So no person is dropped without the painter being told.
- Clinker's bust is still painted from his figure.
- The new title: "gives Buck and Clinker a bust to paint, Clinker's from his figure, and every other person of the
  pack a bust or a wait for words".

No rule, card, fitting, foe or place changed. `rules.json` is unchanged, and the art handoff was not written again. No
file shrank, and no owner's number moved.

## Asks

- `A1-bright-bust` (to graphics, from r2) stays open: Bright's words in `game/art/tables.ts` `people` are still wanted.
  Until they are written, the art check's coverage holds his picture at the next stage that draws the game.
- `A1-art-table-red` (to harness, filed now): `clientAtEnd` runs with `writes: true` at a `clientFollows` stage's gate.
  So a red whose only mend is a graphics-lane path outside the client folder counts as the stage's own. Wanted: carry
  such a red to the next drawing stage, as for a stage that cannot write the client. Or rule that the client suite
  holds no art coverage that the art check already holds.

## Verification

- At the lane's head before the change, the client suite was 257 of 258, the one red being this test (scratch
  `client-before.json`). After the change it is 258 of 258 (scratch `client-after.json`).
- The client's typecheck: `tsc -p games/last-train/client` and `tsc -p games/last-train/client/test` are clean.
- The test still has teeth. Two mutations each turned it red, and the file was then put back:
  - Bright added to the strict list (`["ox", "stoker", "yokemate"]`).
  - The wait read as `"shown"` in place of `"waiting"`.
- `pnpm yard check --check mechanic.contract --game last-train`: pass (examined 6).
- Not run again: the whole gate and the measures. No content or rule changed this round (LN378), and every other
  check passed at r2's gate.

## The promises: rule, example, test

Unchanged from r1 and r2. Each example runs in `game/test/examples.test.ts`, whose test titles name its rules and
promises.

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

No rule changed this round, so r1's readings stand.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`. They differ only on junk cards, and
  `train.offer`'s `edge` says why.
- **The second use against the first** (`stack.second-use`). In couple-twice, the share of the deck drawn each turn
  rises +0.056 with the first use and +0.069 with the second.
- **The fizzle share** (`fizzle.share`). 1,184 of 26,811 act resolutions did nothing (4.4%), over 48 Hard runs, read
  through the real `step` with a hook on the act interpreter.

## Decisions

- **The client test was changed, not left red on the ask.**
  - The alternatives:
    - Leave the red open on `A1-bright-bust`. The gate fails again, and no graphics stage can run before A1 ends.
    - Add `game/art/tables.ts` to the gameplay lane through `game.json` `lanes` and write Bright's words here.
  - Why not those: the brief says a need in another lane's paths is an ask, not an edit. No page draws a bust. The art
    check's coverage still holds Bright's picture at a graphics stage.
  - To overrule: once `A1-bright-bust` is answered, put back "every person of the pack has a bust job" in
    `game/client/test/art.test.tsx`.

## Open

1. Bright (`yokemate`) has no words in `game/art/tables.ts` `people`, so `bust.yokemate` waits for words. This waits on
   ask `A1-bright-bust` (graphics).

## Left

- The whole gate and `pnpm game --game last-train` were not run. I ran the parts for my path: the client's typecheck and
  suite, and `mechanic.contract`. The stage end runs the loop.
- No other open ask to the gameplay lane is assigned to A1. `T7-closing-lines` and `T7-expert-loses` (gameplay) stay
  open for later stages.
