# A3 r1 p1: author-2-p-rules, part P-rules

Seat `author-2-p-rules`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`, part P-rules of the contract.
Lane: `yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). The other eleven parts wrote
beside me in the same tree. Notes: `run/notes/A3-r1p1-author-2-p-rules.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/author-2-p-rules/` (suite and example logs, the new rules' entries).

## 1. What P-rules built

| Rule | Where | What it does now |
|---|---|---|
| LN77, the starter at rarity `starter` | `content/pool/starter.ts` | The six starter kinds are rarity `starter`, so no reward or Tansy's counter offers one. A second wall or Lampstone comes from the bench. |
| Caps 2 and 9 | `content/index.ts` economy | The hand has no top, and nothing limits plays a turn (`Number.MAX_SAFE_INTEGER`). |
| The offers (synthesis 6) | `content/index.ts` economy | A plain fight 5500/3700/800, a harder fight 3000/5000/2000 and one keepsake, rare pity +100 a common and back to 0 on a rare, upgraded offers 0/2500/5000 by act, Tansy shows 3 cards and 2 keepsakes. A boss offers rares only (core's own rule for a boss's slots). |
| Keld's bench | `content/map.ts` `BENCH` | A Cairn, a Drystone Wall or a Lampstone. |
| B12, the distinct-reward draw | `course/index.ts` `foundDraw`, `draw`; `DRAW_PER_FOUND` 4, set as the pack's `drawPerFound` | Wren draws one card more each turn for every four different found cards in the deck. A found card is a common, uncommon or rare kind. Copies count once, and starter kinds and Rubble count none. |
| Cap 1 where my file reads it | `course/index.ts` `openLength` | `cap` 0 means no top, so a fight opens at its place's length. Before this, P-roads' `cap: 0` opened every course at 0 blocks. |
| LN98 under B3 | `course/index.ts` first hand | A counting spike that reads a count other than the Fold's walls or Temper's worked edges (Light the Room's lights) is dealt as any other card. |
| S16 on a foe's hit | `course/index.ts` `strikeWalls` | A wall's own `fall` (Turf Wall: lies flat, keeps its block). Its `bites` (Gate Hurdle: the foe whose hit it takes gains the status, through P-quarry's port). Gatepost's `unbattered` (P-mason): a batter hit on a wall to its right strikes as a plain hit. |
| S28, S45 at the close | `course/index.ts` `run.close` | A fight won pays `c.extra` (Ore Cart, Lucky Find). The run state's other fields (the forge's `free`) carry through. |
| `forgeStep`, `forgeFree` | `course/forge.ts` `payWith`, `raiseOf` | Keld's Heirloom rises `forgeStep` tiers for one price. It takes the lowest metal that allows the whole step, and rises no higher than that metal. A raise Keld owes (`free`) costs no ore and reaches the act's seam metal at most. It is spent before paid raises. `withFree` and `freeOf` read and write `free`. |
| Keepsake points (P-keepsakes' `CALLERS`) | `course/index.ts`, `port.ts`, `forge.ts` | Wired: `fightStart` (with es and c), `seam`, `turnStart`, `workEnd` (after the Work, with `row`), `close` (a fight won), `rime`, `foeHit`, `reveal` (`block` is the foe's uid), `snap` and `hit` (port.ts), `forge` and `past` (forge.ts, with run and game). `firstHand` and `draw` are called too and give back n unchanged. |
| P-neutral's row marks | `course/index.ts` | `rowTurnStart` as Wren's turn starts. `saltedNow` stops rime (Salt the Blocks). `reachMeetsWalls` sends reach hits into the walls (Get Behind the Wall). |
| The rules say what the Work does (L52) | `course/index.ts` `RULES` | `course.stands`, `course.spike`, `course.count`, `course.temper-row`, `course.fold-strike` and `course.wall-flat` are now built from the kinds' data and the switches (B1, B3, caps 3 to 5, S15, S16). New rules: `course.found-draw` and `course.forge-more`. The forge orders copies of a spike only where copies do not add. |
| LN166 (2), decks for the pool | `players/decks.ts` | `BEST_DECKS`: the six best decks of synthesis 10.3, with what the forge raises first and the keepsakes. `bestDeckReach` counts the removals and flags a deck no run can build. `bestDeckFor` deals the written kinds and names the unwritten ones. |
| Examples | `examples/row.ts`, `spikes.ts`, `noise.ts`, `run.ts` | Thirteen examples the pool broke are rewritten to its rules. Three are new: `found-draw`, `forge-step` and `forge-free`. 52 of 52 pass. |

## 2. Tests

- `test/pool/rules.test.ts`: 27 pass. These cover the contract's six tests, plus B12 (counted and dealt), cap 0, LN98
  under B3, the close's extra ore and `free`, `forgeStep`, `forgeFree`, `fall`, `bites`, Gatepost, the rules' words,
  the best decks and their reach, the forge's keepsake points, the row marks, and the offers as a run rolls them (no
  starter kind in 40 seeds × 3 tiers, a boss's rares, pity rising and resetting).
- Regression proof: the LN98 test fails with the old first-hand line put back. `bites`, `fall`, cap 0 and B12 each fail
  without their line.
- Updated to the pool's rules, each with a dated comment:
  - `map.test.ts`: the bench, and a harder fight now pays a relic.
  - `probes-r4.test.ts`: R1 now holds that a starter kind is never offered. In S30, "edge" is a keyword now, and Temper
    lifts to its right.
  - `pack.test.ts`: widths are read from the skeleton, the edges from `edgeNames`, and the break test reads only its
    plants.
  - `ends.test.ts`: the stall board rings 3, since both Folds ring.
  - `runs.test.ts`: LN100 is pinned to `drawPerFound` 0, the draw its hands were dealt under.
  - `pilot.test.ts`: the forge's Fold order holds only on `foldCopies` "largest".
- Lane checks pass on the tree as it stood at 10:20 local: `mechanic.contract`, `engine.text-from-data`,
  `engine.player-text-words`, `content.owner-numbers`, `content.map-made`.
- Still red in my files, and not mine to mend:
  - `test/rules.test.ts` (3 tests): `bible/rules.json` needs the integrator's sync and two new entries (section 3).
  - `runs.test.ts` (5), `pack.test.ts` whole runs, and `ends.test.ts` stall board: `RangeError: tier 1.84… is not a
    tier`, thrown in `course/value.ts` (P-roads, in progress).
  - `pack.test.ts` dropped words: the decided names "Bright as Noon" (P-lamplight) and "Salt the Blocks" (P-neutral)
    carry the old world's "Noon" and "Salt" (section 5, open 2).
- My changes break these tests in other parts' files:
  - `client/test/map-run.test.tsx` (bench words "a Hone"; scripted frames `row-scene`, `reward-boss` and others are
    missing) and `client/test/rendered.test.tsx` (reward pages). Cause: the run's rules changed under the client's
    script (`client/facts.tsx`): the bench, keepsakes offered at harder fights and bosses, and B12's larger hands.
  - `test/course.test.ts` (P-roads) holds the old exact texts of `course.stands`, `course.spike`, `course.count`,
    `course.fold-strike` and `course.temper-row`. The new texts are in the scratch's `rules-entries.json`.
  - `test/probes-findings.test.ts` F8 (P-roads): "no relic the pack cannot give". The pack holds keepsakes now.

## 3. Joins for the integrator

1. `bible/rules.json`. Run `node games/delve/bible/sync-rules.ts` for the changed texts, and add two rules:
   `{"id":"course.found-draw","by":"course","kind":"exact","examples":["found-draw"]}` after `course.draw`, and
   `{"id":"course.forge-more","by":"course","kind":"exact","examples":["forge-step","forge-free"]}` after
   `course.forge`. Their texts are in the scratch's `rules-entries.json`.
2. `bible/plan.ts` promises (synthesis 12.4). Promise 13 becomes the draw with B12 (examples `draw` and `found-draw`).
   The new promises "no reward offer holds a starter card" and "a boss offers rares only and the rare's chance rises"
   have their tests in `test/pool/rules.test.ts`, "the offers as a run rolls them". Each title needs "promise N" once
   the plan numbers them.
3. LN166 (1), the fit. `pnpm sim:fit --game delve --hard --runs 40,20` must run on the joined pool, with a fresh
   `--dir`: `players/fit/` holds labels of the old pool. Do it before any census or growth measure. It was not run
   here: half the pool's ops threw "not built" while I worked.
4. Two copies of the `free` helpers: `ops/row.ts` (`freeRaises`, `withFree`) and `course/forge.ts` (`freeOf`,
   `withFree`). Both use the field `free`. Keep one.
5. `mechanics/course/kinds.ts`'s `Kind` comment still says every kind has a rarity the rewards offer. That stopped being
   true with LN77 (contract's file).
6. Ask `A3-guard-stays`: once core reads a module's `keepsBlock`, the course answers it with `guardKept(st(s))`
   (`ops/row.ts`), one line in `course/index.ts`.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| B12's number is `DRAW_PER_FOUND` (4) in `course/index.ts`. The pack sets `drawPerFound` to it, and the rule's words read it. | Default 4 in `tuning.ts` | `tuning.ts` is P-roads' path. A rule's text reads constants and cannot read the pack's tuning. | Set `drawPerFound: 4` in `COURSE_TUNING` and point the rule at it |
| A found card is a common, uncommon or rare kind. Copies count once. The starter's kinds and Rubble never count. My reading of the builds line "a footing and a Rubble's draw": Set the Foot counts like any reward, and Rubble never counts. | Count every card not in the starter deck | Synthesis 3 B12: "different found cards ... the first-morning card included". A bench wall is a starter kind. | Change `isFound` |
| No top is `Number.MAX_SAFE_INTEGER` for the hand and plays a turn | `Infinity` | Content is JSON. The sim's loop finder lifts the limit the same way. | Another number |
| A free raise reaches the act's seam metal at most, and is spent before ore | Free up to the top tier, or ore's metal | "the forge's next raise costs nothing" names no metal. The act's metal keeps it one the act's ore could buy. | `freeMetal` in `forge.ts` |
| `forgeStep` picks the lowest metal that allows the whole step, and never passes that metal | Two tiers past the metal | The forge's rule "no higher than the metal it is paid in" stands. | `payWith`'s `step` |
| The examples follow the builds as they stood: Temper on its block with no wait (B1), copies add (caps 4, 5), Light the Room on its block (B3). The Hone examples moved to Cairn and Read the Grain, since Hone is a move now. | Wait for the parts to finish | 13 examples were red on the parts' builds. Each new expectation was checked against the rule by hand: Temper 2·rise(k), two Folds 8+5 a step, a found card's +1. | Re-run `test/examples.test.ts` after the join and correct any number that moved |
| The dropped-words test stays strict on "Bright as Noon" and "Salt the Blocks" | Allow the two names | The list is the story's send-back (LN48): "Noon" and "Salt" were the old world's place words. | Rename the cards in the skeleton, or narrow `DROPPED` to the old names |
| `T5-first-minute` and `T5-lightroom-want` stay open, neither answered nor declined | Answer or decline them | Both ask for a reading on the joined pool. LN167 R2 gives Light the Room's reading to P-lamplight's measure. | The integrator answers them |

## 5. Open, worst first

1. `bible/rules.json` is out of step with the game until the integrator syncs it and adds the two rules (join 1).
   `test/rules.test.ts` stays red until then.
2. Two decided names carry dropped words, "Bright as Noon" and "Salt the Blocks", so `pack.test.ts` "no string ...
   carries a word the story dropped" stays red until they are renamed or the list is narrowed.
3. The client's scripted frames and reward pages (client/test, P-roads') no longer match the run: the bench, the
   keepsakes and B12. They need a fresh script.
4. The run policy is not fitted on the pool (LN166 (1)). Until it is, every player reads each new card as nothing.

## 6. Left

- The fit, the census and the growth measure on the joined pool: the integrator's (LN166, join 3).
- Keld's bench keepsakes (Tongs, Good Stone) wait on core's prize stop. P-keepsakes holds them out (`WAITING`).
- Asks `T5-first-minute` and `T5-lightroom-want`: measures on the built pool, the integrator's.

## 7. Late notes

144 rows, LN1 to LN168, read at the start, at each append to my notes and before this report. No row came in while I
worked.
