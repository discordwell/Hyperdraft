# T3 r1 draft-3: the face

The mechanic is in the gameplay lane at `docs/yard/delve/mechanic/draft-3.md`. The throwaway simulation and its
outputs are beside it in `docs/yard/delve/mechanic/draft-3/`: `sim.py`, `results-dev.json`, `results-confirm.json`,
`example.txt`. Notes: `run/notes/T3-r1p0-draft-3.md`. No code of the game was changed, and nothing was committed.

## The design in one paragraph

What is scarce in a turn is stone come loose. The hand only cuts the face beside Wren, everything that strikes, holds
or lights is made from what came loose this turn, and what is not made crumbles at the turn's end. There is no energy.
The face is a block cross-section four deep and three high. A block can be cut when one of its sides is open. Loose
stone falls into the heap when it is undercut. When the front column is gone, Wren steps in and a riper column comes
in at the back. Makes from the heap: strike (each block lands its worth plus the edge), drystone wall (Block that
stands), whetstone (+1 edge from the next turn), light (the act's job), prop (quiet falls), pack (ore for Keld; the
seam pays when all of it is packed), temper. The risk module is noise: it reads falls, ringing ore and breached
hollows, and bills arrivals at a later turn's start.

## The stage's task, item by item (T3.draft)

| Item | Done | Where (in the mechanic file) |
|---|---|---|
| The scarce thing in one sentence | yes | §1 and the first page |
| Engine size from the research's account | L (the grid row); every part carries its engine-costs §3 row | §10 |
| A whole example fight, turn by turn | the Ridge Stone, 5 turns, from the sim's own trace | §12; `draft-3/example.txt` |
| Three or more growth systems that multiply, one unconditional spike an archetype | bite × (ripeness + edge), plus wall-as-damage and the run's deck, keepsakes, house; archetypes edge, bite, wall; spikes Strop, Deep Drift, Rampart | §8 |
| The research's copy checks, a line each | eight lines: Spire, Four Dollars, play-or-spend, Backpack Hero, the founder's grid and the cube, Puzzle Quest, Deep Rock Galactic's board game, the bench | §11 |
| A place for the story's built things and what is made from what was found | drystone wall, lampstone, pail of daylight, whetstone, prop; Keld's edges, lights, props; the four things raised on the house | §4 |
| Simulated with a random, a greedy and a searching player over the same fights | 20 fights × 20 seeds × 4 players (one-ply added), on the dev pool and again on the confirm pool | §13 |

## The gate (graph.ts T3), part by part, for the by-hand judgment

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits (6.1) | `face` (defining) is written against design-generic A.2: state as plain JSON; init, legal (a cut is a `mech` action with a cell), apply, hooks, won, progress, vocabulary, rules, observe, narrate, features and frameTags are each given; `secondWay` is not declared; the `plan.ts` contents are listed. `mechanic.ts` (X4) does not exist yet, so the fit is on paper. | §9 |
| Three or more growth systems (L9) | Four in the fight (bite, ripeness, edge, wall-as-damage), three in the run (the deck, keepsakes, the house). They multiply: a turn strikes for blocks × (worth + edge). | §8; measured in §13 |
| The risk module writes none of the defining module's state (L62) | `noise` reads the face's public events and writes only its own count and the chassis's arrivals; it bills at a later turn's start and takes nothing dug. The sim keeps the two apart the same way (`Noise` reads `St.ev` and calls `arrive`). | §5, §9; `sim.py` class `Noise` |

## The numbers (dev pool / confirm pool, 400 fights a player each)

| | random | greedy | one-ply | search |
|---|---|---|---|---|
| Won | 36.0% / 35.7% | 78.2% / 78.0% | 94.3% / 95.3% | 98.3% / 98.8% |
| Health lost of 70, median | 70 / 70 | 29.5 / 34 | 22 / 23 | 14 / 14 |
| Growth in elite and boss fights (power, last third over first), median | 2.16 / 2.18 | 1.53 / 1.43 | 2.49 / 2.44 | 2.41 / 2.34 |

- Search against greedy, paired: the search won 81 / 84 fights that greedy lost, greedy won 1 / 1 that the search lost.
- A real choice in a turn: a median of 10 distinct first cuts. Greedy's first cut matched the search's in 22% / 28% of
  turns. The runner-up was within 5% in 17% / 15% of turns.
