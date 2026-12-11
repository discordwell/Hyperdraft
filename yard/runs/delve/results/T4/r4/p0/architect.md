# T4 r4 p0 architect: the three roads, built on the module

The lane is `yard-trunk-lanes/gameplay` at `28e5cf211` (branch `yard/delve/T4`). Every path below is from the lane's
root, and paths without a folder are under `yard/games/delve/`. Nothing is committed: the integrator commits.

The specification is `docs/yard/delve/mechanic/synthesis.md`: section 16.0 (round 5's twelve items, with round 6's
changes and items 13 and 14), the round 5 and round 6 tables of 6.1, 16.2's rows marked round 5 and round 6, and 17.
LN92 changes round 6 in five places, and its rows hold where the document differs:

1. Struck Lode is offered again, as round 5 built it.
2. Light the Room is offered again. Whether it keeps its block is settled against LN88 and held by a test.
3. Promise 34 is LN84's test. No test fails a road because more copies of its kind do not lift it (LN75).
4. Temper's wait is one arm of a fork, between never and often. No rule forbids a first-Work kill (LN74).
5. The leaf gains the example: with two Cairns and a Drive Home in hand and three blocks free, the row is Cairn,
   Cairn, Drive Home (LN89).

The send-back is LN44 and LN70. This stage's part of them is the three roads, each a count the player builds, stated
through `scales` so the routes measure reads them. The check LN70 asks for is the harness's (ask `LN70-holder`).

## What I wrote: the contract

| Path | What changed |
|---|---|
| `mechanics/types.ts` | `DelveArchetype` gains `cairn`. New: `Road` and `ROADS`; `FeedKind` (`cairn`, `wall`) and `FEED_KINDS`; `WORKED`. Card data gains `feeds` and `beside`. Ops: `hitStanding` is `{ who, size, count, base }`; `foldMend` is `{ who, count, from }`; `edgeTier` is `{ count: "worked" }`. `SpikeData` allows `grows` 0 for a spike that counts. `WorkRules` gains `starterTier`. `WorkPort.fired` takes `at` -1 for a fire from beside the course. A new event, `beside`. Seven tuning keys for the roads. |
| `mechanics/course/standing.ts` | Written whole. `rise`, `onCourse`, `fedCount`, `driveTimes`, `foldSteps`, `isWorked`, `temperTiers`, `goesBeside`. `standingCount` and `risingTimes` are deleted, not kept as shims. |
| `mechanics/course/scales.ts` | Written whole. `SCALES` words for the three roads (`course:Cairns standing on the course`, `course:drystone walls standing on the course`, `course:worked edges laid this Work`), the ore, Topple and `turns`. |
| `mechanics/course/tuning.ts` | The roads' switches at the forks' as-decided arms: `foldFresh` "whole", `foldShape` "rising", `toppleFold` 0, `temperPer` 3, `temperRings` true, `temperBar` "worked", `temperSet` "fewer" (dated, LN92 (4)). |
| `mechanics/course/kinds.ts` | Drive Home counts Cairns (`count: "cairn", base: 1`, arch `cairn`). The Cairn feeds `cairn` and the Drystone Wall feeds `wall`. The Fold reads walls from the second (`from: 2`, grows 0). Temper reads worked edges, grows 0, and is `beside`. Light the Room is `beside` (dated, LN92 (1) and (2)). The Lampstone is `beside`. Every rarity is as round 5 built it, so both spikes are offered. The starter is unchanged. |
| `content/seeds.ts` (new) | `Seed` and `SEEDS`: a Drive Home, Raise the Fold, Temper, each at the starter's tier (promise 31, round 6). |
| `bible/plan.ts` | 34 promises. Rewritten: 5 (what stands beside the course), 12, 20, 25, 28, 29, 31, 32, 33, 34. Counts: `archetypes` 5, `roads` 3, `seeds` 3. Growth line 4 is "what a road counts". Archetypes add `cairn`. |
| `bible/forks.json` | Three whole-run forks with their measure, direction, player, population and arms: `mason-blow` (5 arms), `temper-step` (6), `light-room` (2). Their 130 job chunks: each arm on 200 dev seeds in ten chunks of 20, through `players/forks.ts`. `spike-bill` gains a note. The settled forks and their chunks are unchanged. The file parses through `forksJob`. |

