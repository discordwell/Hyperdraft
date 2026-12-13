# A1 r1 p0: fixer

Stage A1 (rules and engine) of `delve`, round 1. Lane: gameplay (`yard-trunk-lanes/gameplay`), at **ab7204de2** with
my changes uncommitted (18 files, all under `games/delve`; no `packages/` file changed). Paths below are from the lane's
`yard/` folder. Scratch: `pnpm yard stage scratch A1 --game delve --round r1 --part p0 --seat fixer`.

## Result

- Delve's tests: 32 files, 693 pass (`npx vitest run --project game games/delve/test`). Delve typecheck clean.
- Gate in the lane: 6 of 8 gates pass (content.map-made 1,500; content.owner-numbers; engine.player-text-words 252;
  engine.promise-examples 34; engine.text-from-data 40; fights.every-fight-ends 1,119). The two page checks throw on the
  missing art manifest, as at the base (A1-page-art).
- Page checks on a scratch copy of the lane with the art run linked in: page.every-card-renders passes (9,760),
  page.says-true passes (108,970).
- `mechanic.contract` passes (7).
- Delve's client on the same copy: typecheck clean; suite 118 red against the head's 115 (graphics lane; below).

## The verifier's findings

| # | Finding | Done |
|---|---|---|
| 1 | Client suite red (worst 3) | Open: graphics lane (A1-client-suite, A1-client-start, A1-client-map) |
| 2 | One raise a visit hardens Act 1 (LN43) | Forge restored to raises while ore lasts. Measured: it was not the cause. Open, with the causes measured |
| 3 | Row before the boss is two or three Rests | Fixed: the bunk is one stop every path runs through |
| 4 | LN46 "three ways on" | Fixed: rows the player chooses in are three wide, dated comment |
| 5 | LN55's test misses its causes | Fixed: `ends.test.ts` catches all four |
| 6 | Forecast tiers over `topTier` | Open: the contract check is the harness's (A1-forecast-bounds) |
| 7 | Second gained tier worth less from lake-iron | Fixed: steps past roots-metal are 12 M and 3 D; a tuning fault holds the floor |
| 8 | every-fight-ends reads half the fights | Open: the sim's route skips fights (A1-route-carry) |
| 9 | Two tests off the shipped price | Retitled to say they read the term at the leaf's price; the shipped behaviour is open for A2 |
| 10 | First hand's "no second of the first's kind" untested | Fixed: test added |
| 11 | Cards leave out part of what they do | Fixed for Temper's laid Work and the Fold's fresh wall |
| 12 | Bench test cannot fail | Fixed: compares to the literal three cards |
| 13 | Narration printed as Wren's speech | Open: core has no narrator speaker (A1-scene-narration) |
| 14 | Trader page with only "leave" | Open: the mend changes the first game's records (A1-fence-one-choice) |
| 15 | Smaller | Asks filed: A1-doc-forge-prop, A1-bread (assigned A4). Promise 31's skip kept (decision) |
| 16 | Rule numbers written by hand | Fixed for course.draw, course.guard-first, course.face, noise.heard |

### 2. The forge and Act 1

- `mechanics/course/forge.ts`: a visit raises while the ore lasts. `CourseRun.raised` is gone, and rule `course.forge`
  says so. There is a dated LN43 comment at `forgeMenu`.
- The verifier's evidence came from a broken copy. The integrator's `probe-forge` won the Great Tor 85 of 200 times. In
  that copy the package folders' `node_modules` are empty, so `@yard/core` resolves to the lane's `packages/core`. Two
  core instances were loaded. The same code in a clean copy wins it 49 of 184 times.
