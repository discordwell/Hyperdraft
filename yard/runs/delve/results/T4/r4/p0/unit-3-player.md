# T4 r4 p0 unit-3-player: the leaf and the turn search

Lane `yard-trunk-lanes/gameplay` at `28e5cf211` plus the contract and the units' uncommitted work. My paths:
`yard/games/delve/mechanics/course/value.ts`, `row.ts`; `test/value.test.ts`, `test/row.test.ts`. I changed
`value.ts` and `value.test.ts`. `row.ts` and `row.test.ts` are unchanged. Nothing is committed.

## What I built

`value.ts` (synthesis 16.0 item 8, 6.1's round 5 and round 6 rows; LN89, LN90, LN92 (5)). `courseValue(es, c, oreShare,
leaf)` keeps its signature. `Leaf` has one field for each term, so a break plants a leaf with one term off:

| Field | Size | What it prices |
|---|---|---|
| `standCap` | `STAND_CAP` 0.5 | Round 3's mend, unchanged. |
| `driveTerm` | `DRIVE_TERM` 0.25 | Round 4's term, now on the Cairns standing: `rise(fedCount(c, data, "cairn"))` sizes, times the Works left, the deck's share of Drive Homes and M. |
| `foldTerm` | `FOLD_TERM` 0.25 | Round 5's probe term. While a Fold is still in the deck, the walls of its kind standing are worth what they add once it stands: each wall's mend, plus the Fold's step (`foldSteps` times its M) on every wall and on the Fold. It is read over the Works left, at the share of turns the deck draws a Fold. |
| `temperTerm` | `TEMPER_TERM` 1 (the probe's `4 * routeTerm`) | Round 5's probe term. A Temper standing is worth the lift of a three-edge worked row on the edges a Work lays (at most two), at the share of turns the deck draws a worked edge (`isWorked`, with core's `starterTier`). It is nothing when the deck has no worked edge. |
| `waveTerm` | `WAVE_TERM` 1 | Round 6's term (`T3R6_WAVETERM=1`). Each written wave still to come (`came` 0) counts as its foes already in the room: 0.6 a point of health and 4 a foe. A slot that a flag keeps out is not counted. It is subtracted from the ore paid, outside the cap. |
| `roadBonus` | `ROAD_BONUS` 15 a road | Round 6's term (`T3R6_ROADBONUS=15`), outside the cap. A Cairn or a drystone wall on the course is worth 15, and a Fold or a Temper standing is worth 30. A thing is paid only while its road's other half is in the deck: a Cairn while the deck holds a Drive Home, a wall while it holds a Fold, a Fold while it holds a wall, a Temper while it holds a worked edge (finding 7; LN90). |
| `cairnPlace` | `CAIRN_PLACE` 1 | New, for LN89. A thing standing that raises the cards after it (a Cairn, a Hone) is paid again outside the cap, for the tier it gives the blocks it reaches in one Work. It reads no foe's health, so a hit never lowers it. |

Rewritten against the rules as `work.ts` now builds them:

- The Fold standing. The largest Fold on the course that is not flat counts, once. Every wall standing, the Fold among
  them, strikes for its whole mend plus the Fold's step, and the extra mend is priced as guard. Round 5's probe priced
  only the step. I followed `work.ts`'s `wallFires`.
- Temper's own op yields nothing a Work, as in the probe, because its worth is its term. One that keeps its block still
  pays for the block.
- `hitStanding`, `tier`, `twice` and the light are unchanged. A thing's reach reads its own `at` and `width`, so a thing
  beside the course reaches nothing.

## LN89, and why `row.ts` is unchanged

LN89's position passes on every leaf: two Cairns and a Drive Home in hand with three blocks free, on the Great Tor and
on six fixture fights. The search's seeds and `grow` do not cut the row, and the beam of 10 reaches it. The miss is the
leaf's, the case the referee's finding 4 quotes ("Drive Home on the fourth block and a Cairn on the fifth"):

- Two Cairns stand, and Drive Home and a Cairn are in hand. Drive Home fells the front foe from either block.
- Both rows hit the same, and inside the cap the leaf pays a Cairn on the last block what it pays one a block earlier.
- The search took the first of two equal rows: Drive Home, then the Cairn.
- With `cairnPlace` the row is Cairn, then Drive Home. The probe gave this result on the fixture's two wolves, the eels,
  the caves and the Old Country.

## Examples (`value.test.ts`, 41 tests, under 1 s)

Each example is a function of the leaf, and each break plants a `Leaf` or a copy of `value.ts`.

- **Kept:** the basics, the mend (the read's trace, a row that never falls when a hit is added, the twenty-fight grid)
  and its break with no cap. The two spike examples use Struck Lode, since Temper no longer grows.
- **The cairn road**, on the fixture's Great Tor with a Cairn and a wall standing:
  - with a Drive Home in the deck, the player builds a second Cairn;
  - it does not when two Chisels end the fight (the Tor at 20);
  - with a Brace in Drive Home's place it lays two hits;
  - with a Lampstone in hand in the Cairn's place it lays two hits.
- **The term's three parts**, read as the value the term adds with no cap:
  - two Cairns pay three times one, and a wall or a Lampstone beside the course adds nothing;
  - nine Braces more pay less;
  - the Tor at 40 pays less.
  - Each part has its planted break: the count of every thing built, the share read as whole, and six Works whatever is
    left. A copy with its line put back passes.
- **LN89**: Cairn, Cairn, Drive Home, and the second case above.
- **The mason** (16.0 item 8; round 6; finding 7):
  - a Fold in the deck and a wall standing: the player builds a second wall, and not when the Chisel and the Pick end
    the fight (the Tor at 13);
  - the Lamp-eaters on the first Work, mason deck at lake-iron, dev seed 1000017, with the Fold, two walls, a Cairn, a
    Mattock, a Pick, Drive Home and Swing Through in hand: the row lays the Fold and a wall to its right. Round 5's
    leaf lays neither;
  - finding 7: the Lamp-eaters with no Fold in the deck: no wall.
- **The smith** (16.0 item 8):
  - Temper beside the course, two worked edges and a wall in hand on two free blocks: the player lays the two edges;
  - Temper in hand with no worked edge in the deck: it is not set;
  - its pair: worked edges in the deck but none in hand: Temper is set first.
- **The wave** (round 6): Out of the Lake on Hard, the starter at bluesilver, the last eel at 6 health behind a wall of
  60, with a Pick and Read the Grain in hand. The player fells the eel, and the wave comes in (`came` 1).
- **Breaks**, each a test titled `break: ... caught by ...`:
  - the leaf blind to Drive Home's count (no term, no Cairn road term), caught by the second Cairn not built;
  - blind to where a Cairn stands (`cairnPlace` 0), caught by LN89's second case;
  - blind to the Fold's count (no Fold term, no mason road term), caught by the second wall and by the Fold left in hand
    at the Lamp-eaters;
  - the probe's road term paid for walls no Fold reads, caught by finding 7's walls;
  - blind to Temper beside the course (no Temper term, no smith road term), caught by Temper left in hand;
  - Temper paid whatever the deck holds, caught by Temper set with no worked edge;
  - blind to the wave (`waveTerm` 0), caught by the eel left standing.

## Checked

- `npx tsc -p games/delve --noEmit`: no error in my files.
- `npx vitest run --project game --maxWorkers=2 games/delve/test/value.test.ts`: 41 passed. `row.test.ts`: 12
  passed.
- The game's fast suite, with the siblings' files as they stood at 22:00: 490 passed and 1 failed. The failure is
  `course.test`'s promise 27, LN94's change, which is in flight in unit `course`. The log is `suite-2.txt` in my
  scratch.
- No stall. The new leaf plays every pack fight to an end: four road decks (mason, cairn, smith, Light the Room) at
  bluesilver, on Hard, dev seeds 1000101 and 1000102, one process. No fight ran past 25 Works (scratch `stall.ts`).
  This is a sanity read and not a measure.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `roadBonus` is a record by road | One number | A break blinds one road (the mason's, the smith's, the cairn's) and leaves the others | One number in `Leaf` |
| The road term pays a scaler too only while its kind is in the deck (a Fold needs a wall, a Temper a worked edge) | The probe's 30 for every Fold or Temper standing | Item 8's third example: with 30 for any Temper, the player sets one that can never lift | Drop the `deckHolds` on the scaler lines |
| A place term for things that raise the cards after them, outside the cap, at one Work's price | Leave LN89 to the cap; mend `row.ts` | LN89's second case: the leaf without it lays Drive Home before the Cairn on the fixture's pack, eels, caves and Old Country. Priced at one Work, it reads no foe health, and the twenty-fight grid holds | `CAIRN_PLACE` 0 |
| The standing Fold strikes, in the leaf, for every wall's whole mend plus its step | Round 5's probe: the step alone | `work.ts`'s `wallFires`; the leaf is sized from the rules | `foldYield` |
| The Fold term's step uses the Fold's M at its tier | The probe's 4 (round 4's `per`) | The contract's `foldMend` has no `per`; the rule is M | `foldYield` and the Fold term |
| The term's three parts are read as value, not as the player's row | Pilot positions, as round 3 wrote them | On every Tor position, the term alone at a quarter never decides the second or third Cairn. The road term decides it (scratch `term.ts`) | Write pilot positions with the road term off |
| The weight example ("the term is paid at a quarter") is dropped | Keep it | The road term now decides those positions, and the weight is a size A2 fits | Restore it on a leaf with the road term off |
| The wave term counts waves not yet come (`came` 0) | Also an elite's last wave that returns (rule 182) | The probe's reading. The pack has no wave that returns | `wavesToCome` |
| Temper's term lifts as a row of three worked edges, whatever the deck holds | Cap the row at the deck's worked edges | The probe's sizes, which 13.15 was read with; A2 fits the leaf | `WORKED_A_ROW` |

## Carried and dropped

- **Carried from T4 round 3:** `STAND_CAP` and every mend example and break; `DRIVE_TERM` at a quarter; the `Leaf`
  parameter; `orePrice`, `orePaid` and the leaf's sizing from the rules; the basics.
- **Changed:** the term counts Cairns, not every thing standing; its pilot examples stand on a Cairn; the spike
  examples use Struck Lode.
- **Dropped:** round 4's count examples (walls counted), and the weight example (above).

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. LN94 was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The run's shape. |
| LN2 | taken | The leaf prices the course's own turn: a row, what stands, and where. |
| LN3 | taken | No term completes a typed list. A road counts a kind standing. |
| LN4 | not mine | The theme. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name added. The comments use names that exist. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's; LN48 withdrew part of it. |
| LN10 | taken | Built things are priced by what they yield past the leaf, less the blocks they hold. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key carries a word of the title. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's built things and forge. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built behind the contract's `value`. No gap in the harness held me up. |
| LN18 | not mine | T6's third round. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's revise round. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | not mine | The forks' arms are the architect's and unit `forks`'s. |
| LN24 | taken | No member the contract lacks. Nothing is worked round. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | `value` is the contract's member, with no stand-in. |
| LN27 | not mine | T5 round 2. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | The first minute's lines are the integrator's to read and T5's to hold. The leaf moves them (left). |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | No string a player reads is in my paths. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's reading of the owner's runs. |
| LN43 | not mine | A2's. |
| LN44 | taken | The leaf plans all three roads, so each is read with a player that builds it. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | not mine | Names and the look. |
| LN49 | taken | My open items carry `ask` and `band`. |
| LN50 | not mine | T3's starter. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's. |
| LN53 | not mine | The light's rule; the leaf prices a light as before. |
| LN54 | not mine | A4's. |
| LN55 | taken in part | No fight under the new leaf ran without end on my sanity read. The fix at the cause is A1's. |
| LN56 | taken | The leaf is the planning player's, read with its terms, not the shipped expert's. |
| LN57 | not mine | `scales`, unit `course`. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3 round 4's fence. |
| LN63 | not mine | A3's. |
| LN64 | taken | The mend and the term stand, with their examples. The term reads Cairns. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | not mine | Unit `pack`. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | not mine | The harness's check (ask `LN70-holder`). |
| LN71 | taken | The leaf prices the mason's and Temper's roads by round 5's terms. |
| LN72 | not mine | As LN84 changes it, unit `pack` and T5. |
| LN73 | taken | Three roads are priced. No fourth. |
| LN74 | not mine | Temper's `temperSet` is the Work's and the fork's. The leaf forbids no first-Work kill. |
| LN75 | not mine | Promise 34, unit `pack`. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | The starter, T5's. |
| LN78 | not mine | Light the Room's retune is T5's. The leaf prices it beside the course as it stands. |
| LN79 | not mine | T5's measure. |
| LN80 | not mine | Unit `pack`. |
| LN81 | not mine | T5's measure. |
| LN82 | not mine | As LN78. |
| LN83 | not mine | T5's. |
| LN84 | not mine | Promise 34 and the whole runs, units `pack` and `forks`. |
| LN85 | not mine | Retunes are T5's. |
| LN86 | taken | Each term is held by an example with a cause: the tie under the cap (LN89), walls paid without a Fold (finding 7), and the eel its fall brings in (the wave). |
| LN87 | not mine | Light the Room's block, units `work` and `course`. |
| LN88 | not mine | The block rule is the architect's. The leaf prices Light the Room beside the course. |
| LN89 | taken | Two examples. The stated row (Cairn, Cairn, Drive Home) passes, and the second case is mended by `cairnPlace` with its break. The miss was the leaf's, not the search's. |
| LN90 | taken | The place term and the finding-7 rule. The road term no longer pays for Cairns or walls that nothing counts. The cairn road's whole-run numbers are to be read again on this leaf (left). |
| LN91 | not mine | As LN87. |
| LN92 | taken | Its (5) is LN89's example. Its (1) to (4) are the other units'. |
| LN93 | not mine | T5's play rounds. |
| LN94 | not mine | `firstMoveShown` in `content/index.ts` (unit `pack`), `course.test`'s unlit case (unit `course`), and the plan's `scalesSaid` (the contract, the integrator's). Added after I started. |

## Asks filed

None.

## Done

- The leaf for the three roads, the wave and the Cairn's place in `value.ts`, each term a `Leaf` field.
- Examples by behaviour on positions, with a break for each term, in `value.test.ts`.
- LN89 traced to the leaf. `row.ts` needed no mend.

## Open, worst first

None of my own.

## Not done

- The first minute's two lines (LN30, LN65) were not read again with this leaf. The road term, the place term and
  the wave term all act on the meadow, and the order line is judged by the leaf's own value, so it can move. The
  integrator reads `first-minute.soak.test.ts`.
- No whole run was read with this leaf. Round 6's numbers (13.15) were read with the probe's terms, and this leaf
  differs from them in four places: the road term needs the road's other half, the Fold term uses M, there is a place
  term, and the standing Fold strikes for its whole mend. T5 and A2 read the forks on it. The cairn road's miss
  (finding 4's 15.8%) is not re-read either (LN90).
- The terms' sizes (15, 1, a quarter) are the probe's hand-picked sizes. A2 fits the leaf.
