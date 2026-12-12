# A1 r1 p0: integrator

Stage A1 (rules and engine) of `delve`, round 1. Lane: gameplay (`yard-trunk-lanes/gameplay`), base 28b40f2dc, head
**ab7204de2**, tree clean. Paths are from the lane's `yard/` folder. Scratch: the seat's folder
(`pnpm yard stage scratch A1 --game delve --round r1 --part p0 --seat integrator`).

**In one line.** The ten units' work is joined and committed. `pnpm game --game delve` runs 36 of 39 steps green,
fast tests included (342 files, 5,223 tests). The three reds are delve's client, which is the graphics lane's: two
come from the base and one from this stage's new run start. The gate passes six of its eight checks. The other two
cannot read the client in this lane (ask A1-page-art). On a copy that has the art, both pass.

## The checkpoints

| Commit | Unit | What |
|---|---|---|
| d65973b0d | examples-core | A module's example (act, mech, rolls, tier; six module checks; the hub act); the rules file's parser and faults |
| 2b77d66d4 | map-core | A prize with stated cards; a map stop says a module's pay before it is chosen |
| 6c9d1b43c | course | runWorth prices carried ore (LN112), the contract forecast and `about` (LN38), `standing` (LN40), one forge raise a visit, refusals that fit, card words, rule `course.forge` |
| 128eeed83 | noise | The won-fight fork's second arm (LN36 (3)), a cell's noise (LN28), every fight ends (LN55) |
| db62dd3a3 | words | The chassis's words in delve's own (LN38, LN40, LN120, LN122), the variants' titles |
| 24341748a | run | The map, the story's scenes and seams, the bosses' openings, the first choice (LN122), runWorth 3 |
| 4093787c3 | examples-row, -spikes, -noise | 47 examples through the real `step` |
| 14bcb3507 | rules | `bible/rules.json`, `sync-rules.ts`, the rules and examples tests |
| 59337dc1d | integrator | The loop's four reds mended (below) |
| 3eefe61b7 | integrator | Each act's end names G1's picture (ask G1-seam-pictures) |
| 3d22515a3 | integrator | Example `moves-skip` |
| ab7204de2 | integrator | Promises 12, 15 and 32 list every example that plays them |

Each commit names its paths. Units that shared a file are committed with the unit that owns most of it.

## What the join broke, and the mends

The first loop failed 4 of 39 steps. Fast tests had 7 reds:

- **Protocol's example runner (4 tests).** `buildExampleState` read `game.content.acts[0]` for an unstated act. It
  threw for a game that lists no acts, as protocol's fixture does. Now an unstated act is act 1, as at the base, and
  only a stated act is looked up (`packages/core/src/examples/run.ts`). The four tests hold it.
- **`temper-forecast`.** Its checks expected Temper's own fire beside the course (`Temper@-1:1`). The contract's
  forecast leaves that fire out until ask A1-forecast-bounds is answered. The checks now read the fires on the course,
  which hold Temper's lift. The Work's events still show Temper firing beside the course.
- **The forks test of the forge** expected three raises in one visit. It now holds one raise and the rest of the ore
  kept (T7-forge-one-piece).
- **The pack test of card words** expected "Width N." first. It now expects it last (T7-width-opening).

One defect came from a unit's findings. A battered wall's `walled` event carried no `about`, while every other wall
event does (LN38). It now does (`mechanics/course/index.ts`). Example `guard-first` holds it: `walled:17@1/WallB` and
`walled:25@0/WallA`.

## The loop and the gate at ab7204de2

- `pnpm game --game delve`: 36 of 39 steps. Red:
  - `tsc games/delve/client` and `tsc games/delve/client/test`. The lane's sparse checkout holds no art run, so
    `client/table.tsx` cannot import the manifest. The base has this red too (ask A1-page-art, to the harness).
  - The delve client's tests. 10 of 12 files do not load (the same manifest). beats and engine have 18 reds from the
    run's new start (ask A1-client-start).
- **The client read whole.** I made a scratch copy of the lane with the art run's voxel finals from the lane's HEAD:
  - the client typecheck is clean;
  - the suite has 114 reds in 9 files, where the base on the same copy has none;
  - nearly all come from the run opening on the first choice and travelling a map, where the client's frames and
    helpers take `newRun` as the first fight and the lead board as the run page.

  I filed ask **A1-client-suite** to graphics with the counts.
