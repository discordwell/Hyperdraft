# T3 r1 p0, draft-4: the line

The mechanic is `docs/yard/only-skating/mechanic/draft-4.md` in the gameplay lane (`pnpm yard stage where T3 --game
only-skating`), uncommitted. Its simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game
only-skating --round r1 --part p0 --seat draft-4`): `sim.mjs`, the copy run (`sim-at-run.mjs`), `run.mjs` (the worker
lock), `experiments.sh`, `analyze.py`, `analysis.txt`. Probes between runs are in `run/notes/T3-r1p0-draft-4.md`. No
code and no other path changed.

## The design in five lines

- Scuff puts tricks into a line that lands after the foes swing. End the turn **Ride** (lands in full at the next
  turn's start) or **Land short** (lands now, at half). A foe's hit bigger than the Cover she ended with knocks her
  off: the line is lost.
- Spin counts half-turns (2 on every foe each at a full landing). A full landing of four is a 720.
- Rails are the spot's things to grind, by its shape; the Attendants, the Teeming and the lord take them.
- The dark gods give a kept gift and a crack; after every Rest each crack takes 10 max health, until a 720 lets it go.
  A fall while owing brings a Bailiff.
- Routes: Spin (half-turns), Grind (Rails), Dark (cracks). Growth: the deck, fixes, board parts, the gods' gifts.

## The gate, part by part

The gate (`yard/harness/graph.ts`, T3): the module's contract fits (6.1; `docs/yard/harness/X4-contract.md`); three
or more growth systems (L9); the risk module writes none of the defining module's state (L62).

| Part | Done | Where |
|---|---|---|
| The contract fits | `line` (defining) and `gods` (risk) mapped member by member: `cardOp`, `endTurn` (ride, short, forecast), `beforeBlock` (the bail), `enemyOp` (fifteen parties' verbs), `intentHidden`, `value`, `progress`, `scales`; `hub` at the stash and Rests, `run`, `hooks`, `cleared` (most 3, last boss only), `coming`. The gods bill only at a later turn's start (DESIGN 6.1). One core need: a verb to lower max health in a fight (`T3-max-health-bill`, core S), named for T4 to file if this draft is taken | Sections 15.1 to 15.3 |
| Three or more growth systems | Four: the deck, tricks fixed at a Rest, board parts, the gods' gifts; their product read on a long fight (payoffs alone 1.05 to 1.64 times the starter, with partners 2.84 to 4.82) | Sections 9, 17.3 |
| The risk module writes none of the defining state | `gods` writes `["gods"]`; it reads `line`'s state (a bail) and hears its public `landed720`; its bills are an arrival and max health, at a turn's start; nothing touches the line, spin or Rails | Section 15.2, 15.4 |

The brief's other asks: scarce in one sentence (1); engine size from the research's K table (15.3); a whole fight turn
by turn, and a second with a 720 (13); routes with scaler and arrangement (10); copy checks each in a line (16);
hidden intent only for the Forewarned, answered by an order of play (12); the built things and what is made from what
was found (14.1, 14.2); `MapRules` with kinds, rows, widths and spacing, a hard fight paying more (14.3); every count
explained and no two on one job (3); the waiting state's cost (11); core mechanics by their parts over the LN177
floors (8).

## The simulation (dev seeds; the searching player spends its Push: 0.00 left a turn in fights, at most 0.22 in runs)

| Reading | Result |
|---|---|
| Players over 70 Act 1 fights | random 96% won, 20.0 health lost; greedy 100%, 5.7; search 100%, 2.9; waiter 100%, 1.9 but 5.4 turns to 3.2 |
| Spin: alone, partners, random | 1.64, 2.84, 1.94 times the starter (all in with Spinner Wheels 4.55) |
| Grind | 1.05 at a floor, 4.82, 2.80 at a 2-Rail spot |
| Dark | 1.11, 4.01, 2.15 |
| Runs won, 200 a policy | never 27.5% [22, 34]; power without spin 2.5% [1, 6]; power once spin is up 42.5% [36, 49]; always 38.0% [32, 45]; power with no debt 54.0% [47, 61] |
| Debts let go | 89% to 93% of power-and-spin runs, first in Act 1 or 2; 41% without spin; the field lands a 720 in 0.19 of fights |
| Debt against power | 18.0 to 45.1 max health a gift; the debt costs the "always" player 16 points of win rate |
| Cruise (LN296) | the gods with spin online: 77% (Act 2) and 87% (Act 3) of plain fights end in two turns or fewer |
| Parties (LN273) | 10 of 15 ask something different; 5 differ only in numbers |
| Safest slow line | waiter wins 0 of 100 runs against 27.5% |
| Deck manipulation twice | 0.24 second looks a fight, 0.3 health saved: weak |

## Rows

Late notes, as read last (23 rows): taken LN257 to LN266, LN268 to LN270, LN273, LN274, LN315; not mine LN267, LN271,
LN272 (the style, T6's), LN281 (a picture, T6's), LN282, LN314 (the slice, T7's), LN283 (the story, A4's). Every row
this stage carries is answered in section 18 of the document.

## What was done

- One complete mechanic, committed to one design, in the lane's `docs/yard/only-skating/mechanic/draft-4.md`.
- A simulation of it with random, greedy, searching and waiting players, run under the worker lock over shape,
  scalers, five policies of runs, the field, the parties and deck manipulation; a first pass found and mended five
  faults of the rules (the bail rule, foe Block, boss ramps, kept spin, a one-time debt).

## What is open, worst first

1. The gods with spin make plain fights a cruise (LN296): a let-off gift is free for ever.
2. Five parties' verbs (the Levy, the Provosts, the Sisters, the Wrights, the Teeming) never bite a careful player.
3. The field lands a 720 in 0.19 of fights, too often for "if you can do a 720".
4. A second look pays too little to read (L26).
5. Grind among random cards sits on the growth line at a 2-Rail spot (the spot is its partner).
6. Core has no verb to lower max health in a fight (`T3-max-health-bill`).
7. Bails are rare for the searching player, so the Bailiff is barely measured.
