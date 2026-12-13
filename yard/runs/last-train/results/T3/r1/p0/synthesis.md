# T3 r1 p0, synthesis: the mechanic, decided

The mechanic is `docs/yard/last-train/mechanic/synthesis.md` in the gameplay lane (the folder `pnpm yard stage where T3
--game last-train` prints), uncommitted: the stage's end commits it. It was built from the five drafts, the three
judges and the drafts' simulations, and from one more simulation of the joined rules, kept in this seat's scratch
folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part p0 --seat synthesis`): draft-2's `sim.mjs` and
`modes.mjs` with switches, the `out-*` files, and `lease.mjs` (each job held one slot of the worker lock). Notes:
`run/notes/T3-r1p0-synthesis.md`.

## The mechanic in six lines

- Draw five. The train runs: each coupled car fires from flatcar 1 to the last. Then the hand is played with three
  energy.
- A card is played, or laid on a free flatcar the player picks, for the same cost (at least 1). At the whistle it
  couples on and fires once. It is out of the draw for the fight.
- Heat stays between turns. Cars and cards make it and spend it.
- The overload is the highball: 2 energy at the whistle runs the whole train again and clears Drag. The risk module
  `ash` puts one Cinder for every car that ran onto the next hand.
- Foes lay Drag from ahead, knock named cars loose from alongside (Block is the answer), and board cars.
- Growth: the deck, tiers, the train's length, fittings. Routes: Firebox, the Works, the Dining Car, Ash.

No owner's word or number was moved. His eight cards keep his words as their coupled faces (LN216, LN217).

## The gate, part by part

The gate's words are the T3 row of `yard/harness/graph.ts`. No check is registered; this is what the session reads.

| Part of the gate | What was done | Where in the document |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | `train` (defining, `secondWay: false`) mapped member by member: `init`, `run`, the run after the draw, `hooks.turnEnd`, `endTurn` (payload, `menu`, `problem`, `name`, `read`, `forecast`, `search.seeds`, `search.grow` in every order), `canPlay`, `beforeBlock`, `enemyOp`, `cardOp`, `hitWords`, `intentHidden`, `standing`, `value`, `cardText`, `scales`, `counts`, `observe`. `progress` is not stated. Core needs four S changes, all filed as asks before this seat; no M change. Two points T4 checks first are named | sections 6.1, 6.3, 6.4 |
| Three or more growth systems (L9) | Four: the deck, tiers, the train's length, fittings; how they multiply; the length's part measured at the bosses on the joined rules | section 7 |
| The risk module writes none of the defining module's state (L62) | `ash` keeps only what it owes, hears the train's `highball` event at the turn's end, bills at the next turn's start through the chassis (junk on the draw pile, an exhaust, a loss of health); its `writes` is `["ash"]`; T4's test is promise 11 | sections 5, 6.2, 12.2 |

The task's other parts: the routes, each scaler with what the player arranges (8.1); the example fight as decided (9);
what T4 builds first (12.7) and the test for each promise (12.2); the plan as its own section (12): promises, forks,
growth systems, archetypes, the risk resource, every count with its sentence and claims (12.4), the core mechanics by
their counts (12.1), what a check counts (12.5), `scalesSaid` (12.6).

## What was taken from each draft, and dropped

The document's section 2 has the table. In short:

- **draft-2 is the base**: its turn, the picked flatcar in the end-turn payload, the highball as a payload flag, `ash`.
  Dropped from it: Hold on each car, three cards that paid for the train filling, a starter's coupled face at half
  its Play, the hook's loss for the run.
- **draft-1**: foes' acts as states, the one-send rule, coupling at a cost of at least 1, the Auditor and the
  Turntable, its three measures read again. Dropped: the nearest free carriage, a Coal Shovel in the starter, ten
  counts.
- **draft-4**: a card fires once as it couples (moved into the whistle), a partnerless card runs for a third of its
  Play, Firebox's reading of the car ahead, Ram. Dropped: fitted cars as a rule (kept as a rare fitting family, the
  Berths), the red line, the locomotive's free Heat, the mid-turn `couple` action.
- **draft-3**: a hit car is knocked loose if any passes Block, the `scales` statement. Dropped: one boiler for train
  and hand, the mark in the payload.
- **draft-codex**: a replay never issues a replay, the Town building on a state, cash-ins that spend their stock.
  Dropped: the mid-turn install, the cab Whistle, Bearing Wear, fifteen counts.

## Where the judges disagreed, and the decision

| Question | Decided | Why | To overrule |
|---|---|---|---|
| The base (rows and buildable: draft-2; bold: draft-4) | draft-2's turn with draft-4's first fire at coupling | two judges; the contract fit; the joined simulation | the document's decision 1 and 2 |
| The overload (highball against the red line) | the highball | chosen and paid for by the player; the red line fired by itself in decks with no Heat card | fork F2 |
| Cars that start coupled (bold: keep; the others: drop) | not a rule; one rare fitting family | draft-4 measured 43% of later turns differing from doing nothing; a Berth a boss kept 81% | fork F3 |
| A hit on a car (Hold; knocked loose past Block; Block does not stop it) | knocked loose if any passes Block | one count fewer; Block stays the answer always held | fork F4 |
| The hook's loss (for the run against for the fight) | for the fight | what the hook takes is mostly bait, so a loss for the run is a free removal | fork F6 |
| The cab Whistle (rows: take; the others: drop) | dropped | the highball is the answer always held | none needed |

## What the joined simulation found

Dev seeds, draft-2's placeholder foes, the searching player unless named. Section 13 of the document has the tables.

- **The first fire at coupling takes the train's filling out of the growth reading.** In the harness's shape (late
  turns over the starter's early turns, the line read from `targets.ts` at run time) the starter alone reads 2.08 under
  draft-2's rules and 1.14 with the first fire, which does not clear the line.
- **Draft-2's front-loaded Act 1 came from its starters.** With a starter's coupled face at a third of its Play, the
  share of Act 1 fights the train plays by itself falls from 21.3% to 1.7%. On the joined rules it is 9.6%, 4.0% and
  4.8% by act.
- **LN280's four numbers, strictly**: payback by turn 2 for six of the owner's eight and turn 3 for the other two;
  the train plays 38 of 592 fights, first in Act 1 for 20 of 40 runs; after it the best play differs from doing nothing
  on 86.7% of 75 turns; every flatcar against half wins the Act 2 boss 81.3% against 31.3% and the Act 3 boss 43.8%
  against 12.5%.
- **Players**: the searching player loses about half the greedy one's health in every act and alone wins runs.
- **598 fights, none at the turn cap.**
- **Three things it found wrong** are the first three open items below.

## Asks

None filed by this seat. The design waits on asks already open: `T3-run-after-draw`, `T3-drawn-this-turn`,
`T2-herd-count`, `T2-trouble-mark` (to the harness), `T3-act3-marks` (to the words lane). `T3-lose-for-run` is now
needed only by fork F6's other arm. The words lane's `T1-train-growth-reading` (to the harness) asks how the growth
checks read an installed act; section 13.1 is evidence for it.

## Late notes

Read at the start, at each append to the notes and before finishing: 23 rows, LN209 to LN225 and LN275 to LN280. None
was added while this seat worked. Each is in the result.

## Done

One mechanic document with its contract, growth systems, routes, example fight, plan section and forks; a simulation
of the joined rules on dev seeds; the names check on the document (`belongs.py check`, exit 0); this report.

## Open, worst first

1. In the joined sample, three of four routes' payoffs clear the growth line with no partner, and three random cards
   clear it in 11 of 24 hands. The document's four card rules are the mend and are not yet simulated.
2. The train that plays itself does not rise by act and never reached an Act 3 hard fight or boss (LN223). Fork F3.
3. Waiting is cheap in Acts 1 and 2: the waiter wins Act 1 at 6.7 health against 4.4 (LN180). One theory was tested
   and was wrong.
4. Knocking a car loose past Block is unmeasured on these rules: the simulation plays Hold 10. Fork F4.
5. Stacking deck manipulation is unmeasured on these rules (L26). Fork F7.
6. Dining Car as the owner worded it is 1 energy every turn. Built so; fork F5 measures it.
7. Four asks of core are open.
8. A Berth takes a card out of the draw pile at a fight's start, which the contract's `init` may refuse.

## Not done

- Confirm seeds were not run for the joined rules.
- The document's card rules, the knocked-loose rule, the Town's build on a state and the Berth as a choice are not in
  the simulation.
- No draft's simulation was run again as its seat ran it.
