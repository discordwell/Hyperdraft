# T3 r1 p0 draft-1: report

The mechanic is in the lane at `docs/yard/pelagic/mechanic/draft-1.md`. Notes: `run/notes/T3-r1p0-draft-1.md`.
The throwaway simulation lives in this seat's scratch folder, outside the repository.

## The design in brief

- **Defining mechanic, Eat.** Down here whatever kills, eats: a creature that kills another in a fight grows on it
  (a fed mark, +1 bite and +1 body) for the rest of the fight, on both sides. What dies uneaten falls to the Floor;
  grazers eat from the Floor. The hunter eats messily (its kills drop a scrap to the Floor), bites through a guard's
  body, and takes a fed mark each turn no follower strikes it (hunger).
- **Scarce in a turn:** a ready follower, which can strike the hunter or guard one shown attack, never both.
- **The turn is Magic's** in Pelagic's words: one source a turn, three colours that empty, followers that stay, fresh
  and dim, strikers and guards in the end-turn payload, a kept hand capped by Maren's arms, Maren's Arm (2: 1 damage).
- **Risk module, Murk.** Ink tricks pay now; each hides one shown intent next turn; Lamps clear it.
- **Routes.** Glow champion (Cookiecutter, Mouthful), Heat shells (Yeti Crab shares eats), Drift Floor (Bone Eater
  grazes). Grows keeps a scaler's marks across fights. Joiners for each pair.
- **Foe.** Shown intents, followers that stay: build this. A foe with a deck: designed and simulated as T5's probe.

## The gate (graph.ts T3), part by part

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1; X4) | Each member of `eat` and `murk` named against the contract (`init`, `run`, `hub`, hooks, `canPlay`, `cardOp`, `draw`, `endTurn`, `enemyOp`, `beforeBlock`, `fellToWin`, `value`, `standing`, counts; Murk's `intentHidden`). Two core S asks filed; nothing else outside the contract | Mechanic section 17 |
| Three or more growth systems (L9) | Seven, with how they multiply (fed marks, the Floor, shells that share, Grows, the deck, keepsakes, practise); three routes, each with scaler, feed, cash-in and cost | Sections 9 and 10 |
| The risk module writes none of the defining module's state (L62) | Murk writes only `murk`; an ink card carries one operation to each module; Murk reads Eat's public board only (a Lamp, for Glim) | Sections 8 and 17.2 |

## The brief's list

| Item | Where |
|---|---|
| Turn unlike Slay the Spire's and every yard game's (B5.16-own-turn, LN2057a) | Section 2 |
| Scarce, one sentence | Section 1 |
| Engine size from engine-costs, each core change with what the fight loses (LN2057b) | Section 17.3 |
| A whole example fight, turn by turn | Section 14 (the sim's own trace, seed 1,000,004) |
| Growth systems and routes, scaler and feed | Sections 9 and 10 |
| Copy checks, a line each (40 rows) | Section 19 |
| Hidden intent only with a visible answer (B5.23) | Section 7 |
| Built things, and what is made from what was found | Section 15.1 (Maren's den, built of her keepsakes) |
| Map rules; a harder fight pays more | Section 15.2 |
| Every count (LN172, LN174); waiting costs (LN180) | Sections 4 and 5 |
| Core mechanics and shares (LN177) | Section 11: Eat 26.4% strict, Floor 26.4%, Murk 17.0%; all core 64.2% strict, 81.1% wide |
| Both foe kinds for T5 (LN2029) | Section 16 |
| Simulation: random, greedy, search; one population; scalers three ways | Section 20 |

## The simulation's numbers (dev / confirm; 120 fights a cell; 24,240 fights; health 50)

- **Players separate.** Starter, Act 1: random 24 / 20%, greedy 100 / 99%, search 100 / 100%. Act 2 run decks:
  random 0 to 2%, greedy 61 to 83%, search 50 to 89%.
- **Waiting loses (LN180).** Never striking: 3 / 3% of Act 1 hard fights with hunger, 94 / 96% without.
- **Eat on against off.** Glow deck 54 / 61% against 34 / 39%; Heat 89 / 83% against 88 / 85%; Drift 50 / 55%
  against 58 / 66%. The foe eats 1.5 to 5 times as often as the gang.
- **Scalers (Act 2, arms of one size).** Heat: alone 42 / 46%, partners 82 / 88%, arranged 84 / 90% (7 turns), random
  53 / 59%; shell body 3.9 alone, 6.0 with partners, 3.8 random. Glow: 37 / 38%, 50 / 52%, 56 / 59%, random 53 / 59%.
  Drift: 45 / 52%, 36 / 42%, 47 / 53%, random 66 / 69%.
- **Foe fork.** Random wins 51 / 44% against the deck foe, 24 / 20% against the intent foe.
- **Bosses.** Broadbill 76 to 90%; Glim 33 to 85% by route; Carmine 2 to 27% without the kit, 98 to 100% with it.
- **Plain against hard.** Health lost 9.7 against 18.4 (Act 1), 15.7 against 25.9 (Act 2), 30.4 against 41.3 (Act 3).
- **Stalls:** none.

Rule changes the simulation found and the design took: the hunter bites through; the gang opens on guard; Mouthful;
Yeti Crab shares eats; Grows; the hunter's scraps fall to the Floor. A simulation bug (non-Quick blockers dying before
striking back) was fixed and every reading rerun after it.

## Asks filed

- `T3-reward-weight` (to harness): rewards weighted by the deck's colours, core S (LN2008, LN2031, K10).
- `T3-hand-kept` (to harness): a hand kept between turns, core S or a static; only if this draft is picked.

## Late notes

Read at start, at each notes append, and before finishing: LN2001 to LN2057, unchanged. Each is listed in the result.

## Done

- The mechanic, complete, at `docs/yard/pelagic/mechanic/draft-1.md`.
- The simulation, its readings on dev and confirm seeds, and the example fight from its trace.
- Two asks to the harness.

## Open

1. Glow and Drift do not break once arranged; Heat does (R3, R9). Levers named for T4.
2. The foe eats more than the gang; Eat pays the player on Glow only (R2).
3. The searching player under-races on the Glow and Drift decks (greedy wins more there), so its readings there wait
   on a mended search (LN90).
4. Murk is rarely taken by the search (0 to 0.2 a fight).
5. L26 (a second Sound sees more) is not exercised by the sim's decks.
6. The kit swings Carmine from 2 to 100%.
7. Act 2 hard and Act 3 fights are too hard for run decks without keepsakes or practise; absolute numbers are T4's.
8. "Bring everyone through" is restated as "no follower eaten"; the owner may keep the story's words.