- **Page checks on the same copy:** `page.says-true` passes (108,970 examined) and `page.every-card-renders` passes
  (9,760).
- `pnpm yard check --stage A1 --game delve`. Passing:
  - `content.map-made` (1,500 maps);
  - `content.owner-numbers`;
  - `engine.player-text-words` (252);
  - `engine.promise-examples` (34);
  - `engine.text-from-data` (40);
  - `fights.every-fight-ends` (1,092 fights);
  - the two advisory research checks.

  `page.every-card-renders` and `page.says-true` throw on the missing manifest, so the gate blocks on them.
- `pnpm yard check --check mechanic.contract --game delve`: pass (7).
- `fights.every-fight-ends` reads 1,092 fights against 2,316 at the base, because its player skips fights on the map
  (ask A1-route-carry).

## The promises: rule, example, test

Every example runs in `test/examples.test.ts`. Each test title names the example's rules and promises from
`bible/rules.json`, which `test/rules.test.ts` holds to the modules and the plan.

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
| 31 | none | none | pack.test.ts "promise 31", map.test.ts |
| 32 | course.count, course.tier, course.fold-strike, course.temper-row | count-rises, tier-stacks, fold-strike, temper-row | examples.test.ts |
| 33 | course.stands, course.spike | light-room | examples.test.ts |
| 34 | none | none | pack.test.ts "promise 34", a todo (a whole-run reading, A3) |

