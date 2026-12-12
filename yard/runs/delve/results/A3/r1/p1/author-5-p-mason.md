# A3 r1 p1: P-mason, the mason road written

Seat `author-5-p-mason`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`, part P-mason of the contract.
Lane: `yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). Notes:
`run/notes/A3-r1p1-author-5-p-mason.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-5-p-mason/` (the words
render script, the face-line check, their output).

## 1. In short

- **The mason cards are written.** All twelve of the skeleton's P-mason cards are in `content/pool/mason.ts`: the Fold
  and Topple as T3 and T5 built them, and ten new ones. Each matches its skeleton (name, width, kind, type, rarity, tag,
  feeds, wall, fields, ops in order). The contract test's shape check passes for all twelve.
- **S17 to S21 and `fromDiscard` are built** in `mechanics/course/ops/walls.ts`. Each op has its Work, words, leaf worth
  and scales. The port's `fromDiscard` and `unbattered` are built too. P-rules has wired `unbattered` into
  `index.ts strikeWalls`.
- **The face lines** are in `client/ops/walls.tsx`. No mason card draws a stub.
- **Tests.** `test/pool/mason.test.ts` has 28 tests. 27 pass. One fails by design: Rebuild is narrated as doing nothing,
  and the fix is in P-roads's `work.ts` (section 4, item 1).
- **No measure was taken.** The lane is mid-edit by twelve parts, so a measure now would read a half-built pool. The
  Fold's numbers are unchanged (LN140). The measures go to the integrator (section 5).

## 2. The cards (draft numbers; stone: M 5)

