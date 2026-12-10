# T4 r3 p0 unit-5-docs: the mechanic document as built

The lane is `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`, base `b357c55c0`). Paths are from its root. I wrote
one file, `docs/yard/delve/mechanic/synthesis.md`, the unit's one path. Nothing is committed: the integrator commits.

## What I wrote

### LN64: round 4's three overstated sentences (the T3 r4 referee's finding 5)

Each is corrected wherever it stood, with the referee's tables from findings 2, 3 and 4.

| Sentence | Now | Where |
|---|---|---|
| "Each is over the line" of the three partner sets | Cairns take Drive Home clearly over the line. Hones do only with the leaf's term (4.28 [3.74, 4.80]; 2.08 without). Walls leave it on the line, 2.76 [2.38, 3.12], and the tool calls that run self-starting. | head; "What round 4 changed" row 1; 3; 8 (new bullet "Its other partners"); 13.13 (the partners table and its bullet; "cannot say"); 18 (two evidence cells); 19 item 1 |
| Act 1 "inside the noise" | On the 500 seeds the Tor was sized on: 98.2% against 99.4%. On 1,000 confirm seeds not used (500 to 1499): 97.7% against 98.9%, 7 gained and 19 lost (3 in 100), 15 losses at the Ice Cave against 5. About a point harder. Sizing the Ice Cave is T5's (LN65). The referee's table is in 13.13. | head; "What round 4 changed" row 1; 3; 13.13; 18; 19 item 5 |
| The order line "sits on the line" with the leaf as built | 43.7% on a third pool (confirm 100 to 299), 44.1% over three, under the line. It holds only with the leaf T4 builds (46.2% over three). The referee's six-arm table is in 13.13. T5 reads it again (LN65). | head; "What round 4 changed" row 2; 13.13; 19 item 4 |
| 13.12's leaf-term row: "the rule needs no term" | Under round 3's rule no term was needed; round 4's count takes one (6.1, `DRIVE_TERM`; 13.13). | 13.12 |

No other reading of round 4 is reopened.

### As built (16.1 to 17)

- **Head.** A paragraph: T4 round 3 built rounds 3 and 4, where 16.1 lists them, and the three corrections.
- **6.1.** Drive Home's operation is `hitStanding`; its count and sizes are `standingCount` and `risingTimes` in
  `mechanics/course/standing.ts`; a JSON card naming `follow` is refused. The `value` row names `STAND_CAP` (0.5) and
  `DRIVE_TERM` (0.25) in `mechanics/course/value.ts`, what each does, and that neither is a tuning key. The `scales`
  row names `courseScales` in `mechanics/course/scales.ts` and the four `SCALES` words with the op each reads.
- **16.1.** The eight items, each with the file it lives in and its tests. Round 1's units table kept, round 3's five
  units added beside it, with what round 3's architect wrote.
- **16.2.** Every promise 1 to 27 is named. Test cells for 5, 25 and 27 say what each test holds, as the units wrote
  them.
- **16.3.** The value breaks are in `value.test`. Promise 25's breaks are in `work.test`. Three new rows: a JSON
  card with op `follow` (`course-check.test`); no `scales` or a statement that throws (`mechanic.scales`); a
  statement that misses Topple or counts the fires (the agreement example, `scales.test`).
- **17.** 27 promises; the hub as `plan.ts` holds it (Tansy at the door, the thing built on the house); the count
  is `PROMISES.length`.

### Drift found while reading, fixed as built

- 6.1's `rules` row named `course.walls-first`, which is `course.guard-first` in `RULES`, and left out `course.full`
  and `course.snaps`.
- 16.2's table was split by a blank line before row 24, so rows 24 to 27 had no header, and 27 came before 26.
- 17 said "twenty-three promises" and the hub's old places.

## Kept, and why

Every rule, number and decision of rounds 3 and 4, and sections 1, 2, 4, 5, 7, 9 to 12, 14 and 15. Round 3's open
list and 13.12's tables are round 3's record. Round 3's "not harder for one who knows the game" (13.12 and its open
item 4) is about round 3's rule on round 3's seeds, so it stands. LN64 reopens nothing else.

## Checks

- Every table row has its header's cell count, and no table row stands without a header. My script is in my scratch
  folder (`tables.py`). It finds 0 faults now. On the base it finds 1, the split 16.2 table.
- No code or test parses the document. The harness's stop page reads only the story's "On one page". No heading
  changed.
- The gate in the lane, `pnpm yard check --stage T4 --game delve`, with the siblings' work as it stood: all four
  checks pass, `mechanic.contract` and `mechanic.scales` among them. Its verdicts went to the game's scratch.
