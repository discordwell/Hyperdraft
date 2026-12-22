# A1 r3 p0: verifier

Stage A1 (rules and engine) of `last-train`, round 3 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, head 24bb0f1d6, with the fix seat's one file uncommitted
(`yard/games/last-train/client/test/art.test.tsx`). Paths are from the lane's root, or the run folder (`run/...`). Short
form: `game/` is `yard/games/last-train/`. I changed no code. The breaks and probes ran in a copy of `yard/` in the
seat's scratch folder.

**In one line.** The gate's one fault is gone: the client's typecheck is clean and its suite passes 258 of 258. The
changed test still catches every break of what it holds. Bright's picture is still held by the art check's coverage at
G3. Nothing at this head would stop a player. I found two small things: one break of the train's value that no test
catches, and one wrong claim in the new test's comment. The r2 fixer's mends had not been checked before this round.
Of their nine breaks, eight are caught. The ninth is the first finding.

## What holds at this head

- **The client.** `tsc` is clean on `game/client` and `game/client/test`. The suite passes 258 of 258.
- **The game's fast tests:** 523 of 523 pass.
- **The core and sim packages' fast tests**, the packages this lane changes: 1,272 pass, none fail, and 19 are skipped.
- **The six tests that failed T5's end (LN409)** all pass here. In `packages/discover`, census, hyck-census,
  hzck-sample and idck-cause pass. In `packages/sim`, `players.test.ts` passes. These two groups are 14 of 14. In
  `harness/test/fights.test.ts`, 9 of 9 pass. That class of failure does not come back in this lane.
- **Checks run in the copy**, all passing:

  | Check | Examined |
  |---|---|
  | `mechanic.contract` | 6 |
  | `engine.promise-examples` | 24 |
  | `engine.text-from-data` | 63 |
  | `engine.player-text-words` | 238 |
  | `content.owner-numbers` | 0 |

- **The merged head.** Since the lane last merged it (9e2b8d9ad), the trunk has gained only run records. The trunk
  merge after r2's gate (fb426ef18 to 24bb0f1d6) brought nothing of last-train's. It brought `packages/sim`
  `encounter-search.ts`, the bound on C3's search, and BRIEF 5.81. So the code at the stage's end is this head's code.

## The change, read

The r3 fix changed one test, G1 r3's "gives every person of the pack a bust to paint". Buck and Clinker must still have
a bust job, and Clinker's bust is still painted from his figure. Any other person of the pack needs a bust job, or a
catalog entry that waits for words.

- **No page draws a bust.** Neither `game/client` (outside its tests) nor `yard/packages/shell` names one. So Bright's
  missing words leave no blank page and no control that does nothing.
- **The property is not lost.** `art.coverage` is a gate at G3, J1 and F1. It wants `person.<id>` or `bust.<id>` for
  every person of the pack (`yard/tools/art/check/game.ts`). So Bright's picture is still held, at G3.
- **What the new branch can catch.** `yard/tools/art/catalog.ts` gives every person with no words a wait with no
  parent picture, so that wait always reads as `"waiting"`. The new branch can therefore fail in only two ways: the
  catalog drops the person, or it marks the person in another way. Breaks catalog-drops-missing, catalog-wait-none and
  catalog-wait-shown show both are caught.
- **The comment's claim is wrong** (finding 2). It says the coverage check holds Bright's picture "at the next stage
  that draws the game". In the graph's order the next such stage after A1 is G1, and `art.coverage` does not run at G1.

I agree with the fix's choice. The mend belongs in `game/art/tables.ts`, which is the graphics lane's. Ask
`A1-bright-bust` asks for it. Leaving the red open would have held a playable build on a picture that no page draws
(LN382).

## Deliberate breaks (18)

Each break is one edit to the copy, then a test run, then a revert. Art breaks ran the client's `art.test.tsx`. Game
breaks ran the game's fast tests. The script and each run's record are in the seat's scratch (`probes/mut3.py`,
`mut/results.jsonl`).