Promises 31 and 34 keep no rule of either module (the architect's finding for the mechanic stage). Both are held by
a test, and none is dropped. 48 examples, 33 rules, 34 promises.

`moves-skip` is new. It plays light.order's last clause: the Bear loses its Maul to False Dawn, makes no move, and next
shows its Swipe. In this content no foe can lose a move in the dark (unit examples-spikes), so the clause is played
lit.

## The three measures

- **Sibling edges.** Each of the three stated edges is played by an example, and the code agrees (unit rules):
  - `course.next`: `nothing:1` against `alone:0`;
  - `course.full` against `course.width`: a card is laid over a thing that stands only when no block is free;
  - `course.draw` against `course.first-hand`: they differ at a reshuffle, and the first hand's sentence says why.
- **The second use against the first (`stack.second-use`).**
  - `course.count` holds: Drive Home hits 1, 2, 4 and 7 times its size for 0 to 3 Cairns, and the Fold and Temper
    rise the same way.
  - `course.spike` holds: 3, then 6.
  - `course.tier` fails at one start tier. A lake-iron Pick gains 12 from its first lift and 10 from its second (the
    ladder's jump from 12 to 24, then `magnitudePast` 10). It holds from every other tier: stone +3 then +4,
    bluesilver +4 then +12. The tuning goes to A3 (found 4).
- **The share that did nothing (`fizzle.share`).** Its value is null, so no share is set. Unit rules counted it with a
  patched copy of `work.ts`. Each op of each fire in 12,576 real Works was marked by whether it changed anything. The
  player was the search rung (`t2`, prior) on Hard dev seeds: 200 bare runs and 50 runs for each road.
  - Only the tier lift fizzles to any extent: 4.0% of 9,798. Hone fizzles 8.4%, the Chisel 6.6% and the Cairn 1.2%,
    each time with nothing to its right or an empty next block.
  - Topple fizzled 1 of 84 times, and Burst's `hitPer` 1 of 302.
  - Every other op did something each time it resolved.
- **Pile rules.** `pnpm sim:loops --game delve` finds 0 loops in 20,000 trials. It cannot see delve, because delve
  lays every card in the end-of-turn payload (ask A1-loops-blind). No delve op draws, discards or returns a card, so a
  turn is bounded by the course's blocks.

## What the run layer does to the measuring player

Read on the owner-line player (unit noise's measure: the sim expert drafting the owner's picks, forge-first, Hard, dev
seeds 0 to 199, `players-run.ts`):

| Tree | Won | Fights a run | Great Tor won / reached | Fights before the Tor | Act 1 raises | Ore unspent at the Tor |
|---|---|---|---|---|---|---|
| Base 28b40f2dc (unit noise's run) | 5 | 6.95 | 80 / 191 | 3.85 | 4.62 | 1.25 |
| A1 head | 0 | 4.61 | 43 / 184 | 3.01 | 3.20 | 3.15 |
| A1 head, many raises a visit (probe) | 18 | 6.42 | 85 / 200 | 3.02 | 4.61 | 0.79 |
| A1 head, no map (probe) | 2 | 9.36 | 100 / 198 | 5.00 | 5.49 | 8.13 |

The probes are scratch copies, not game changes. One raise a visit (T7-forge-one-piece) is the larger cause of the
fall to 0 of 200: lifting it alone gives 18. The map is the other: on it the player reaches the Tor after 3 fights,
because the sim's route skips fights (ask A1-route-carry). The run-to-run spread of this player is about 15 points, but
0 against 18 of 200 is well past it. This is A2's to tune. It bears on LN138: with fewer raises, a worked edge comes
later, which is what Temper reads.

## Asks

- All eleven asks this stage must close are closed: T7-variant-titles, T7-prop-on-fell, T7-lamp-words, T7-dig-words,
  T7-lamp-place, T7-forge-one-piece, T7-act-seam, T7-boss-opening, T7-map-ahead, T7-refusal-fit and
  T7-card-words-long.
- **Answered:** G1-seam-pictures. Act 1's close is drawn on `panel/rubble`, Act 2's on `panel/the_door` and the ending
  on `panel/the_last_block`. `map.test.ts` holds it. The journal's row for it names commit 35e6c4f0, which is wrong;
  `asks.jsonl` now names 3eefe61b7.
- **Filed:** A1-client-suite (to graphics).
- **Open from the units:**
  - to the harness: A1-page-art, A1-forecast-bounds, A1-map-module-pay, A1-route-carry, A1-loops-blind,
    A1-foe-hit-words, A1-forecast-words, A1-story-command, A1-text-intro and A1-scene-narration;
  - to graphics: A1-refusal-stop, A1-client-start and A1-client-map.
- G1-story-pictures (to gameplay, no stage named) is not done. Rows for one face of each person need G1's list of who
  each picture shows.

## Late notes

136 rows at every read (LN1 to LN150, the last read just before this report). Rows placed at A1:

- **LN28**: the map down through each act, the house as stops on it (Rest, Bench, Trader), the noise as one count an
  act with each cell's noise, the forge open after each fight won, the width in a card's words, and gold spent at
  Tansy's. Bread as a carried count waits on the house's larder (A4).
- **LN34**: every new string is held to WORDS.md (`engine.player-text-words`, 252).
- **LN36**: (1) the forge names its card by `cardOnScreen`; (2) no rule id is in player text; (3) the won-fight arm is
  wired. A2 decides it.
- **LN38**: the contract forecast, `about` on every course event (the battered wall included), the noise's `coming`,
  `hesitates`, the variants' titles, and Set a Prop kept.
- **LN40**: the words, `standing`, the ending's panels, and the slice's word asks.
- **LN46**: the map's three ways, the harder way's pay, and the boss straight to its fight with its opening. The
  drawing is graphics' (A1-client-map).
- **LN53**: change 3 is in the rules. A Lampstone leaves its block in every place, and a foe's first move and its
  order show. Examples beside, hall-dark, moves-order and moves-skip play them.
- **LN55**: the cause is fixed and tested (`test/ends.test.ts`). Fights with more than four arrivals: 1.1%.
- **LN112** and **LN120**: done.
- **LN122**: the first morning is the run's first choice.

## Open

1. The gate's page checks cannot read delve's client in this lane (A1-page-art). Both pass on a copy with the art.
2. Delve's client suite has 114 reds from the run's new start and its map (A1-client-suite, A1-client-start,
   A1-client-map). They are in the graphics lane's paths.
3. The owner-line player wins 0 of 200 Hard runs at A1's head. The main cause is one raise a visit, and the other is
   the route that skips fights (A1-route-carry). A2 tunes it.
4. `course.tier` fails `stack.second-use` from lake-iron (+12, then +10). A3 tunes it.

## Left

- G1-story-pictures.
- Bread as a carried count and the house's scenes (A4).
- Synthesis 13.6's sentence on Set a Prop (the mechanic document's).
- No example reads the forge's menu after a raise, because core's module checks have no hub-menu check.
  `course.test.ts` holds one raise a visit.
- A2 decides the won-fight fork on its own population.
- The owner's rows on Temper, the Cairn and the Fold (LN136, LN138, LN140, LN147) are A3's. A1 changed no card's
  numbers.
