# T3 r1 p0, draft-1: the mechanic, one draft

The draft is `docs/yard/last-train/mechanic/draft-1.md` in the gameplay lane
(`yard-trunk-lanes/last-train/gameplay`), uncommitted, as the brief says. Written blind: no other draft was opened.
Its simulation is in the seat's scratch folder, `yard-trunk-lanes/last-train/scratch/T3/r1/p0/draft-1/` (`sim.py`
`54447428f2a8`, `jobs.py` `a650094f192a`, `battery.sh`, `analyze.py`, `tables.md`, `example.txt`; the two earlier
rounds in `roundA/` and `roundB/`).

## 1. The mechanic in brief: *The Consist*

- **Scarce in a turn:** three energy, split between the hand played now and the cards coupled for every turn after;
  behind it, the few free carriages.
- **The turn:** draw five; the train runs, every full carriage firing its card's Coupled line from the locomotive to
  the caboose; play the hand; as the turn ends, couple cards left in hand into the free carriages nearest the
  locomotive, each for its cost (at least 1); the foes act on Daisy and on the train.
- **Every card has two lines,** Played and Coupled. The owner's eight cards keep his words as their Coupled lines
  (LN216, LN217), each marked with the date. A coupled card is out of the draw for the fight (LN218).
- **The train:** two carriages at a run's start, Buck's the third, one more each Pick-up stop, eight at most. The herd
  is the train's length (LN213).
- **Heat** is kept from turn to turn and costs nothing by itself; Runaway Boiler is the overload, with its own price.
- **Foes act on the train (LN219):** Block guards Daisy and every carriage; a wrecked car's card goes to the discard;
  boarders hold a car; riders move up the train to the cab; trouble ahead holds cars as a state that grows while the
  foe stands, and lets go when it is beaten (L75, LN277).
- **The risk module, `soot`:** Overdrive gives more now and puts dead Soot in the discard pile, which bites harder the
  more a fight has coupled. It writes the discard pile and Block, nothing of the train (L62).
- **Routes:** Firebox (Heat), Salvage (the cards the train draws), Shunting (the run's agains).
- **Bosses (LN220, LN74):** the Hangman Express hooks the rearmost car for the fight and fires harder per car held; the
  Company Town builds a stronger model whenever fewer than two stand; the Devil rides alongside, reaches for the car
  that hurt him most and goes for the brake.

## 2. The gate, part by part

The gate's words (`yard/harness/graph.ts`, T3): the module's contract fits (6.1; `docs/yard/harness/X4-contract.md`);
three or more growth systems (L9); the risk module writes none of the defining module's state (L62). No check is
registered; this is what the session reads.

1. **The contract fits.** Section 14.1 maps `train` onto the contract member by member (`init`, `run`, `hooks.turnEnd`
   for the couplings, `endTurn` with `menu`, `problem`, `name`, `forecast` and `search.grow` in every order,
   `canPlay`, `beforeBlock`, `enemyOp`, `cardOp`, `standing`, `value`, `scales`, `counts`, `observe`, `cardText`);
   14.2 does `soot`. Two members core lacks are filed as asks (14.3): `T3-run-after-draw` and `T3-drawn-this-turn`,
   each S. The install rides the end-turn payload, and every card that acts on a carriage names it by a rule, so no
   M change of core is needed. The engine's size by the research's K1 to K14 is the table in 14.3.
2. **Three or more growth systems.** Four, section 6: the deck, the train's length (the herd), fittings, the water
   tower's upgrade; how they multiply, and the simulation's reading of the herd's part (half the carriages: Act 2 and 3
   bosses won 0 to 10% instead of 62 to 81%).
