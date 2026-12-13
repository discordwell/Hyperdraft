# T3 r1 p0, draft-3: report

The draft is `docs/yard/last-train/mechanic/draft-3.md` in the gameplay lane: one complete mechanic, *the steam line*,
written blind. Its simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round
r1 --part p0 --seat draft-3`): `sim.py`, `example2.py`, `runall.sh` (every reading, each job under one slot of the
worker lock through `lease.ts`), results in `out-dev/` (30 seeds a cell) and `out-confirm/` (20).

## The mechanic in five lines

- Heat is the one cost. The firebox adds 3 a run; it stays in the boiler between turns.
- As each turn starts the train runs: every car, from the locomotive to the caboose, pays its card's cost in Heat and
  acts, or is cold. Then the hand is drawn and played from what is left.
- Every card is played (once, now) or coupled (1 Heat, into any place; out of the draw for the fight; acts every run).
- Heat left at the turn's end scalds: 1 health next turn for every 5 (the risk module, *Scald*).
- Foes come from Ahead, Alongside or Aboard; a hit on a car meets Block, and if any passes Daisy takes it and the car is
  knocked loose.

## The gate, part by part (`graph.ts` T3)

1. **The module's contract fits (6.1; `X4-contract.md`).** Draft section 11.1 maps the defining module `train` onto the
   contract's members: the run in `turnStart`; couplings and the mark in the end-turn payload (`menu`, `problem`,
   `name`, `read`, `forecast`, `search.seeds` and `grow` in every place); car hits through `beforeBlock` and attack
   `flags`; foes' acts through `enemyOp`; `intentHidden`, `standing`, `coming`, `progress`, `value`, `scales`,
   `cardText`, `observe`. Nothing needs a mid-turn action, a target that is a car, or a `won`. Its core costs are in
   section 12: three small asks (the energy kept between turns as the game's rule, a draw count, a run verb for the
   hook), unfiled (decision below).
2. **Three or more growth systems (L9).** Four, section 6: the deck, the herd (the pull: one more car for every two
   head), fittings, and Water's better cards. They multiply because each raises a different factor of Heat a run ×
   damage per Heat × acts per car.
3. **The risk module writes none of the defining module's state (L62).** Section 5 and 11.2: `scald` keeps only its
   due, hears `train`'s `boiler` and `steam` events as `heard`, and bills Daisy's health with `loseHp` on the next turn.

## The task's list, part by part

| Asked | Where |
|---|---|
| What is scarce in a turn, one sentence | section 1 |
| Engine size from the research's account | section 12 (K1 to K14) |
| A whole example fight, turn by turn | section 9 (the Ramrod, seed 1021, won by the train) |
| Three or more growth systems that multiply; routes with scaler and arrangement; each breaks the game a little once arranged; none alone | sections 6, 7.1, 7.2, 14.3 |
| The research's copy checks, a line each | section 13 (37 rows, and the turn against each earlier turn) |
| Hidden intent only with a visible answer | section 8 |
| A place for the story's built things and what is made from what | sections 10.1, 10.2 |
| The map: kinds of stop, rows, widths, spacing; a harder fight pays more | section 10.3 |
| Simulated, three players over the same fights, numbers with populations | section 14 |
| Each route's scaler three ways | section 14.3 |
| Every count on screen explained; no two counts for one job | section 2.10 |
| Waiting costs more the longer it is held | sections 2.11, 14.6 |
| Core mechanics with makers, payers, multipliers, converters | section 3 |

## What the simulation says (searching player unless named)

- **Players spread.** Over the same fights, random wins none of 90 dev boss fights; greedy and searching win most
  (searching: Act 1 boss 30 of 30, the Company Town 17, the Devil 22; confirm 20, 11, 18 of 20).
- **Routes** (the harness's stress shape, line read from `targets.ts`): the Boiler 3.23 / 3.47 and the Long Train
  3.13 / 3.26 clear with their partners; the Shift 2.48 / 2.22 does not. No scaler clears alone or at three copies;
  among 48 random hands the Boiler and Shift clear no more than filler alone (10%), the Long Train 17% / 21%.
- **LN280 (1) payback by turn:** Coal Shovel 4, Runaway Boiler 4, Dining Car 3, Salvage Crew 1; Steam Hammer and
  Coupling Rod not within 9; Double Shift 9 / none; Dead Man's Switch 4 / none (dev / confirm).
- **LN280 (2) the empty-turn win:** reached in 27 of 30 dev runs (17 of 20), first in Act 1 for most; in 23% / 25% of
  run fights at any turn, but by their second turn in only 5% / 4%.
- **LN280 (3)** after that state the searching player still plays something on 83% / 94% of turns.
- **LN280 (4)** full train against half: −9 to +9.5 health either way; no train against half: 11 to 34 more.
- **Rules the other way** (section 14.7): no upkeep makes the train self-starting (filler clears 58%); free couplings
  hand the fight to the cars; firing at the turn's end costs more health in every fight.

## Decisions an owner might have been asked

The draft's section 16 lists 14 with the other way, the evidence and how to overrule. The largest: Heat is the one
cost; cars pay their cost every run; the run fires as the turn starts; a car goes into any place; Coal Shovel is not in
the starter and costs 1; no ask is filed by this seat.

## Done

The draft, its simulation on dev and confirm seeds, and this report.

## Open, worst first

1. The Shift falls under the growth line (theory and test in the draft's section 17).
2. Waiting is free at the Devil in the middle fight on dev (theory and test there).
3. The cars do little in short fights (5% of plain fights' damage).
4. The Long Train sits at the spike line among random hands.
5. Simulated runs die in Acts 2 and 3 (4 of 30 and 3 of 20 won); the numbers are A3's and A6's.
6. The core asks this design needs are unfiled.