| Break | What it breaks | Caught by |
|---|---|---|
| ox-no-words | Buck has no words in the art tables | 1 (the changed test) |
| stoker-no-words | Clinker has no words | 3 |
| clinker-not-from-figure | Clinker's bust is painted from another figure | 1 |
| catalog-drops-missing | the catalog drops a person with no words | 1 |
| catalog-wait-none | the catalog marks such a person as not wanted | 1 |
| catalog-wait-shown | the catalog shows such a person on another's picture | 1 |
| ox-not-a-person | Buck is no longer a person of the pack | 1 |
| v-health-models | r2 finding 3: the Block share counts the models' health | 1 |
| v-sendoff-noop | r2 finding 1: the copy's `sendOff` does nothing | 2 |
| v-sendoff-no-fell | r2 finding 1: a foe sent off does not count as felled | 1 |
| v-run-tally-live | r2 finding 1: the hand's later fells count toward the run | 1 |
| v-model-restands | r2 finding 2: a felled model stands again with endless health | 1 |
| v-no-town-move | r2 finding 2: the Town makes no move between runs | 3 |
| v-model-dmg | a run's hit on a model counts as damage | 4 |
| v-hand-at-model | the hand's hits land on a model, not on the Town | 1 |
| **v-hand-guard-one** | **the hand's damage stops at the first foe it fells** | **none (finding 1)** |
| rules-drift-lay | r2 finding 4: train.lay (LN214) says a lay costs 1 less | 1 |
| rules-drift-coupled | r2 finding 4: train.coupled (LN218) says a coupled card comes round in the draw | 1 |

## Findings

1. **Nothing holds the hand's damage carrying past a felled foe in the train's value.** `worst` 1.
   - Where: `game/mechanics/train/value.ts`, `playRuns`, `handHit`. The loop moves the hand's damage on to the next foe
     the train aims at, up to the leaf's number of foes.
   - Break v-hand-guard-one cuts the loop to one foe. All 523 of the game's fast tests still pass.
   - A case it would miss: two foes, the front one at 3 health, and the hand deals 10 that turn. The copy should put 3
     on the front foe and 7 on the next. With the break, the 7 is lost and the train is priced lower near a foe's fall.
   - This code was there before this stage's r2. It prices fights for the measuring player, so it is not a rule.
   - The fix: a test in `game/test/value.test.ts` where the hand's damage fells the front foe and the rest lands on the
     next one.
2. **The new test's comment names the wrong stage.** `worst` 1.
   - Where: `game/client/test/art.test.tsx`, the comment above the changed test.
   - It says the coverage check holds Bright's picture "at the next stage that draws the game". That stage is G1, but
     `art.coverage` runs at G3, J1 and F1 (`yard/harness/checks/art/coverage.check.ts`).
   - The fix: say "at G3's gate", or name the check and its stages.

One line on the base: the shop sells 5 cards from the reward pool at a normal fight's odds, against a reward's 3. That is
more cards, but not a different selection (LN538). The content leaves core's fence `odds` and `shopOnly` unset
(`game/content/index.ts`).

## The promises: rule, example, test

The fix's table matches `game/bible/rules.json`, and `engine.promise-examples` passes, 24 of 24. The last column names a
break that shows the test reads the promise. "This head" means I ran that break again in this round; the other breaks
are from r1 and r2, on code that has not changed since.

