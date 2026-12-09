# T4 r1 p0 unit-1-work: the pure Work, the ladder and the row

The lane is `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`). Every path below is from its root. Nothing is
committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/delve/mechanics/course/tiers.ts` | M and D by tier from the tuning, with no top past roots-metal; `reachesSeam`; and one new export, `sizeAt` (`m` x M + `plus`), which the Work uses for every sized number. |
| `yard/games/delve/mechanics/course/row.ts` | `rowOf` and `payloadOf` (one spelling per row: a uid from 1, a block from 0, no leading zero, so one row has one action key), `rowProblem`, `grown`, `rowName`. |
| `yard/games/delve/mechanics/course/work.ts` | `work`, `lit`, `freeBlocks`, `faceOf`. The stubs' signatures are kept. |
| `yard/games/delve/test/work.test.ts` | The ladder; promises 1, 3, 4, 5, 7, 12, 18 (the Work's part), 19 and 22 on a fake port; eleven rules beside them; the four breaks. 29 tests. |
| `yard/games/delve/test/row.test.ts` | The payload's grammar; promise 2's width part; promise 19's laying part; `grown` over the whole space of rows; `rowName`. 12 tests. |
| `yard/games/delve/test/helpers/fake-port.ts` | A `WorkPort` over a few foes that records every call in order; the course, rows, hands and rules built from `kinds.ts` at `COURSE_TUNING`. No engine. |

`tsc -p games/delve` is green. `vitest --project game` on the two files: 41 passed in about half a second.

## How the Work reads the rules

It follows the brief's list. Where the document leaves a case open, it follows `sim.ts`:

- A prop's blocks join the course at the end of its Work. So a Pick on the old last block still digs that Work, and the
  face moves for the next one.
- Every wall reads the Fold's number when the wall fires. A wall to the Fold's left gets the number from the Fold's last
  Work. Each wall hits the Fold's `who` for its whole mend.
- Topple throws down drystone walls only, not Raise the Fold. A flat wall counts, at 0 health.
- On the Fell the front foe is lit by the splinter's light. This counts for Dazzle and for `litTier`.
- Under `wallFlat` "open", a card laid over a flat drystone wall first sends the wall to the discard pile through
  `port.toppled`. It emits no `toppled` event, because nothing was thrown down.

Where it does not follow `sim.ts`. Fork readers should know both:

1. **The Work stops the moment `port.over()` is true.** Nothing to the right of the killing blow fires or digs.
   `sim.ts` worked the whole row after a win. So fork `won-fight`'s "share of digs made on the winning turn" reads lower
   on the module than in the simulation.
2. **Temper raises only the edges to its right** (`edgeTier` at "right" in `kinds.ts`, and 2.4: no card changes a card
   to its left). `sim.ts` raised every edge, and the ones to its left got the number from its last Work.

Other choices:

- The Lode's ring is its `loose` op: `rang` 1, or `quiet` (n: the ore) under a Muffle to its left or while `lodeHeard`
  is false. Any other spike emits `rang` 1 each time it grows.
- `c.lightSet` becomes true when a thing with a `light` op is built. The course module can compare it before and after
  the Work to find the first light set down.
- A row that runs off the course or onto something standing throws. `rowProblem` refuses such a row first, so a throw
  means a fault in the module.
- A built thing keeps the width of its `LaidCard`. `course/data.ts` already sets a spike's width to `spikeWidth` in both
  the view and the laid card.

## Promises and breaks

Each example is a function of the module (`promise18(m)`). Each break runs that example on a planted copy of
`work.ts`: the real file with one line changed, loaded from a scratch folder. A copy with no change passes every
example, so a break fails only because of its one line.

| Break | Planted line | Caught by | The failure |
|---|---|---|---|
| A card whose next reaches left | `reach`'s `next` gives `end - 1` | promise 1 | `expected [ 5 ] to deeply equal [ 8 ]` |
| A flat wall that leaves the course | A flat wall goes to the discard pile at its next fire | promise 18 | `expected undefined to match object { at: +0, flat: false, health: 5 }` |
| A dig through a wall on the face | `faceOf` gives the last free block | promise 19 | `expected 2 to be null` |
| Temper stopping at three | A spike's number capped at 3 | promise 12 | `temper: expected 3 to be 40` |

## For unit 6 (the document) and the integrator

- **Promise 4's proof in 16.2 cannot be laid as written.** A Hone and a Chisel both raise only the next block, so they
  cannot both stand before one Pick. The example reaches three tiers past the top with Read the Grain and a Chisel fired
  twice by Swing Through. It does the same with a Hone fired twice. Suggested words: "Read the Grain, then Swing Through
  before a Chisel (or a Hone): a roots-metal Pick fires three tiers past the top."
- **Promise 19's "A Topple takes the wall off and the next Pick there digs" cannot happen.** Topple throws down walls
  to its left, and nothing stands to the right of the last block. The example shows instead that a prop moves the face
  past the wall, and the new last block digs. Topple freeing a wall's block is shown in promise 18. Suggested words for
  19's proof: "A wall on the Fell's fourth block: a Pick cannot be laid there and no card digs. A prop moves the face
  past it, and a Pick on the fifth block digs."

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Breaks are planted copies of `work.ts`, with one line changed and loaded from a scratch folder | Plant switches in `work.ts`; or wrappers in the test | No plant code in the module, and each break is the real code with one defect. A wrapper cannot make a `next` that reaches left. | Replace `planted()` in `work.test.ts` |
| The Work stops when the fight ends | Work the whole row, as `sim.ts` did | The architect's brief: "Stop when `port.over()`" | Drop the `port.over()` checks in `work.ts`. Digs after the kill then count. |
| `litTier` counts the Fell's front foe as lit | Count only a light that was set down (`lit(c)`) | 2.11: the front foe stands in the splinter's light. Dazzle reads "lit" the same way. | Change `sized` in `work.ts` to read `lit(c, r.data)` |
| A prop's blocks join at the end of its Work | Join at once, so the face moves inside the Work | `sim.ts` `work` | Move the `widen` step into the op |
| Every wall reads the Fold's number, the walls to its left included | Only the walls to its right | `foldMend` has no `at`; section 3 says "every wall"; `sim.ts` `s.fold` | Add `at` to `foldMend` in `types.ts` |
| Two copies at one tier grow one row, and the first copy in the hand not yet laid is the one laid | Keep every copy's row | The brief; the search values each row once | none needed |

## Late notes

As `late-notes.md` stood at my last read, it held LN1 to LN24.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The run's shape. The Work holds no act structure. |
| LN2 | taken | The turn is one row fired left to right, where order changes the numbers (promise 1). There is no budget. |
| LN3 | taken | No block asks for a kind. `rowProblem` reads only width, free blocks and order. |
| LN4 | taken | Dig (the face), build (built things keep their block), craft (the tier ladder) and the dark (lit foes) are all in the Work. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | I added no player-visible name. The row's words are "Work", "card #N" and "block N". |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Width is the only cost; built things keep their slots; tiers from the left multiply. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier carries the title or the hook. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (3) Built things keep their blocks; (5) light is spent as a block, and `lampFree` is the arm that frees it. |
| LN15 | not mine | A style draft. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is worked round by hand. The Work talks to the fight only through the port. |
| LN18 | not mine | T6. |
| LN19 | taken | The course's rules as the base. |
| LN20 | taken | (7) The ladder's last step is a jump: tested as a steeper ratio than every step before it. |
| LN21 | taken | Each choice above says how to overrule it. |
| LN22 | not mine | G1 and G3's painting. |
| LN23 | taken | The fork switches the Work reads are built and tested: `wallFlat` keeps, leaves and open; `lampFree`; `litTier`; `spikeWidth`; `lodeHeard`. (4) and (5) are unit 6's. |
| LN24 | taken | Built on the contract as it stands. None of my examples waits on X4b. A pail's stone goes through `port.stone`. |

## Done

- Wrote the bodies of `tiers.ts`, `row.ts` and `work.ts`, the fake port, and 41 tests.
- Made the four breaks the brief names. Each is caught by its promise, and I checked each failure message.
- `tsc -p games/delve` is clean. `promises.test.ts` finds every promise of mine. Promises 6, 13, 14, 16, 20, 21 and 23
  wait on unit 2's tests.

## Open, worst first

1. Fork `won-fight` reads digs on the winning turn. The module stops the Work at the win, and `sim.ts` did not. The
   fork's first reading will differ from section 13's for that reason alone.
2. Temper raises only the edges to its right, where `sim.ts` raised every edge. Spike readings for the Edge deck may
   move.
3. The proofs of promises 4 and 19 in 16.2 need new words (above). That is unit 6's path.
