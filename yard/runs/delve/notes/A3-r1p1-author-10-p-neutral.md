# A3 r1 p1, author-10-p-neutral (P-neutral)

Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/author-10-p-neutral.
Paths: content/pool/neutral.ts, mechanics/course/ops/row.ts, client/ops/row.tsx, test/pool/neutral.test.ts.
Builds: neutral cards; S32-S34, S37, S40, S41, S45, Long Shift's second fire.

## Log
- Read worker.md, brief, contract report, late notes LN1..LN168 (144 rows).
- Late notes read (LN1..LN168). Mine to act on: LN52/LN102 (true words), LN79/LN85/LN86/LN88 (no dud; find the cause), LN139/LN70 (Spit unpriced: draft kept, measured by far-stronger), LN167 (findings 1-16, mine: 1 Sap/Find flat stacks, 8 Brace the Door pair, 10 Set a Prop ring, 12 words of Leave a Gap/Tinker's Kit, 13 Spit, 16 waits).
- Design read (2026-12-12 ~10:00):
  - drawNext/drawPer/exhaustJunk -> core enc.delayed draw next turn. mend -> healPlayer + hp event. ore/spendOre -> run.mech.course.ore.
  - again (Long Shift) -> second Work with an empty row (work.ts `work`, called from againAfterWork). No other way to fire a built thing.
  - returnNext/keep need an after-Work step: handlers set w.again and register in a WeakMap on w; againAfterWork flushes.
    keep's port needs the laid set: WeakMap keyed by the CourseState object (x.c === es.enc.mech.course).
    Returned/kept cards go to the top of the draw pile + one more delayed draw each (same hand as staying).
  - thaw as decided is a no-op (rime it clears clears itself before it matters). Made it: thaw + no block freezes before your next Work (join: index.ts rime()).
  - reachToWalls: join in index.ts beforeBlock. forgeFree: run state `free`, P-rules's forge reads it; close must carry it.
  - guardStays: core rule 13 removes Block before any module hook -> harness ask A3-guard-stays; Dig In waits.
  - Hook, Counterweight, Break Guard wait on A3-move-foe / A3-block-strip: not written.
- 10:15 Built: ops/row.ts (16 ops, real port slice, againAfterWork), content/pool/neutral.ts (25 written; digin, counterweight, breakguard, hook wait), client/ops/row.tsx, test/pool/neutral.test.ts (35 pass).
  - P-rules already joined saltedNow/reachMeetsWalls/rowTurnStart into index.ts and built forge.ts ForgeRun.free + withFree/freeOf; row.ts now uses forge.ts withFree.
  - Lucky Find written with `hits`(once) so oreOnFall can read a fell; contract test flags shape (want hit). Ask integrator: skeleton shape -> hits, or work.ts strike notes fells.
  - Filed ask A3-guard-stays (harness, core rule 13).
  - Late notes re-read at this append: no rows past LN168.
- 10:35 Fire probe (scratch fires.ts; t2 pilot, Hard, fights 1,3,5,8,10,11,15,17, seeds 1000001-3; starter + card; baseline starter+Brace 10/24):
  - never laid: Set a Prop, Keld's Commission (leaf prices no block more / no free raise); Salt the Blocks in the Ice Cave (leaf prices no frozen block). With the three leaf terms planted: 100%, 100%, 37%; Prop wins 17/24, Ice Cave 2/3 vs 0/3. -> report to P-roads/integrator (value.ts).
  - Tinker's Kit 22/24 with nothing arranged (starter's own 3 kinds). from:3 -> 11/24 alone, 23/24 with Cairn+Wedge (grain 19, Brace 16). Built from 3.
  - Double Shift noise 3: laid 7%/2%, a dud; noise 1: 34%/16%, 12/24 and 21/24 (Swing 13, 21). Built noise 1.
  - Leave a Gap weak on 4 blocks (laid 13%), laid 61%/78% on 5/6 blocks: a long-course card; left as decided.
  - Pay Dirt (P-lode) with 6 ore: laid 96%, 23/24, the leaf prices no pack ore; priced: 33%, 17/24. Report.
- Narrow strength (scratch strength.md, 8 cards): none carries a deck; Cave-In +4.9, Spit +2.3, Hail +2.2 excess.
- Card words: Tinker's Kit 48 (P-counts kinds words list every edge), Cave-In 46 (P-roads stone words, T15). Rest <= 36.
- Checks in lane: engine.player-text-words, engine.text-from-data, mechanic.contract pass; content.card-words fails on Tinker's Kit.
- Late notes re-read: still LN1..LN168.
- 10:26 Report written: run/results/A3/r1/p1/author-10-p-neutral.md. Final: 37 tests pass, client pool-lines pass, tsc clean on my files. Late notes re-read before finishing: 144 rows, LN1..LN168.