3. **The risk module writes none of the defining module's state.** Section 13 and 14.2: Soot writes the discard pile
   (core's `addJunk` through `runEffect`) and Block; its `writes` names nothing of `train`; Blowdown's Heat comes from
   the card through the train.

The brief's other asks of a draft, and where each is: what is scarce (1); the engine's size (14.3); a whole example
fight (11); growth systems and routes, each scaler read alone, with partners and among random cards (6, 7, 16.3); the
copy checks, a line each (15); hidden intent and its answer (10); the built things and what is made from what (12.1,
12.2); the chart's kinds, rows, widths and spacing (12.3); every count explained and given its own decision (3); the
safest slow line and its cost (8, 16.5); the core mechanics with makers, payers, multipliers, converters and cash-ins
(5).

## 3. LN280's four numbers (the searching player; dev seeds, confirm in brackets)

1. **Payback, per example card** (Act 2 plain fights, 40 each): Steam Hammer, Salvage Crew, Double Shift, Runaway
   Boiler and Coupling Rod by turn 2; Coal Shovel and Dining Car by turn 3. Paid back at all in 40 (40), 36 (37), 35
   (36), 30 (30), 8 (10), 36 (40) and 8 (7) of 40; Dead Man's Switch in 2 (3), as it pays only when lost. Runaway
   Boiler coupled costs twice the health of it played (20.3 against 9.9).
2. **The train that wins with nothing played:** from a fight's second turn, in 30 (24) of 120 runs, 25% (20%); first
   in Act 1 in 5 (4), Act 2 in 17 (12), Act 3 in 8 (8); in plain fights (and 3 hard fights on confirm), never
   against a boss.
3. **After that state:** of 1,464 (1,323) turns, the best play differs from playing nothing on 99% (99%), and beats it
   by more than a point of health on 96% (96%).
4. **Every carriage full against half:** the bosses' decks win 96%, 73% and 69% (94%, 62%, 81%) of Act 1, 2 and 3 boss
   fights full, and 90%, 0% and 0% (79%, 0%, 10%) with half; plain fights barely move.

Every count the fight shows is declared and explained in section 3.

## 4. What the simulation found and changed (LN85, LN86, LN90)

- Round A: Tally Car, paid per fire before it, was self-starting (it paid for being laid last); now paid per again,
  it reads 39 a turn with partners against 19 among random cards. Salvage's scaler read no higher than plain cards:
  the searching player could not see the train's draws (mended), and drawn cards die in an energy-bound hand (Dining
  Car on every third draw moved nothing; Scrap Cannon at 5 a card drawn moved it to 32 against 24). Salvage stays the
  weakest route, 1.3 times its scaler among random cards.
- Round B: three searching players' fights stalled because the simulation never let trouble ahead go of the cars it
  held when beaten; the draft's rule says it does, and round C plays it.
- Populations: 12,675 fights over both pools; Act 1 plain fights won 100% by the searching player with 11.4 (11.9)
  health lost, 19.0 (20.2) by the greedy, 72% (80%) won by a random player; the safest slow line wins at most 25%
  (30%) of Act 2 fights.

## 5. Asks filed

- `T3-run-after-draw` (to harness): a member after rule 13's energy and the turn's draw.
- `T3-drawn-this-turn` (to harness): a member called as a card is drawn, with the count drawn this turn.

## 6. The names check

`python3 yard/tools/research/belongs.py check --dir docs/yard/last-train/research
docs/yard/last-train/mechanic/draft-1.md`, run in the lane, exits 1 with 34 lines (`belongs-check.txt` in the scratch
folder). Every line is a citation of another work in a comparison or a copy check (sections 1, 2.6, 14, 15, 17). No
name the draft gives a card, fitting, foe or place is listed.

## 7. Done, and open

Done: the draft (19 sections), its simulation over three rounds on dev and confirm seeds, the two asks, this report.

Open, worst first (the draft's section 18): LN223's train that plays itself is never reached against a boss; Salvage
is the weakest route; drawn-by-the-train is one card and one fitting short of the share floors in the sample;
stacking deck manipulation pays less than the first use (L26); Dining Car paid back in 8 (7) of 40 fights; the two
core asks; Act 3's trouble marks need dealing to two stops each (A1); hidden intent is not simulated; the whole-run
rate (7% (6%)) is a floor set by plain drafters.
