# T3 r1 p0, draft-3: the line

Stage T3 (mechanic) of `only-skating`, round 1, a blind draft. Lane: gameplay. Written 2026-12-13.

- **The draft:** `docs/yard/only-skating/mechanic/draft-3.md` in the gameplay lane (uncommitted, as the brief says).
- **The simulation:** this seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0
  --seat draft-3`): `sim.py`, `analyze.py`, `example2.py`, `l62.py`, `runall.sh`, `lease.ts`; results in `out-dev/`
  (30 fights a cell, 60 runs an arm) and `out-confirm/` (20 and 40). Every job ran under one slot of the worker lock.
- **Notes:** `run/notes/T3-r1p0-draft-3.md`.

## The design in brief

Tricks go into one open line. At the turn's end she lands it, and the whole line hits one foe and carries on past him.
Or she rides it on through the pursuers' turn, where any hit past her Block is a bail and loses it all. A Hold keeps
the line through one such hit. Spin multiplies a landing by a quarter for each half turn, and doubles it at a 720. A
riding line's spin unwinds a half turn each ride. Every hit grows by 2 for each turn the line has ridden. The dark gods
give first: a card, a heal or a cracked part, each a debt. A debt lands as a Bailiff after her next bail, and every debt
still owed comes in at the act's boss. A 720 lets one debt go, with the owner's line built as given.

What is scarce in a turn: cover. The same energy and cards that put tricks in the line are the ones that keep it
standing through their turn.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts` (T3). No check is registered, so the session judges by hand.

