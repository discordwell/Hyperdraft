# T4 r4 p0 fixer: the verifier's four findings held, and LN97 to LN101 built

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, base `6d5fb4f52`, uncommitted (the stage's end
commits). Paths are from the lane's root; paths with no folder are under `yard/games/delve/`. Scratch:
`yard-trunk-lanes/delve/scratch/T4/r4/p0/fixer` (probes in `logs/`, breaks in `bin/breaks.ts` and `logs/breaks2.jsonl`).

## Result

- The verifier's eight missed breaks now fail a test each (V6, V8, V11, V15, V16, I2, D6, M2).
- The maintainer's rows LN97 to LN101 were filed at T4 while I worked. I built all five: Light the Room keeps its
  block (LN99), the first hand deals the spikes that grow as any card (LN98), the turn search grows a row by
  insertion (LN100), the two lights' words differ (LN101), and the document says Cairn first is the wider play (LN97).
- delve's fast tests: 22 files, 515 pass, 3 todo. `tsc -p games/delve` is clean. The gate passes all five checks:
  `content.map-made` (examined 0), `engine.promise-examples` (34), `mechanic.contract` (7), `mechanic.scales` (22),
  `mechanic.scales-said` (22). Both advisories pass.
- `first-minute.soak.test.ts` is still red, on a different test. LN100 mends the order line: 50.9% on Regular and
  48.9% on Hard, against 44.8%, with a budget turn at 1.8% and 2.0%. The turn-1 test now fails: 2 of 100 first fights
  are won on turn 1 at each difficulty. I tested the cause with an arm: with the search as built, no first fight is won
  on turn 1. Sizing the first foes is T5's work (LN32, LN65).

## The verifier's findings

| Finding | Fix | Regression test (each fails with its break planted) |
|---|---|---|
| 1. The leaf's price of what stands beside the course (V16, V15) | Tests only. Since LN99, Light the Room no longer stands beside the course, so the examples use the Lampstone | `value.test`: on the meadow against a wolf, a Digger and a wolf, with one block free, the player sets the Lampstone over a stone Chisel (V16 lays the Chisel). A Lampstone beside the course is worth more than one on a block (V15 values them the same, and V16 values the one beside below the one on a block) |
| 2. The Fold term and the Temper term (V6, V11), and V8 | Tests only. The probes found positions where each term changes the row (`logs/probe-fold.txt`, `probe-three.txt`, `probe-four.txt`) | `value.test`: three walls standing and one block free, with a Fold in the deck the player builds a fourth wall over a stone Pick, and with no Fold it lays the Pick (V6 lays the Pick). With three worked edges in the deck, Temper is set over Struck Lode (V11 sets the Lode). With no drystone wall in the deck, the player lays the Pick over the Fold, and with a wall it sets the Fold (V8 sets the Fold) |
| 3. The starter's tier that the Work reads (D6) | Cause: `players/record.ts` kept its own copy of `workRules`, and the one test held that copy. The copy is deleted. The recorders and the tests now read `data.ts`'s `workRules` | `course.test`: through the engine, Temper beside the course lifts a bluesilver Pick and rings; a stone Pick fires at its own tier and Temper stays silent. D6 also fails `forks.test` and `runs.test` now |
| 4. I2, M2 | Tests only | `course.test`: a deck with two spikes opens with the first spike the shuffle gave, with a break. `forks.test`: a boss fight lost on its first Work is not a fall |

## LN97 to LN101

- **LN99.** Light the Room has no `beside` (`kinds.ts`). The rules, promises 5 and 33, and the Work's and the engine's
  examples now say it keeps its block in every place and in every way it is set. The break (it leaves its block) is
  caught by promise 33 on the card's data and on a planted copy of the Work. Fork `light-room` drops its arm
  `keeps-its-block`, which LN99 settled. The fork keeps reading the card for its retune (LN102). The job now has 38 arms
  and 146 chunks. Ask `T4-lr-keeps` tells graphics.
