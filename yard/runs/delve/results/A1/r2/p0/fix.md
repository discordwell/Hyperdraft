# A1 r2 p0: fix

Stage A1 (rules and engine) of `delve`, round 2, the fix round. Lane: gameplay (`yard-trunk-lanes/gameplay`), head
3953ef0b3, work left uncommitted for the stage's end. Paths are from the lane's `yard/` folder. Scratch: the seat's
folder (`pnpm yard stage scratch A1 --game delve --round r2 --part p0 --seat fix`).

**In one line.** Round 1's gate passed and its end failed on delve's own client: 115 red, because the run now opens on
the first choice and travels a map. The client now plays the game as built (LN162). Its suite is green (13 files, 372
passed, 1 expected fail). `pnpm game --game delve` is green, and the gate passes.

## What was done

**The lane.** `games/delve/game.json` names `yard/games/delve/client/**` in its gameplay lanes (LN162).

**The client brought to the run as built** (LN162; asks A1-client-start, A1-client-map and A1-client-suite, now
answered):

- **The first choice** (LN122, LN123). A new run opens on the reward page marked opening. Its heading is the game's
  opening line ("Take one before they reach your door:"). It never says a fight was won, and the forge stays off it
  while there is nothing to raise. Its line names the first fight. Keld's bench is also drawn on the reward page, under
  the map's words for it ("Bench: a Cairn, a Drystone Wall or a Hone."). Code: `views.tsx` `rewardKind`.
