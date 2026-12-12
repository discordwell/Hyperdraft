# A3 r1 p1: author-4-p-cairn, part P-cairn (the cairn road and Landslide's throw)

Seat `author-4-p-cairn`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`, part `P-cairn` of the contract.
Lane: `yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). Notes:
`run/notes/A3-r1p1-author-4-p-cairn.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-4-p-cairn/` (the word
printer, the check verdicts, the lane's test log, a suggested words patch).

## 1. In short

- **Written, only in this part's four paths:** `content/pool/cairn.ts`, `mechanics/course/ops/stones.ts`,
  `client/ops/stones.tsx`, `test/pool/cairn.test.ts`.
- **The cards.** The road's twelve (synthesis 8.1) at the synthesis's draft numbers, each its skeleton's: the contract's
  shape test passes on all twelve, and `unwritten("P-cairn")` is empty.
- **The op.** `cairnfall` (S23) is built whole: its Work, its words, its leaf worth, its scales and its face line. No
  stub of this family is left.
- **Tests.** `test/pool/cairn.test.ts` holds 23 tests: 20 pass. The other 3 wait on other parts' work (section 5).
- **Fired.** The searching player (`t2`) lays Landslide on a full room it fells, through the real engine. In the
  engine, the Cairns it throws go back to the deck's cycle and their blocks are free.

## 2. The cards

| Card | Data (`mech.course`) | What it gives the road |
|---|---|---|
| Drive Home | unchanged: `hitStanding(front, 1M, cairn, base 1)` | the scaler; B2's separate hits are P-roads' |
| Cairn | unchanged: stands, feeds cairn, `tier(right, 1)` | the count, and a tier to its right |
| Waymark (C) | stands, feeds cairn, `light` | a Cairn that lights every foe, counted as a light too (S10) |
| Standing Stone (U) | stands, feeds cairn, `guard(1M)` | the only Cairn that defends, Guard M at every Work |
| Heaped Cairn (U) | stands, feeds cairn, `feedsAs: 2`, `tier(next, 1)` | two counts on one block |
| Guide Stone (R) | stands, feeds cairn, `twice(next)` | the block before the payload |
| Set the Foot (C) | move, `footing: "cairn"`, no op | a Cairn for one Work, with no block kept |
| Capstone (R) | stands, `tierPer(right, cairn, 1)`, no feeds | its block against one more Cairn |
| Landslide (R) | move, `cairnfall(every, 2M)` | the cash-in: rise(c) hits of 2M on every foe, blocks free |
| Stand Behind the Stones (C) | move, `guardRise(cairn, 1M, base 1)` | the payload when the intents are large |
| Counting Stones (U) | move, `drawPer(cairn, 1)` | a card more next turn for each Cairn |
| Read the Stones (U) | move, `tierPer(next, cairn, 1)` | Capstone's lift for one card, with no block kept |

LN136, LN137, LN143, LN144 and LN150 are answered by these choices, and synthesis 10.2 names each one. The player
chooses which Cairn goes where, and whether to keep a Cairn for the fight or use a footing for one Work. The player
also chooses the payload, and when to spend the count and build again (Landslide frees the blocks). Capstone's block
weighs against one more Cairn. Section 4 has two tests that show the choice has a cost.

## 3. Landslide's throw (`cairnfall`), as built

- **The count.** Its count is the Cairns as the Work counts them (`x.count("cairn")`, the one reader), read before the
  throw. Heaped Cairn counts two. A footing laid to its left this Work counts, but it has no block to throw.
- **The throw.** It throws down every Cairn standing on the course: every thing that feeds `cairn` and is on a block.
  Each Cairn goes through `port.toppled` to the discard pile, then one `thrown` event follows (words.ts already tells it).
- **A Cairn to its right** is thrown too and does not fire this Work, so a Drive Home laid after Landslide counts none.
  The Work reads `slots`, which the contract types read-only. The family clears the thrown Cairn's block with one
  commented cast (decision 2).
- **The hits.** It makes rise(c) separate hits of `size` at its tier through `x.hit`, on the foes standing as each
  hit lands (B2). The snaps and the riders (Brittle Ground, Fault Line) see each hit.
- **Words** (38 words at every tier, with "Width 1."; the band `cards.words` is read in `yard/harness/targets.ts`):
  "Throw down every Cairn on the course to the discard pile. Every foe takes 1 hit of 10 for one Cairn, 3 for two, 6
  for three, 10 for four, and more for each one after." The hit's size is read at the tier the words are said at.
- **Leaf:** `worth` 0. A move never stands; the search prices its hits and the Cairns it removes by the state it leaves.
  **Scales:** the Cairns, the same word as Drive Home's (`courseScales` gives both `SCALES.cairn`).
- **Face line:** `{topple}{cairn} {hit}10/30/60{cairn} all`. These are its totals on each foe with one, two and three
  Cairns, drawn the way Drive Home's line draws its totals.

## 4. Tests (`test/pool/cairn.test.ts`) and checks

Passing (20):
- **Landslide on a fake fight.** The contract's S23 example. With no Cairn, it throws nothing and hits nothing. A Cairn
  laid to its left this Work is built, counted, thrown and lifts it first. Each hit is its own: a felled foe takes no
  more. A Cairn to its right is thrown and does not fire (a mutation check confirms this test fails when the block is
  not cleared). Its words match what the Work does at tiers 1, 2 and 4 for one to four Cairns. It and Drive Home grow
  with the Cairns.
- **The cards on the fake fight.** Every card is written. Exactly the five Cairn kinds feed the count. Waymark stands,
  lights every foe and counts for Drive Home. Standing Stone gives Guard M at every Work. Guide Stone doubles Drive Home
  and counts. Heaped Cairn counts two and lifts the next card only. Capstone lifts by the Cairns and is not one.
  Read the Stones lifts. Stand Behind the Stones gives Guard M x (1 + rise(c)). The last four use P-counts' ops, which
  are built now.
- **More than one decision (LN136, LN144).** Laid before Landslide, Drive Home counts the Cairns. Laid after it, Drive
  Home counts none. With three Cairns on three foes, Landslide deals more now and leaves no Cairn standing, where Drive
  Home keeps all three.
- **Through the engine (fixture).** On the Tor, the event is `thrown:2`. Nothing is built after it, the Cairns are back
  in the deck's cycle and not in the exhausted pile, and there are 3 hits of 2M at lake-iron. On "noon", with two Cairns
  standing and Landslide, Drive Home, a Pick and a Brace in hand, the searching player lays Landslide.

Waiting on other parts (3): section 5, items 1 to 3.

Checks run in the lane, with verdicts in this seat's scratch: `engine.player-text-words` passes (examined 396), and
`engine.text-from-data` passes (88). `content.card-words` and `page.look-alike` throw on Counting Stones' `drawPer`,
which P-neutral has not built yet. `tsc` is clean on the game and its client for this part's files. The only errors left
are in other parts' files, which those parts are still writing.

## 5. What the join needs from other parts' files (not edited here)

1. **Words for the count fields** (L52; synthesis 11 T1). With ops `[]`, Set the Foot's words are "." today. Waymark,
   Standing Stone and Guide Stone never say they count as a Cairn, and Heaped Cairn never says it counts as two.
   P-counts' `fieldWords` (ops/counts.ts) says `feedsAs` and `footing`, but nothing calls it yet; it belongs in words.ts
   `courseText` (P-roads). A card that feeds `cairn` with no `feedsAs` also needs "it counts as a Cairn".
   Suggested lines: `scratch/.../author-4-p-cairn/words-feeds.suggest.ts.txt`. Test: "each card that counts as a Cairn
   says so in its words".
2. **Drive Home does not read footings** (B15). `standing.ts` `driveTimes` reads `fedCount` and not `countOf`, so Set
   the Foot adds nothing to Drive Home (P-roads). P-counts' own S14 test fails for the same cause. Test: "Set the Foot
   counts as a Cairn for the Work it is laid in".
3. **`drawPer` is P-neutral's.** Until it is built, Counting Stones throws in its Work, its words and its scales.
   `content.card-words` and `page.look-alike` throw on it. Test: "Counting Stones draws a card more next turn".
4. **The face and its picture** (client/table.tsx, P-roads). `faceLine` draws no Cairn mark on a card that feeds
   `cairn` and no footing mark, so Set the Foot's face is its width and tier alone. `windowGlyph` gives Waymark the
   Lampstone's lamp, though Waymark stays and the Lampstone leaves (LN108, B5.29-look-alike). Set the Foot and Landslide
   wear `hit`; Standing Stone, Heaped Cairn and Capstone wear the Cairn's `stands`; Guide Stone wears Swing Through's
   `twice`. The suggestion file has lines for the face.
5. **Cairn-Builder's Mallet** (S24, P-keepsakes). Landslide throws every Cairn standing, the Mallet's too, through
   `port.toppled`. The card S24 makes must survive going to the discard pile, or the Mallet's Cairn must not feed
   `cairn`.
6. **The Work's read-only `slots`** (the contract's family.ts). A family that takes a standing thing off the course to
   the right of its card needs the Work to skip that block. Today this needs a cast (decision 2). A `WorkCtx` verb,
   or a loop that skips a slot whose thing has left `c.built`, would remove it.
