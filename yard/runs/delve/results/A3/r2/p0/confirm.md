# A3 r2 p0: confirm, the referee's gate findings read again

Seat `confirm`, stage A3 (the pool) of `delve`, round 2, part 0. Lane: the gameplay lane at `deec99cd6`, with revise's
and the fixer's changes uncommitted (78 paths, content `d366372f35629b86`). This seat changed no code. Notes:
`run/notes/A3-r2p0-confirm.md`. Scratch: `pnpm yard stage scratch A3 --game delve --round r2 --part p0 --seat confirm`.

The work list is the referee's findings marked gate, F1 to F18 (`run/results/A3/r2/p0/referee.md` section 6). F19 is
marked tuning and is not read here. The fixer's report is `run/results/A3/r2/p0/fixer.md`. A path that does not start
with `yard/` or `run/` is from `yard/games/delve/`.

## 1. In short

- Mended: 11 of 18 (F3, F4, F5, F7, F8, F9, F11, F15, F16, F17, F18).
- Not mended: 7 (F1, F2, F6, F10, F12, F13, F14). Each is in `open` with the referee's words and worst.
- What I ran in the lane:
  - `test/pool/fixer-r2.test.ts`: 18 of 18 pass.
  - The five test files the fixer changed beside it (`test/pool/noise.test.ts`, `test/probes-r9.test.ts`,
    `test/value.test.ts`, `test/pool/revise-r2.test.ts`, `test/pool/census-routes.test.ts`): 90 of 90 pass.
  - `yard/packages/sim/test/fight-ends.test.ts`: 5 of 5 pass.
- Checks I ran in the lane:
  - `content.fire-census` fails: 16 cards and Lucky Coin, none named in `plan.unfired`.
  - `engine.text-from-data`, `engine.player-text-words` and `content.owner-numbers` pass.
  - `content.count-twice` passes on five counts.
  - `content.counts-explained` fails on the Cairns standing, the ore beyond the seam's own and the noise toward the
    next mark.

## 2. Each finding

