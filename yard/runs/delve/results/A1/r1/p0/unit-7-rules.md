# A1 r1 p0: unit-7-rules (the unit "rules")

Stage A1 of `delve`, round 1, the architect's unit 10. Lane: `yard-trunk-lanes/gameplay`, head 28b40f2dc with the
stage's work uncommitted. Paths below are from the lane's `yard/` folder.

## What I built

- **`games/delve/bible/sync-rules.ts`.** It rewrites each module rule's sentence and each promise's sentence in
  `rules.json` from the modules and the plan. It writes nothing and exits 1 for:
  - a module rule the file lacks;
  - a file rule no module states;
  - a change in how many promises the plan makes.

  `--check` only reports. I ran it once all units had landed. It changed five sentences: `course.fold-strike`,
  `course.first-hand`, `course.snaps` and `course.forge` (the course unit's), and `noise.act-count` (the noise unit's).
  The file is now in step with the modules and the plan.
- **`games/delve/test/rules.test.ts`** (8 tests, all pass). It checks that:
  - the file parses;
  - `rulesFileFaults` finds nothing: each rule's examples are the pack's, each promise is the plan's with its rules
    and examples, and each module rule says the file's sentence;
  - every exported example plays a rule of the file;
  - each promise shown by a test names a test or todo in `test/` that exists (promises 31 and 34);
  - the file is exactly what `sync-rules.ts` writes;
  - no rule sentence runs over `text.rule-sentence`, read from `harness/targets.ts`;
  - no rule holds workshop words (the harness's own `workshopFaults`).

  Two more tests cover `syncRules` itself: it writes back a sentence that moved, and it refuses each of its three
  faults.
- **`games/delve/test/examples.test.ts`.** Each of the 47 exported examples runs through `runExample`, and the ids are
  checked to be unique. Each title is built from `rules.json`: `<id>: <title>; <rules>; promises <n, ...>`. 47 of 48
  tests pass. The one red is `temper-forecast` (see Open).
- `tsc -p games/delve` is clean. In the lane these checks pass: `mechanic.contract` (examined 7),
  `engine.promise-examples` (34), `engine.text-from-data` (40), `engine.player-text-words` (252) and
  `content.owner-numbers`.

`rules.json`: 33 rules (17 exact, 11 behaviour, 3 stacks, 2 pile), 34 promises, 47 examples.

## The promises: rule, example, test

The test for each example is `test/examples.test.ts`, whose title names the example's promises. The older promise
tests stay where they are, and the static readers (`promises.test.ts`, `engine.promise-examples`) still count them.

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
| 12 | course.spike | spike-grows | examples.test.ts |
| 13 | course.draw | draw, draw-shuffle | examples.test.ts |
| 14 | light.fell, light.salt, light.hall | unlit-strike, ravenous, hall-dark | examples.test.ts |
| 15 | noise.act-count | act-count | examples.test.ts |
| 16 | course.face | face-dig | examples.test.ts |
| 17 | content.kit | kit-bucket | examples.test.ts |
| 18 | course.wall-flat | wall-falls, fold-flat | examples.test.ts |
| 19 | course.face-covered | face-covered | examples.test.ts |
| 20 | course.first-hand | first-hand, first-hand-shuffle | examples.test.ts |
| 21 | light.fell, light.fell-shy | unlit-strike, shy-once, shy-lit-already | examples.test.ts |
| 22 | noise.heard | lode-ore | examples.test.ts |
| 23 | course.forge | forge-raise | examples.test.ts |
| 24 | course.snaps | snap, snap-walled | examples.test.ts |
| 25 | course.count | drive-home | examples.test.ts |
| 26 | course.full | full-course | examples.test.ts |
| 27 | light.order | moves-order | examples.test.ts |
| 28 | course.fold-strike | fold-strike, fold-two | examples.test.ts |
| 29 | course.temper-row | temper-row, temper-set | examples.test.ts |
| 30 | course.temper-row | temper-forecast (red, see Open) | examples.test.ts |
| 31 | none | none | test/pack.test.ts "promise 31" (two tests) and test/map.test.ts |
| 32 | course.count, course.tier | count-rises, tier-stacks | examples.test.ts |
| 33 | course.stands, course.spike | light-room | examples.test.ts |
| 34 | none | none | test/pack.test.ts "promise 34", a todo (a whole-run reading, A3) |

## The three measures

**1. Sibling edges.** Three rules state an `edge`. Each pair is played by an example, and the code agrees.

- **The blocks to the right (`course.next`).** "Next" with an empty block does nothing, and the Work says `nothing`.
  "To the right" with every block empty does nothing, and the Work says `alone`. Both halves are played in
  `next-empty`: `nothing:1@2/Chisel` and `alone:0@3/Grain`.
- **The course's blocks (`course.full` against `course.width`).** Two functions read the same blocks. `freeBlocks`
  says where a card may be laid, and `full` says what is cleared as the Work starts. They agree:
  - rime's count is cleared once rime has passed;
  - a flat wall leaves its block under the decided `wallFlat: "leaves"`.

  The edge they differ at is stated in the rule: with one free block, a two-wide card can go nowhere and cannot be
  laid over what stands. The refusal now says so ("fits nowhere on the course now"; the course unit's T7-refusal-fit
  test). `full-course` plays the full course.
- **The draw pile (`course.draw` against `course.first-hand`).** Both draw through the chassis. The first hand only
  orders the top of the first shuffle's pile, so at a short pile both behave alike. `draw-shuffle` plays a draw that
  shuffles the discard pile in. `first-hand-shuffle` plays the first hand, then a later shuffle in its own order. The
  first hand differs at a reshuffle, and its sentence says why: it is "a fight's first hand".

**2. The second use against the first (`stack.second-use`: at least the first).**

| Rule | Example | Value of each use | Verdict |
|---|---|---|---|
| course.count | count-rises, drive-home | Drive Home hits 1, 2, 4, 7 times its size for 0 to 3 Cairns; each Cairn adds 1, then 2, then 3. The Fold mends 0, 1, 3, 6; Temper lifts 2, 6, 12 tiers. | holds: each use adds more |
| course.spike | spike-grows | Struck Lode strikes for 3, then 6 | holds: equal steps |
| course.tier | tier-stacks (roots-metal: +10 then +10) | A Pick lifted once, then twice, through the real `step` (scratch `second-use.ts`): wood +2 then +3; stone +3 then +4; bluesilver +4 then +12; **lake-iron +12 then +10**; roots-metal +10 then +10 | falls at one start tier |

The fall at lake-iron comes from the ladder. Its last step is a deliberate jump (12 to 24, LN20 (7)), and each tier past
it adds `magnitudePast` 10. A lift that crosses the jump is worth more than the lift after it. Dig numbers behave the
same way: +3, then +2. I changed no number: this is tuning, and it goes to A3 (see Left).

**3. Did-nothing share (`fizzle.share`; its value is `null`, so no share is set).** No tool counts this, so I
counted it in scratch:

- **How.** I patched a copy of the pack's `work.ts` to record each op of each fire in a real Work, and whether it did
  anything. An op did something when it:
  - made a hit over 0;
  - added Guard;
  - stopped a foe or threw down a wall;
  - moved a tier, an extra fire or a quiet onto a block that holds a card to its right;
  - widened a course below its cap;
  - shook ore loose;
  - dug ore.

  `light`, `edgeTier`, `foldMend` and `oreHits` are read while a card stands, so I count them as passive. The forecast
  Work that `observe` makes for each turn is thrown away. Only the Work of each end-of-turn step is kept: 12,576
  Works, one for each end-of-turn step.
- **Who.** The search rung, `--bot t2 --policy prior`, which `strongOf` picks for delve, since delve has no fitted
  policy. It played on Hard, dev seeds, one lock slot, in two populations:
  - the bare starter, 200 runs: every one is lost in Act 1, and only four of the 15 ops (hit, guard, tier, light) and the dig are ever met;
  - 50 runs each with a road's cards added: drive,cairn,cairn,grain,swing; fold,wall,topple,prop;
    temper,hone,sledge,muffle,lode; lightroom,pail,dazzle,burst.
- **Result.** Only the tier lift fizzles to any extent:
  - `tier`: 4.0% of 9,798. By card: Hone 8.4% of 802, Chisel 6.6% of 4,132, Cairn 1.2% of 4,406. The state each
    time: nothing to its right (358), or the next block empty with cards further right (34).
  - `topple`: 1 of 84, with no wall to its left.
  - `hitPer` (Burst): 1 of 302, with an amount of 0.
  - Every other op did something every time it resolved: hit, guard, dig, hitStanding, twice, stone, loose, muffle.
    No `widen` resolved: no Set a Prop was laid.

  The Chisel's lift is the second op of a starter edge that the player lays last as a hit. The forecast says
  `nothing` each time.

**Pile rules and the loop finder.** `pnpm sim:loops --game delve` with 20,000 trials finds 0 loops in 52 s. It is
blind on delve: it counts only `play` actions and ends each turn on the empty payload, and delve lays every card in the
end-of-turn payload. I checked that `longestTurn` lays 0 cards a turn. I filed ask **A1-loops-blind** to the harness.
By reading the code: no delve op draws, discards or returns a card, so a turn is bounded by the course's blocks.

## Open

- `temper-forecast` (`examples/spikes.ts`, unit examples-spikes) is red at the lane's head, so `pnpm game` is red.
  - Its two `forecast` checks expect the fire beside the course, `Temper@-1:1`.
  - The course unit's contract forecast now leaves fires at -1 out. It does this so `mechanic.contract` passes, until
    ask A1-forecast-bounds is answered.
  - The mend is one of two:
    - drop `"Temper@-1:1"` from both forecast checks (spikes.ts lines 284 and 285);
    - or, once the harness allows -1, drop the course's filter in `forecast.ts` `fires`.
  - It is not my path, so I left it for the integrator.
- sim:loops cannot read delve (ask A1-loops-blind).

## Left

- **For A3.** `course.tier`'s second lift is worth less than the first from lake-iron: a Pick +12, then +10. The
  cause is the ladder's jump against `magnitudePast` 10. Either the tuning or promise 32's wording takes it.
- **For A2.** The search rung's bare Hard runs at the lane's head lose in Act 1: 60 of 60 on the real pack, and 200
  of 200 in the census copy. They average 3.3 fights a run on the map. The run unit's report says the Great Tor is now
  a run's third or fourth fight; its ask A1-route-carry covers part of this.
- The stage-end loop (`pnpm game --game delve`) and the gate are the integrator's.

## Decisions

- **The examples' titles are built from `rules.json` at run time**, so the promise map lives in one place.
  - Alternative: literal titles, which the static readers count and which would copy the map.
  - Evidence: every promise is already named by a literal test, and `engine.promise-examples` passes on 34.
  - To overrule: write the titles out by hand.
- **`sync-rules.ts` refuses to add a rule a module states and the file lacks.**
  - Alternative: add the rule with a default kind and no example.
  - Evidence: a rule's kind and examples are a person's choice, and an empty one would fail the rules test anyway.
  - To overrule: let it add the rule as `behaviour` with no examples.
- **The rules test fails on a rule sentence over `text.rule-sentence`**, even though that target is advisory.
  - Alternative: report long sentences only.
  - Evidence: the brief and the architect both say no rule sentence runs over it, and the length is read from
    `targets.ts`, never copied.
  - To overrule: drop that expectation.
- **The census lists every op that fizzled at all, and sets no share.**
  - Alternative: set a share in `targets.ts`, which is the harness's file.
  - To overrule: set `fizzle.share` and list against it.
- **The census adds four arms of road decks to the bare population.**
  - Alternative: bare runs only.
  - Evidence: the bare player meets 4 of the 15 ops and never leaves Act 1.
  - To overrule: read the bare file `census-0-200.json` alone.

Scratch (`yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-7-rules`): `tools/` (`setup-census.sh`, `patch-work.ts`,
`census.ts`, `second-use.ts`), `census-*.json`, `second-use.txt` and `loops-full.txt`.