- **LN98.** `init` deals a spike that grows (`spike.grows` > 0: Light the Room, Struck Lode) as any other card. A spike
  that counts is still dealt first. The rule `course.first-hand` and promise 20 changed. The example and its break are
  in `course.test`.
- **LN100.** I applied `yard/notes/delve-why/insertion-search.patch`: `row.ts` `grownInto`, used by
  `search.grow`. LN100's example (seeds 1000234, 1000360 and 1000374 lay the Cairn on block 1) is built as given. In
  this lane the search as built lays the Cairn there too, because the leaf's `cairnPlace` already does. So the test
  that fails without the fix uses the four dev seeds of 0 to 399 where Read the Grain was left out: 1000248, 1001438,
  1001697 and 1002341. On each, the first Work is Grain, wall, Chisel, Pick. The planted search that grows only to the
  right leaves the Grain in hand (`runs.test`). `row.test` holds the growth itself.
- **LN101.** Light the Room's words open "Stays on its block and fires at every Work". The Lampstone's say it leaves.
  `course.test` holds that they differ.
- **LN97.** Written in synthesis top, 16.1 item 8, 16.3 (two rows) and 19 item 7.

## Carried and dropped

- **Carried:** every unit's and the integrator's work, apart from the parts below.
- **Dropped, by LN99:** Light the Room standing beside the course. That covers LN92 (2)'s rule, its regression tests
  (rewritten to keep the block), its rule words and fork `light-room`'s arm. The test "a thing beside the course fires
  first" now uses Temper.
- **Dropped:** `players/record.ts`'s `workRules`.

## Decided in this seat

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| Build LN97 to LN101 here | List them `not mine` for a next round | Placed at T4; late notes outrank the brief | Revert the LN99, LN98 and LN100 hunks |
| Drop fork `light-room`'s arm | Keep an arm `leaves-its-block` | LN99's measure: +0.0 [-3.4, +3.4] | Add the arm back, with `beside: false` written on the card |
| LN98 by data (a spike that grows) | Name the two cards | Round 5's split: a spike grows or counts | `kind` in `init` |
| Keep LN100's seeds as given, and add the Grain seeds | Move the example | In this lane both searches lay the Cairn on those seeds | `runs.test` |
| Light the Room's words keep the shared "Stays on its block" | Add "for the fight" to every card that stays | It says the card keeps its block; the shared sentence covers Cairn, Hone and Lode too | `standsText` in `words.ts` |
| Leave the turn-1 red for T5 | Resize the meadow's first foes here | LN32 and LN65 place the Fell's sizing at T5 | Send it to this stage by name |

## Late notes

I read `run/late-notes.md` at the start (LN1 to LN94), at each notes append, and last at 108 rows (LN1 to LN108).
LN95 to LN108 were added at 04:46Z while I worked. Each row's status is in my result's `late_notes`.

## Done

- Held the verifier's four findings with 11 tests. I ran each of the eight breaks on a copy, and each fails a test.
- Built LN97 to LN101, each with a test and a break. Three more breaks (F-LN99, F-LN98, F-LN100) are caught.
- Filed ask `T4-lr-keeps`. Ran the gate, `tsc`, the fast tests, the soak and the first minute's lines.

## Open, worst first

1. `first-minute.soak.test.ts` fails its turn-1 test. 2 of 100 first fights are won on turn 1 at each difficulty
   after LN100, against LN32 (1)'s none. T5's job. Ask: none. Band: none.
2. The routes measure takes each partner once. Ask: `T4-routes-copies`. Band: none.
3. The client fails `tsc` on the roads' ops, and it does not draw what stands beside the course. Asks: `T4-road-ops`,
   `T4-drive-op`, `T4-beside`, `T4-lr-keeps`. Band: none.
4. The client's names and tier words are the old ones. Asks: `T4-pack-names`, `T4-tier-names`. Band: none.