7. **Promises** (integrator, synthesis 12.4). "Landslide frees the blocks it throws down" is shown by "S23 cairnfall:
   two Cairns thrown down…" and by the engine test. "A thing that counts two counts two" is shown by "Heaped Cairn
   counts as two Cairns". "A footing counts for its Work" is shown by "Set the Foot counts as a Cairn…". Each title
   needs the promise's number once `plan.ts` gives one.

Seen and gone while working: P-edge's `edges.ts` had value imports of `scales.ts` and `words.ts`. They closed a module
cycle that left `FAMILIES` holding `undefined` under vitest, so every test that loads `ops/index.ts` failed. That cycle
is gone in the lane now. `stones.ts` names its scale word as a typed literal (`ScaleWord`), so the same cycle cannot
come from this part.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Landslide's c is the Cairn count as the Work reads it (feedsAs and footings in), read before the throw | c is the Cairns thrown (types.ts doc) | one word, "Cairn", read by one reader (`countOf`), so Drive Home, Landslide and the lifters agree on Heaped Cairn and Set the Foot | count `thrown.length` in `stones.ts` |
| It throws every Cairn standing, those to its right included, and they do not fire this Work | only the Cairns to its left, as Topple reads left | the synthesis's words ("every Cairn standing"); it makes the order of Drive Home and Landslide a choice (test "Drive Home laid before Landslide…") | filter `b.at + b.width <= x.b` in `stones.ts` and drop the slot clear |
| The thrown Cairn's block is cleared through a cast of `x.slots` | ask the integrator for a Work verb first | the Work's loop reads that array; without the clear a thrown Cairn fired its lift (the mutation check) | add a `WorkCtx` verb and use it |
| Every number is the synthesis's draft, with none tuned | tune before the join | no measure can run until the pool is joined and `pnpm sim:fit` has fitted the new cards (LN166 (1)) | the integrator's measures |
| `T5-first-minute` and `T5-lightroom-want` are left open, neither answered nor declined | answer from this part | both want a reading on the joined pool (contract decision; LN167 R2 gives the light's to P-lamplight) | the integrator answers them |
| No harness ask filed | file the words or face gaps as asks | they are this lane's own files (words.ts, table.tsx), so they go in this report for the join, by the contract's rule | file them |

## 7. Late notes

144 rows were read: at the start, at each append to the notes and before this report (LN1 to LN168, last row LN168).
Rows taken by this part:
- **LN136, LN137, LN143, LN144, LN150** (the road's decisions, late too): the cards and section 4's tests.
- **LN147:** each Cairn keeps its block; Capstone keeps one; Set the Foot and the payloads keep none.
- **LN89, LN90:** the lifters stand to the left of what they lift, and the search test lays Landslide.
- **LN44, LN73:** Drive Home stays arranged.
- **LN159:** Landslide's 38 words.
- **LN166 (1):** the new cards need `pnpm sim:fit` again; left to the join.
- **LN167:** R5 is not this part's; finding 12's words are counted.

Every other row is another part's or another stage's. The result lists each.

## 8. Open, worst first

1. Set the Foot's words are "." and four Cairn kinds never say they count (section 5 item 1). A player reads a false
   or empty card until words.ts joins the count fields' words.
2. Set the Foot adds nothing to Drive Home until `driveTimes` reads footings (section 5 item 2).

## 9. Left

- Counting Stones waits on P-neutral's `drawPer` (section 5 item 3).
- The face's Cairn and footing marks and the window glyphs (section 5 item 4); the Mallet's Cairn under Landslide (item
  5); the Work's verb for a cleared block (item 6); the promises' titles (item 7).
- Every measure of the road on the joined pool: the fire census, `discover:routes` at seeds 1 to 12 (LN63), the dud
  census, the growth measure, Drive Home and its Cairns read as a pair (LN166 (2)), `bold.far-stronger` on Guide Stone
  and Capstone (synthesis 10.4), and `fights.every-fight-ends` with Standing Stone and Stand Behind the Stones. All are
  the integrator's, after `pnpm sim:fit`.
