# T3 r1 draft-2: the fall

The draft: `docs/yard/pelagic/mechanic/draft-2.md` in the gameplay lane. One design, written blind. Its numbers come
from a throwaway sim in the stage's scratch folder (`sim.mjs`, `run.mjs`, `jobs.mjs`, `share.mjs`), run once under one
worker-lock slot.

## The design in three sentences

- **Defining mechanic.** Whatever dies in a fight sinks to the floor as the fall, and any follower, yours or the
  hunt's, can give up its act to eat from it and grow until the fight ends.
- **What is scarce.** Each follower's one act a turn (strike, guard or eat); the one source a turn decides how many
  followers there are to spend them.
- **The turn.** Magic's in its rules (sources from the hand, coloured mana, followers that stay, new ones that cannot
  strike, strikers and blockers, damage that wears off, the hand kept), in Pelagic's words, on T6's kept screen. The
  hunt blocks by a rule shown on the screen; guards are named on the player's turn against shown strikes.

## The gate, part by part

| Part of the gate's words | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | A defining module (`fall`) and a risk module (`stretch`), each member of the contract named with what it does: `writes`, `init`, `run`, `hub`, `hooks`, `canPlay`, `cardOp`, `enemyOp`, `beforeBlock`, `draw`, `intentHidden`, `endTurn` with its search seeds, `value`, `scales`, `fellToWin`, `atZero`, `defeatEnemies`, CountDefs. Blocks are K4(a), core none. Three core changes are named with their size and what the fight loses without each: the hand kept between turns (core S; today's stand-in is the `pocket` keyword on every card, core none), a removal verb between fights (K8, S), offers weighted by colour (K10, S). A deck foe (K6) only if T5 picks it. | draft sections 13 and 14 |
| Three or more growth systems (L9) | Four: the gang, the fall and grown, arms out, practice and keepsakes; how each pair multiplies | draft section 6; routes in section 7 |
| The risk module writes none of the defining module's state (L62) | Stretch writes only its arms and arms out. Its bill lands on the chassis's path for a hit (`beforeBlock` adds to the part that reaches Maren, after the fall's guards). It reads public state only. The fall's module writes nothing of the arms. | draft sections 4 and 14 |

## The brief's task, item by item

| Item | Where in the draft |
|---|---|
| Turn unlike StS's and every yard game's, Magic's in rules (LN2057a, B5.16-own-turn) | On one page; section 2 with its kept-and-changed table; copy checks row B5.16 |
| What is scarce, one sentence; the defining mechanic, one sentence, more than the button | On one page; section 3 |
| Engine size, K1 to K13, core changes named (LN2057b) | section 13 |
| A whole example fight, turn by turn | section 8b (traced by the sim) |
| Three or more growth systems; routes with scaler and what the player arranges; none high alone | sections 6 and 7; R2 reads it |
| Copy checks, a line each | section 16 (research section 8's rows, plus Inscryption's bones and Hearthstone's corpses) |
| Hidden intent only with a visible chosen answer (B5.23) | section 9.2: dark hunters shown when the floor is lit by a Glow play |
| Built things, and what is made from what | section 11.5 |
| Map: kinds, rows, widths, spacing (MapRules); harder fight pays more | section 11.1 |
| Counts (LN172, LN174, LN180) | section 5 |
| Core mechanics with makers, payers, multipliers, converters, cash-ins; shares (LN177) | section 8; the pool and keepsakes in 8a |
| Both foes for T5 (LN2029) | section 9 |
| Button line and overrule, basic mana free, lean by stated weight, starter (LN2004 to LN2008, LN2030, LN2031) | section 10 |
| Keywords as wiki terms (LN2011, LN2032, LN2039, LN2046) | section 12 |
| Makers among commons (LN2013); bridges (LN2014); Unknowns (LN2015, LN2043) | sections 8, 7, 11.2 |
| Heat late (LN2041); deeds (LN2042) | sections 10 and 11.3, 11.4 |
| Throwaway sim, three players, one population | section 15 |
| Research 9.2's questions | section 17 |

## The sim's numbers

One population: the story's 20 cases, dev and confirm seeds from 0, N = 200 for every reading.

- **Whole runs.** Search won 24.5% [19.1, 30.9] (dev) and 24.0% [18.6, 30.4] (confirm); greedy and random 0% in both.
  Fights won a run: 1.3, about 8, about 16. Grown power is a third of the winning player's damage.
- **Each part removed.** Feeding off: 0% in both pools. The fall off: 0%. Arms never out: 23.0% and 23.5% (no
  change). No button: 18.0% and 21.0%.
- **Scalers** (late damage over the starter's late damage, assembled in the opening hand; dev). Shoal: alone 1.10,
  random 1.16, partners 3.26. Gorge: alone 1.34, three copies 1.77, random 1.42, partners 1.98. Vent: alone 0.82,
  random 1.02, partners 1.11. Eight Arms: alone 0.99, random 1.05, partners 1.38. Confirm agrees within 0.15.
- **The safe wait.** Turns 1 and 2: 0.0 to 0.8 a waited turn by tier. Turns 3 and 4: plain fights 0.5 and 0.9, elites
  1.6 and 1.8, bosses 3.9 and 3.4 (tier means, dev and confirm).
- **The foe fork.** Shown intents: search 100%, its edge over greedy 8.8 and 7.8 health a fight. Deck foe: search 88%
  and 79%, edge 27.1 and 24.8; the search reads the deck foe's hand, so that edge is an upper bound.
- **Shares** (37 card kinds). The fall: strict 43.2%, wide 67.6%, 4 keepsakes. The arms: strict 18.9%, 3 keepsakes.
  Together 62.2%. Each clears its `share.*` line in `yard/harness/targets.ts`.

## Asks filed

- `T3-routes-board-growth` (to harness): `routes.line` reads late damage against the base's early damage. In a board
  game the starter alone reads 7.09 (dev) and 6.37 (confirm) on that ratio, so every deck clears it. The ask's text
  quotes an earlier probe's 5.5; the final reading is higher. Asked: a base read in the same late window, or a line set
  on board-game controls.
- `T3-wait-first-strike` (to harness): `wait.cost`'s waiter holds back turns 1 and 2, where a Magic-like fight has
  almost nothing to hold back. Asked: a window from the first turn a follower could strike.

## Done

The rules of the turn and fight; the fall, the arms and Bold; counts; four growth systems; four routes with bridges;
the sample pool and keepsakes; both foes; mana, button, lean and starter; map, Unknowns, deeds, kit and built things;
engine sizes and the contract by member; an example fight; copy checks; the research's T3 questions; the sim and its
readings. Notes: `run/notes/T3-r1p0-draft-2.md`.

## Open

- `routes.line` cannot read a board game (ask `T3-routes-board-growth`).
- `wait.cost` in its own window reads under in every tier (ask `T3-wait-first-strike`). From turn 3 elites and bosses
  clear it; plain fights' mean does not.
- Gorge's scaler, the Pelican Eel, reaches much of its height beside any cards. Fix proposed: it doubles only Gulp bites.
- The arms carry nothing in the reference player's wins, and Eight Arms rides 1 win in 400 runs.
- Vent is weak: 1.11 with partners, just over random cards; under the starter as dealt.
- Search wins half a point under `hard.beatable` in both pools, inside the interval. Untuned.
- Greedy ties random at 0% runs won; by fights won each rung beats the one below.
- The button moves wins by 3 to 6 points, inside the intervals: the sample pool's curve is low.
- The deck foe is tuned roughly; its search edge is an upper bound.
- Bosun's card carries a word on the voice page's list; whether a card title is a button is T4's and T7's (LN2053).
- The sample pool is 37 kinds; T4 builds the real pool and checks every title against Magic's list.