Load-keeping edits in units' files, so the pack still loads while the units work. Each unit owns and may rewrite them:

- `mechanics/course/data.ts`: the parse of the new shapes (`feeds`, `beside`, the three ops), a spike that grows or
  counts but not both, faults for the seven new tuning keys, and `workRules` passes `starterTier`.
- `work.ts`: Drive Home fires `driveTimes(op, c, r.data)`. `value.ts`: the term's count is the Cairns standing.
  `words.ts`: Drive Home's words count `base + rise(k)`.

Checked on the lane as it stands now:

- `tsc -p games/delve`: no error in a contract file. Errors left in units' files: `value.ts` 3, `words.ts` 3,
  `work.ts` 4, `players/decks.ts` 2, `players/record.ts` 1, `test/helpers/fake-port.ts` 1, `test/scales.test.ts` 6.
- The gate: `mechanic.contract` pass, `mechanic.scales` pass (it reads the three roads' words), `content.map-made`
  pass (examined 0), `engine.promise-examples` **fail**: promises 28 to 34 have no test yet.
- `vitest --project game games/delve/test`: 44 failed, 344 passed. Every failure is a unit's, and each unit's list is
  below. The scratch log is `vitest-contract.txt` in this seat's scratch folder.

## The rules, in short

- **Drive Home** hits `base + rise(c)` sizes, where c is the Cairns standing as it fires: 1, 2, 4, 7, 11. A Cairn
  built to its left this Work counts. Nothing else counts.
- **Raise the Fold.** While it stands, and not flat, every wall mends `foldSteps` times the Fold's own M more, and
  strikes the front foe for what it mends. The steps are 0, 1, 3, 6 for one to four walls. A drystone wall built to
  its right strikes at once, for the whole mend (`foldFresh`). The largest Fold counts, once. It rings at every fire.
- **Temper.** In the Work it is set, it stands on its block. It reads the worked edges to its right and lifts the
  edges to its right by `temperTiers(t, k, true)`: one step fewer, as decided. It rings as it is set. After that
  Work it stands beside the course. As each later Work starts, it reads every worked edge laid in the row and lifts
  every edge laid by `temperPer * rise(k)`: 3, 9, 18. It rings in a Work it lifts an edge. The largest Temper counts.
  A worked edge has an instance tier above the starter's (`isWorked`). A tier gained in the Work does not count.
- **Light the Room.** In the Work it is set, it fires in its block as built: it adds one, rings, lights, and strikes
  every foe for its number times 5. Then it stands beside the course. As each later Work starts, it fires from there.
- **Beside the course.** After the Work, each thing built in it that `goesBeside` moves to `at` -1, width 0, and the
  course emits `beside`. The Lampstone also needs `lampFree`. Things beside the course fire first in a Work, in the
  order they were set, with `port.fired(-1, ...)`. A Lampstone's fire does nothing.
- **The first hand** deals a spike before any other built thing, then the shuffle's order, `firstHand` in all.

## The units

Six units. No two share a path. A unit writes only its own paths.

The contract files are nobody's to edit: `mechanics/types.ts`, `mechanics/course/kinds.ts`, `tuning.ts`,
`standing.ts`, `scales.ts`, `content/seeds.ts`, `bible/plan.ts`, `bible/forks.json`, `bible/screens.json`,
`bible/story.ts`, `tsconfig.json`, `game.json`. A unit that finds the contract wrong says what it needs in its
result. It works to the contract as written, and the integrator makes the change.

Rules for every unit:

- **Words.** Every string a player reads is held to `docs/yard/harness/WORDS.md` (LN34): whole sentences a person
  would say, no rule id, no term the screen has not shown. Keys stay as they are (LN12).
- **Tests.** Promise examples are titled `promise N: ...`, and breaks `break: ... caught by ...`. An example is a
  function of the thing it tests, so a break runs it on a planted copy. More than a handful of fights goes in a
  `*.soak.test.ts` file. Use dev seeds only.
- **Shared helpers.** `test/helpers/fake-port.ts` and `test/helpers/planted.ts` are unit `work`'s, and
  `test/helpers/course-fixture.ts` is unit `course`'s. Readers keep each export's signature. A unit may add, never
  change.
- **Your own checks.** Run `npx vitest run --project game --maxWorkers=2` on your own files, and
  `npx tsc -p games/delve --noEmit`, judging only errors in your own files. A test of yours that reads a sibling's
  output may fail until the sibling lands. Write its expectation from the document and the contract, and name it in
  your `left`.
- **Numbers.** A target's number comes from `yard/harness/targets.ts`, never written in. Run nothing under the worker
  lock but what your unit says to run.
- **Never.** No stash, reset, clean, rebase, push or commit. No `exec`, `marshal` or loader shim in place of source.

### Unit `work`: the Work's three roads, and what stands beside the course

Paths: `mechanics/course/work.ts`, `tiers.ts`; `test/work.test.ts`, `test/first-minute.test.ts`,
`test/helpers/fake-port.ts`, `test/helpers/first-minute.ts`, `test/helpers/planted.ts`.

- Build the rules above from `standing.ts`, as 16.0 items 1 to 4 and 6.1's two tables say. Use
  `synthesis/r6/probe.patch` and `rules/Y.json` as a worked reading. Do not copy it: its switches carry every arm
  that was not taken.
- Pieces: the Fold's mend, strike and fresh strike (`foldFresh`, `foldShape`, `toppleFold`); Temper on its block and
  beside it (`temperSet`, `temperPer`, `temperRings`, `temperBar`, `isWorked` with `r.starterTier` and the seam's
  metal); fires from beside the course at the Work's start; `goesBeside` after the Work with the `beside` event;
  `nextEmpty`'s word for a Temper with no edge to its right; and Light the Room from beside. Fill `starterTier` in
  `fake-port.ts`.
- Examples in `work.test.ts`:
  - Promise 5: a Lampstone, a Temper and a Light the Room, each set below the meadow, free their blocks at the next
    Work. A light still lights.
  - Promise 12, round 5's row: each growing spike reads forty after forty Works; the Fold's step at Work 40 is its
    step at Work 2; Temper beside stone edges for forty Works lifts nothing and does not ring.
  - Promise 25: every case of its round 5 row.
  - Promise 28: round 6's row (8 and 8, 8 and 24, 8 and 48, and the fourth wall strikes 56 as it stands), and the
    round 5 row's cases that round 6 does not change.
  - Promise 29: LN92's row. With `temperSet` "fewer", Temper on block 1 with two worked edges to its right lifts
    them three tiers. With "waits" it lifts nothing, and with "whole" nine. In the next Work the same two edges lift
    nine each. Run the example on each setting.
  - Promise 32: 2M, 4M, 7M; the Fold's steps 0, 1, 3; Temper's 3, 9, 18; two Swing Throughs make three fires. The
    deck-manipulation case is an `it.todo` that waits on A1.
  - Promise 33, the Work's part: Light the Room set on Work 1 frees its block, emits `beside`, and on Work 2 fires
    from beside with number 2.
- Breaks (16.3, round 5's rows, and these):
  - a Fold that pays from the first wall (round 6);
  - a Temper that lifts by its whole count in the Work it is set while `temperSet` is "fewer";
  - a Temper that lifts nothing there under "fewer" (the wait made a rule; LN74);
  - Light the Room that keeps its block (LN87; the regression test the owner's complaint asks for).
- `first-minute.test.ts`: the starter's Cairn built to its left gives Drive Home 2M a tier up, and Swing Through
  before it gives twice that (promise 25's engine part).

### Unit `course`: the module over the fight, its words and its check

Paths: `mechanics/course/index.ts`, `data.ts`, `port.ts`, `words.ts`, `forge.ts`, `forecast.ts`;
`test/course.test.ts`, `test/course-check.test.ts`, `test/scales.test.ts`, `test/helpers/course-fixture.ts`,
`test/probes-findings.test.ts`, `test/probes-r2.test.ts`, `test/probes-r3.test.ts`, `test/probes-r4.test.ts`.

- `init` (promise 20, round 6): a spike first, then the shuffle's order. Proof: a deck with a Fold and four other
  built things opens with the Fold in each of twenty shuffles. A deck with no spike opens as before.
- `RULES` (16.0 item 7): rewrite `course.spike`, and add `course.count` (stacks), `course.fold-strike` (exact),
  `course.temper-row` (exact). Rewrite `course.stands` for what stands beside the course.
- `words.ts`: each road's card says its count in plain words at its tier (section 3). Light the Room and Temper say
  that they move beside the course. The `beside` event has its line in `tell` and `tellAbout`. If the rewrite of the
  spikes' and walls' words closes asks `T7-spike-words` and `T7-wall-mend-words`, the integrator answers them.
- `data.ts` is yours from here. Keep the parse I wrote, and test each fault from planted JSON in
  `course-check.test.ts`:
  - a spike that neither grows nor counts, and one that does both;
  - `feeds` naming no kind, or on a card that does not stand;
  - `beside` on a card that is not built;
  - round 4's `edgeTier` with `at` and `per`, and a `foldMend` with `per`, each refused as a field the course does
    not know;
  - each new tuning key out of its set.
- Through the engine, in `course.test.ts`:
  - 9.0's mason's and smith's examples (promises 28 and 29);
  - promise 30 (`forecastWork` equals the Work's lines for 9.0's rows, and changes when a worked edge is added to
    the right), with its break, a forecast that shows an edge before Temper's lift;
  - promise 33 (LN87): Light the Room set in each of the three places leaves its block, emits `beside`, still lights
    every foe, and strikes from beside at the next Work; the text game says where it went.
  - The forecast and the narration show a fire from beside the course (`at` -1).
- `scales.test.ts`: each card states what its data reads. Drive Home states Cairns, the Fold walls, Temper worked
  edges, Light the Room and Struck Lode `turns`, Burst the Vein the ore, Topple the walls' health, and no other card
  a count. Breaks: Temper or the Fold stated as `turns`, and Drive Home as every thing standing.
- The four probes files follow the new rules. Their Temper and Fold failures now are the Work's and pass when `work`
  lands.

### Unit `player`: the leaf and the turn search (the player, not a rule)

Paths: `mechanics/course/value.ts`, `mechanics/course/row.ts`; `test/value.test.ts`, `test/row.test.ts`.

- `value.ts` (16.0 item 8):
  - `DRIVE_TERM` reads the Cairns.
  - The Fold's term and Temper's term are round 5's probe terms.
  - Round 6's two terms: a written wave still to come is priced as foes in the room, and a road's kind standing is
    priced so the pilot lays the Fold and its walls where walls take no hit.
  - Price a road's kind only while its scaler is in the deck or stands. The probe's term paid for walls that no Fold
    reads (the T3 r6 referee's finding 7; LN90).
  - The sizes are `synthesis/r6/README.md`'s (`T3R6_ROADBONUS=15`, `T3R6_WAVETERM=1`). Give `Leaf` a field for each
    new term so a break can plant it. Keep `STAND_CAP` and its examples, and `courseValue(es, c, oreShare)`:
    `players/` calls it.
- Examples by behaviour, each on a position:
  - 16.0 item 8's three (a second wall under a Fold in the deck in a fight with turns left, and not when the row ends
    the fight; two worked edges over a wall with Temper beside the course; Temper not set with no worked edge in the
    deck);
  - round 6's two (the last foe felled with a written wave to come; the Fold and a wall to its right at the
    Lamp-eaters on the first Work);
  - LN89's (two Cairns and a Drive Home in hand, three blocks free: Cairn, Cairn, Drive Home);
  - finding 7's (no wall built for the term when no Fold is in the deck).
- If LN89's example fails because the search's seeds or `grow` cut the row, mend it in `row.ts`. Say which it was.
- Breaks: a leaf blind to the Fold's count, to Temper beside the course, to the wave, and to where a Cairn stands.

### Unit `pack`: the content and the whole game's tests

Paths: `content/acts.ts`, `fights.ts`, `foes.ts`, `index.ts`, `kit.ts`, `statuses.ts`; `mechanics/noise/index.ts`,
`mechanics/noise/tuning.ts`; `variants/as-decided.ts`, `index.ts`, `ring-and-a-half.ts`; `test/pack.test.ts`,
`game.test.ts`, `pair.test.ts`, `kit.test.ts`, `promises.test.ts`, `game.soak.test.ts`, `first-minute.soak.test.ts`,
`noise.test.ts`, `threads.test.ts`, `story.test.ts`, `variants.test.ts`, `test/helpers/noise-fixture.ts`.

- `pack.test.ts`:
  - Promise 31: the seeds' data, and an `it.todo` for the choice, which waits on A1.
  - Promise 33's offer: over a thousand reward rolls on each difficulty, Light the Room and Struck Lode are each
    offered. Struck Lode still plays as round 5 built it.
  - Promise 34: an `it.todo` that waits on T5, naming LN84's whole-run reading.
  - The whole-run test passes once `work` lands. It throws on Temper now.
- `variants.test.ts`: a fork with no `settled` is one T4 opened for T5: name the three, and keep the rest of the
  rule.
- `promises.test.ts`: 34 promises.
- Content changes only to follow a sibling. The variants' titles are A1's (ask `T7-variant-titles`).

### Unit `forks`: whole runs for the three new forks

Paths: `players/forks.ts`, `measures.ts`, `decks.ts`, `record.ts`, `players/runs.ts` (new); `test/forks.test.ts`,
`test/runs.test.ts` (new).

- `players/runs.ts`: a whole-run driver in the lane. Port only what the forks need from
  `yard/notes/delve-balance/drive.ts` (read it; that folder is no lane's):
  - Hard, the reference player (`makeBot` t2 at beam 60, the leaf's ore at 3 as the strong player);
  - a start deck from a road's seed (`content/seeds.ts`);
  - grants `kind@tier` after fight N won;
  - a forge order, and a cap on worked edges;
  - no other reward taken;
  - a record a run: won, acts cleared, each card's share of the health taken off foes, each boss felled on its first
    Work, noise an act, what stood each Work, and cards left in hand with no free block.
- `players/forks.ts`: populations for `mason-blow`, `temper-step` and `light-room` exactly as `bible/forks.json`
  words them, read by `--fork` and `--arm` through the same CLI as the chunks. Each fork's measures go in
  `measures.ts`.
- `decks.ts`: `DelveArchetype` has `cairn`. Keep the per-fight decks of the settled forks as they are, and add each
  road's deck from its seed. `record.ts`: `workRules` passes `starterTier`.
- `forks.test.ts`: the job parses, and each arm of each fork runs once on one seed through `players/forks.ts`.
  `runs.test.ts`: a whole run ends; a grant joins the deck after its fight; a boss's first-Work fall and a held block
  are counted on a recorded run.
- Do not run the job: T5 runs it. A run of one seed an arm is enough.

### Unit `docs`: the document as built

Path: `docs/yard/delve/mechanic/synthesis.md`.

- LN92's five changes wherever the document says otherwise. For the two spikes, the T3 r6 referee's finding 2 lists
  the places: "On one page", section 3's two rows and last paragraph, 6.1's round 6 rarity row, section 8's table,
  bullet and first paragraph, 16.0 item 14, promise 33, 17.2 and 17.6. Promise 34 and 16.0 item 10 follow LN84. 16.4
  gives `temper-step`'s arms and LN74, and the `light-room` fork. 16.0 item 8 adds LN89's example.
- Light the Room's place beside the course goes in 2.5, 3 and 6.1. Fires from beside the course and the `beside`
  event go in 6.1.
- The sentences the referee's finding 9 lists: LN84 is the round's fence, not LN72; LN74 allows a first-Work kill;
  LN73 closes "three ways, not four"; LN80 and LN78 overturn "neither is offered"; and the fifty-point line.
- "As built (T4 round 4)": each of 16.0's items with where it lives, in 16.1's form. Add round 4's units to 16.1's
  table. In the head, say that T4 round 4 built rounds 5 and 6 with LN92. Reopen no other reading.

## For the integrator

- Join in this order: `course`, `work`, `player`, `pack`, `forks`, `docs`.
- Then run `pnpm game --game delve` and `pnpm yard check --stage T4 --game delve`. All four gate checks must pass.
- Read the first minute's two lines (LN30) with `first-minute.soak.test.ts` on dev seeds under the worker lock. The
  lines are T5's (LN65): report them.
- Run `pnpm discover:routes --game delve` under the lock at the tool's own seed. Read it against 13.15: one arranged
  road (Raise the Fold, 1 hand of 24), Drive Home pool-fed, Temper dead (stone), Light the Room and Struck Lode
  self-starting. Seeds 1 to 12 are A3's (LN63).
- Run each new fork's `as-decided` arm once on a few dev seeds through `players/forks.ts`, to prove the job runs.
- Answer asks the work closed with `pnpm yard ask --answer`.
- Do not commit `yard/runs/**`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Light the Room leaves its block after the Work it is set (LN92 (2)) | It keeps its block for the fight, as built | LN88; the referee's finding 2: fights last 2.7 to 4 Works, and it held a block for all of them | `beside: false` on `lightroom` in `kinds.ts`; fork `light-room` reads both |
| Things beside the course fire as each Work starts | Light the Room beside the course only lights | Temper's round 5 rule already reads the row then; one rule for every thing beside the course | `work.ts`'s fire from beside |
| Temper's Work of setting: one step fewer as decided | The wait (round 6, never) or the whole count (round 5, often) | The referee's finding 5: 0% and 43%, 31.5%, 22.5% of bosses on a first Work; LN74; LN92 (4) | `tuning.mech.course.temperSet`; fork `temper-step` |
| One `beside` field on the card for the Lampstone, Temper and Light the Room; `lampFree` still gates the Lampstone | A switch for each | One predicate, `goesBeside`, and the settled fork `fell-light` keeps its meaning | Split it in `standing.ts` |
| A new event, `beside` | Move silently, as the Lampstone did | LN87: the owner saw Light the Room "not go away" | Drop it from `COURSE_EVENTS` |
| The roads' sizes are tuning keys; ops carry only `count`, `base` and `from` | Round 5's op fields (`per`, `once`, `fresh`, `at`) | The forks reach tuning by path; one holder for each number | Add the fields to the ops |
| Whole-run forks are measured by a new `players/runs.ts` | Use the notes' driver, or measure by hand at T5 | B5.18; the job's chunks must run in the lane; `yard/notes/` is no lane's | Point the chunks elsewhere |
| The job keeps the settled forks' chunks | Drop them | LN29 (2) asks for closed forks to be read again on the fixed tree | Delete their chunks |
| Plan counts: `archetypes` 5, `roads` 3, `seeds` 3; no `cards`, `enemies` or `encounters` | 17.6's probe-pack counts | The art checks' `least` reads `enemies`; the pool is A3's (as round 3) | Add them to `plan.counts` |
| Promise 33 is the spikes' offer and Light the Room's block; 34 is LN84's test | Round 6's "not offered" and "copies lift" | LN92 (1) to (3), LN75 | `bible/plan.ts` |
| The contract's parse is written in `data.ts`, and the pack is kept loading | Leave the tree failing to load | Every unit's tests import the pack | Units rewrite the edits |
| The leaf prices a road's kind only while its scaler is in the deck or stands | The probe's term on every Cairn and wall | The referee's finding 7; LN90 | `value.ts` |
| The wave term lives in the module's leaf; ask `T3-wave-leaf` stays open | Mend `packages/sim/src/eval.ts` (the gameplay lane's) | 16.0 item 8; a change there moves the first game's players too | Mend the chassis's leaf and drop the term |
| `standingCount` and `risingTimes` are deleted, with no shim | Keep both for callers | One count a kind; every caller is in this lane | Restore them in `standing.ts` |
| The cairn road's seed stays a second Drive Home | A Cairn or a Set a Prop | Round 6 decided it; LN92 leaves it; the referee's finding 8 is unrouted | `content/seeds.ts` |

## Late notes

As `run/late-notes.md` stood at my last read: 93 rows, LN1 to LN93. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place, unchanged. |
| LN2 | taken | The course's turn is unchanged. The roads change what three cards count. |
| LN3 | taken | A road counts one kind, named by `feeds`. No block asks for a kind, and nothing completes a typed list. |
| LN4 | taken | Digging and the forge make the smith's count. Building makes two roads' counts. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name is added. Every card named exists. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's; LN48 withdrew part of it. |
| LN10 | taken | Built things keep their block, and a block is now a road's count. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No new key carries a word of the title. `story.test` holds it. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | The fight's built things stand. Keld's forge works the smith's edges. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built on the contract. The new forks run through the harness's job. A gap goes to the harness as an ask (`T3-wave-leaf` stays open). |
| LN18 | not mine | T6's third round. |
| LN19 | taken | The course stands, and the noise is billed later. Every spike rings. |
| LN20 | taken | The base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | Three forks are written with measure and direction before anything is measured, and their switches are the course's tuning. |
| LN24 | taken | No member the contract lacks. Nothing is worked round. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No X4b stand-in, unchanged. |
| LN27 | taken | The first minute's lines are read at the join with the new rules. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. Fork `spike-bill`'s note says what changed under it. |
| LN30 | taken | The integrator reads the first minute's two lines. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | Every unit holds a player's strings to `WORDS.md`. The scalers' words are rewritten. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. `T7-spike-words` and `T7-wall-mend-words` are answered if unit `course`'s words close them. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are unchanged. Only three scalers' counts move. |
| LN44 | taken | The round's subject: three roads, each a count the player builds, stated through `scales`. |
| LN45 | taken in part | Its (2): a spike first in the opening hand (unit `course`). Its (1) and (3) are A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | Only the roads' rules change. No name moves. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The starter's scaler counts as round 5 decided. |
| LN51 | not mine | T3's and A3's. T3 answered it. |
| LN52 | not mine | A spike first is built as round 6 decided. The whole first hand is A2's (LN66). |
| LN53 | taken | `light.order` stands. The Lampstone and now Light the Room leave their block. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | taken | The new forks are read with the planning player, not the shipped expert. |
| LN57 | taken | `scales` states each road's count (`scales.ts`, written whole). |
| LN58 | not mine | A3's. The whole runs forge, so they read a raised card. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3 round 4's fence. |
| LN63 | not mine | A3's. The integrator reads the routes measure at the tool's seed only. |
| LN64 | taken | The leaf's mend and term stand. Unit `player` keeps them as it adds the new terms. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | taken | `movesShown` stays true. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken in part | The check is the harness's (ask `LN70-holder`). Fork `mason-blow`'s (c) reads the Fold's lead. |
| LN71 | taken | The mason's and Temper's roads are built as rounds 5 and 6 decided. Drive Home counts Cairns. |
| LN72 | taken | As LN84 and LN92 change it. |
| LN73 | taken | Three roads are built. No fourth is asked. |
| LN74 | taken | No rule forbids a first-Work kill. Temper's wait is one arm of `temper-step`. |
| LN75 | taken | Promise 34 is LN84's test. No test fails a road on copies. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | The starter is unchanged. T5 reads a weak starter (LN93). |
| LN78 | taken in part | Light the Room is offered and leaves its block. Fork `light-room` reads it in whole runs. Its retune is T5's (LN93). |
| LN79 | not mine | T5's measure. |
| LN80 | taken | Struck Lode is offered as round 5 built it. |
| LN81 | not mine | T5's measure. |
| LN82 | taken in part | As LN78. |
| LN83 | not mine | T5's. |
| LN84 | taken | Promise 34, the two spikes, and Temper's fork. A first-Work boss kill is read and printed in `temper-step`'s (b). |
| LN85 | taken | The weak card is data. Its block rule is settled here, and its retune is T5's. The round is kept. |
| LN86 | taken | Each new fork's measure tests a theory: the held block (`light-room` (b)) and the Fold's lead (`mason-blow` (c)). |
| LN87 | taken | Found: the owner's build freed a light's block on the meadow only, and Light the Room kept its block by rule. Held: it leaves its block in every place, with tests in `work.test` and `course.test`, and the `beside` event shows it go (ask `T4-beside`). |
| LN88 | taken | Light the Room holds a block only for the Work it is set. Fork `light-room` weighs the place. |
| LN89 | taken | Unit `player`'s example: Cairn, Cairn, Drive Home. |
| LN90 | taken | The same example and finding 7's. The integrator trusts no cairn-road number before both pass. |
| LN91 | taken | As LN87. |
| LN92 | taken | Its five changes, each in the contract and a unit. |
| LN93 | not mine | T5's play rounds. `temper-step` and `mason-blow` give it switches. |

## Asks filed

| Id | To | What |
|---|---|---|
| `T4-road-ops` | graphics | The three scalers' new op shapes and `standing.ts`'s counts; the client still switches on `follow` and fails `tsc`. |
| `T4-beside` | graphics | Temper and Light the Room stand beside the course; the `beside` event; fires from beside the course. |

## Carried and dropped

- **Carried from round 3:** the names, the leaf's mend and term (`STAND_CAP`, `DRIVE_TERM`), `light.order` and
  `movesShown`, the Lampstone leaving its block in every place, the meadow's sizes, `scales` as a member, `follow`
  refused, the forks and their settled readings.
- **Dropped:** Drive Home counting every thing standing (round 4's count; replaced by the Cairns), Temper and the
  Fold growing by the Works, `standingCount` and `risingTimes`, and round 6's withdrawal of the two spikes (LN92).

## Done

- Read the brief, `worker.md`, late notes LN1 to LN93, T4 round 3's reports, T3 round 6's revise and referee, the
  document's head, 6.1, 16 and 17, the round 5 and 6 probes, the lane's module, the gate's checks, and the job's spec.
- Wrote the contract and kept the pack loading. Ran `tsc`, the gate, the game's fast tests, and `forksJob` on the
  forks file.
- Split the build into six units with no shared path. Filed two asks.

## Open, worst first

1. `engine.promise-examples` fails until promises 28 to 34 are named by tests. Units `work`, `course` and `pack`
   name them. Ask: none. Band: none.
2. 44 of the game's fast tests fail on the contract. Each unit's list is above. Ask: none. Band: none.
3. The game's client fails `tsc` on the new op shapes and on `follow`. Asks: `T4-road-ops`, `T4-drive-op`. Band:
   none.

## Not done

- No rule is built. Each is a unit's.
- The first minute's lines, the routes measure, and one run of each new fork are the integrator's.
- The three new forks are T5's to settle (LN93), with the Fold's own cost and Light the Room's retune.
- The T3 r6 referee's finding 8 (the cairn seed is nearly blank) is routed nowhere; round 6's seed stands.
- Finding 1's weak-starter test is T5's (LN93). The whole first hand below the meadow is A2's (LN66).
