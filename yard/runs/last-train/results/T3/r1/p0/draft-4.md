# T3 r1 p0, draft-4: The Consist

The draft is `docs/yard/last-train/mechanic/draft-4.md` in the gameplay lane (written, not committed: the stage's end
commits). Its throwaway simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game last-train
--round r1 --part p0 --seat draft-4`): `sim-final.py` and the `final-*.json` outputs, run under the worker lock with one
slot. No code, test or harness path was written.

## The design in five lines

- The train runs at the start of each turn, after the draw: locomotive (+1 Heat), the coupled cars front to back,
  the caboose (the herd kicks, 1 a head).
- Every card has a Play and a Run. Coupling costs the card's cost, puts it at the back, runs it once at once, and
  takes it out of the draw for the fight.
- Heat stays turn to turn. Past the red line (8) when the train runs, the run highballs: 8 Heat burns and the run goes
  twice. The risk module bills 1 health for every 2 Heat past the line at the turn's end, a turn later.
- Foes board cars (they stop running), knock cars loose (Block does not stop it), tear the line (the next run stops
  short), throw slag, brand. The three bosses: the Hangman's hook and Hold, the Town's models at the row's front, the
  Devil's lasso and brake.
- Growth: deck, length, fitted cars (Water fits a card out: a tier up, coupled at every fight's start), herd,
  fittings. Routes: steam, the long train, crew, herd, with overload across them.

## The gate, part by part

The gate's words (`yard/harness/graph.ts`, T3), read by hand:

1. **The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`).** Draft section 10. A defining module
   `train` (`secondWay: false`) and a risk module `scald`, each with its state (`enc.mech`, `run.mech`), its members
   (`init`, `turnEnd`, `canPlay`, `enemyOp`, `beforeBlock`, `intentHidden`, `standing`, `endTurn` with one payload and
   its `forecast`, `observe`, `cardText`, `tierWord`, `scales`, `value`, `progress` that never falls), its `writes`,
   and the engine's cost by the research's K1 to K14: core four S and one M (the `couple` action), module M, client
   M. The cards carry their module data and every card states what its Run reads, never "turns". `mechanic.contract`
   reads the plan and the modules at T4, which writes them.
2. **Three or more growth systems (L9).** Five, and how they multiply: draft section 5's table (deck, length, fitted
   cars, herd, fittings), with the four routes and overload.
3. **The risk module writes none of the defining module's state (L62).** Draft sections 1.4 and 10: `scald` hears the
   train's "N past the red line" at the turn's end, owes N/2 and bills it with core's `loseHp` at the next turn's
   start; it never changes Heat or a car, and its `writes` names nothing of `train`'s.

The task's other asks, and where each is: what is scarce in one sentence (the opening); engine size (10); an example
fight turn by turn (9, the Company Town in four turns, and a shorter Aboard fight); growth systems, routes, scalers and
feeders, and what breaks the game a little (5); the research's copy checks, one line each (11); hidden intent with a
seen answer (1.6); the story's built things and what is made from what (8.4); the chart's kinds, rows, widths and
spacing, a hard fight paying more (8.1); every count explained, two counts not one job, what waiting costs (3); core
mechanics with makers, payers, multipliers, converters and cash-ins (6); the simulation (12).

## The simulation's numbers

Population: 200 runs a player, seeds 1000 to 1199, the same fights for each; one chart a run (fight, pick-up, fight,
find, fight, hard fight, water, fight, water, boss) for three acts.

- **Runs won:** random 0, greedy 68, searching 108 of 200.
- **Routes, read three ways** (24 stress fights an arm, 24 random hands; lines read from `targets.ts` at run time):
  no scaler clears the growth line alone at up to three copies; with partners the long train, the herd and overload
  clear it and read *arranged*; **Steam reads pool-fed** (9 of 24 random hands take the Hammer over the line, since
  any common Heat maker is its partner); **Crew does not clear** with its partners. The starter plus random cards with
  no scaler clears the line in 1 of 24 hands: the install verb is not a route.
- **LN280, on the searching player:**
  1. Runs to pay back the Play given up (the run at coupling counts as the first): Coal Shovel 2, Steam Hammer 2,
     Salvage Crew 4, Double Shift 1, Dead Man's Switch 2, Runaway Boiler 2, Dining Car 3, Coupling Rod 1; the starter's
     Kick and Brace 3, Whistle 2.
  2. Ending every turn with no card played still wins 94%, 86% and 85% of fights in Acts 1, 2 and 3 (a 70-health cow
     outlasts most fights at a cost). Winning that way at no more cost than the searching player's own, with the foes
     at half health or more (the fight plays itself): 1, 5 and 16 fights; 1, 5 and 15 runs of 200 in Acts 1, 2, 3.
  3. After the train carries a fight (no card wins at 5 health or less from there): on 16 of 37 later turns (43%) the
     searching player's turn saved 1 health or more over playing nothing.
  4. Full train against half the carriages, health lost a fight: Act 1 4.3 against 5.4, Act 2 9.4 against 14.3,
     Act 3 8.6 against 12.7 (10th to 90th percentile of the difference −7 to 19); runs won 112 against 39.
- **What the simulation changed** (draft 12.6): a coupled card runs at once (its absence made the train's filling the
  scaler: every route failed); a card with no partner runs for a third of its Play; the scald 1 for 2 (1 for 1 was
  lethal with the Boiler); the red line 8; fitting out (without it the fight that plays itself came in 1 run of 60).

## Late notes

Read at the start, at each append to the notes file and before finishing: LN209 to LN225 and LN275 to LN280, 23 rows,
none added while this seat worked. Each is listed in the result.

## Done and open

Done: one complete draft, a simulation with three players and its numbers, the gate's three parts met in the draft.

Open, worst first:

1. Steam reads pool-fed at the share's edge. Cause, tested: any common Heat maker partners the Hammer, because Heat
   stays. Two probes (Firebox and Tender uncommon: 5 of 24; and no Heat from the locomotive: Steam 5 of 24, crew then
   arranged) narrow it and are not taken in.
2. Crew does not clear the growth line with its named partners; its payoffs need a second card that reads cards drawn.
3. Five core changes for T4 to ask of the harness (the `couple` action, the hook after the draw, the count of cards
   drawn, the verb that takes a deck card at a fight's end, the move of fitted cards at the first turn). No ask was
   filed by this seat: a blind draft may not be the one taken.
4. The simulation's run layer is a stand-in (one chart, no shop or unknown stops), no intent is hidden in it, and five
   proposed cards and fittings are not in it.
