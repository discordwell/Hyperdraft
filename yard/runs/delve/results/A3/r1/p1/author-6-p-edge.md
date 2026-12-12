# A3 r1 p1: author-6-p-edge (part P-edge), the smith's road

Seat `author-6-p-edge`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane: `yard-trunk-lanes/gameplay`
at `f364e58e6`, uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-author-6-p-edge.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/author-6-p-edge/` (every script and log named below).

Paths written: `content/pool/edge.ts`, `mechanics/course/ops/edges.ts`, `client/ops/edges.tsx`, `test/pool/edge.test.ts`
(all under `yard/games/delve/`). No other path.

## 1. In short

- **The four smith ops (S15) are built**, each with its Work, words, leaf worth and scales: Keld's Mark's `worked`, Hone's
  `tierKeep`, Edge on Edge's `timesPer`, Draw the Edge's `twiceIf`. So are the two reads the Work makes of every card,
  `workedNow` and `keptTiers`.
- **"Worked" is one function**, `workedEdge` in `ops/edges.ts`. Temper's count (work.ts), Edge on Edge's count
  (P-counts' `countOf("worked")`) and Draw the Edge all read it.
- **All 11 smith cards are written** in `content/pool/edge.ts`. Each matches its skeleton field by field: the contract's
  check passes with them and fails with the old Hone and Temper. All their ops are built, including the other parts' ops
  (`status`, `noise`, `overflow`).
- **Temper's data is B1's** (LN138, LN147, LN167 R1): it has no `beside`, so it keeps its block for the fight.
  **Hone** is now a move. The next card keeps its tier for the fight (cap 7).
- **Tests:** 18 pass in `test/pool/edge.test.ts`: the contract's 6 and 12 of mine.
- **Every smith card fires** in the census's sampled encounters (section 6). Whole runs cannot be read yet, because
  they die at fight 1 on another part's stubs.
- **Temper's most a Work** is stated beside each act boss's health (section 4, LN167 R1). At `temperPer` 2 it is 5 to 6
  times the boss's health. At 1 it is still 2.5 to 3.1 times.

## 2. What a worked edge is (`workedEdge`)

An edge is worked if any one of these holds:

- Its instance tier clears the bar (standing.ts `isWorked`, as before).
- Its card is worked at any metal (`worked: true`: Keld's Heirloom).
- A Keld's Mark is laid in the same Work. This works every edge laid that Work, including edges to the Mark's left.
- The tiers it keeps for the fight lift it past the bar (Hone).

A count reads the row as it was laid. A Hone or Mark laid this Work therefore counts before it fires. A Temper on block 1
counts the stone Pick that a Hone on block 2 lifts. A tier gained only for one Work (Draw the Edge's, a Chisel's) never
works an edge. Kept tiers live in `CourseState.kept` by card uid. The Work adds them at every fire of that card for the
rest of the fight, including to a thing that stands: a Honed wall stands and mends a tier up.

`ops/edges.ts` imports nothing that reads the pack (data.ts, words.ts, scales.ts, ops/index.ts). work.ts imports it
first, and a cycle back through the registry left `EDGE_OPS` undefined at load. My first draft hit this and I fixed it.

## 3. The cards (stone, the draft ladder; words counted as `content.card-words` counts them)

| Card | W | R | Ops | Words |
|---|---|---|---|---|
| Temper | 1 | rare | spike, `edgeTier(worked)`, no `beside` | 37 |
| Hone | 1 | common | move, `tierKeep(next, 1)` | 23 |
| Keld's Mark | 1 | rare | move, `worked(laid)`, `noise(2)` | 20 |
| Draw the Edge | 1 | common | move, `tier(next, 1)`, `twiceIf(next, worked)` | 19 |
| Adze | 1 | common | edge, digs 1, `hit(front, M)`, `status(front, undermined, 1)` | 36 |
| Hatchet | 1 | common | edge, `hit(farthest, 2M)` | 8 |
| Hammer | 1 | uncommon | edge, `hit(front, M)` twice | 14 |
| Crowbar | 2 | uncommon | edge, `hit(front, 3M, overflow)` | 19 |
| Sledge | 3 | uncommon | edge, `hit(every, 2M+2)` (as built) | 7 |
| Edge on Edge | 1 | rare | move, `timesPer(next, worked)` | 24 |
| Keld's Heirloom | 1 | rare | edge, digs 1, `worked`, `forgeStep` 2, `hit(front, M)` | 30 (40 once its fields are said) |

Adze's Undermined stays flat at 1: Undermined counts turns (the referee's finding 1, as the contract read it).

## 4. Temper's most a Work (LN167 R1)

I used the real Work on the test port (`temper-most.ts` and `.log` in scratch). Setup: the smith's best deck (synthesis
10.3) at each act's metal, a Temper standing on block 1, and a search over every row of its cards to the right, against
one boss.

| Act (metal, blocks) | No Temper | `temperPer` 2 | `temperPer` 1 | Boss health (Hard) |
|---|---|---|---|---|
| 1 (bluesilver, 4) | 96 | 744 (6.0x) | 384 (3.1x) | Great Tor 123 (135) |
| 2 (lake-iron, 5) | 192 | 1,740 (4.6x) | 948 (2.5x) | Mason 375 (413) |
| 3 (roots-metal, 6) | 384 | 3,720 (5.0x) | 2,040 (2.7x) | King 750 (825) |

Why it is this strong (LN86):
- The lift is `temperPer` times rise(k) tiers on every edge to Temper's right. Each tier past roots-metal adds 12 M.
- The starter's five edges become its partners at the forge, at no deck place.
- Hammer's two hits and Edge on Edge's extra fires multiply the lifted tier again.

The block Temper now keeps costs one edge (k − 1 in place of k) and nothing more. At either step it fells each boss in
one Work with three or four worked edges. LN74 allows that as a rare event; with the first hand dealing Temper first, it
is not rare. P-roads owns `temperPer` and the arms. The integrator reads them in whole runs: the smith's best deck
against the cairn's, `bold.far-stronger`, and the fitted player's take rate.

## 5. Joins other parts make (their files; each helper is exported from `ops/edges.ts`)

1. **words.ts `courseText`** (P-roads) adds `edgeFieldWords(data)` after the ops. Without it, Keld's Heirloom's face does
   not say it is "Always a worked edge" or that "The forge raises it two tiers" (L52). With both it holds 40 words.
2. **Rule `course.temper-row`** (course/index.ts) takes `workedRuleWords(t, starter)`, which names every way an edge is
   worked by the pack's own names.
3. **The first hand** (course/index.ts, line 192) and **the leaf's Temper term** (value.ts) read the deck by `isWorked`
   alone, so they miss the Heirloom. `workedCard` is the read that sees it.
4. **The leaf does not price `CourseState.kept`** (value.ts, P-roads). The search sees Hone's tier only in the Work it is
   laid, and none of the fight after it (LN90). Proposed term: the kept tiers × the place's tier step × the leaf's foe
   price × the turns left × the share of turns the card is drawn.
5. **The forge** (forge.ts, P-rules) reads `forgeStep` (Heirloom: two tiers a raise).
6. **Ask `T7-temper-counts`** (graphics): the worked predicate the client copies is now `workedEdge`, one function.

## 6. Fire

I ran a trial census in the lane (`coverage.ts 300 40 0`, scratch `coverage-try2.*`). It is not the gate's run. Plays in
the sampled encounters:

| Card | Plays | Card | Plays |
|---|---|---|---|
| Temper | 19 | Hatchet | 14 |
| Hone | 16 | Hammer | 19 |
| Keld's Mark | 21 | Crowbar | 18 |
| Draw the Edge | 23 | Sledge | 9 |
| Adze | 12 | Edge on Edge | 20 |
| | | Keld's Heirloom | 19 |

Whole runs reached only fight 1. Every run crashed on P-neutral's unbuilt `spendOre`, `drawPer` and `drawNext`, so the
run census is the integrator's on the joined pool.

## 7. Tests in other parts' files that my data changes

I ran an A/B over the whole delve suite (scratch `ab/`). A vitest plugin swaps `content/pool/edge.ts` for a copy with the
old Hone (stands, `tier(next, 1)`) and the old Temper (`beside`). 32 tests fail only with my data. The list is in
`ab/broken-by-edge.txt`. There are two causes:

- **Temper keeps its block (B1).** Tests of Temper beside the course: course.test.ts promise 29 (2 tests), promise 30,
  promise 33's Temper fire at -1, LN38. work.test.ts promise 5, beside-first, lampFree, the three switches, and three
  planted breaks. Examples `temper-row` and `temper-forecast`. These are P-roads's, whose B1 rule rewrites them.
- **Hone is no longer a thing that stands.** It was the pack's standing example. Examples `stands` (promise 5),
  `face-covered` (promise 19), `face-too-soft` (promise 7: the Pick still digs; only the events differ),
  `full-course` and `first-hand-shuffle`. course.test.ts's first-hand tests (5; their decks hold Hone as a built thing
  and a Temper that left its block) and spike-two-blocks.
  work.test.ts promise 1, rime, spikeWidth 2. A Cairn takes Hone's place in each. Those files are P-roads's (the course's
  tests) and P-rules's (examples).

`ends.test.ts` LN55 failed only because Adze's `status` words were unbuilt then. They are built now.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A Hone or Keld's Mark laid this Work counts before it fires (the row is read as laid) | count only after it fires, so a Temper to its left misses the edge | the contract's Mark test asks for it; the card's words say "the next card", "every edge you lay"; L52 | drop `keepsToCome` and the row read in `workedNow` |
| Keld's Mark works edges laid to its left too | to its right only | S15 "every edge laid this Work" | read `x.w.markWorked` alone, not the row |
| A kept tier works an edge by `isWorked` on tier + kept, so the bar follows `temperBar` | always worked once Honed | one bar, standing.ts's | test kept > 0 alone |
| Edge on Edge's count includes the edge it lifts | others only | S15 "for each worked edge laid this Work" | subtract one in `timesPer` |
| Heirloom's field words kept to 10 words | longer sentences | `cards.words` 40 with its dig's sentence | lengthen `edgeFieldWords` |
| Edge on Edge's `scales` names `worked` by a literal held equal to `SCALES.worked` by a test | import scales.ts | the import cycle (section 2) | move `SCALES` out of scales.ts |

## 9. Open, worst first

1. Temper is 2.5 to 6 times each boss's health in one Work at both steps (section 4). This is P-roads's arms, read in
   whole runs on the joined pool (`bold.far-stronger`).
2. The smith at the tiers a run reaches cannot be read by the routes measure or the census (asks `T3-routes-tier`,
   `T5-census-smith`).
3. The leaf does not price Hone's kept tier (5.4). Until it does, the searching player undervalues Hone (LN90).
4. Keld's Heirloom's text omits its two fields until words.ts joins `edgeFieldWords` (5.1, L52).
5. `T5-first-minute` and `T5-lightroom-want` stay open for the integrator, as the contract left them. Theory for the
   first: the smith's second-fight deck "Temper with a Pick" still holds no worked edge at stone. Temper with Hone or
   the Heirloom would make its order matter in the first fight (Hone makes an edge worked within the fight).

## 10. Left

- The whole-run measures on the joined pool: the smith's best deck against the cairn's (LN167 R1), the fire census, the
  dud census, routes, growth. The integrator and P-roads run these. `pnpm sim:fit` runs first (LN166 (1)).
- Rewrites in `plan.ts`: promise 4 (Hone keeps its tier for the fight, the referee's finding 7) and promise 29 (Temper
  on its block). The integrator makes them.
- The 32 tests in section 7, in P-roads's and P-rules's files.

## 11. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report. None was added while I
worked. The result lists every row. The rows taken here are LN44, LN63, LN70, LN73, LN75, LN77, LN85, LN86, LN89,
LN90, LN135 to LN141, LN143 to LN147, LN149, LN159, LN166 and LN167, each for the smith's part. The rest belong to
another stage or another part.