| Card | W | R | Data | Words at stone (rendered) |
|---|---|---|---|---|
| Raise the Fold | 1 | R | unchanged | 42 words (P-roads's text) |
| Topple | 1 | C | unchanged | 28 |
| Turf Wall | 1 | C | `wall(M, M)`, `fall: "flat"` | "Wall 5, +5 each fire. At 0 health it lies flat." 13 |
| Gate Hurdle | 1 | U | `wall(M+2, M)`, `bites: blinded 1` (flat: Blinded counts turns) | 20 |
| Rampart | 1 | R | `wall(3M, M)`, `guards` | 19 |
| Buttress | 1 | U | stands; `mendWalls(right, 2M)` | "Stays on its block. Each wall standing to its right gains 10 health." 15 |
| Gatepost | 1 | C | stands; `unbatter(right)` | "A wall to its right takes a battering hit as a plain one." 19 |
| Rebuild | 1 | U | `rebuild(wall, next)` | "A wall from your discard pile stands on the next block, if it is empty and not frozen." 20 |
| Raise a Course | 1 | U | `mendWalls(all, 2M)` | "Every wall standing gains 10 health." 8 |
| Behind the Wall | 1 | C | `guardFrom(frontWall)` | "Guard equal to the health of the wall nearest the foes." 13 |
| Staggered Stones | 2 | U | `refire(right, wall)`, `noise(1)` | 17 |
| Pen Them In | 1 | U | `statusPer(every, blinded, wall, 1)` | 15 |

## 3. What the ops do

- **mendWalls (S17).** Each standing wall the op reaches gains the size now: to the right (Buttress, at every Work),
  the next block, or all walls (Raise a Course). The size is at the card's own tier; `own` reads each wall's own gain.
  The Fold's words say "walls hit for what they gain", so while a Fold stands a mended wall strikes the Fold's foe for
  that gain. A Rampart gives Guard for it ("You gain Guard equal to each gain"). The Fold's extra step is paid only at
  the wall's own fire. A flat wall is not standing and gains nothing.
- **guardFrom (S18).** Guard equal to the health of the standing wall on the last block. That is the wall a foe's hit
  meets first (`frontWall`, exported). With no wall standing, there is no Guard.
- **unbatter (S19).** It does nothing when it fires. `unbattered(c, data, at)` is true when a Gatepost stands to the left of
  block `at`. `index.ts` (P-rules) then strikes a batter hit as a plain hit.
- **rebuild (S20).** The op checks the next block. It must be held by no slot (width counted) and not be frozen. Then
  the op takes the first wall in the discard pile, oldest first. It skips cards that are not walls and junk the course
  never lays. The op puts that wall in the Work's slot for the block, unbuilt. The Work builds it there as it would
  build a laid card. The wall stands with its health, under a Fold strikes at once (`foldFresh`), and is lifted by a
  Cairn to its left. The event is `rebuilt`. The real `fromDiscard` moves the card to the exhausted pile, so a second
  Rebuild in the same Work cannot take it again.
- **refire (S21).** Each wall slot to its right fires once more this Work (`WorkScratch.extra`). This counts walls laid
  this Work, which are built and then mended, and walls already standing. Under a Fold each strikes twice, and a Fold
  rings again.
- **Leaf.** Only Buttress stands with a pool op that pays every Work. Its worth is the walls' gain against the coming
  hit, plus the strike at the leaf's price when a Fold stands. Gatepost's worth is 0. The batter it spares shows in the
  leaf's HP after the foes' turn, through the course's own hit. The moves' effects are in the state the leaf reads.
- **Scales.** `mendWalls` and `refire` grow with the walls standing (`SCALES.wall`), so the routes measure reads
  Buttress, Raise a Course and Staggered Stones beside the Fold (LN141). `guardFrom`, `unbatter` and `rebuild` name no
  count.
- **Import cycle.** `SCALES.wall` and `FOE_HP` are written out as typed constants, as the stones, edges, dig and counts
  families do. A test holds each equal to its source. Importing `scales.ts` or `value.ts` as values closed a cycle that
  left `WALL_OPS` undefined when `ops/walls.ts` was the first module loaded. That module now loads on its own.

## 4. For the integrator (other parts' files)

1. **`work.ts nextEmpty` (P-roads).** The Work emits `nothing` for every op that reaches the next block when the next
   block is empty. For Rebuild, an empty block is the case where it works. Today every Rebuild that stands a wall is
   also narrated as "nothing is in the next block for it to change". Fix: leave `rebuild` out of the next-block test.
   The failing test is `test/pool/mason.test.ts`, "a Rebuild that stands a wall is not said to have done nothing". It
   is the regression test for this fix. When the block is taken or the pile has no wall, Rebuild says nothing. No
   course event says "the block is taken".
2. **First hand (P-rules, `index.ts init`).** Buttress and Gatepost stand, so the first hand can deal them among its two
   built things in place of a wall. A wall is what the Fold counts. A rule that prefers a road's counted kind would keep
   the mason's opening.
3. **Words (P-roads).** Topple says "every drystone wall", and the Fold says "drystone walls". Both act on every wall
   (Turf Wall, Gate Hurdle and Rampart included). The synthesis's T4 says the counted word is "wall". The Fold's face
   is 42 words, over the 40 that LN159 reads.
4. **Turf Wall beside the Drystone Wall (B5.29-look-alike).** Turf Wall lies flat at no health, and the Drystone Wall
   breaks and leaves. Their faces open alike ("Wall N, +M each fire"). T12 asks for a glyph and a first word of their
   own. This is P-roads's words and client.
5. **Rampart's Guard.** It is paid in two places: my `gain` for these ops, and P-roads's wall fire. Both read
   `WallData.guards`. One shared helper could join them.

## 5. Measures this part leaves to the joined pool

These are LN140, LN141, LN85, LN86 and LN88. Each has the theory to test.

- **Raise the Fold in the decks built for it** (synthesis 13, the mason's best deck), whole Hard runs. Read its share of
  damage and its excess for `bold.far-stronger`. Its numbers move only after that reading (LN140).
- **Buttress and Raise a Course.** These are 2M, not the draft's M. Theory: on a 4 to 6 block course their block
  competes with a wall. Under the Fold a wall adds a step to every wall: at stone, a fourth wall beside the Fold lifts the walls' strikes from 80 to 175 a Work,
  and Buttress adds 10 for each wall to its right. So at M they are likely duds in the mason deck. They start strong and
  the census tunes them down (LN85, LN86, LN88).
- **Behind the Wall and Rampart (LN141).** Under a Fold the walls gain 20 to 35 health a Work, so the front wall's health
  can reach the hundreds. Behind the Wall then gives that much Guard on top of the wall. Measure both as scalers.
- **`fights.every-fight-ends`.** Turf Wall never leaves, and Buttress and Raise a Course add sustain. If a stall shows,
  its mend is a rule (referee finding 14).
- **The fit (LN166 (1)).** The ten new cards have no fitted weight until `pnpm sim:fit` runs again.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Raise a Course is `mendWalls(all, 2M)` at its own tier | `own` (each wall's own gain, M at stone) | its words say one number ("gains 10 health") and the forge raises it; "own" needs a sentence about each wall's card; and see the next row | set `size: "own"` in `mason.ts` (the op builds both) |
| Buttress and Raise a Course start at 2M | the draft's M | the block they take is worth a wall under the Fold (section 5); the owner tunes down from strong | set `s(1)` in `mason.ts` |
| A mend from these ops strikes while a Fold stands, and the Fold's extra step stays with the wall's fire | no strike; or the step on every gain | the Fold's words "walls hit for what they gain" (L52); the step on every gain would make Raise a Course a refire of every wall at width 1 | change `gain` in `ops/walls.ts` |
| Rebuild does not stand a wall on a frozen block, and its words say so | stand on frost too, as an answer to rime | rime is a foe's power, and the card says what it does | drop the rime test in `freeNow` and the words' "not frozen" |
| Rebuild takes the oldest wall in the discard pile | the strongest wall | the port's verb as the contract typed it: the first that the pick names | pick by health in `rebuild` |
| Gatepost's leaf worth is 0 | a guess at batter relief | the leaf already counts the foes' turn through `strikeWalls`, and `Reading` holds no foe's flags | price it when the leaf reads intents |

## 7. Open, worst first

1. Rebuild is narrated as doing nothing whenever it works. The fix is P-roads's `work.ts nextEmpty` (section 4.1).
2. Raise the Fold, Buttress, Raise a Course, Behind the Wall and Rampart are not yet measured in their decks (LN140,
   LN141). They wait on the joined pool.
3. The cross-part word and first-hand items in section 4 (2 to 5).

## 8. Left

- Every measure of the stage on the joined pool: the fire census, routes, dud census, growth and fights-end. These are
  the integrator's.
- The asks `T5-first-minute` and `T5-lightroom-want` are not this part's. The contract leaves them to the integrator,
  and LN167 R2 gives the light's to P-lamplight. Neither is answered or declined here.
- `plan.ts` promises for the walls' ops: the integrator's.

## 9. Late notes

Rows LN1 to LN168 (144 rows), read at the start, at each append to the notes, and before this report. None was added
while working. The result lists every row.
