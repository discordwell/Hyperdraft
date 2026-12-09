# T4 r1 p0 unit-6-docs: the mechanic document against the contract

The lane is `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`, base `f9e5e76e`). Paths are from its root. Nothing is
committed: the integrator commits.

## What I wrote

Two files, both mine by the architect's split:

- `docs/yard/delve/mechanic/synthesis.md`
- `docs/yard/delve/mechanic/synthesis/sim.ts`: two comments only

### Read against the contract (LN23 (4))

The contract is `docs/yard/harness/X4-contract.md` on the trunk, plus X4b's section on `yard-x4b` (`d6979e9f`).

| Section | Now |
|---|---|
| 6 (head) | The two modules on X4. The X4b members are delve's separate `x4b` exports, mirrored in `mechanics/x4b.ts`. Content data is `mech.<module>`. |
| 6.1 | Every member in the contract's names: `check`, `tuning` under `content.tuning.mech.course`, `init` after the first shuffle (in place of `opening`), `run.init`/`run.close`, `endTurn` (`none`, `menu`, `problem`, `name`, `cards`, `search.seeds`/`grow`), `canPlay`, `hooks`, `beforeBlock` and its `flags`, `draw`, `intentHidden`, `progress`, `observe`, `narrate`, `rules` as `MechRule`. It also names X4b's `value`, `cardText`, `hub`, `tell` and `enemyOp`, and the course's events as `COURSE_EVENTS` has them. |
| 6.1 (end) | `won`, `features` and `frameTags` are not in the contract, and no T4 promise needs them. `won`: no later stage of delve reads it (`secondWay` false). `features`: A2 reads it first (the pilot fitted to the game), then A5's drafter; its leaf part is X4b's `value`. `frameTags`: T7 (the slice's frames). |
| 6.2 | `noise` in the same names: its state as `NoiseState`/`NoiseRun`, `check`, `tuning` under `content.tuning.mech.noise`, the arrival through `addEnemy` in a `turnStart` (in place of `tellArrival`), and X4b's `value` and `tell`. |
| 6.3 | The L62 comparison, `mechanic.contract`'s writes check and probe, and promise 11's tests. "Charges once" is held by structure. |
| 6.4 | The eight things of ask `T3-contract` as built, each with delve's use, then what X4b adds. Round 2's proposed signatures are gone. |
| 11 | Its contract words follow 6.4: a tier, not a level; the hub; Ravenous as a status the course sets; `value` as the leaf's price. |
| 16.1 | What T4 builds as the architect split it: six units, their paths and promises, the probe pack, and what waits on X4b, by `WAITS` entry. |
| 16.2 | Each promise with its test file and what it waits on. |
| 16.3 | Each break, what catches it, and its test file. |
| 16.4 | The nine forks as `bible/forks.json` has them, each with round 2's F-number, its other arms and `sets`, its measure and direction, and what it waits on. |
| 17 | Points to `bible/plan.ts` (`planPath`), and says where each part of the old table lives now. |
| 19 | Item 1: the contract is built, and X4b is not on the trunk yet. Items 2 to 4 point to the forks that measure them. The `plan.ts` path item is gone: that path is settled. |

### Finding 5's words (LN23 (5))

- **2.10.** An arrival first acts a turn after it comes in. Its intent shows unless the place's dark hides it. On the
  Fell it comes in behind the front, so it comes in unread unless a light stands.
- **2.7.** The dig's price is its noise and the hits it gave up. For the leaf player that is 3.8 health a fight, 1.3
  of it to what the noise woke (13.4's one-fight table: 22.1 less 18.3, and 22.1 less 20.8).
- **13.3.** A new bullet: Struck Lode's +0.0 in the decided rows compares its rule with itself. The simulation's
  silent arm (`ring: "none"`) leaves its ore heard. Fork `spike-bill`'s truly silent arm (`lodeHeard` false) is the
  control.
- **2.12 and section 8.** The first hand counts a spike. A deck with two built things or fewer opens every fight with
  its spike in hand.
- **`sim.ts`, two comments.** M's last step is 12 to `CFG.top`, which is 24, twice the tier before. Round 1's top of 20
  was no steeper in ratio. Struck Lode's ring is its ore falling: one noise a Work, Muffled as ore is, and carried.
  Round 1's `lodeNoise` "count" rang as loud as its number.

Also: a header line saying T4 read these sections; the round-2 table's 6.4 row; 15.2's overrule pointer (fork
`won-fight` needs a core path before its other arm exists).

## Checks

- Every table's rows have the header's cell count (a script, pipes inside backticks skipped): 0 faults.
- No old name is left in the document: `playerHit`, `hidesIntent`, `tellArrival`, `opening`, `initRun`,
  `actStarted`, `plans`, `accepts`, `level`, `mechanic:check`, `habitSamples`.
- `node --check` parses `sim.ts` after the comment edits. The edits are comments, so the outputs and
  `example.txt` do not change.
- No code or test reads the document's text. `kit.test.ts` cites 16.2 in a comment, and 16.2 still holds promise 17.
- The section numbers that open asks `T3-course-screen` and `T3-course-screen-r2` cite (2, 2.1, 2.5, 2.11, 2.12, 5,
  8.1) are unchanged.
- No new player-visible name was written (LN7), and no identifier carries the title or the hook (LN12).

## Asks

None filed. I read the document against X4 and X4b for anything it leans on that they lack and that blocks a T4
promise, and found none (the architect found none too). Two leans block no promise:

- Bread gating a rest at the bunk (4.3) needs a module to refuse a chassis act on the board. That belongs to the run
  layer, which T4 does not build.
- A block-by-block forecast of a row that is staged and not sent. The game's own panel can run the pure Work. Promise 3
  is shown on the Work's `fired` callback.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| 16.4 keeps round 2's F-numbers beside the `forks.json` ids, and references elsewhere still say F1 to F10 | Rename every reference in 13, 15, 18 and 19 | Sections 13 and 18 are round 2's record, and the referee's report and the asks cite F-numbers. 16.4 maps each one. | Replace the F-numbers with the ids throughout |
| 6.4 gives the eight as built and drops round 2's proposed signatures | Keep the asked signatures beside the built names | LN23 (4) asks for the contract's names. `T3-contract` and `T3-contract-r2` are closed. The old text is at `f9e5e76e`. | Restore the old 6.4 from git beside the new one |
| 16.1 to 16.3 follow the architect's split (test files, `WAITS` marks), written before the units land | Wait and write what landed | The units run in parallel, and nothing of theirs had landed when I read. The architect lets docs join at any point. | The integrator corrects any file name that differs at the join |
| `features`' first reader is A2, then A5's drafter; `frameTags`' is T7; `won` has none for delve | Name other stages | design-generic A.2 ("the leaf and the drafter", "the frames recorder"); DESIGN 4.2 item 9 and the stage table | Edit the end of 6.1 |
| 16.3 no longer names `course.check` as catching a wall that leaves the course | Keep it | `wallFlat` "leaves" is fork `fell-turn`'s arm `flat-wall-leaves`, so the check must not refuse it. The architect's fault list for `data.ts` does not hold it. | Give the check that fault and drop the arm |
| Section 17 says where each part of the plan lives, and has no values table | Keep the values table | The brief: "Section 17: points to bible/plan.ts". `plan.ts` is the source. | Restore the table |
| One header line says T4 read these sections | No line | Without it, a reader of a T3 document finds T4's build in sections 6 and 16 | Delete the line |

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN24, 24 rows.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The plan's and the pack's three acts. The document's three places are unchanged. |
| LN2 | taken | 16.4 states fork `fell-turn`'s measure of the Fell against a sequenced budget turn. Section 10's copy check is unchanged. |
| LN3 | taken | 6.1 and 16.3: `course.check` refuses a case's `blocks` by name. |
| LN4 | not mine | Section 5, the four verbs, is unchanged. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | I wrote no new player-visible name. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | 16.4 states fork `spike-bill`'s other-kind arm: a spike keeps two blocks, LN10's cost as width. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | I added no identifier. The modules are `course` and `noise`. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | 6.1 states the forge as the course's `hub`, the built things as the course's state, and each place's dark as the course's hooks. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is worked round by hand. 16.1 names each X4b gap the examples wait on. |
| LN18 | not mine | T6. |
| LN19 | not mine | T3's drafts. The course and its run layer are unchanged. |
| LN20 | taken | Its lines stand in 16.4's directions: the budget-turn share under 8%; a spike's bill without lowering its upside. |
| LN21 | taken | I stopped for nothing. Each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (4): sections 6.1, 6.2, 6.4, 16.1 and 16.2 are read against the contract and use its names. I found nothing that needs an ask. (5): finding 5's words are corrected in 2.7, 2.10, 2.12, 8, 13.3 and the two `sim.ts` comments. (1) to (3) are 16.4's `fell-turn`, `fell-light` and `spike-bill`. |
| LN24 | taken | The document is the specification on the contract as it stands. Section 6 marks each X4b member, 16.1 and 16.2 name what waits by its `WAITS` entry, and 16.4 says which forks read nothing until `value` lands. |

## Done

- Read the brief, `worker.md`, the late notes, the architect's report, the document whole, the X4 contract on the
  lane and on `yard-x4b`, the X4 builder's record and its check, core's `mechanic.ts` on both, the lane's plan, forks,
  types, seam, kinds, tunings and stubs, the T3 r2 referee's findings 4 and 5, and DESIGN's stage table, 3.5, 6.1 and
  6.4.
- Rewrote sections 6, 16 and 17, and items of 11, 13.3, 15.2 and 19. Corrected finding 5's words and the two
  `sim.ts` comments.
- Checked the tables, the old names, the cited section numbers and the parse.

## Open, worst first

1. **X4b is not on the trunk.** Sections 6 and 16.1 describe its members as delve uses them. Until it is merged into
   the lane, the waits in 16.1 hold.
2. **Promise 18's hit part has no example in the split.** A wall hit to no health lies flat, and the rest of the hit
   meets Guard. That is the course's `beforeBlock`, and no unit's list in the architect's report names an example
   for it: unit 1 holds the Work's part, and unit 2's list skips 18. 16.2 says the hit's part is `beforeBlock`'s.
   The course unit or the integrator owes its example in `course.test`.
3. **Fork `course-length` reads digs and says nothing of it.** Its budget-turn share counts "no dig on the face", as
   `fell-turn`'s (b) does, but `forks.json` gives it no `waits`, and LN24 asks each dig fork to say so. `forks.json`
   is a contract file, so the integrator fixes it.
4. **Promise 11's "charges once" has no example that replays a turn.** Structure holds it: `heard` carries one turn
   end's events, heard once.
5. **16.1 to 16.3 name files that units write in parallel.** At the join, check that the names match.