1. **The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`).** Draft section 12 maps every piece to a
   contract member. The defining module is `line`: `init`, both hooks, an `endTurn` menu of `land:<foe>` and `ride`
   with `problem`, `read` and `forecast`, `beforeBlock` for the bail, `cardOp`, `canPlay`, `enemyOp`, `hitWords`,
   `intentHidden`, `value`, `progress`, `cardText` and `scales`. The risk module is `debt`: `run`, `hub`, `init`, both
   hooks, `draw`, `cleared`, `coming`, `enemyOp`, `cardOp` and `value`. Four pieces need an S core change, listed in
   12.3 for T4 to ask: Long Rail kept in the hand while the line rides, the gods' offer by stop kind, an optional step
   a module fills, and coin taken as a threat (the open ask `T1-threat-loot`).
2. **Three or more growth systems (L9).** There are four, draft section 6: the deck, upgrades at the Rest, board parts,
   and the gods' gifts. A landing is about tricks a turn × number a trick × turns held × the spin multiplier, and each
   system raises a different factor.
3. **The risk module writes none of the defining module's state (L62).** Draft sections 5 and 12.3. `debt` reads the
   line's bail count and its landing event. It writes only its own state, enemies (through `addEnemy` and
   `defeatEnemies`) and its own `draw`. The simulation's guard (`l62.py`) ran 7,108 risk steps over 40 runs that took
   every gift, and none wrote the line's state.

## The brief's other asks, and where each is met

| Ask | Where |
|---|---|
| What is scarce, in one sentence | section 1 |
| Engine size, from the research's costs | section 13: module M, client S to M, four core S asks |
| A whole example fight, turn by turn | section 10: the simulation's searching player at the Pay Wagon (seed 2001). One 720 lets a debt go, a ride through the cannon on two Hold, a second 720 fells the wagon and carries on |
| Growth systems that multiply; routes with scaler and arrangement; height only when arranged | sections 6, 7.1, 14.3 |
| The research's copy checks, each in a line | section 15 (all 49 rows, and the turn against every yard game) |
| Hidden intent only with a visible answer | section 8: the Forewarned, hidden only from a riding line; land to see them |
| The built things of a fight; what is made from what was found | 11.1 (the spot's kind, its optional trick as a count of the line, what foes do to the built things) and 11.2 (parts named and made from their places) |
| Map: kinds of stop, rows, widths, spacing; a harder fight pays more | 11.4 |
| Counts explained, two counts two jobs, the cost of waiting, the core mechanics' shapes and shares | sections 3, 4, 9.1 |
| A simulation of random, greedy and searching players, with populations, and each scaler read three ways | section 14 |

## What the simulation says (dev / confirm)

- **The players spread** on all 9 tiers. Random wins under a third of any cell and no boss. The searching player wins
  every plain fight (one Act 3 cell 19 of 20) and most hard ones. Bosses: the Pay Wagon 23/30 and 16/20, the Cook 18/30
  and 14/20, the lord 9/30 and 5/20. No timeouts in 1,350 fights.
- **The searching player is first shown to play plainly (LN90, LN315).** It took every winning landing (224 of 224,
  152 of 152). It left a playable trick and energy on a non-winning turn 3.6% and 3.7% of the time. It laid set-ups
  first: Wind Up 7/0 and 4/0, Pump 52/5 and 30/2.
- **The routes, with partners**, against `routes.line`: Long Line 2.61 / 3.58, 720 3.26 / 3.47, Quick Line 2.51 /
  **2.35**, Dark Line 7.06 / 5.86, Held Line 2.71 / 2.69. Alone, with up to three copies, no scaler goes above 1.62.
  Among 48 random hands at most 1 / 2 clear, and filler alone clears 0.
- **LN315's five readings** (draft 14.4):
  1. A 720 lets a debt go in 19 of 60 runs and 10 of 40. The first comes in Act 1 or Act 2.
  2. The searching player's own rule took the gods' power in every run. Runs won: smart 13, always 15, never 3 of 60
     (9, 8, 6 of 40). The always arm dies in Act 1 in 40 of 60 runs (30 of 40), to its own Bailiffs at the Pay Wagon.
  3. With debts that never land, the power is worth +17 and +46 runs (smart, always), and +5 and +28 on confirm. The
     debts cost those arms 7 and 34 runs (2 and 26). A landed debt's Bailiff took 14.8 and 16.5 health. A heal gift
     gave 49.9 and 47.6.
  4. No route cruises (LN296). After a run's first landing of 60, fights cost a median of 6.0 and 4.0 health, against
     4.0 and 5.0 before. 45% and 38% of later fights cost 8 or more. No scaler counts the starter's cards (LN297).
  5. Parties: 6 of 15 and 5 of 15 change the searching player's answer measurably. This is the weakest reading.
- **Waiting (LN180).** Two waiters were read: one that only covers, and one that builds and rides but never lands.
  Both lose 3.6 to 13.0 health per waited turn more than the plain player in every plain and hard tier, on both pools.
  Closing in is what makes the building waiter pay at the Pay Wagon.
- **Each rule tried the other way** (draft 14.5). With no riding, the lord is never beaten and the 720 and Long Line
  routes fall under the line. With spin lost on a ride, the 720 route falls to 1.88 and 2.04.

## Found while building, each fixed in the draft

These are the draft's own faults, caught in its own simulation. Each is a decision in draft section 17.

- With the open line priced at its count, the searching player never rode. `value` now prices the line at what it lands
  next turn.
- With a spin card in the starter, one 360 cleared alone (3.06). The starter now holds no spin.
- When spin carried whole through rides, one 360 with cover was enough: random hands cleared 25% to 33%. A riding
  line's spin now unwinds a half turn, and two spin makers were cut from the pool.
- When Long Rail read turns ridden and stayed in the hand, the player rode nine turns and never landed, a waiting
  engine. It now reads grinds in the line.
- When the gods' Bailiffs had fixed sizes, taking every gift beat the player's own rule. A Bailiff now grows by half for
  each other debt owed, and while one stands she draws one card fewer.

## Late notes

All 23 rows were read at the start, at each append to the notes, and before finishing. LN315 was added after launch and
is taken. Each row's status is in the result's `late_notes`.

## Open, worst first

These are in draft section 18.

1. Runs die in the simulation: the smart arm wins 13 of 60 and 9 of 40. This is tuning for A3 and A6.
2. The parties ask too little of the line (LN315 (5), LN273), with a theory and a test.
3. The Quick Line falls under the growth line on the confirm seeds (2.35).
4. The lord wins about two fights in three.
5. The Dark Line reads far over the line in stress fights, where its cost cannot land.
6. Defense into offense (LN141): grinds and Brass Kicktail are under measure.
7. Four core asks are unfiled. A blind draft files none; T4 files those of the design taken.
8. Debts have two cards, under LN177's floors if a later stage names debts a core mechanic.
9. The share of hidden intent is not measured here (B5.23-hidden), so T5 reads it.

No follow-up automation is offered.