| Finding | Verdict | Where, and the test that holds it; or what remains |
|---|---|---|
| F1, Temper at step 2 and the smith's route unread (gate, 3) | **not mended** | Done: the cause found (the routes lab's turn search filled its beam with one-card rows, so the row with the Anvil and Temper was never grown) and mended (`mechanics/course/row.ts` `standPairs`, `mechanics/course/index.ts` seeds). It is held by fixer-r2 "the routes measure's pilot lays the Anvil and Temper in every hand that holds both and two edges". The smith's best deck with the Anvil was read in whole Hard runs in the lane: 34 of 40, against the cairn's 40 of 40 and the mason's 40 of 40 (I read the fixer's `lane-best.log`). The strength measure was read at the tiers a run reaches. `temperPer` stays 2, and each arm is reported. **Remains:** no fit at step 2. The run policy is still revise's partial fit, made at step 1, so LN167 R1's second condition (Temper taken on 1 of 58 offers) is read on the step-1 table. The routes measure still reads Temper dead with the Anvil (2.41 against the line 2.5, `run/lab/routes.md`). The arms and the strength reading were made under the leaf's earlier bound, not the head's `wonValue` (fixer section 3). |
| F2, `content.fire-census` fails (gate, 3) | **not mended** | It fails at this head: Muffle, Standing Stone, Set the Foot, Counting Stones, Read the Stones, Staggered Stones, the Anvil, Lamp Niche, Night Eyes, Dowsing, Quarryman's Bar, Hold the Split, Fault Line, Sap, Clear the Rubble and Counterweight never played, and Lucky Coin never fired. None is in `plan.unfired`. The cause is named (the run policy's weights), but the refit is left. Muffle, Night Eyes, Sap, Clear the Rubble and Counterweight are neither retuned nor explained. |
| F3, LN291 (gate, 3) | mended | `mechanics/noise/index.ts` `bolderAlone`: while only foes the noise woke stand, each gains Rise 1, then 2, then 3. The rule `noise.one-a-work` in `bible/rules.json` says so. The root, an open state ranked above the win, is mended by core `Mechanic.wonValue`/`mechWonValue`, `yard/packages/sim/src/eval.ts` and `mechanics/course/value.ts`. Tests (fixer-r2): "a lone arrival gains Rise 1, then 2, then 3 at each turn's start"; "a wall that mends 24 a Work no longer holds a lone foe off for ever..."; the two LN291 (F3) tests on the Serpent fixture. |
| F4, the Deep Echo loop (gate, 2) | mended | A defect, mended at the count: `mechanics/course/ops/noise.ts` `climbed`, `content/pool/lode.ts`. The face states the climb. Tests: fixer-r2 "each fire more needs one more mark than the last" and "Deep Echo, Read the Grain, Dowsing and a Pick on the face, every Work: ...". `test/pool/noise.test.ts`'s Deep Echo case reads the climb. |
| F5, the lode and the quarry show no arranged route (gate, 2) | mended | By the finding's second way: the plan says why, in `bible/plan.ts` beside `archetypes`. The lode's route is Struck Lode's (kept, LN80), and Burst the Vein rides it. The quarry's reading waits on the routes lab's stress (ask A3-stress-arrivals, harness). It is a plan comment, so no test holds it. |
| F6, LN245 (gate, 2) | **not mended** | Done: the winning runs' decks by kind with each kind's share (fixer section 3), and 18 sets with their measurements. **Remains:** no set is read in whole runs, which LN245 asks ("in a fixed deck and in whole runs"); the fixer leaves it. Four of the 18 sets hold a pair that a card's words name: Brittle Ground and Quarryman's Bar say "on a foe with Cracks" (the Wedge's Cracks) in the first three sets, and Drive Home says "with Cairns standing" beside the Cairn. That leaves 14 named on no card, against at least fifteen. |
| F7, the boss keepsakes are 10 (gate, 2) | mended | Frost Wedge, the quarry's: `content/pool/skeleton.ts`, `mechanics/course/keepsakes.ts` `frostCracks`, `KEEP.frostwedge`. Plan `relics` 55. Tests (fixer-r2): "the pack offers eleven boss keepsakes"; "Frost Wedge: ...". The art handoff names `relic.delve_frostwedge` (`run/art-handoff.md`), and ask A3-art-frostwedge is filed. |
| F8, keepsake words are false (gate, 2) | mended | Core `mechCardText`/`Mechanic.cardText` take the relics held (`yard/packages/core/src/mechanic.ts`, `observe.ts`, `rules.ts`, `text/render.ts`, `text/hand.ts`). The course words a card with them (`mechanics/course/words.ts`). Mossy Cairn's Cairn on the last block digs (`mechanics/course/keepsakes.ts`), and its words say so. Tests (fixer-r2): the Stamp, Plumb and Dovetail faces, "the run's observation reads the deck's faces with the keepsakes held", "Mossy Cairn: ...". |
| F9, `fights.every-fight-ends` unread at this head (gate, 2) | mended | The fixer read revise's change to `yard/packages/sim/src/fight-ends-read.ts` `stallWhy` again: the turns are paired by reading, and a unit is matched by its whole label. Held by `yard/packages/sim/test/fight-ends.test.ts` (5 pass). In `run/lab/fight-ends.json` both players lost at all four seeds: 1000003 in 11 turns, 1000087 in 15, 1000017 in 16 and 1000164 in 9. That file is of content `d6dd3448e131bf4a`, so the gate reads this check again at the stage's end. |
| F10, the client is red (gate, 2) | **not mended** | The suite's 7 failures and `page.says-true`'s Lift control wait on graphics. Asks A3-released-hash, A3-client-temper-bar, A3-client-rise-note and A3-lift-says are all open. This round moved the content hash again. |
| F11, the partner listings (gate, 2) | mended | The Anvil is in `ROAD_POOL.edge.partners` (`content/pool/skeleton.ts`) and in the smith's best deck (`players/decks.ts`), so the edge road's census deck holds it. Ore Cart is out of `ROAD_POOL.lode.partners`. Tests (fixer-r2): "the Anvil is Temper's partner, ..."; "Ore Cart's ore counts as no ore beyond the seam's own, ...". |
| F12, LN303's mend unset (gate, 2) | **not mended** | `widthPerFound` is still 0 (`mechanics/course/tuning.ts`). The arm at 0 was read (37 of 60). The arm at 4 was stopped at 42 minutes, unread. |
| F13, LN190's floors unstated (gate, 1) | **not mended** | The fixer's report states each road's floors (section 2, F13) and says why the edge road is one short. **Remains:** LN190 asks why wherever a road is left short. The mason (one keepsake), the lamplight (one wide, two keepsakes) and the quarry (one wide) are listed short with no why. |
| F14, the counts (gate, 1) | **not mended** | The ore beyond the seam's own is declared (`mechanics/course/counts.ts`, `beyond`), and `content.count-twice` passes on five counts. **Remains:** the noise toward the next mark still fails `content.counts-explained` ("showed what it does in 0" of 80 fights). The fixer files ask A3-counts-later (harness) and changes nothing in the pool. |
| F15, `hitGuard` states no scale word (gate, 1) | mended | `mechanics/course/ops/status.ts` `hitGuard` states `SCALES.guard` (`mechanics/course/scales.ts`). `run/lab/routes.md` reads Counterweight on "course:Guard Wren has". No test holds it: `test/scales.test.ts` checks only the course's own ops, and fixer-r2 has no F15 case. |
| F16, Drive Home at seeds 2 to 12 unread (gate, 1) | mended | Read in the lane at seeds 1 to 12 (fixer section 3; its `lane-drive-seeds.json`). Alone it reads 0.90 to 0.96. It is arranged with Cairns at 7 seeds, rides at 4 where Spit on Your Hands is taken, and is pool-fed at seed 1. This is a reading, so no test. |
| F17, the caps list misses four limits (gate, 1) | mended | Dig In, Set Aside, Plumb Line and Double Hook are each listed with why they stay (fixer section 2, F17). |
| F18, the plan's words (gate, 1) | mended | In `bible/plan.ts`, the comment on `cards: 101` says Hook is held out, and `growth`'s fourth line names the lights standing and the ore beyond the seam's own. Promise 33 says the lights standing, and `bible/rules.json` is synced. `engine.promise-examples` passed in the fixer's run. |

## 3. Done and open

**Done.**
- Read the referee's 18 gate findings, the fixer's report and the lane as it stands.
- Ran the fixer's tests, the test files it changed and the fight-ends reading's test.
- Ran six checks in the lane.
- One slip, undone: my first check runs pointed `--runs` at the run folder, so they wrote six verdict files into
  `run/verdicts/`. The four tracked files are back as committed, and the two new ones are removed. `run/verdicts/` is as
  the other seats left it.

**Open.** F1, F2, F6, F10, F12, F13 and F14, in `open`.
- I did not run the gate or the whole-game loop.
- `fights.every-fight-ends` and the census, growth and pool-seen readings at this content are the gate's to make.

Late notes: 192 rows, LN1 to LN376, unchanged from my first read to my last.
