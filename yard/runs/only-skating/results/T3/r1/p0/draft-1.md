# T3 r1 p0 draft-1: the line

The mechanic is `docs/yard/only-skating/mechanic/draft-1.md` in the gameplay lane
(`yard-trunk-lanes/only-skating/gameplay`), not committed (the stage's end commits). Its simulation is in this seat's
scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0 --seat draft-1`): `sim.mjs`,
`jobs.mjs`, `probe.mjs`, `example-page.mjs`, `runall.sh`, results in `out-dev/`, `out-confirm/`, `out-forks/`, the
first pass kept in `run1/`. Every job ran as one process under one slot of the worker lock (`lease.ts`). No code, test
or harness path was written.

## The design in five lines

- Every trick goes into one open line: points add up, and spin adds up in half turns this turn only.
- The turn's end is one choice: land the line on a foe (points × (1 + half turns ÷ 2)) or keep rolling with it through
  the foes' turn. While rolling, a hit past her Lead is a fall: the line is lost and costs skin.
- Four half turns is the 720 (the owner's, built as given): ×3, and if she owes the dark gods, one debt is let go with
  the owner's line.
- The gods offer one gift an act. It opens a crack; at her next fall or the act's boss, a Bailiff comes, takes the gift
  back and hooks her for the fight. A 720 sends him off and she keeps it.
- What is scarce in a turn: Push, each one a trick for the line or the Lead that keeps it rolling.

## The gate, part by part (`yard/harness/graph.ts`, T3)

1. **The module's contract fits (6.1; X4-contract.md).** The page's section 16 lists both modules' members against
   the contract: `line` (defining: `writes`, `endTurn` with `menu`/`problem`/`name`/`forecast`/`search.seeds`/`grow`,
   `hooks`, `beforeBlock`, `canPlay`, `cardOp`, `enemyOp`, `hitWords`, `intentHidden`, `progress` that never falls,
   `value`, `scales`, `cardText`) and `debt` (risk: `writes`, `run`, `hub`, `hooks`, `draw`, `cardOp`, `enemyOp`,
   `value`, `coming`). One gap: no member or exported verb lets a module add Push, which the gift Speed needs; T4
   builds a `push` member beside `draw` or files the ask (section 15). The other four gifts need nothing new.
2. **Three or more growth systems (L9).** Section 7: four that multiply (the deck, fixing the board, board parts, the
   gods' gifts), because a landing is points × spin and each system raises the tricks a turn, the points a trick or
   the spin. Four routes, each with its scaler and what the player arranges.
3. **The risk module writes none of the defining module's state (L62).** Sections 5 and 16: `debt` writes `["debt"]`;
   it reads `line`'s public falls at its turn start and hears `seven20` at the turn's end; its bill lands through a
   Bailiff's hits, which meet `line`'s `beforeBlock` as any hit does. Air and Grip are read by `line`, never written
   by `debt`.

## The task's list, and where each is

| Asked | Where |
|---|---|
| What is scarce in a turn, in a sentence | section 3 |
| Engine size from the research's account | section 15 (K1 to K12) |
| A whole example fight, turn by turn | section 14 (the Huntsman; the sim replays it exactly) |
| Three or more growth systems that multiply; routes, scalers, what feeds them, the height of each | section 7 |
| The copy checks, a line each | section 17 (every row of the research's section 7, and the five earlier yard turns) |
| Hidden intent only with an answer | section 12 (the Mummers' masks; a grab shows them) |
| The built things of a fight; what is made from what was found | section 9 (spots and features), section 8 (board parts named for their places) |
| The map's stops, rows, widths, spacing; a harder fight pays more | section 13 |
| Counts: what raises, spends, does; the sentence; one job each | section 4 |
| The safe wait costs more the longer it is held | section 11 |
| Core mechanics, their makers of different shapes, payers, multipliers, converters, cash-ins | section 8 |
| The sim, three players, the five readings, scalers three ways | section 18 |

## The simulation's numbers

Searching player unless named; confirm seeds 100000 to 100299 (300 whole runs a cell); dev seeds 0 to 199 for forks.

- **Players** (same seeds, maps, fights): random 0.0%; greedy 2.7% refusing the gods, 11.3% taking what fits;
  searching 27.0% [22.3, 32.3] and 50.3% [44.7, 56.0]. It spends its Push: 0.2% of turns end with a plain play left
  (5,205 turns); four plain-play probes pass.
- **1. The 720 that lets a debt go:** the smart player lets one go in 77.3% of runs, first in Act 1 / 2 / 3 for 28 /
  186 / 18 runs; 720s a run by act 0.9 / 4.4 / 4.6. By route: Big Spin 13.3 a run, the Long Line 0.02.
- **2. The power taken:** smart takes it in 63.0% of runs and wins 65.6% of those (24.3% of the rest); always 53.3%;
  never 27.0%. Paired against never: always helps 127 runs and hurts 115.
- **3. What a debt costs:** the gift for the act unless a 720 keeps it, and 4.7 to 12.6 skin a landing; taking every
  offer loses 35% of runs in Act 1 against 6% refusing. A gift held free all run wins 46% (Grip) to 89% (Nerve).
- **4. Cruise and the starter:** after a route is online, at most 38.9% of normal fights cost 2 skin or less and bosses
  still cost 15 to 37 skin: no cruise. Grinds, flips and gifts read nothing from the starter; its one 180 gives 15% to
  21% of the spin a deck lands.
- **5. Parties:** 9 of 20 fights, 8 of 15 parties and 2 of 3 bosses ask a different play than a fight of the same
  numbers with no want; 7 parties move only numbers (open item 2).
- **Scalers three ways:** each route's payoff reads 2.6 to 7.5 times as high with its partners as among random cards.
- **Forks:** a debt paid once to an outskatable Bailiff made taking everything best (74.0%) and was dropped; with no
  roll the freely drafted player wins 4.5% against 24.0%; with no spin, 5.0%; with spin carried across a roll, 60.5%.

## Late notes (23 rows, as the file stood at the last read)

- LN257 not mine: T0's (the sixth game started); this page is its mechanic.
- LN258 taken: the turn is skating (tricks in a line, spin, landing and falling, spots), in a grim war (section 1, 10).
- LN259 taken: the Levy and the Licensed take coin; the Pay Wagon's strongbox (sections 10, 15 K7).
- LN260 taken: the Greedyguts bite (mend what got through) and grab; the Cook (section 10).
- LN261 taken: the Attendants rope off and polish her line; the lord heaves, polishes and fills the pool (sections 9, 10).
- LN262 taken: gifts given first, cracks paid later at a fall or a boss (section 5); measured (18.3).
- LN263 taken: a 720 lets a debt go (sections 5, 6); measured (18.2).
- LN264 taken: the 720 is four half turns, `seven20: 4` with a dated comment; the gods' line as given (section 6).
- LN265 not mine: a verdict on Games Workshop's possible objection; no rule of the mechanic.
- LN266 taken: the mechanic takes none of Warhammer 40,000's names or designs (section 17).
- LN267 not mine: the style's finish (T6).
- LN268 not mine: no notice on any screen; the mechanic writes none.
- LN269 taken: each party's rule is its trope's want (section 10).
- LN270 taken: the collector is Lord Alabaster throughout; never named otherwise.
- LN271, LN272 not mine: the style candidates (T6).
- LN273 taken: 15 parties, each with its own ask; measured 8 of 15 asking a different play (18.5).
- LN274 taken: the parties as roles and wants, every name the game's own (section 10, 17).
- LN281 not mine: a picture of the knights (T6, T7).
- LN282 not mine: the slice's fixes (T7); the page uses the bible's current names, Gristle the Cook among them.
- LN283 not mine: Act 2 and 3 story faults (A4).
- LN314 not mine: the style's open findings before painting (T7).
- LN315 taken: the five readings over the same fights and seeds, on a searching player first shown to spend its Push
  and play its plain plays (section 18).

## Open

See the page's section 19 for each, with its cause and a mend to try.

1. Cracks are under LN177's floor in the simulated pool (3 cards, no board part paying them); page-only cards reach it.
2. Seven parties' wants move only numbers in the measure: the Levy, the Wrights, the Provosts, the Teeming, the Owing,
   the Mummers, the Unbending.
3. The routes are uneven: Big Spin with the gods 64.0%, Tech 27.7%.
4. Normal fights are short: 2.5 to 2.6 turns.
5. Nerve is the strongest gift (89.3% held free).
6. 720s are common in spin decks (13.3 a run).
7. The starter's 180 gives 15% to 21% of a deck's spin.
8. Speed's Push needs a contract member (T4).

## What was done and what is left

Done: one complete mechanic page; a simulation of it with three players, the five readings of LN315, the three-way
scaler read, four probes, six forks, dev and confirm populations; the page's example replayed by the simulation.
Left: the eight open items above; no asks filed (Speed's member is T4's to build or ask for).