- The spikes went off. On the Act 1 starter (Act 1's elite and boss, 40 fights an arm), growth rose from 2.46 / 2.30
  to 3.68 / 2.85 (Strop), 3.79 / 3.51 (Deep Drift) and 2.98 / 2.76 (Rampart). The spike line waits on Z2's controls,
  so the report gives the lift and claims no pass.
- Population and players are in §13: the yard's dev and confirm pools (first 20 of each), 70 health a fight, fixed
  decks by act, draft numbers, one process, about 110 s a pool.

## Late notes, as the file stood at my last read (LN1 to LN19)

| Row | | How |
|---|---|---|
| LN1 | taken | The mechanic serves all three acts' fights (§2, §6, §7), made as the harness's T3 seat |
| LN2 | taken | No energy; no card touches an enemy; copy check 1 (§11) |
| LN3 | taken | No typed list, no card kinds, nothing fills across turns; copy check 2 (§11) |
| LN4 | taken | Dig = cut the face; craft = the makes, temper, Keld's forge; build = wall, whetstone, prop, light; survive = wall, light, noise. All in this world's words (§2 to §7) |
| LN5 | not mine | Four Dollars' figures' motion: the first game, the graphics lane |
| LN6 | taken | Read the adopted research and engine costs and cited them; did no new reading |
| LN7 | taken | Every new name was checked against "Belongs to one game". Whetstone is on its Backpack Hero row; the story keeps it as a plain word, and this whetstone has no adjacency (§11, 4) |
| LN8 | taken | The face sits in the story's run layer: the layer's cell is the fight's face, the layer's noise starts the count, the pack feeds Keld (§14). The story is T2's |
| LN9 | taken | The face, blocks and lights are drawn in code; no flame; no picture is generated |
| LN10 | taken | Scarce sentence, engine sizes, example fight, growth and spikes, copy checks, a sim with random, greedy and searching players over twenty fights. The bench is draft-1's seat |
| LN11 | not mine | T1 round 2's confirm unit |
| LN12 | taken | No identifier in the sim or the mechanic carries the title or the hook. The title appears only in prose |
| LN13 | not mine | What a T2 story draft holds |
| LN14 | taken | (3) the built things by name, (4) what is made from what was dug, (5) light spent in every act against that act's dark (§4, §6) |
| LN15 | not mine | T6's style drafts. The face uses the picked print's finish and draws nothing new |
| LN16 | taken | (1) the face is a block world drawn as carved, inked block faces; (4) it fills the row the style left free for T3 (§2) |
| LN17 | taken | Done through the harness's T3 seat; no harness gap stopped it |
| LN18 | not mine | T6's style files |
| LN19 | taken | Draft-3's start: material is scarce; a face of blocks you cut into; what you uncover is what you can make this turn; making takes it. Whole mechanic with its sim. It did not leave its starting point |

## What is open, worst first

1. The expert lays wall on only 15% of its turns, against greedy's 85%. Health is not carried between fights in the
   sim, so racing pays. T5 must measure whether the wall earns its place with health carried over an act.
2. Fight lengths are uneven. The expert wins hallway, elite and boss fights in a median 3, 4 and 6 turns; greedy needs
   7, 10 and 13. Act 2 and Act 3 numbers are draft numbers.
3. The contract (X4, `mechanic.ts`) does not exist yet, so the fit is on paper. The face needs a play with a cell
   target, and today's play control aims only at enemies.
4. These are not simulated: temper, pails of daylight, hidden intents (Act 1's unlit arrivals and Act 3's glare;
   Act 3's light is modelled as 30% less damage), the pieces of the morning, keepsakes, the run layer and the house.
5. The spike line is unset (Z2), so the spikes show a lift and claim no pass.
6. The seam's pay is the planner's weight in the sim. What it pays in the run is A3's. The expert packs the whole seam
   in 7% to 9% of fights.
7. The face's order of cuts adds less than the makes do. One-ply wins 94% to 95% of fights, the search 98% to 99%.
   The cut order is worth 8 points of health lost and 18 points of boss wins.

## What was left undone

- No harness check, test or game code: the stage writes the draft and its sim only.
- The other drafts were not read (blind).
