# T3 r1 p0, draft-2: report

The mechanic is `docs/yard/last-train/mechanic/draft-2.md` in the gameplay lane ("The train runs first"). Its
simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part p0 --seat
draft-2`): `sim.mjs`, `modes.mjs`, `all.sh`, and the `out-*` files from dev seeds (from 1) and confirm seeds (from
10001). Notes: `run/notes/T3-r1p0-draft-2.md`.

## The design in five lines

- Each turn: draw five, then the train runs (locomotive, coupled cars in order, caboose), then the hand is played.
- Every card is played or laid on a free flatcar for the same energy; it couples at the whistle, leaves the draw for
  the fight and fires at every run from the next turn on.
- Heat is the boiler's one count: lemon cars make it, azure cars spend it, it stays between turns.
- The risk module `ash`: a highball (2 energy at the whistle) runs the train again and clears Drag; the next turn's
  start puts one Cinder per car fired on the draw pile and burns Daisy 2 for each Cinder held at the last whistle.
- Foes act on the train: Drag from ahead, hits on cars from alongside (Block covers the train, then a car's Hold 10),
  boarders that stop a car; the Hangman hooks the rearmost car, the Company Town builds models, the Devil pulls cars off
  and brakes.

## The gate, part by part (`yard/harness/graph.ts`, T3)

1. **The module's contract fits (DESIGN 6.1; X4-contract).** Done in section 11 of the draft. `train` (defining,
   `secondWay: false`, `writes: ["train"]`) states `init`, `run`, the run point after the draw, `hooks.turnEnd`,
   `endTurn` (the coupling payload with a highball flag; `search.grow` lays each card on every free flatcar, so growth
   runs in every order), `canPlay`, `beforeBlock` (hits flagged for a car spend Block, then Hold), `enemyOp`,
   `hitWords`, `intentHidden`, `value`, `cardText`, `scales`, `progress`, `counts`, `observe`. `ash` (risk,
   `writes: ["ash"]`) states `init`, `turnEnd` (records only), `turnStart` (bills), `value`, `counts`. Core needs four
   S changes, each an ask: a member after the draw (`T3-run-after-draw`, filed by draft-1, the same need), a count of
   cards drawn this turn (`T3-drawn-this-turn`, draft-1's), a verb that takes a deck card for the run
   (`T3-lose-for-run`, filed here), and a stop that raises a run count (`T2-herd-count`, the story's). No card aims at a
   car, so K7's one M change in core is not needed. Engine size, section 12: module M plus S, client M.
2. **Three or more growth systems (L9).** Done in section 6: the deck with its tiers, the train's length (one flatcar a
   Pick-up, three to eight), and fittings. They multiply: a run's output is the sum of each car's number at its tier,
   times its repeat fires, on as many flatcars as the herd gives. Four routes (section 7), each read alone, with its
   partners and among random cards (section 14.4).
3. **The risk module writes none of the defining module's state (L62).** Done in sections 5 and 11.3. `ash` keeps only
   its own `{ cinders, burns, thrown }`, hears the train's `highball` event, and acts only through the chassis (junk on
   the draw pile, an exhaust, a loss of health), only at a turn's start. The owner's Runaway Boiler clause is that card's
   own text and stays in the train's module. T4's test is named in 11.3.

## The brief's other asks, and where each is

| Ask | Where |
|---|---|
| What is scarce in a turn, one sentence | Section 1: energy, each point buying the card now or a car that repeats it |
| Engine size from the research's account | Section 12 (K1 to K14) |
| A whole example fight, turn by turn | Section 9: the Hangman Express, dev seed 23, six turns, 34 health lost |
| Three or more growth systems; routes with scaler and feeders; each breaks a little; none at its height alone | Sections 6, 7, 14.4 |
| The research's copy checks, a line each | Section 13 (every row of research section 7, plus Slay the Spire's Burn and Imperial Settlers) |
| Hidden intent only with a visible answer (B5.23) | Section 8: the Drovers, lit by any hit this turn; the Headlamp |
| The story's built things, and what is made from what | Sections 10.1, 10.2 |
| The map: kinds of stop, rows, widths, spacing; a harder fight pays more | Section 10.6 |
| Every count explained; no two counts for one job (LN172, LN174) | Section 2.10 |
| A waiting state costs more the longer it is held (LN180) | Sections 2.9 and 14.8 |
| Core mechanics with makers, payers, multipliers, converters, cash-ins (LN177) | Section 3: Heat 11, the train 9, Cinders 6 of 30 sample cards; 23 of 30 together |
| A simulation with a random, a greedy and a searching player, numbers and population | Section 14 |

## What the simulation says (searching player unless named)

- **Players.** Act 1 fights: health lost 9.2 searching, 20.4 greedy, 41.1 random (confirm 9.1, 19.3, 41.7). Acts 2
  and 3 keep the ratio. Whole runs: searching wins 23.3% (confirm 20.0%), greedy and random 0.
- **LN280, payback.** A coupled card pays back its play by turn 2 (Coal Shovel, Coupling Rod, Runaway Boiler with a
  growing sink), turn 3 (Steam Hammer, Double Shift, Dead Man's Switch, Dining Car, Brace) or turn 4 (Headbutt);
  Salvage Crew last, turn 6. Confirm seeds move only Runaway Boiler (to 3).
- **LN280, the train that plays itself.** As worded, every run reaches it in Act 1 (it is the end of most fights).
  Strictly (half the foes' health still standing): 13.0% of fights (11.6%), first reached in Act 1 by 62 of 80 runs, in
  Act 2 by 7, Act 3 by 4, never by 7. It is front-loaded: Act 1's hard fights and bosses 48 of 160, Act 2's 13 of 141,
  Act 3's 0 of 73. Fork F3 asks A3 to give Act 1's hard fight and boss an answer to a running train.
- **LN280, what is left to decide.** After the state, the best play differs from doing nothing on 84% of turns (83.9%),
  and 85.9% (90.5%) after the strict state.
- **LN280, full against half.** Health lost a fight with every flatcar free to fill against half: 20.4 against 24.7 (six
  flatcars), 21.2 against 22.8 (eight); a Firebox deck 21.3 against 25.3 and 20.9 against 24.2. Spread 1.6 to 4.3.
- **Routes.** Late damage a turn alone / with partners / among random cards: Firebox 23.9 / 30.4 / 25.3; the Works
  33.5 / 91.5 / 38.0; the Dining Car 24.3 / 70.9 / 26.8; Ash 20.6 / 31.1 / 22.8. Each scaler's own count reads near
  zero without its partners.
- **Rules the other way (40 runs each).** The train at the whistle: 52.5% runs won against 17.5%, 5.4 plays a fight
  against 8.3, strict self-play 35.5% against 14.2%. Free coupling: 35% won, 5.2 couplings a fight. A highball without
  Cinders: 22.5%. These are the measured reasons for the start-of-turn run and the coupling's full cost.
- **LN154.** 598 fights, none reached the 40-turn cap. The one trap found (a spiral of Cinders from a free highball)
  was removed: Cinders burn away after one whistle, and a highball costs 2 energy.
- **LN180.** The safest slow line wins Act 1 at three times the searching player's health and loses 29% of Act 3
  fights.

## Changes the simulation made (LN85, LN86)

- Highball priced at 2 energy (free, it was used every turn and buried the hand in Cinders).
- Cinders burn away after one whistle and land on the draw pile (staying Cinders made a spiral that killed).
- Flywheel pays for repeat fires only (it read 40 of the partners' 88 alone); Whistle Stop pays for cards drawn past the
  hand (it read the hand's five every run).
- Foes scaled by 0.85; they are placeholders for A3.

## Asks filed

- `T3-lose-for-run` (to the harness): a verb that takes a deck card for the run in a fight (the hook car rolls away).
- `T3-act3-marks` (to the words lane): a second plain fight of each trouble mark in Act 3, or a case dealt to more than
  one stop (LN277, L23).

## Done, and open

Done: the draft, its simulation on dev and confirm seeds, the four LN280 numbers, the two asks.

Open, worst first:

1. The strict self-playing state is front-loaded in Act 1 (fork F3): Act 1's hard fight and boss need an answer to a
   running train before LN223's "getting there is the challenge" holds.
2. The Hangman's hook takes a card for the run in 77.5% of fights, and 62% to 67% of those are starters: the loss is
   mostly a free removal (fork F6).
3. Dining Car as worded is 1 energy every turn (fork F5); the owner's wording is kept until he moves it.
4. Five sample cards and three fittings are not simulated (14.10); the foes are placeholders.
5. The core asks `T3-run-after-draw`, `T3-drawn-this-turn`, `T3-lose-for-run` and `T2-herd-count` are open.
