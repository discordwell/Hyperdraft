# T3 r1 p0, draft-4: the Light

The draft is `docs/yard/pelagic/mechanic/draft-4.md` (gameplay lane, branch `yard/pelagic/T3`, not committed: the
stage's end commits). Notes: `run/notes/T3-r1p0-draft-4.md`. The simulation is in the seat's scratch folder (`pnpm yard
stage scratch T3 --game pelagic --round r1 --part p0 --seat draft-4`): `sim.mjs`, `readings.mjs`, `trace.mjs`, and the
printouts under `out/`.

## The design in three lines

- **Defining (`light`).** Only a follower in a place of light can strike or guard, and only a lit foe can be struck or
  shows its next act. The depth gives 3, 2 and 1 places down the acts; the gang makes the rest (Glow).
- **Scarce in a turn:** light. In the searching player's turns the gang holds more followers than places in 66% (68%
  on confirm seeds).
- **Risk (`ink`).** Once a turn Maren inks: strikes at her are halved; the nth ink of a fight bills her draw and
  2 × (n - 1) health at the next turn's start.

## The gate's three parts (graph.ts T3, judged by hand)

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; X4-contract.md) | `light` (defining, `secondWay: false`) and `ink` (risk) written member by member against the contract's members only: the payload carries the turn's lit set, strikes, guards and the ink flag; guards land through `light`'s `beforeBlock`; dark foes through `intentHidden`; the draw pile ordered by `init`, never changed | Draft section 14.1, 14.2 |
| Three or more growth systems (L9) | Six: the gang, made light, the counts (falls in the dark, Shell), keepsakes, practise, the kit at the whale; light multiplies how many act, the counts how hard each acts | Draft section 9 |
| The risk module writes none of the defining module's state (L62) | `ink` writes `["ink"]`; it reads the payload's ink flag, halves through its own `beforeBlock`, bills through `draw` and a hit flagged `ink` | Draft sections 5, 14.2, 14.3 |

## What the brief asked, and where it is

| Asked | Where in the draft |
|---|---|
| What is scarce, in one sentence | Section 1 |
| What a descent alone adds, in one sentence (L17, LN2057a) | On one page |
| Engine size from K1 to K13, and core asks with sizes and losses (LN2057b) | Section 15: three core asks (hand kept to a limit, S; offers weighted by a module, S; a deck foe's hidden hand, S to M, only if T5 picks it); no ask for blocks or instants |
| A whole example fight, turn by turn | Section 2.5 (the simulation's own trace: `out/trace.txt`) |
| Growth systems and routes per archetype | Sections 9, 10 (School, Fall, Shell) |
| Copy checks, each in a line | Section 16 |
| Hidden intent only with a visible answer (B5.23-hidden) | Section 4.1: only dark foes are hidden; their own attack, a light trick, or a guard set against the dark |
| The built things of a fight, what is made from what | Section 12, with the kit's part in Carmine's fight |
| The map: kinds, rows, widths, spacing; harder fights pay more | Section 13.1, as `MapRules` fields; Unknowns per page 13.2 |
| Counts on screen (LN172, LN174, LN180) | Section 6 |
| Core mechanics and the share floors (LN177, LN2013) | Section 7 |
| How much of Magic is kept (LN2028) | Section 3 |
| The foe both ways (LN2029) | Section 4: intent foes built; the pack as a deck foe designed for T5 |
| Button, basic sources, lean, starter, deeds | Sections 13.3 to 13.5 |
| Simulation with random, greedy and searching players; one population (LN315) | Section 17 |

## The numbers (dev seeds from 1000; confirm seeds from 50000 in brackets)

**Runs, 100 an arm, the same seeds every arm.**

| Arm | Won |
|---|---|
| Searching, drafting toward School / Fall / Shell | 84% (82%) / 32% (29%) / 32% (30%) |
| Searching, drafting by card | 23% (30%) |
| Searching, drafting at random | 18% (23%) |
| Greedy | 5% (6%) |
| Random | 0% (0%) |
| Waiting (guards, never rests its followers) | 0% (0%) |
| Searching, never inks | 11% (11%) |
| Searching, sources left at seven Glow (no button) | 1% (4%) |

**Every player over the story's 35 cases, 350 fights each:** searching 80% (80%) won, 21.9 (20.9) health lost a
fight; greedy 78% (79%), 25.8 (24.7); random 60% (60%), 37.7 (37.0); waiting 61% (60%), 32.7 (33.1). No searching fight
stalls at turn 40; the waiting player stalls 4 (1).

**Routes against `routes.line`** (damage a turn over turns 7 to 9 against the starter's over 1 to 3, elites and bosses
at ×10 health), with partners / alone / among random cards: School 2.65 (2.27) / 1.45 (1.43) / 1.42 (1.38); Fall 2.90
(2.84) / 1.19 (1.08) / 1.37 (1.21); Shell 2.72 (2.53) / 1.33 (1.25) / 1.33 (1.41). Controls: the starter itself 1.35
(1.22); the starter and four non-scalers 1.44 (1.25). Hands of three over the line, high end of a 90% interval: School
0.17 (0.17), Fall 0.14 (0.10), Shell 0.21 (0.24).

**Others:** Look Again's second draw (L26) changes nothing measurable (75% both ways); deeds of the searching
player's wins: *Bring everyone through* 20%, *Don't get touched* 17%, *Win in a crowd* (three lit) 60%, three on the
floor 92%; Heat is 29%, 32% and 42% of single-colour offers by act.

## What the readings changed in the design

- Bosun and Whisk stand on the floor from every fight's start: with them as cards the base's first turns were empty
  (1.21 a turn) and every deck read as growing.
- Fall counts only falls in the dark: counting every fall, Fall read 3.16 alone.
- A foe's Shell cracks at each hit, every foe has Hunger, and the spent pile comes back: before these, 4 of 350 of the
  searching player's fights stalled (LN154).
- School's payers read made light past the first: with every made place counted, random hands took School over the
  line in 7 of 40.

## Done

- The draft, committed to one design: `docs/yard/pelagic/mechanic/draft-4.md`.
- The simulation, run on dev and confirm seeds with the same counts in every arm.
- No code changed; no asks filed (the core asks are named in section 15 for T4 to file and tell the core trunk's
  coordinator).

## Open

- School reads under `routes.line` on confirm seeds (2.27); Fall and Shell clear it on both, so `routes.count`'s
  "more than one" is met by two.
- Shell's random-hand share is at or over `bold.spike-proved`'s bar (0.21, 0.24); the lever is named (17.3).
- School goes off hardest in runs (L133: the maintainer's call).
- Shell decks lose most at Auntie Glim (two places, swallows).
- L26's second Look shows no effect in this simulation.
- The button's deck floor (15 cards in the sim; the table gives 4 sources for the six-card starter).
- The deck foe is designed, not simulated (T5).
- The story's Act 3 Unknown pool should grow to four (13.2); for the story's owner.
