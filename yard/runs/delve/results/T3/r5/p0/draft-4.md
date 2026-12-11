# T3 r5 p0 draft-4: three stacks, each route counts its own kind

The draft is `docs/yard/delve/mechanic/draft-4.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), not committed.
It replaces round 1's draft-4 (*Ground*) at that path. No other file in the lane was changed. The simulation is a
patched copy of the lane's `yard/` in my scratch folder: `pnpm yard stage scratch T3 --game delve --round r5 --part p0
--seat draft-4` prints it. Its scripts are in `probe/` and its runs in `out/`.

## The design, in four lines

Every rule of the course stands (LN48, LN50, LN71). Three scalers change what they count, and each counts one kind of
card that holds a block. No two count the same kind, and the starter holds one of each:

- **Drive Home** counts the Cairns standing: M × (1 + n(n+1)/2).
- **Raise the Fold** counts the drystone walls standing, while a Fold stands. Every wall mends and strikes 32 × d(d−1)/2
  more. The first drystone wall pays nothing.
- **Temper** counts the Chisels laid to its right this Work. The edges to its right fire 3 × c(c+1)/2 tiers higher.

Turns add nothing to any of them. Keld's opening choice offers the three routes' seeds: a Cairn; a Raise the Fold with
a Drystone Wall; a Temper with a Chisel. Light the Room and Struck Lode stand as they are (LN71).

## What it measured

All runs are of the strong player on Hard, 200 confirm runs an arm, with the forge raising the wall early (12.1).

| Deck | As built | Draft-4 | Drive Home's share in the deck's wins, as built then draft-4 |
|---|---|---|---|
| The bare starter | 60.5% | **14.0%** | 63% then 49% |
| The cairn stack | 69.5% | **73.5%** | 65% then 62% |
| The mason | 47.5% | **17.0%** | 44% then **22%** (mason 58%) |
| Temper | 62.0% | **22.0%** | 51% then **17%** (edges 83%) |
| Drive Home never laid, Temper / mason | | 7.0% / 2.5% (11.0% with the paying Fold) | 0 |

The routes measure (`pnpm discover:routes`, tool seed 1) reads:

- Drive Home: arranged (alone 1.81, filler 1.58, Cairns 15.05).
- Raise the Fold: arranged, at the line (alone 1.18, filler 2.27, walls 25.23).
- Temper: dead (no partner found).
- Light the Room and Struck Lode: self-starting.

**Two separate arranged routes**, where round 4 read one.

A random, a greedy and a searching player (beam 10, and beam 60) played the 20 fights × 2 seeds with each scaler alone,
with partners and among filler (12.5):

- Random play wins 0 to 5%.
- The greedy and beam-10 players pick identical rows, because a turn is one action.
- With partners, each scaler's share rises over its filler share: Drive Home 55% against 27%, the Fold 41% against 13%.

## The gate, part by part (`yard/harness/graph.ts`, T3; judged by hand)

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (`docs/yard/harness/X4-contract.md`) | Each count is the course's own state, read in `work`, priced in `value` and stated in `scales` in the module's words. No new contract member is needed. The module's own `check` must allow a spike whose number comes from a count of a kind | draft 11, 3.5 |
| Three or more growth systems | Five: length, the ladder, the row, the three stacks, keepsakes and the house. Four multiply inside one Work, and the doc works one product for each route | draft 5 |
| The risk module writes none of the defining module's state | Unchanged; no line of `noise` is touched | draft 11 |

The brief's own list:

| The brief asks for | Where |
|---|---|
| What is scarce, in one sentence | 1 |
| Engine size | 11: S on the course's M units |
| A whole example fight, turn by turn (the Mason, won on turn 4) | 6 |
| Three or more multiplying systems with routes, scalers and what feeds them | 3, 5 |
| No route reaching its height alone or among any cards | 3.5 and 12.4: measured, with Temper dead and the two as-built spikes self-starting |
| The copy checks | 10 |
| Hidden intent and its answer (B5.23-hidden) | 9 |
| The built things of a fight, and what is made from what was found | 7 |
| The map: stop kinds, rows, widths, spacing; a harder fight paying more | 8 |
| The simulation, with populations, three players, and the scalers read three ways | 12 |

## Carried from round 4, dropped, and why (the doc's 13)

- **Carried.** Every course rule, the noise, the light, the draw, the first hand, the foes' sizes, Drive Home being no
  edge, and the leaf's Drive Home term (now reading Cairns).
- **Dropped.**
  - Drive Home counting every thing standing: every route fed it.
  - Temper and the Fold growing one a Work: LN44 names this fault.
- **Changed.** The opening choice: it is now the routes' seeds.

## Rows and lines this stage carries

| Row | How it is held |
|---|---|
| L13-story, L13-style | The story's names and built things are used and none is added. The look is untouched |
| L17 | One defining mechanic, `course`, with its rules as they stand |
| L5, L80 | No reading was repeated; no reference number is used as a line |
| L21, B1.4-risk-relics | Not addressed: no relic was changed. The noise is the risk resource; open for A3 |
| L25 | Three archetype routes with distinct partners |
| L26 | Not addressed: deck manipulation is untouched |
| L27, L28 | Not addressed: no status was changed |
| L42 | Unchanged: death ends the run |
| L75 | No clock. Temper's and the Fold's counts no longer rise with the Works |
| L76 | Section 8: fighting every foe is a full way through with no bonus |
| L133, P1 | Each route keeps a large upside with its own cost in blocks; no cap is added |
| P17 | This report ends with what was done and what is open, and offers no follow-up automation |
| B5.14-office | Section 8: the house's three services are timed stops, offered the same way in every act |
| LN4 | Build (Cairns and walls), craft (Keld turns ore and stone into each route's partner), dig (the seam), surviving the night (the dark, section 9) |
| B5.25-kind | Only the block world's own words are used |

## Late notes (as the file stood at my last read: LN1 to LN71)

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts, unchanged |
| LN2 | taken | The turn is the course's (10) |
| LN3 | taken | Counts of things standing, not typed lists (10) |
| LN4 | taken | Each route's count is a built or made thing (5, 7) |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research |
| LN7 | taken | No name was added |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's, and withdrawn by LN48 |
| LN10 | taken | Built things keep their blocks; each route's count is a kind of built thing |
| LN11 | not mine | T1's |
| LN12 | taken | No identifier carries the title or the hook |
| LN13 | not mine | The story drafts |
| LN14 | taken | Its (3) and (4): built things have their place, and what is made from what was found (7) |
| LN15 | not mine | The style drafts |
| LN16 | not mine | T6's |
| LN17 | taken | Measured with the harness's own tools (routes measure, the strong player) under the worker lock |
| LN18 | not mine | T6's |
| LN19 | not mine | Round 1's split of scarce things; this round is held to the course by LN50 and LN71 |
| LN20 | taken | The base stands |
| LN21 | taken | Nothing waited on anyone; each choice has its alternative (14) |
| LN22 | not mine | G stages |
| LN23 | not mine | T4's forks |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | not mine | T5's first minute; the meadow is unchanged |
| LN28 | taken | The forge after every fight won is kept; the map's shape is given (8) |
| LN29 | not mine | A2's; the forge-list finding goes to it (12.1) |
| LN30 | not mine | A3's |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's |
| LN33 | not mine | T7's |
| LN34 | taken | No screen text is written; the card texts in the draft are meanings for T4 to word |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's |
| LN42 | not mine | A2's |
| LN43 | taken | The bare starter clears Act 1 in 100% of runs; the meadow is not resized |
| LN44 | taken | Three arranged counts, measured; two read arranged by the tool |
| LN45 | taken | Its (3): the vein stop pays more and says so (8). Its (1) and (2) are A4's |
| LN46 | taken | The map's three ways down and the shut rock (8) |
| LN47 | not mine | G1's pictures |
| LN48 | taken | The rules stand; only the scalers changed |
| LN49 | taken | The open items carry `ask` and `band` |
| LN50 | taken | The rules are kept, the world's names are used, and the starter's scaler changed |
| LN51 | taken | The bare starter falls to 14.0%; three drafted decks beat it (73.5%, 22.0%, 17.0%) |
| LN52 | not mine | A2's (LN66); the first hand is left as built |
| LN53 | taken | Hidden intent and its answers are named (9) |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | taken | Measured with the strong player, and the forge-list finding is reported for A2 |
| LN57 | taken | The `scales` words for each new count are stated (11, 3.5) |
| LN58 | taken | The scaler's size was not cut down; its count was changed |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | taken | More than one arranged route: two by the tool |
| LN63 | not mine | A3's; Drive Home was read at seed 1 only (open 4) |
| LN64 | not mine | T4's |
| LN65 | not mine | T5's |
| LN66 | not mine | A2's |
| LN67 | not mine | T4's |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | not mine | The harness's check; this draft is read by the measure it uses (12.4) |
| LN71 | taken | Drive Home's count changed and every route wins whole runs, each with its own share of damage printed. The mason and Temper routes win less than as built (open 1) |

## Decided in my seat

These are in the doc's section 14, each with the switch that undoes it.

- Drive Home counts Cairns with the shape 1 + n(n+1)/2, not (n+1)(n+2)/2.
- The Fold's first drystone wall pays nothing, so the Fold reads arranged. The cost is 17.0% of runs against 34.0%.
- Temper counts Chisels, not Hones and not every edge.
- Light the Room and Struck Lode are left as they stand.
- The opening choice is the routes' seeds.
- The map's shape is 11 rows, widths 3 to 4, and six stop kinds.
- The meadow is not resized.

## Open, worst first

1. **The mason and Temper routes win less than as built.** They win 17.0% and 22.0%, against 47.5% and 62.0% when
   Drive Home rode them. The cairn stack wins 73.5%. A3's pool and the shapes in section 15 of the doc.
2. **Light the Room and Struck Lode still start by themselves** (left by LN71).
3. **Temper reads dead by the routes measure** while it wins runs. Pilot or shortlist; cause not found.
4. **The Fold's filler reading is at the line**, and seeds 1 to 12 were not read.
5. **The forge list moves the strong player's runs more than any rule** (33.5% to 60.5% as built). For A2.
6. **The mason's Act 1 is cleared in 73.5% of runs.**

## Left

- **No code was changed in the lane.** T4 builds the rule from the document: the counts, `scales`, `value` and the
  module's spike check.
- **Open asks to gameplay**, placed at A1 and not this stage's: `T7-variant-titles`, `T7-prop-on-fell`,
  `T7-lamp-words`, `T7-spike-words` (the spike texts change with this rule), `T7-dig-words`, `T7-lamp-place`,
  `T7-forge-one-piece` and `T7-wall-mend-words`.
- **Not run:** the whole-game loop (`pnpm game --game delve`), and the routes measure's whole runs (`--runs 0`).
- **Nothing was committed.**
