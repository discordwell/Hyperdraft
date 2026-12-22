# T3 r1 p0 draft-3: What Falls

The mechanic is in `docs/yard/pelagic/mechanic/draft-3.md`, in the gameplay lane. It is one design, written blind.

- **Defining module `scraps`.** Everything that falls feeds somebody. Whatever dies or drifts down lies on the floor
  between the gang and the hunters. A follower that stays back to eat a scrap is Fed +1/+1 for the fight. Every scrap
  the gang leaves, the hunters eat at the start of their turn, and each makes a bite 1 bigger for the fight.
- **What is scarce in a turn (section 1).** Each follower's one action: fight, guard or eat. Mana brings new ones in.
- **Risk module `seen`.** Shine raises Seen. The dark bites Maren for Seen at each of her turns' start, until a
  Searchlight cashes it in or Ink puts it out.
- **The rest is Magic's, in Pelagic's words (LN2003, LN2028).** One source a turn, three colours, followers that stay,
  attackers and guards against shown bites, damage that wears off.

## The gate (graph.ts T3), part by part

1. **The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`).** Done in section 17. Each module's
   members are named with what they do: `scraps` is defining, with `endTurn` payload, seeds and grow, `beforeBlock`,
   `cardOp`, `enemyOp`, `value`, `progress`, `hub`, `run`, `draw`, `init`, `canPlay` and `cardText`; `seen` is risk,
   with `turnStart`, `cardOp`, `intentHidden` and `value`. Every enemy `mech` operation names `scraps`, which has
   `enemyOp`. Every card has words at every tier through `cardText`. Section 17.3 gives the engine size, K1 to K13. No
   core change is needed for the fight built first. One core change is asked for the run (K10, S), and one more only if
   T5 keeps the deck foe (K6, S to M).
2. **Three or more growth systems (L9).** Done in section 10, with four: the gang (cards that lean to the deck's
   colours), practice (a card's tier), keepsakes, and the kit that comes to the whale. Section 10 also shows how they
   multiply. Section 11 gives the four routes and their scalers.
3. **The risk module writes none of the defining module's state (L62).** Done in section 16. `seen` keeps only Seen
   and a Shine flag, with `writes: []`. Its bite lands through `dealHit`, a chassis path.

## The brief's other parts, and where each is

| Part | Section |
|---|---|
| What is scarce, in one sentence | 1 |
| What is Pelagic's own (LN2057 a, B5.16-own-turn) | 2 |
| Engine size from engine-costs.md | 17.3 |
| A whole example fight, turn by turn | 14 (Broadbill, dev seed 1, from the simulation) |
| Growth systems and routes: scaler, what feeds it, how it breaks the game a little, the three readings | 10, 11, 20.3 |
| Copy checks, a line each | 18 |
| A hidden intent only where an answer is seen and chosen, named (B5.23) | 5 (Hidden hunters with lights, answered by any Shine; the deck foe's hand) |
| The built things of a fight, and what is made from what | 15.1, 15.2 (scraps are this draft's own built thing), keepsakes in 15.2 |
| MapRules: kinds, rows, widths, spacing; harder pays more | 15.5 |
| Every count on screen (LN172), no two on one job (LN174) | 6 |
| What waiting costs (LN180) | 7 |
| Core mechanics, makers, payers, multipliers, converters, cash-ins (LN177; `share.strict`, `share.wide`, `share.relics`, `share.together`) | 8, 9 |
| The foe both ways (LN2029) | 4, 20.4 |
| The mana: sources, button, opening hand, the lean (LN2004 to LN2008, LN2030, LN2031, LN2041) | 13 |
| The kit, the deeds, the arm, Carmine's keepsake (LN2042) | 15.3, 15.4, 15.2 |
| Unknowns a page holds (LN2043) | 15.5 |
| Decisions, with how to overrule each | 21 |

## The simulation

The simulation is `sim.ts`, in this seat's scratch folder (`pnpm yard stage scratch`), digest `04dd83b0fe61`. It runs
on one slot of the worker lock: `node sim.ts <reading> 100`. It has a random, a greedy and a searching player, and a
waiter (LN180).

One population is used (LN315): the story's ten cases, each with an act deck, and 100 dev plus 100 confirm seeds a case
in every reading. The route reading is also run on a stress pack, which is named where it is used.

- **Players (dev / confirm).**
  - Searching player: wins 97.7% / 98.6%, loses 16.2 / 16.8 health.
  - Greedy: wins 78.6% / 80.1%, loses 37.0 / 36.2.
  - Random: wins 30.1% / 29.1%.
  - Waiter: wins 81.0% / 80.2%, loses 29.0 / 28.8.
  - The searching player eats on 37.9% of its follower-turns.
- **The rules, one at a time.**
  - Hunters never eat: greedy wins 98.9%, random 66.5%. So the race for the scraps is what asks for play.
  - No scrap falls each turn: eating drops to 17.9%, and to 1.6% in the poorest case.
  - Seen empties each turn: little changes.
- **Routes, three ways, on the story's cases** (alone / partners / random, dev):
  - Eaters, most Fed: 3.66 / 5.58 / 3.92.
  - School, most small fry: 0 / 4.00 / 0.36.
  - Shine, Seen at each Searchlight: 0 / 3.56 / 0.64.
  - Hot water, scraps at each Hot water: 3.23 / 3.64 / 2.86 (confirm 3.06 / 4.44 / 3.00).
- **The foe both ways.** The deck foe plays like the intent foe for the searching player in most cases, but swings
  harder. In Stragglers, health lost is 20.2 against 8.8, and 8% of fights flip on the foe's shuffle alone. Against
  Carmine, the greedy player wins 33% against the deck foe and 90% against the intent foe.
- **Hidden.** The Dragonfish's bite is shown by a Shine on 19.1% of its hidden turns. The searching player loses 16.0
  health with shine cards in the deck and 13.7 without.
- **Arms.** Seven arms against eight changes nothing measurable in Act 3.

The tables are in section 20 of the mechanic, and saved as `out/*.md` beside the simulation.

## Names checked

`titles.py check` found Flare, Sift, Boil, Dark, Fry, Startle and Lure to be Magic card names, so they were changed.
Every name in the mechanic now passes. The voice page's trade words are kept off card names: the
gulper became the Pelican eel, the rattail the Grenadier, and shelf fish became Sprats. "Call" became Signal (story 14).
`belongs.py check` lists only the works the copy checks and the design prose name in order to say what is not taken.

## Asks

None filed. Under LN2057 b, the coordinator tells the trunk's coordinator about the core changes after the pick. The
mechanic names each one with its size and what the fight loses without it (section 17.3). The story's items (more Act 3
Unknowns, Win in a crowd on more pieces, Carmine's keepsake as an ending picture) are named for the story's owner in
15.2, 15.4 and 15.5.

## Done

The mechanic draft is written. It covers the three gate parts and every part of the brief, with a simulation run at
one run count on dev and confirm seeds. Notes are in `run/notes/T3-r1p0-draft-3.md`.

## Open

1. The routes reach their heights but are not yet paid for: with partners, health lost rises on three routes (20.3).
2. Hot water's partners raise its scaler only weakly on dev seeds.
3. Seeing a Hidden bite costs more than it saves at today's numbers.
4. The lost arm costs nothing measurable.
5. Act 3's Unknown pool is close to fixed by the page's count (LN2043). This is for the story's owner.
6. Win in a crowd is on one piece only (LN2042). This is for the story's owner.
7. The deck foe swings harder. This is for T5's probe.