| # | Rules | Examples | Test | Break that shows it |
|---|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; words.test.ts | rules-drift-lay (this head); lay-no-floor (r1) |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts | none made |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts | whistle-order, rules-drift-whistle (r2) |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts; words.test.ts | rules-drift-coupled (this head); coupled-to-discard (r1) |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; words.test.ts | run-order, rules-drift-run (r2) |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; words.test.ts | rules-drift-sitout (r2) |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts | chain-per-pass (r1) |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts | heat-resets (r1) |
| 9 | train.highball | highball-runs-all | examples.test.ts | highball-free (r1) |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts | cinders-discard (r1) |
| 11 | ash.apart | ash-apart | examples.test.ts | none made; the ash module's `writes` leaves out the train |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts | hit-not-loose (r1) |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts | switch-no-fire, fireall-skips-last (r2) |
| 14 | none | none | acts.test.ts "promise 14" | swap-no-event (r1) |
| 15 | none | none | game.test.ts "promise 15" | none made |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts | forecast-empty (r2) |
| 17 | none | none | module.test.ts "promise 17" | none made; the file plants its own |
| 18 | none | none | game.soak.test.ts "promise 18" | the soak, 11 of 11 (r2) |
| 19 | train.smoke | smoke-lifts | examples.test.ts | smoke-never-lifts (r1) |
| 20 | train.end | town-falls | examples.test.ts | town-models-stay (r1) |
| 21 | train.berth | berth-turn-one | examples.test.ts; module.test.ts | berth-not-on-top, berth-not-coupled (r2) |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts | pickup-not-acted (r1) |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts | backcar-never-home (r1) |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts | offer-last-attack (r2) |

## The three measures

No rule or content has changed since r1, so r1's readings stand (LN378). I did not count them again.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`. They differ only on junk. `train.offer`'s
  `edge` says why, and this content's only junk, the Ear Tag, never leaves.
- **The second use against the first** (`stack.second-use`). In couple-twice, the share of the deck drawn each turn rises
  +0.056 with the first use and +0.069 with the second.
- **The fizzle share** (`fizzle.share`). The builders counted it through the real `step`, with a hook on the act
  interpreter: 4.4% over 48 Hard runs.

## Rows read as a judge

Nothing that these rows read changed this round, so r2's readings stand.

- LN325: The Offer still pays a common's 50 scrip for a starter. This was left to A3's tuning in r1, as before.
- LN446: the Incoming line names the end its numbers are for, and foe intents go through core's `computeHit`.
- LN447: the played multi-hit carries on to the next target (r2's multihit-no-carry is caught).
- LN495: no card text changed.
- LN502: a highball still costs 2 energy and one Cinder for each car it runs.
- LN538: see the base line above.
- LN540 and LN541: a fight pays 10 to 20, a hard fight 25 to 35 and a boss 95 to 105, Slay the Spire's ranges
  (`gold`, `goldSpread`).
- LN563: nothing a run keeps grows with a fight's length.
- L26: the second coupling is worth at least the first.
- LN503, LN528 and LN539 belong to the screen and the shop, which this stage does not build.

## Decisions

- **The relaxed client test stands, and is not a finding.** The alternative was to ask for the strict test back until
  `A1-bright-bust` is answered. Evidence: no page draws a bust, and `art.coverage` holds Bright's picture at G3. To
  overrule: restore "every person of the pack has a bust job" in `game/client/test/art.test.tsx`.
- **Both findings are `worst` 1.** Neither leaves a player stuck. Finding 1 is a missing test of the measuring
  player's pricing, and finding 2 is a comment. To overrule: raise either one's `worst`.
- **I did not run the whole `pnpm game` loop.** Only an integrator runs it. Its parts that read this lane's changes all
  pass: the game's fast tests, the core and sim fast tests, the client, and LN409's six tests. To overrule: run the loop
  before the stage's end.

## Open

1. The hand's damage carrying past a felled foe in the train's value has no test (finding 1).
2. The new test's comment names the wrong stage (finding 2).

## Left

- Bright's words in `game/art/tables.ts` `people` wait on ask `A1-bright-bust` (graphics). `art.coverage` holds his
  picture at G3.
- Ask `A1-art-table-red` (harness) stays open. Nothing in this stage waits on it now.
- I did not run the whole `pnpm game` loop, `pnpm sim:loops` or the `sim:ends` reading. No content or rule changed, so
  the gate's reading stands (LN378).
- Asks `A1-stop-act`, `A1-row-scene-art` and `A1-plant-two-deep` (harness) are left as they stand. So are
  `T7-closing-lines` and `T7-expert-loses` (gameplay, for later stages).