- **The run page is the act's map.** It is drawn by the shell's `RunMap` from `run.map` (`grid.tsx` `ActMap`), over the
  voxel section, with the forge at its right:
  - every stop's kind shows ahead by its glyph and word, and the boss's glyph stands at the foot (LN22, LN46);
  - each stop's tooltip says what it holds and pays;
  - the stops open now are the page's controls, one for each `travel`;
  - each harder stop ahead hangs "Harder" and its ore (`+3` in its metal's ink) under it, read from the map's own
    `modules` (LN117, LN118);
  - a `travel` is named by the stop's word and its pay ("Hard fight: 30 gold, a card and 3 bluesilver ore").
- **The map's other stops.**
  - The trader (the core's Fence) sells cards for gold and takes one out; this is gold's use (LN28).
  - A rest says on the run page what it mended.
  - A rest on the way to a boss (the bunk's row) is said on the reward before it: "You rest on the way and get back N
    health."
- **What the run plays over a page** is drawn in the shell's `ScenePanel` (`views.tsx` `Played`, `playedNow`), one
  picture at a time, then the page is the player's. In order:
  - the act's seam a step came through (`actEnded`, then `actStarted`). The client's state keeps these pictures until
    the pack's next step (`DelveState.seam`), as the core keeps a row's scene, so a reload shows them again;
  - the scenes of the row the map came to (`MapView.scenes`);
  - a won run's ending (`OverView.ending`).

  `facts.scenes` states the row's scenes for `screen.scene-shown`. A `scene/<id>` picture with no final stands in as a
  panel (`art.tsx`).
- **A boss's opening line** is a caption at the foot of the opening's room as its fight opens. It goes with the player's
  first Work (`fight.tsx` `StageLine`, from `StageView.line`).
- **No step of the client's own.** The client no longer steps past a day with one way on (`engine.tsx` `onlyWay`,
  `packStep`, gone). The map's own rule goes straight on from a row of one stop when the forge has nothing to raise
  (core `startDay`). For the same reason the forge's "Raise a card before the next fight." is gone: on the map, a raise
  on offer keeps the run page open.
- **The scripted frames** (`facts.tsx`) now cover the first choice (with the intro over it), the map, the bench, the
  trader, a rest, a row's scene, an act's seam and the won ending (`FRAME` in `shape.tsx`). `RUN_SEED` is 1000009,
  found again with the old opening hand.

**A red from the trunk, mended at its cause.** `games/delve/test/map.test.ts` ("the text game names the stops by the
map's words and the harder way's pay") is red at the lane's head. Harness HU-c (ca10a9c3b) rebuilt the text game's map
pay from data alone (`packages/protocol/src/text.ts` `paySays`). That dropped delve's harder ore ("Hard fight, 30 gold
and a card") and the bench's cards ("Bench, a card"). Now only the money and relic clauses are said again, and every
other clause the core wrote stands. The first game's recorded text is unchanged.

**Tests moved to the run as it plays.**

- `client/test/first-fight.tsx` leaves the first choice.
- The map keys the cold open's draws by its row, so the seeds whose first hand a test reads were found again with the
  same hand, draws and wolves (beats 2734 and 137948, rendered 2734, both from seed 1).
- `run-page.test.tsx` and `one-way.test.tsx` are rewritten for the map. `engine`, `facts`, `fight`, `rendered` and
  `tips` are moved to the run as it plays.
- Removed with the lead board: the grid of leads (`cellsOf`, `dugOf`, `hereOf`, `passageOf`, `foesOf`, `DigGrid`), the
  slice's dug rows, and the test "shows in each fight's cell the foe that waits there". The map names no stop's case
  ahead (`named` is off), so no foe is drawn on a stop.

## Regression tests

| Test | Holds | Red without the fix |
|---|---|---|
| `client/test/map-run.test.tsx` (9) | first choice, bench, trader, rest, row scene, seam, ending, boss line | 5 of 9 with `over`, the opening heading and the caption taken out |
| `client/test/run-page.test.tsx` "is the run's own map ...", "marks each harder stop ...", "hangs each harder mark ..." | the map, its harder marks and their place under RunMap's own stops | the grid drew no map (base: 6 red) |
| `client/test/one-way.test.tsx` "is the pack's own step ..." | the client takes no step of its own past a row of one | (holds the removal) |
| `packages/protocol/test/game-words.test.ts` "keeps what a game's module pays and a prize's stated cards ..." | the text game's map pay | red with HU-c's rebuild |
| `games/delve/test/map.test.ts` (existing) | the same, on delve | red at the lane's head |

The suite as a whole is the stage end's own test: 115 red at the base, 0 now.

## The loop and the gate

Every run is in the lane at its head with this round's work. The logs are in the seat's scratch.

- `pnpm game --game delve`: **ok in 263 s**, 39 of 39 steps (`pnpm-game-3.log`).
  - Delve's client: 13 files, 372 passed, 1 expected fail.
  - Fast tests: 350 files.
  - Harness tests: 68 files.
- Earlier runs:
  - Run 1 had map.test red; it is mended above.
  - Run 1 also had two `HookTimeoutError`s under load (load about 40): `harness/test/page-checks.test.ts` and
    `harness/checks/screen/test/registry.test.ts`. Both pass when run alone.
- `pnpm yard check --stage A1 --game delve`: **every gate check passes** (`gate-2.log`):
  - content.board-ways: 390 examined;
  - content.map-made: 1,500;
  - content.owner-numbers;
  - engine.player-text-words: 252;
  - engine.promise-examples: 34;
  - engine.text-from-data: 40;
  - fights.every-fight-ends: 1,119;
  - page.every-card-renders: 9,828 pages;
  - page.says-true: 110,024 claims held, 0 unread.
- The first gate run in this round failed page.says-true on 35 unread claims. The seam's frame pressed its step as the
  frame was placed, and the sweep holds a frame's claims to its save's legal actions. The client's state now keeps the
  seam (`DelveState.seam`), so that frame is the state after the step, with nothing pressed.
- `pnpm yard check --check mechanic.contract --game delve`: pass (7).

## The promises: rule, example, test

This round changed no rule, op or example. The table is round 1's, and its tests pass at this head. Every example runs
in `test/examples.test.ts`, whose titles name the example's rules and promises from `bible/rules.json`.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | course.work-order | work-order | examples.test.ts |
| 2 | course.width | width | examples.test.ts |
| 3 | course.next | next-empty | examples.test.ts |
| 4 | course.tier | tier-stacks | examples.test.ts |
| 5 | course.stands | stands, beside | examples.test.ts |
| 6 | course.guard-first | guard-first | examples.test.ts |
| 7 | course.face | face-dig, face-too-soft | examples.test.ts |
| 8 | noise.bill | noise-bill | examples.test.ts |
| 9 | noise.one-a-work, noise.level | one-a-work, noise-level | examples.test.ts |
| 10 | noise.won | noise-won, written-wave | examples.test.ts |
| 11 | noise.heard | noise-heard | examples.test.ts |
| 12 | course.spike, course.fold-strike, course.temper-row | spike-grows, fold-strike, temper-row | examples.test.ts |
| 13 | course.draw | draw, draw-shuffle | examples.test.ts |
| 14 | light.fell, light.salt, light.hall | unlit-strike, ravenous, hall-dark | examples.test.ts |
| 15 | noise.act-count | act-count, harder-pay | examples.test.ts |
| 16 | course.face | face-dig | examples.test.ts |
| 17 | content.kit | kit-bucket | examples.test.ts |
| 18 | course.wall-flat | wall-falls, fold-flat | examples.test.ts |
| 19 | course.face-covered | face-covered | examples.test.ts |
| 20 | course.first-hand | first-hand, first-hand-shuffle | examples.test.ts |
| 21 | light.fell, light.fell-shy | unlit-strike, shy-once, shy-lit-already | examples.test.ts |
| 22 | noise.heard | lode-ore | examples.test.ts |
| 23 | course.forge | forge-raise | examples.test.ts (one raise a visit: course.test.ts) |
| 24 | course.snaps | snap, snap-walled | examples.test.ts |
| 25 | course.count | drive-home | examples.test.ts |
| 26 | course.full | full-course | examples.test.ts |
| 27 | light.order | moves-order, moves-skip | examples.test.ts |
| 28 | course.fold-strike | fold-strike, fold-two | examples.test.ts |
| 29 | course.temper-row | temper-row, temper-set | examples.test.ts |
| 30 | course.temper-row | temper-forecast | examples.test.ts |
| 31 | none | none | pack.test.ts "promise 31", map.test.ts; client map-run.test.tsx (the first choice drawn) |
| 32 | course.count, course.tier, course.fold-strike, course.temper-row | count-rises, tier-stacks, fold-strike, temper-row | examples.test.ts |
| 33 | course.stands, course.spike | light-room | examples.test.ts |
| 34 | none | none | pack.test.ts "promise 34", a todo (a whole-run reading, A3) |

## The three measures

Round 1 read them, and this round changes nothing they read (no rule, op or card):

- **Sibling edges.** `course.next` against `alone`, `course.full` against `course.width`, and `course.draw` against
  `course.first-hand`. Each edge is played by an example, and the one that differs says why.
- **The second use against the first** (`stack.second-use`):
  - `course.count` and `course.spike` hold.
  - `course.tier` fails from lake-iron: +12, then +10. A3 tunes it.
- **The share that did nothing** (`fizzle.share` is null).
  - Counted with a patched copy of `work.ts` over 12,576 Works.
  - The tier lift fizzles 4.0%; every other op is near 0.

## Asks

- **Answered:** A1-client-start, A1-client-map, A1-client-suite.
- **Filed:** A1-map-marks (harness). RunMap takes a game's marks per stop. Until then `grid.tsx` `stopCentres` copies
  RunMap's sums, and run-page.test.tsx holds the copy to the stops RunMap draws at every size.
- **Still open from round 1** (the harness's): A1-loops-blind, A1-map-module-pay, A1-foe-hit-words, A1-forecast-words,
  A1-story-command, A1-text-intro, A1-forecast-bounds, A1-route-carry, A1-scene-narration, A1-doc-forge-prop,
  A1-fence-one-choice, A1-client-follows.
- **Still open to graphics:** A1-refusal-stop.

## Shrinks

`games/delve/client/grid.tsx` went from 32,689 to 13,756 bytes. The lead board's grid of leads went with the board, and
the run page draws the map with the shell's RunMap (LN162).

## Open

Nothing this lane can mend is left open.

## Left

- The look of the new pages is G2's (LN162). These include the map over the section, the trader and the scene panel's
  window.
- A rest a run goes straight on from into a fight (from a run page whose forge has a raise) is said only by the health
  on the bar.
- Round 1's left (A2 to A4): balance on the map, bread, the house's scenes, G1-story-pictures, and the
  `course.tier` second use.