- I read each as-built claim against the tree at my last read: `standing.ts`, `scales.ts` (`courseScales` written),
  `value.ts` (`STAND_CAP`, `DRIVE_TERM`, the cap over the ore's value), `RULES` with `light.order`, `data.ts`'s
  `hitStanding`, `work.ts`'s `lampFree`, `plan.ts`. Then the tests by title: promise 5, 25 and its five breaks in
  `work.test`; 25 in `first-minute.test`; 27 in `course.test`; the `follow` break in `course-check.test`; the four
  `scales.test` breaks.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The three sentences are corrected in sections 3 and 18 too | Only the sections the architect listed (8, 13.13, the head, "What round 4 changed", 19) | 3 and 18 repeat the same sentences ("a point inside the noise", "Hones and walls read over the line", "three unlike sets"). Left there, the document would contradict itself | Revert those hunks of 3 and 18 |
| The reading among filler says "at the tool's own seed", and 13.13's "cannot say" gets the referee's seeds 1 to 12 | Leave it with no condition: finding 1 is not finding 5 | The referee's table: self-starting at four of twelve seeds. Without the condition the sentence is false at those seeds (L52). LN63 gives the fix to A3, and the integrator reads at the tool's own seed. A statement of scope, not a reading reopened | Drop the phrase from the head, 3, 8, 13.13, 16.1 item 8 and 19 item 1, and delete the bullet |
| The as-built drift (rule ids, the split table, 17's hub and count) is fixed | Leave it: not in LN64 | `RULES` in `mechanics/course/index.ts`, `plan.ts`, and my table check | Revert those hunks |
| Round 1's units table is kept, and round 3's is added beside it | Replace it | 16.2 and 16.3 still cite round 1's units' files, and the table is the record of the first build | Delete either table |
| The referee's tables are printed as the referee's runs, not run again | Run the measures again here | The architect's "with the tables of findings 2, 3 and 4". A docs unit runs no sims, and T5 reads the line and the Ice Cave again (LN65) | Rerun with the commands in the referee's notes |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The document keeps three acts by place. Nothing changed. |
| LN2 | taken | The first minute's order line is printed on three pools in 13.13, and it holds only with the leaf T4 builds. |
| LN3 | not mine | No rule changed. The count stays of any kind. |
| LN4 | not mine | The verbs' table (5) is unchanged. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every name I wrote is the story's (the Ice Cave, the Thaw, Tansy at the door). |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | not mine | The bench's reading is unchanged. |
| LN11 | not mine | T1's second round. |
| LN12 | not mine | I wrote no identifier. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The dark by place is unchanged in the document. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | The gate was run with the harness's own check in the lane, and nothing was done around it. |
| LN18 | not mine | T6's. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's revise of round 1. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | G1's and G3's painting. |
| LN23 | taken | Its (4) and (5): sections 6.1, 16 and 17 use the contract's and the module's built names (`hitStanding`, `courseScales`, `STAND_CAP`, `DRIVE_TERM`, the rule ids). |
| LN24 | not mine | The modules' build. |
| LN25 | not mine | T7's client hooks. |
| LN26 | not mine | X4b's wiring, done in round 2. |
| LN27 | not mine | T5 round 2's. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's pool. The order line it keeps is printed in 13.13. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro. |
| LN34 | not mine | The document is not read by a player. I wrote no string a player reads. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. 16.1 item 3 names ask `T7-lamp-place`. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The document now says Act 1 is about a point harder for the strong player on unseen seeds, at the Ice Cave, and that T5 sizes it (LN65). |
| LN44 | taken | Drive Home's count, its partners and its routes are stated as measured, with each set's condition. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | The rules stand. The document uses the new world's names. |
| LN49 | taken | My `open` is empty. Its items would carry `ask` and `band`. |
| LN50 | taken | The rules are kept and the terms take the new names. The starter's scaler is round 4's, as built (16.1 item 2). |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | taken | 16.1 items 3 and 4: the Lampstone in every place and `light.order`, with where each lives and its test. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | 6.1's `scales` row names the built statement and its four words. 16.3 names its breaks. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3's round 4, which this stage builds. |
| LN63 | not mine | A3's. The document says the filler reading is at the tool's own seed and points there. |
| LN64 | taken | The three sentences and the 13.12 row are corrected. No other reading of round 4 is reopened. |
| LN65 | not mine | T5's. The document names it for the order line and the Ice Cave. |
| LN66 | not mine | A2's. |

## Done

- Read the brief, worker.md, the late notes, the architect's report, the T3 r4 referee's report, and the document's
  head and sections 2 to 9, 13.12, 13.13 and 16 to 19. Also the contract files and the siblings' code and tests as
  they stood.
- Corrected the three sentences and the 13.12 row wherever they stood, with the referee's tables.
- Wrote 6.1, 16.1 to 16.3 and 17 as built. Fixed three places where the document had drifted from the code.
- Checked the tables, the gate and each as-built claim against the tree.

## Open, worst first

None in my path.

## Not done

- The value unit's trace example, its value-never-falls example and the term-by-behaviour example were not yet in
  `test/value.test.ts` at my last read. 16.1 item 5 and 16.3 name them from the architect's contract. The integrator
  reads them at the join.
- The routes measure and the first minute's soak on the built module are the integrator's (16.1 items 7 and 8). The
  document prints the numbers to match, not the module's reading.
- The tables I printed from the referee's runs were not run again here.
- Section 19 is still T3's open list. T4's own open items are in its reports.
