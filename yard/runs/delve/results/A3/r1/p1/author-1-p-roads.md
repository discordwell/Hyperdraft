# A3 r1 p1: author-1-p-roads, the roads' rules the pool decides

Seat `author-1-p-roads`, part P-roads of `run/results/A3/r1/p1/contract.md`, stage A3 (the pool) of `delve`, round 1.
Lane `yard-trunk-lanes/gameplay`, uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-author-1-p-roads.md`.
Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-1-p-roads/` (every log, script and reading named below).

## 1. Built

| Item | Where | What it does now |
|---|---|---|
| B1 Temper | `work.ts`, `standing.ts`, `tuning.ts` | Stands on its block for the fight (its data is P-edge's, no `beside`); every edge to its right fires `temperPer` x rise(k) higher, k the worked edges laid to its right. Rings as it is set and in each Work it lifts. |
| Cap 3, no wait | `tuning.ts` | `temperSet` "whole" (was "fewer"). "fewer" and "waits" stay arms. |
| Cap 4, every Temper counts | `work.ts` `edgeTiers`, `tuning.ts` | `temperCopies` "add": each Temper to an edge's left adds its lift; each that lifts rings. "largest" keeps the rule before. |
| Cap 5, every Fold counts | `work.ts` `foldNow`, rings, `tuning.ts` | `foldCopies` "add": every Fold standing adds its step to every wall's mend and rings. "largest" keeps the rule before. |
| B2 Drive Home | `work.ts` `hitStanding` | 1 + rise(c) separate hits of its size, each on the foe its op names as it stands: a hit that fells the front foe moves the rest on, each hit draws its own snap, the hits stop when the fight ends. |
| Cap 1, no top | `work.ts` widen, `data.ts`, `tuning.ts`, client layout | `cap` 0 (the contract's "no top"): a prop always adds its blocks. `data.ts` holds a card to the longest course a fight opens on, and refuses a cap that is no whole number. P-rules's `index.ts` already opens a course at its place's length under cap 0. |
| Cap 8, the leaf | `value.ts` | Temper's term reads the edges and the worked edges a hand holds, each at most the free blocks to the Temper's right (was 2 and 3). Tiers between whole ones are interpolated. Under "add" every Fold and every Temper yields and is paid its road bonus. A Temper with no free block to its right is paid nothing (B1). A wall that `guards` is worth its mend twice, up to the coming hits. |
| S16 in a wall's fire | `work.ts` `wallFires`, `open` | `healthPer`: a wall stands with `per` for each of its count (Tailings Heap). `guards`: Wren gains Guard equal to each mend, and standing again counts (Rampart). A wall whose `fall` is "flat" is never laid over under `wallFlat` "open" (Turf Wall). `fall` and `bites` on a foe's hit are P-rules's. |
| S38 overflow | `work.ts` `overflowHit` | What a hit deals past its foe's health and Guard goes on to the first foe still standing behind it, as one more hit that carries on the same way. It reads `toFell` on the port, which the contract's port does not name (section 4). |
| Topple | `work.ts`, `words.ts` | Throws down the walls the Fold counts (every card that feeds `wall`, synthesis 7), so not the Fold and not Tailings Heap. |
| Words | `words.ts`, `client/index.tsx` | Drive Home: "Hit the front foe for 5 once, or more with Cairns standing: 2 hits with one, 4 with two, 7 with three, 11 with four, and more after." Temper: "Stays on its block. Each edge to its right gains 2 tiers with one worked edge there, 6 with two, 12 with three, and more after. Noise 1 when laid and each Work it lifts." The Fold, the walls (S16), an overflow, the stone op off the night (T15: Cave-In), and the pool's card fields (feedsAs, footing, onBuild, deep, onFace, worked, forgeStep), which had no words. LN159 and the true-text judge's T1 to T4: a kind's rule is a keyword's tooltip (Stays, Leaves its block, Wall, flat, seam, lit, noise, edge, worked), so a face holds its numbers. Drive Home 36 words, Temper 37, the Fold 38, Struck Lode 40, Light the Room 39 (was 67). |
| Client | `table.tsx`, `course.tsx`, `turn.tsx`, `facts.tsx` | Drive Home's line is one hit's size and its hits (`5x1/2/4` and a Cairn; laid, `5x4`). An overflow carries a mark, a wall shows its count, the status it bites with and its Guard. The course lays out at any length (blocks sized for eight, shrinking past it). The hand overlaps at least 80 px wide past the ten a turn draws at eight blocks. Under "add" every Fold and Temper reads as counted. The idle line names "edge" (T2). The frames script takes the quietest keepsake a reward forces, since Double Hook stalled the caves' eels past 30 Works. |
| Scales | `scales.ts` | A wall's `healthPer` states its count. |

## 2. Tests

- `test/pool/roads.test.ts`: 21. The contract's six, then both arms of every switch, the rings under each copies arm, Temper on its block, a cap above 0, Drive Home's snaps and its stop, an overflow that chains and one that does not, a Rampart standing again, Turf Wall not laid over, and the words. 20 pass. One fails by design: the real port gives no `toFell` (section 4).
- `client/test/words.test.tsx`: the face lines (Drive Home, overflow, walls) and the keywords that now carry a kind's rule.
- Rewritten to the pool's rules: `work.test.ts` (75 pass; promises 1, 5, 12, 25, 28, 29, 32 and their breaks), `course.test.ts` (107), `value.test.ts` (54), `first-minute.test.ts`, `probes-r2`, `r3`, `r6`, `r8`, `r9`, `r10`, `scales.test.ts`, `course-check.test.ts`, and the client's `engine`, `facts`, `fight`, `beats`, `light-leaves`, `map-run`, `rendered`. A test about the Work's rule now uses a Cairn where it used the old Hone, and Struck Lode or a Lampstone where it used the old Light the Room. promise 33's old example is removed from `work.test.ts` and `course.test.ts`: it goes with promise 33's rewrite to P-lamplight's Light the Room.
- Regressions held: the fractional tier the new Temper term made (`RangeError: tier 5.16`), by `value.test.ts`'s mend and Temper cases; Burst the Vein's tooltip count, by `rendered.test.tsx`.
- Typecheck clean: the game with its tests, the client, the client's tests.
- Checks in the lane: `mechanic.contract`, `engine.text-from-data`, `engine.player-text-words`, `content.owner-numbers` pass. `content.card-words` fails on Tinker's Kit alone (48 words; P-counts's words).
- Whole delve suite after the cap flip: 1143 pass, 33 fail. Mine among them: the `toFell` test, `forks.test.ts` (4, section 4), and `probes-findings` F8 (section 4). The rest are other parts' files in flight (`ends`, `examples`, `pack`, `rules`, `runs` and the pool part tests). Client suite: 392 of 393, the one waiting on the view's `beyond`.

## 3. LN167 R1, Temper's arms

R1 asks for "no wait" and "every Temper counts" as switches of their own beside `temperPer`, and Temper's most a Work beside the act's boss. `temperSet` and `temperCopies` are those switches. The default is the strongest setting: `temperPer` 2, "whole", "add". The readings below come from the scratch scripts named.

**Temper's most a Work** (`temper-most.ts`, `temper-most.txt`): Temper on block 1, worked edges at the act's top metal on every block to its right, read by the Work itself. The bosses' health on Hard is 135, 413 and 825.

| Arm | Act 1 Picks | Act 2 Picks | Act 3 Picks | Act 3 Hammers |
|---|---|---|---|---|
| per 2, whole, add (as decided) | 432 (3.2x) | 1008 (2.4x) | 1920 (2.3x) | 3840 |
| per 2, fewer, add, the Work it is set | 216 | 624 | 1320 | 2640 |
| per 1, whole, add | 216 (1.6x) | 528 (1.3x) | 1020 (1.2x) | 2040 |
| per 1, fewer, largest, the Work it is set | 108 | 336 | 720 | 1440 |

Two Tempers under "add" reach more than one only where the course is long: Act 3 2016 against 1920 with Picks. A full worked row felling each boss on one Work is the ceiling. It asks for every edge worked and drawn together, and LN74 allows a first-Work kill.

**With nothing arranged** (`strength-probe/strength.md`, 20 fights): Temper adds +0.0 a fight in the stone starter, since no edge there is worked. Its strength is at the forged tiers, which `bold.far-stronger` reads through `pnpm discover:tiers`.

**Whole Hard runs** (`temper-arms.ts`, `arms-100.jsonl`): fork temper-step's population (the smith from its seed with every edge it draws worked, the cairn road and the mason with two of their kind), the strong player, dev seeds 0 to 99.

| Arm | Smith won | First-Work kill: Tor, Mason, King | Smith's noise an act |
|---|---|---|---|
| per 2, whole, add (as decided) | 72% | 40%, 28%, 12% | 26.6 |
| per 2, whole, largest | 72% | 40%, 28%, 12% | 26.6 |
| per 2, fewer, add | 80% | 8%, 2%, 3% | 32.1 |
| per 1, whole, add | 34% | 6%, 1%, 1% | 30.5 |
| per 1, fewer, add | 27% | 0%, 0%, 1% | 33.0 |

Beside them, on the same seeds, the cairn road wins 75% and the mason 62%, with noise 28.0 and 45.8 an act. Each share is
of 100 runs, about ±9 points at 95%. This population holds one Temper, so "add" and "largest" read alike here. Two
Tempers need a deck that holds them, and the Work-level table above reads that case.

What this says, by R1's clauses. (1) The smith's best deck against the cairn's: as decided the smith wins 72% to the
cairn's 75%, within the interval, so the clause holds. (2) `bold.far-stronger` and (3) the fitted measuring player's
take rate need the joined pool and `pnpm sim:fit` (LN166 (1)), and are unread (section 7). Beside R1, LN74 and LN84 ask
that a first-Work boss kill stay rare. As decided the smith fells the Great Tor on its first Work in 40% of runs, the
Mason in 28% and the King in 12%. No wait (`temperSet` "whole") is the cause: "fewer" with every other lift kept reads
8%, 2% and 3% and wins 80%. R1's first step down, `temperPer` 1, reads 6%, 1% and 1%, but drops the smith to 34%,
below both other roads (LN73 wants rival roads that win). The default stays R1's strongest setting until clauses 2
and 3 are read. The rarity finding and the two ways down are open item 2.

## 4. Joins for the integrator (another part's file or the contract's)

1. `course/port.ts` (P-rules) and `types.ts` (the contract's): S38 needs a read of what fells a foe. `work.ts` reads it as `FellRead.toFell` (health plus Guard). Until the real port gives it, Crowbar's overflow carries nothing in play, and `test/pool/roads.test.ts` "the real port reads what fells a foe" stays red. The join: `toFell: (foe) => { const e = enemyByUid(es, foe); return e === null ? 0 : e.hp + e.block; }` in `coursePort`, and the member on `WorkPort` in `types.ts`. The forecast's dry port (`forecast.ts`) wants it too, or the forecast shows no carried hit.
2. `course/index.ts` (P-rules), the course's view: `beyond: c.beyond ?? 0` beside `dug` and `loose` (line 383). `words.ts` `CourseView.beyond` is typed. Until then Burst the Vein's tooltip says no count, and `client/test/rendered.test.tsx` "a card that hits for the ore dug" stays red.
3. `bible/forks.json` (the integrator's): fork temper-step's arm "whole" now sets what is decided, so `forks.test.ts` fails 4 tests ("arm whole does not apply"). The patch: rename the arm "fewer" and set `"tuning.mech.course.temperSet": "fewer"`. The as-decided arm is now whole, add.
4. `course/index.ts` rules (P-rules): the cards now leave to the rules that each Drive Home hit lands on the foe as it stands, and that an overflow carries on. A rule sentence for each belongs beside `course.temper-row`. P-rules has already written B1's and cap 4 and 5's sentences there, and `course.test.ts` holds those clauses.
5. `content` (P-rules or P-keepsakes): the map's line says "a relic" for a harder fight's and a boss's keepsake ("Hard fight, 30 gold, a relic, ..."). `probes-findings.test.ts` F8 catches it. The game's word is keepsake.

## 5. Asks

- `T5-first-minute` (path `test/helpers/first-minute.ts`, mine). It stays open for the integrator's ruling, with this reading (`first-minute.ts`, `first-minute-hard.log`, `first-minute-regular.log`; fork fell-turn's runner, dev seeds 0 to 19). On Hard, order beats a random order: T5's decks 27.8%, 24.3%, 19.9%; the pool's (Drive Home with Set the Foot, the Fold with Turf Wall, Temper with Hone) 19.6%, 24.8%, 24.6%; the bare starter 21.6%. A budget turn could replace: 0.0%, 2.7%, 26.0%; 25.4%, 6.6%, 22.0%; 20.9%. Every deck is under the 44.8% line. B1 makes the smith's order matter (Temper left, Hone before the edge it works), and the reference player still reads 24.6%. LN110's cause stands: two place-dependent cards among ten plain hits and guards.
- `T5-lightroom-want`: not this part's (LN167 R2 gives Light the Room's measure to P-lamplight). Left to the integrator.
- No ask filed. Every join above is in this lane.

## 6. Decisions

See the result's `decisions`.

## 7. Open, worst first

1. Overflow does nothing in play until the port join (4.1).
2. Temper as decided (per 2, whole, add) fells a boss on its first Work far from rarely in the smith's whole Hard runs:
   the Tor 40%, the Mason 28%, the King 12% (LN74, LN84: rare). "fewer" keeps every other lift and reads 8%, 2%, 3%
   with the smith at 80%. `temperPer` 1, R1's first step down, reads 6%, 1%, 1% with the smith at 34%. The choice waits
   on R1's other two clauses: `bold.far-stronger` at the tiers a run reaches, and whether the fitted measuring player
   (after `pnpm sim:fit`, LN166 (1)) still takes Temper on every offer. Both need the joined pool, and a whole-run read
   on the synthesis's smith deck (Hone, Keld's Mark, Edge on Edge) in place of T5's plan of every edge worked.
3. `CAIRN_PLACE` (`value.ts`) no longer has a case that catches its removal. Under B2 a Cairn laid first gives Drive Home a hit more in this Work, so the leaf orders that row by its hits. The term is kept and its break is retired, with the reason in `value.test.ts`.

## 8. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report. None came in while working.
