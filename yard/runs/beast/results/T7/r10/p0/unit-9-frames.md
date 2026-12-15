# T7 r10 p0: unit-9-frames

The frames unit of the architect's plan (`run/results/T7/r10/p0/architect.md`, "frames"), round 10, on the cage. Lane:
graphics (`yard-trunk-lanes/graphics`), uncommitted. Paths are from the lane's root.

## What I wrote

- `yard/games/beast/client/facts.tsx`: `facts` and `frames`, ported from round 1's (`d6710594b`), the pen's parts
  played again on the cage. Exports beside them: `script`, `endingLost`, `endingWon`, `withHand`, the seeds
  (`RUN_SEED` 7, `OPENING_SEED` 1, `EXAMPLE_SEED` 4181) and the tags (`SCENE_PAST_TAG`, `REST_TAG`, `AIM_TAG`,
  `EXAMPLE_TAG` `example:11`, `FALLEN_TAG`).
- `yard/games/beast/client/test/facts.test.tsx`: 30 tests.
- `yard/games/beast/client/test/frame-claims.test.tsx`: the template's, with its planted claim moved from energy to the
  cage's bars (below).
- `frames.test.tsx`, `unclaimed.test.tsx` and `sweep-sample.test.tsx`: the template's, unchanged. Each passes on beast.