- Clean copies, owner-line player (`players-run.ts`, sim expert, the owner's picks, forge-first, Hard, dev seeds):

  | Tree | Seeds | Great Tor won / reached | Fights before it |
  |---|---|---|---|
  | base 28b40f2dc | 0-399 | 196 / 398 (49%) | 5.00 |
  | head ab7204de2 | 0-999 | 182 / 936 (19%) | 3.0 |
  | forge fix alone | 0-999 | 197 / 934 (21%) | 3.0 |
  | this round's tree | 0-599 | 118 / 573 (21%) | 2.86 |

- Probes on the forge-fix tree, seeds 0-399:

  | Probe | Great Tor won / reached | HP at the Tor |
  |---|---|---|
  | runWorth 1 | 95 / 400 | 70 |
  | no map | 113 / 246 | 46 |
  | no map, runWorth 1 | 133 / 388 (34%) | 61 |

- The causes:
  - The map with the sim's route, which skips fights (A1-route-carry).
  - runWorth 3 (LN112): on the board it makes the player dig into arrivals.
  - About 15 points are unexplained.

  The forge is worth +1.7 points. A2 tunes the rest (LN43 is placed at A2).

### 3 and 4. The map

- `content/map.ts`: `width: [3, 3]`, with a dated LN46 comment, and `through[5] = "bunk"`.
- Over 300 seeds, three acts each:

  | Tree | Run pages with a choice | Offer three ways | Offer a choice of the same |
  |---|---|---|---|
  | head | 3,528 | 1,290 (37%) | 893 (25%) |
  | now | 2,826 | 2,157 (76%) | 21 (0.7%) |

- The 21 same-kind pages are two plain Fights, where the spacing leaves no other kind.

### 7. The ladder

- `tuning.ts`: `magnitudePast` 10 to 12 and `digPast` 2 to 3.
- `data.ts` `tuningFaults` refuses a ladder whose steps shrink.
- Examples `tier-stacks`, `temper-row` and `temper-forecast` and the smith's promise 29 test have their numbers read
  again: 164 to 158, 116 to 110, 313 to 305, 285 to 269, and 34/44 to 36/48.

### 11. Card words

- Temper: "In the Work you lay it, it counts and lifts only those to its right, one step fewer." This follows each arm of
  `temperSet`. 96 words.
- Raise the Fold: "A drystone wall you lay while it stands hits at once, for what it will gain." This follows each arm of
  `foldFresh`. 95 words.
- What a second copy does stays in the rules. The T7-card-words-long test keeps its other bans.

## The three measures

- **Sibling edges.** No operation on a zone changed. The verifier agreed with the three pairs (next and right; a full
  course and width; the draw and the first hand), and they stand.
- **Second use (`stack.second-use`).** It now holds at every start tier:
  - M steps 2, 3, 4, 12, then 12 a tier;
  - D steps 1, 1, 1, 3, then 3 a tier;
  - `work.test` "promise 4" holds both ladders from tiers 0 to 6.

  `course.count` (1, 3, 6, 10), `course.spike`, the Fold and Temper were held already.
- **Share that did nothing (`fizzle.share`, null).** No operation's resolution changed. The counts stand:
  - unit rules: a patched `work.ts` over 12,576 Works; the tier lift 4.0%, the Chisel 6.6%;
  - the verifier: the course's `nothing` and `alone` events, the Chisel 7.6%.

## The promises: rule, example, test

All examples run in `test/examples.test.ts`. `test/rules.test.ts` holds `bible/rules.json` to the plan and the modules.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | course.work-order | work-order | examples.test.ts |
| 2 | course.width | width | examples.test.ts |
| 3 | course.next | next-empty | examples.test.ts |
| 4 | course.tier | tier-stacks | examples.test.ts; work.test.ts "promise 4" |
| 5 | course.stands | stands, beside | examples.test.ts |
| 6 | course.guard-first | guard-first | examples.test.ts |
| 7 | course.face | face-dig, face-too-soft | examples.test.ts |
| 8 | noise.bill | noise-bill | examples.test.ts |
| 9 | noise.one-a-work, noise.level | one-a-work, noise-level | examples.test.ts |
| 10 | noise.won | noise-won, written-wave | examples.test.ts |
| 11 | noise.heard | noise-heard | examples.test.ts |
| 12 | course.spike, course.fold-strike, course.temper-row | spike-grows, fold-strike, temper-row | examples.test.ts; ends.test.ts "LN55, the causes" |
| 13 | course.draw | draw, draw-shuffle | examples.test.ts |
| 14 | light.fell, light.salt, light.hall | unlit-strike, ravenous, hall-dark | examples.test.ts |
| 15 | noise.act-count | act-count, harder-pay | examples.test.ts |
| 16 | course.face | face-dig | examples.test.ts |
| 17 | content.kit | kit-bucket | examples.test.ts |
| 18 | course.wall-flat | wall-falls, fold-flat | examples.test.ts |
| 19 | course.face-covered | face-covered | examples.test.ts |
| 20 | course.first-hand | first-hand, first-hand-shuffle | examples.test.ts; course.test.ts "B23" |
| 21 | light.fell, light.fell-shy | unlit-strike, shy-once, shy-lit-already | examples.test.ts |
| 22 | noise.heard | lode-ore | examples.test.ts |
| 23 | course.forge | forge-raise | examples.test.ts; course.test.ts "LN43" |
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
| 34 | none | none | pack.test.ts "promise 34", a todo (A3) |

## Regression tests

Each one fails with its fix undone. I checked each by putting the old line back, running the test, and restoring the
file: 14 of 14 caught.

- `b-mine.json`: 9, run with `breaks2.py`.
- `b-ln55.json`: 4, run with `breaks.py`.
- B23: 1, checked by hand.

All are in my scratch folder.

## Asks

- Filed:
  - **A1-doc-forge-prop** (harness): synthesis 4.2 and 13.6 no longer say what the game does, and no later lane writes
    docs.
  - **A1-bread** (gameplay, assigned A4): LN28's food.
  - **A1-fence-one-choice** (harness): core's Fence after a buy. The mend changes the first game's recorded text
    (`packages/sim/test/text-digest.test.ts`) and its hand run (`packages/protocol/test/hand-run.test.ts`). I made it,
    saw those two go red, and reverted it.
- The eleven asks this stage must close were closed before this seat. T7-forge-one-piece's answer, one raise a visit,
  is reversed by LN43. Its document half is in A1-doc-forge-prop.

## Late notes

136 rows at every read (LN1 to LN150), the last just before this report. Rows placed at A1:

- LN28: the map and ore stand, and bread is A1-bread.
- LN34: player-text-words passes (252).
- LN36, LN38, LN40, LN53, LN120 and LN122: unchanged and held.
- LN46: three wide, and the Rest row is one stop.
- LN55: the causes are now held by `ends.test.ts`.
- LN112: unchanged. Its effect on Act 1 is measured above.

LN43 (A2): the forge is restored, and the rest of Act 1's fall is measured and left to A2. LN142 and LN148 are the
owner's questions, with no stage placed.

## Open

1. Act 1 is harder for the sim expert: Great Tor 21% against the base's 49%. The causes are the sim's fight-skipping
   route (A1-route-carry) and runWorth 3, plus a rest unexplained. A2 tunes.
2. Delve's client suite: 118 red.
   - Head: 115, on the integrator's copy.
   - Three of the new reds are `look.test`. They read the art run's finals, and my copy links the verifier's art run.
   - One is `one-way.test`'s sample of a fight "followed from a run page": the map's shape changed.
   - Graphics: A1-client-suite.
3. The forecast's tiers over `topTier` (A1-forecast-bounds).
4. The fights.every-fight-ends sample: 1,119 fights, mostly Act 1 (A1-route-carry).
5. As shipped (runWorth 3), the noise's value moves no dig on the meadow's longer fights. This is A2's.
6. The scene narration (A1-scene-narration) and the Fence's one-choice page (A1-fence-one-choice).

## Left

- Rule texts are module constants, so under a variant (Ring and a Half) `noise.heard` still says one noise. Core's
  `Mechanic.rules` takes no game.
- Promise 34 is still a todo (A3).
- Nothing is committed. The integrator or the stage's end commits.

## Decisions

- **Raises while ore lasts over synthesis 4.2's one piece a visit.**
  - The alternative: keep one raise a visit.
  - The evidence: LN43 and LN95. The measured cost of one raise a visit is about 2 points.
  - To overrule: put back `CourseRun.raised` and the gate in `forgeMenu`. The test "LN43" then fails by design.
- **12 M and 3 D a tier past roots-metal.**
  - The alternative: leave the ladder to A3.
  - Promise 4 says gained tiers stack, and the target's line is "at least its value once".
  - This lifts Temper's highest fires by up to 1/8 (tier 8: 64 to 72), while LN138 asks A3 to bring Temper down.
  - To overrule: set the two keys back, and drop the `tuningFaults` floor.
- **The bunk alone on row 5, not a choice of house stops.** Synthesis 12.1 says the bunk stands before the boss, and every
  path rested there before. To overrule: `beforeLast: ["bunk", "bench", "door"]` and no `through[5]`.
- **The first morning stays skippable.** LN122 says it is taken "as any reward". To overrule: add a must-take flag to
  core's `FirstChoice`.
- **Core's Fence is unchanged.** The mend is right for every game, but it rewrites the first game's records, so it is
  the harness's (A1-fence-one-choice).
