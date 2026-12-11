# T4 r4 p0 unit-1-work: the Work's three roads, and what stands beside the course

The lane is `yard-trunk-lanes/gameplay` at `28e5cf211`, with the architect's contract and the sibling units' work
uncommitted beside mine. Paths below are under `yard/games/delve/`. Nothing is committed.

## What I wrote

| Path | What changed |
|---|---|
| `mechanics/course/work.ts` | The three roads, fires from beside the course, and the move beside after the Work. |
| `test/work.test.ts` | Rewritten for rounds 5 and 6 with LN92: promises 1, 3, 4, 5, 7, 12, 18, 19, 22, 25, 28, 29, 32, 33 (the Work's part); the roads' switches; 28 breaks. |
| `test/first-minute.test.ts` | Promise 25's engine part under round 5's count, and a check that the fake fight's starter tier is the pack's. |
| `test/helpers/fake-port.ts` | `STARTER_TIER` (1) in `rulesOf`. An emit call records its `about`. Both are additions. |
| `test/helpers/first-minute.ts` | Narrowed to fight units. Unit `forks` made `Unit` a union with whole runs, and fork fell-turn plays no whole run. |

`tiers.ts` and `planted.ts` are unchanged. Nothing in the rules needed a change to either.

## The rules, as built in `work.ts`

- **Beside the course.** Things beside the course fire first, in the order they were set, each with
  `port.fired(-1, uid, tier, 1)`. A Lampstone's fire does nothing. Light the Room grows by one, rings and strikes
  every foe. Temper reads the row. A word's reach from beside the course is empty, so nothing beside the course
  raises a card. If a fire from beside ends the fight, no laid card fires and the Work emits `unfired`.
- **After the Work.** Each thing built in the Work that `goesBeside` moves to `at` -1 and width 0, and the course
  emits `beside` (n 1, about its card and the block it left). This covers the Lampstone under `lampFree` in every
  place, Temper, and Light the Room. The old shape test for the Lampstone is gone.
- **Drive Home.** It hits `driveTimes` sizes, which is the architect's line, unchanged.
- **Raise the Fold.** `foldNow` picks the largest Fold standing on the course and not flat, by `foldSteps` times its
  own M at the tier it was built. While a Fold stands, every wall (the Fold among them) mends that much more and
  strikes for what it mends. A wall that feeds the kind the Fold counts strikes as it is built: the whole mend, its
  base mend or nothing, by `foldFresh`. Topple hits `1 + toppleFold × walls` times while a Fold stands.
- **Temper.** Its number is its lift for this Work, set as it fires (`temperTiers`):
  - In the Work it is set, the worked edges laid to its right decide it, by `temperSet`.
  - Beside the course, every worked edge laid in the row decides it.
  - `isWorked` reads the laid card's instance tier, with `r.starterTier` and the seam's metal.
  - An edge gets the largest lift of a Temper beside the course or standing to its left.
  - Temper rings as it is set. After that it rings only when `temperRings` is on and it lifts higher than a Temper
    that fired before it this Work.
  - On its block with no edge to its right, it emits `alone`.

## Examples and breaks (`work.test.ts`)

The examples follow the architect's list. Every number is in the test.

- **Promise 5.** In the caves and in the Old Country, a Lampstone, a Temper and a Light the Room each free their
  block at the next Work, each emits `beside` naming its block, and a light still lights.
- **Promise 12.** Light the Room and Struck Lode read 40 after forty Works, and Swing Through adds two. The Fold's
  mends at Work 40 equal those at Work 2, it rings at every Work, and its `n` stays 0. Temper beside stone edges for
  39 Works lifts nothing and does not ring.
- **Promise 25.** Every case of round 5's row, including the full course and Temper beside the course.
- **Promise 28.** Round 6's row is 8; 8 and 8; 8 and 24; 8 and 48, and the fourth wall strikes 56 as it stands.
  Round 5's other cases are the Swing Through wall (32 and 32), the left and right sides in the Fold's own Work, two
  Folds, a knocked wall (the step falls 6 to 3) and a flat Fold.
- **Promise 29.** One example runs under `fewer`, `waits` and `whole`, with set-Work lifts of 3, 0 and 9. The next
  Work gives 9 and a Mattock 190. Three worked edges give 18. A stone Pick and a stone Chisel count for nothing, a
  row of stone edges lifts nothing and does not ring, Drive Home is not lifted, a second Temper changes nothing, and
  a worked edge to its left is not counted.
- **Promise 32.** Drive Home hits 2M, 4M and 7M. The Fold's steps are 0, 1 and 3. Temper lifts 3, 9 and 18. Two
  Swing Throughs make three fires. The deck-manipulation case is an `it.todo` that waits on A1's door.
- **Promise 33, the Work's part.** In each place, Light the Room set on Work 1 strikes 5, emits `beside` and frees
  its block. At Work 2 it fires first from beside the course with number 2. The test also covers the other ways it
  can be set: behind Swing Through, on the last block, and laid over a Hone on a full course.
- **Promise 3** now also covers Read the Grain and Temper on the last block (`alone`).
- **Left untouched.** A Temper set on its block neither counts nor lifts a worked edge to its left. A Temper kept on
  its block (its card's `beside` off) never lifts an edge to its left in a later Work.
- **The roads' switches.** One test each for `foldFresh` (whole, base, none), `foldShape` square, `toppleFold` 1,
  `temperPer` 2, `temperRings` false and `temperBar` place. Each shows that the Work reads its switch.

Each break is a planted copy of `work.ts`. Each test matches the labelled case that catches it, and an unchanged copy
passes every example.

- **Drive Home:**
  - counting the fires before it;
  - counting every thing standing (round 4's rule);
  - counting a wall;
  - no base;
  - the same for every Cairn;
  - raised by Temper (caught by promises 25 and 29).
- **The Fold:**
  - paying from the first wall;
  - growing by the Works (caught by promise 12);
  - a fresh wall striking its base mend;
  - Folds that add up;
  - a wall built before the Fold stands striking;
  - a wall built while the Fold lies flat striking.
- **Temper:**
  - counting stone edges;
  - counting Chisels at any tier;
  - keeping its block;
  - adding one each Work (caught by promise 12);
  - ringing with nothing lifted (caught by promise 12);
  - the whole count under `fewer`;
  - nothing under `fewer` (the wait made a rule; LN74);
  - Tempers that add up;
  - counting an edge to its left;
  - lifting an edge to its left.
- **LN87:** Light the Room that keeps its block, caught by promises 33 and 5.
- **Carried from round 3:** next reaching left, a flat wall leaving, a dig through a wall on the face, and a
  Lampstone that keeps its block below the meadow.
- **Changed:** a spike with a top is now Light the Room stopping at three. Temper no longer grows.

## Checks run (dev seeds only; no pool under the worker lock)

- `npx vitest run --project game --maxWorkers=2` on `work.test.ts` and `first-minute.test.ts`: 87 passed, 1 todo.
- `npx tsc -p games/delve --noEmit`: no error in my files. The errors left are in `content/index.ts` (1) and
  `test/forks.test.ts` (5), which belong to sibling units.
- The game's fast tests with siblings in flight: 490 passed, 1 failed, 3 todo. The failure is `course.test.ts`
  promise 27's text case, which LN94 changes (units `course` and `pack`). The log is `vitest-game.txt` in my scratch
  folder.
- `pnpm yard check --stage T4 --game delve` on the dirty tree: all four gates pass (`engine.promise-examples`
  examined 34). The log is `gate.txt` in my scratch folder.

## Carried and dropped

- **Carried:** every round 3 example that the new rules leave true (promises 1, 3, 4, 7, 18's Topple, 19, 22, 24's
  snaps), the meadow's first-minute lines (which still pass on 20 dev seeds at Regular and Hard), the stone tier
  names, and the planted-copy method.
- **Dropped, because the rule they tested is gone:**
  - Round 4's Drive Home cases (1, 3, 6, 10 sizes for things standing).
  - The breaks "Drive Home counting a Lampstone beside the course" and "a Fold lying flat". A Cairn never stands
    beside the course or lies flat, and the "every thing standing" break covers both.
  - "Temper raises the edges to its right by its number" and "the Fold mends its number times four" (the old rules),
    and the break "Temper stopping at three".

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A wall reads the Fold as the wall fires. A Fold lying flat gives no step, and in the fire where it stands again it mends its base and strikes nothing. | The probe counted a flat Fold in later mends (`synthesis/r6/probe.patch`, `wallFires`). | The architect's rule ("while it stands, and not flat"); 2.5: a flat Fold takes no hits. | In `work.ts` `foldNow`, drop `!onCourse(f)` for a fire that is not fresh. |
| The largest Fold is the one with the largest step times its own M at the tier it was built. | M at the tier it fires at, with Cairn and Hone gains. | Section 3 says "the Fold's own M"; the probe reads the built tier; the forge raises the Fold's M. | `foldNow`'s `magnitudeAt(t, f.tier)`. |
| Only a wall that feeds the kind the Fold counts strikes as it is built. A second Fold strikes only at its mends. | Anything with wall data strikes as it is built. | Section 3: "a drystone wall built while the Fold stands"; "a second Fold is a second wall that strikes". | The `feeds === fold.count` test in `wallFires`. |
| A Temper beside the course rings only when it lifts higher than a Temper that fired before it this Work. | Each Temper with a lift rings. | Promise 29: "a second Temper changes nothing"; a second ring would bill the noise. | The `rings` line in `fire`. |
| A Temper kept on its block (`beside` off, a content path) reads the edges to its right at every later Work, at `temperPer × rise(k)`. | It lifts nothing after its first Work, or it reads the whole row. | No case in the document; 2.4: a thing on the course reaches only to its right. | `temperLift` in `work.ts`. |
| Every thing beside the course reports its fire with `port.fired(-1, …)`, the Lampstone included, whose fire does nothing. | Only Temper and Light the Room report a fire. | The architect's rule: "Things beside the course fire first … A Lampstone's fire does nothing." | Skip `port.fired` for a thing whose only op is `light`, in `work.ts`'s loop over things beside the course. |

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. LN94 was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | Three acts, by the run layer. |
| LN2 | taken | The Work still fires one row left to right. Only three cards' counts change. |
| LN3 | taken | Each road counts one kind by `feeds`. No block asks for a kind. |
| LN4 | not mine | The theme is the story's. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | not mine | No name is added in my paths. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | taken | Built things keep their block. Things set beside the course hold no block after their Work and fire first. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key in my paths carries the title. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's things built in a fight. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built on the contract as written. Nothing is worked round. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | Every spike rings: Temper as it is set and when it lifts, the Fold and Light the Room at every fire. |
| LN20 | taken | The course's base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | Each switch of `mason-blow` and `temper-step` has a test showing that the Work reads it. |
| LN24 | taken | No member the contract lacks is used. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in in my paths. |
| LN27 | taken | The first fight's two lines in `first-minute.test.ts` still pass on 20 dev seeds at Regular and Hard. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's pool. The first-minute soak is read by the integrator. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's third round. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | No string a player reads is written in my paths. The course's words are unit `course`'s. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow is untouched. |
| LN44 | taken | The Work counts each road's kind: Cairns, walls and worked edges. No count comes from the cards laid before. |
| LN45 | not mine | Item (2) is unit `course`'s `init`. Items (1) and (3) are A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | No name moves. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The starter's Drive Home counts the Cairns (promise 25 and first-minute.test). |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's. |
| LN53 | taken | A Lampstone leaves its block in every place (promise 5, with its break). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | The players' measure. |
| LN57 | not mine | `scales` is the contract's and unit `course`'s. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3 round 4's fence. |
| LN63 | not mine | A3's. |
| LN64 | not mine | The leaf is unit `player`'s. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | not mine | The content's `movesShown`. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | not mine | A harness check (ask `LN70-holder`). |
| LN71 | taken | The mason's and Temper's roads are built in the Work. |
| LN72 | taken | As LN84 and LN92 change it: Temper's set-Work lift is the fork's switch, with an example on each arm. |
| LN73 | taken | Three roads are built, with no fourth. |
| LN74 | taken | No rule forbids a first-Work kill. "Waits" is one arm, and a break catches the wait made a rule under "fewer". |
| LN75 | taken | No test of mine fails a road on copies. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | The starter is unchanged. T5 reads it (LN93). |
| LN78 | taken in part | Light the Room leaves its block and fires from beside the course. Its retune is T5's (LN93). |
| LN82 | taken in part | As LN78. |
| LN79 | not mine | T5's measure. |
| LN83 | not mine | T5's. |
| LN80 | taken | The Work plays Struck Lode as round 5 built it. Promises 12 and 22 hold it. Its offer is unit `pack`'s. |
| LN81 | not mine | T5's measure. |
| LN84 | taken in part | Temper's fork arms are in the Work. The whole-run readings are T5's. |
| LN85 | taken | The round is kept. Light the Room's block rule is built, and its retune is T5's. |
| LN86 | not mine | The players. |
| LN87 | taken | Found and held: Light the Room leaves its block in every place and every way it is set. Promise 33 covers it alone, behind Swing Through, on the last block and over a Hone on a full course, and the course emits `beside`. The break "Light the Room that keeps its block (LN87)" is caught by promises 33 and 5. That it still does little is T5's retune (LN93). |
| LN91 | taken | As LN87. |
| LN88 | taken | Light the Room holds a block only for the Work it is set. |
| LN89 | not mine | Unit `player`'s example. |
| LN90 | not mine | Unit `player`'s. |
| LN92 | taken in part | Items (2) and (4) are built in the Work, with examples on each `temperSet` arm. Item (1) is unit `pack`'s. Item (3) is unit `pack`'s. Item (5) is unit `player`'s. |
| LN93 | not mine | T5's play rounds. |
| LN94 | not mine | `content/index.ts` is unit `pack`'s, `course.test.ts` is unit `course`'s, and the plan's `scalesSaid` is a contract file (the integrator's). |

## Left

- The forecast and the narration of a fire from beside the course (`port.ts`, `words.ts`, `forecast.ts`) are unit
  `course`'s. So are 9.0's mason's and smith's examples through the engine.
- The fight screen's handling of `beside` and of fires at `at` -1 waits on ask `T4-beside` (graphics). The client
  counts `fired` events by block.
- Promise 32's deck-manipulation case waits on A1's door (`it.todo`).
- The whole-run readings (promise 34, the forks `mason-blow`, `temper-step` and `light-room`, Light the Room's retune)
  are T5's.
- `course.test.ts` promise 27's text case failed on my run while LN94's change was in flight.

## Open, worst first

None in my paths.