All five test files pass (36 tests), against the other units' files as they stood (`vitest run ... test/facts.test.tsx test/frames.test.tsx
test/unclaimed.test.tsx test/frame-claims.test.tsx test/sweep-sample.test.tsx`). `tsc` is clean on my files in both
projects. The script builds 120 frames in about 0.9 s and misses no moment.

## The facts

- **truth**: every `VALUE` field the pages draw. That covers the run bar, the bell (`in-cells`) and his block's cells
  (heads and days). In a fight it adds the piles, each plate, and the cage: bars, push, short, Hype and the big noise
  where shown, chalk, cells and caught. Per thing it gives Fright, nerve, panic, push and out. It also gives each end's
  `takes` and `lets`, the dares, and the hits after the press.
- **where**: a card is `hand`, `played`, `discard` or `exhausted`. A thing is `loose`, in the `cage`, or `shut`
  (`screen.caged`, so a save shows the cells; LN40).
- **figures**: statuses by chip glyph (the Counting Man's Grit is `counted`). Intents follow the fight unit's
  `table.tsx intentOf`, kept apart from it so `screen.truth` holds one to the other: `cage` on a thing every offered end
  shuts in; `unread`; `lost` for a prize; else hit, status, Cut the Bars and call.
- **staging**: the Beast acts on the loose things. A thing in the cage is not acted on. Nobody stands by.
- **pending**, **scenes** and **reach**: the template's.
- **budgets**: round 1's.

## The frames

Each is played through `engine.step` by the pack's keys, from `engine.newRun`, or from a new run put into a fight by
core's `startEncounter`.

- **Title**: `title`, `title-settings`, `new-run`, `title-credits`.
- **The opening** (seed 7): `fight` is the bare page, and it is the room tagged `fallen`. Then the intro's three screens
  (`intro`, `intro-2`, `intro-3`, each `scene:intro-<n>`), `fight-deck`, `fight-map` and `fight-aim` (a Surprise! held).
- **Act 1 on the plan** (seed 7, won by the frames' player):
  - every stop's plan, then the row's scenes over it (`scene-past:<k>`);
  - `reward`, `opening` (Nan's three), `stores`, `shop`, `study`;
  - `rested` (a rest at a stop with one way on, drawn over the page the run went on to);
  - `reward-trophy` and `trophy-taken`;
  - `compose:run` (the plan from the middle room);
  - `ending-won` (`scene:act1-close`).

  `rest` (over the plan, from a stop with two ways on) comes from a side run. Every page between fights has a side
  trip or a fallback run.
- **Synthesis 11** (`example:11`, the Counting Man and two moths, the starter and the four finds): `example-1` to
  `example-4`. Turns 1 to 3 play card by card as the text says, with the text's numbers: push 8 against 6 bars, the
  hold takes 4 and Hype is 3; health 65 and 56; 36 of 68 with 12 bars; 28 bars, Block 5 and 48 of 68; health 49. From
  turn 4 the hands differ (the simulation's shuffles are its own), and `turnBy` plays the room out.
- **The cage, from seed 1's cold open**:
  - `run-in`: a moment on the Surprise! that runs a moth in;
  - `cells` (`compose:cells`): a moth in the cage, the bars short, both ends offered;
  - `held` and `held-after`;
  - `shut-ready` and `shut`;
  - `caged` (`compose:caged`): a door just shut, the moth down in its cell;
  - `burst-forecast`, `burst` and `burst-after`: the moth loose at half its nerve, Cornered once.
- **The cards**:
  - `fight-choice`: Read Me the Rules' topdeck, after a Put Up Bars;
  - `dare`;
  - `hype-noise`: Hype 3, noise 4;
  - `marks`: Spooked, a prize and Hiding, plus Starstruck;
  - `pick-hundred` and `pick-last-one`, each with its card held;
  - `block-hundred`: his block with A Hundred Days' cell, 100 days and more.
- **The rest**:
  - `guard-cut`;
  - `boss` (`compose:boss`) and `boss-2` (his count on);
  - `eyes-laid` (`compose:eyes`);
  - `fight-hard`: Dead Air in hand;
  - `fight-hand-9` and `fight-hand-7` (long names);
  - every case's first turn;
  - the eight measured fights' scare at three motion levels (24 `staging` frames).

## Kept from round 1, and why

The structure is round 1's: `script` with named moments and a `missed` list the test fails on, the endings standing
alone, the `scene-past:<k>`, `rest:<n>` and `aim:<uid>` place tags, the budgets, and the route player. LN192 keeps the
look as built, and these parts are free of the pen. Gone with the pen: the door set, the days on the door, the pot, the
rattle, `holds`, `push-at-press`, `bursts` and the Hall Monitor's forced shut.

## Found, and fixed in my paths

- **The piles during a choice** (a defect; regression test in `facts.test.tsx`, "give neither the cards out nor the
  discard pile while the hand waits on a choice"). While the hand waits on a choice, `turn` is null, so a card played
  earlier in the turn was counted in the discard pile and in `where`, and each pick moved it to `played`. Now neither
  count is given then, and no discard card is placed then. The test fails without the fix.
- **The planted claim.** The template's `frame-claims` planted its claim on energy. Beast's facts give no energy (2.2),
  so the claim was unread and the test failed. It is now planted on the bars.
- **Two of my own, caught while writing**: the order of the run page and its row's scene, and the chairs' first hand on
  seed 7, which holds no aimed card. The tests hold both.

## For the integrator

- **The shape**: `CageTurn.played` exists only while `turn` does. To keep the pile counts true during a choice, move
  `played` to `BeastObs` in a fight (or keep the turn during a choice). Until then the facts give no count there.
- **`cells`** is this fight's cells in a fight (`VALUE.cells`, "cells shut this fight"), and his block's count on the
  run page ("cells N" on the run line).
- **The hits**: `hits` and `hits-past` are the press's. `cage.tsx` draws the fields on one end only, which agrees.
- **The intent rules** are mirrored from `table.tsx`. If the fight unit changes `intentOf`, `figures` must change with
  it, and `screen.truth` at the graphics loop shows any split.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| `compose:eyes` is A Thousand Eyes' first turn laid. The worked example's frames are synthesis 11's room (the boss), and `compose:boss` is his first turn | Tag the example's turn 1 as `compose:eyes` | The references read the screen by the name `eyes`, and round 5's synthesis 11 is the Counting Man's room | Move the tag to `example-1-in` |
| Synthesis 11 on seed 4181: turns 1 to 3 as written, then `turnBy` | All five turns as written | Of 40,000 seeds, none deals turn 4's hand; 4181 and 31684 deal three | Change `EXAMPLE_SEED` |
| Two rest frames: `rest` over the plan, and `rested` over the page a one-way stop goes on to | One frame | core days.ts (no page with one choice); the template's `route` and `RestedOver` | Drop `rested` |
| The hands of nine and seven are made by `withHand`, as the template's fan frame is | Reach them by cards that draw | A turn's hand is five (2.2) | Replace them with played hands |
| Staging names nobody standing by: the fallen lie still, as dress | List each fallen person's `who` | `screen.staging` is advisory and not at T7; a reader picks one name of `by` | Set `by` to the fallen's names |
| The run is seed 7, with side trips and fallback runs, not a seed searched as the page loads | Search at load | The frames' player wins 1 of 12 seeds; the script takes 0.9 s | Change `RUN_SEED` |

## Late notes

Read at the start, at each append to my notes, and before finishing: 115 rows each time, LN6 to LN383, as the brief's
launch list. Taken by this unit: LN40, LN116, LN119 (the intro's three screens; the run opens on no scene), LN152,
LN153, LN171, LN181, LN172, LN173, LN182, LN175, LN179, LN184, LN203, LN206 and LN208. Each is taken by a frame or a
fact, as the result says. The rest are not mine: other units of this round, or other stages.

## Done and open

Done: `facts` and `frames` on the cage, 120 frames with nothing missed, and five test files green (36 tests). One defect was fixed with a
regression test.

Open:

- No frame shows the Stick of Chalk's waiting Fright. The trunk's `CageView` has no `chalk` yet (T5-chalk-shown waits
  on the gameplay lane's merge). The truth gives `chalk` from `turn.chalk`, which is 0.
- During a choice from the hand the piles have no truth (the shape, above).

Left: the graphics loop on these frames, the screens, the gate and the cold read are the integrator's.
