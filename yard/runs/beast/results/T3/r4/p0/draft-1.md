# T3 r4 p0 draft-1: Cornered

One complete mechanic, drafted blind from the owner's words of 2026-12-12 (LN170 to LN180, LN187):
`docs/yard/beast/mechanic/draft-1.md` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T3`,
uncommitted). Its simulation is in this seat's scratch folder, `yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-1/`
(`sim.py`, `make_specs.py`, `battery.sh`, `analyze.py`, `tables.md`, `example.txt`). Notes:
`run/notes/T3-r4p0-draft-1.md`.

## The mechanic in five lines

- Draw five; no energy; every card free and Loud (its number frightens every loose thing).
- A thing's Fright fills its nerve; full, it is Cornered.
- Cages: one stands at the fight's start, one more each turn, an unused one stays, cards put up more. At the press each
  empty cage takes one Cornered thing, out of the fight.
- A Cornered thing with no cage bites twice as hard. Nothing undoes Fright or opens a cage.
- Two core mechanics, the catch (Fright and cages) and Hype; three routes (the Host on Hype, the Crowd on the noise made
  this turn, the Cellmates on cages); dares carried as the risk module.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`; no check is registered, so the session judges by hand.

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1; X4-contract.md) | Every rule is a member of `cage` (defining): `atZero: "stays"`, `cardOp` for every scare and Loud number (LN36's path), `beforeBlock` for the doubled hit, `endTurn` whose payload names who goes in, `hooks.turnStart` for the new cage, `intentHidden`, `value`, `scales`, `progress`, `run`, `check`, `Tuning.playedStaysOut`. No member core lacks; no new ask of core | draft section 14.1 |
| Three or more growth systems (L9) | Four: the deck, Ruth's pages, trophies, the block; their multiplication worked | draft section 6 |
| The risk module writes none of the defining module's state (L62) | `dare` keeps its own state, hears `caged` events, pays by `gainGold`, bills by a chassis hit; its `writes` names nothing of `cage`'s | draft sections 13, 14.2, 14.3 |

## The task's parts

| The brief asks | Where |
|---|---|
| What is scarce, one sentence | draft 1 |
| Engine size from the research's costs | draft 14.1, "What it costs to build" (research 5.2) |
| A whole example fight, turn by turn | draft 11: two, Act 1's *The Drain* and Act 2's boss |
| Three or more growth systems that multiply; each route's scaler and what is arranged; each breaks a little and none alone | draft 6, 7.1, 7.2 |
| The copy checks, a line each | draft 15 |
| Hidden intent only with a visible answer (B5.23) | draft 10 |
| The built things of a fight; what is made from what | draft 12.1, 12.2 |
| The map's kinds, rows, widths, spacing; a harder fight pays more | draft 12.7 |
| A simulation with a random, a greedy and a searching player over the same fights; each scaler alone, with partners, among random cards | draft 16, 7.2 |

## What the simulation read

Population: 96,120 fights and 3,280 acts of seven fights, five players (random, every-card, slow, greedy, search),
dev seeds 1 to 50 and confirm seeds 100001 to 100050; no fight ran to its 30-turn limit. Dev, confirm in brackets.

- **The starter at Act 1's size, 450 fights a player:** search 100% (100%) won, 14.6 (14.7) health lost a won fight;
  every-card 99.8% (100%), 18.1 (18.5); greedy 91.3% (91.8%), 13.7 (14.1); slow 94.7% (95.1%), 17.9 (17.9); random 65.1%
  (67.6%), 43.1 (41.8). Act 1's boss: search 50 (50) of 50, slow 26 (28), greedy 11 (13), random 0.
- **Each scaler three ways, Act 3's boss of 40:** the Host 39 (40) with partners, 36 (36) among random cards, 2 (6)
  alone; the Crowd 32 (31), 28 (24), 0 (0); the Cellmates 38 (30), 35 (23), 1 (0). Among random cards each route loses
  60% to 75% more health a normal fight than with its partners.
- **Beside plain decks:** with the scalers swapped for plain cards, Act 3's boss falls 24 (24), 15 (19) and 11 (14) times
  in 40. Acts cleared with health carried: at Act 2's size the Host 40 (40) of 40, the best plain deck 39 (39); at Act
  3's size the Host 12 (12), the best plain deck 7 (4), the Crowd 2 (0), the Cellmates 6 (0).
- **The safest slow line** (LN180) wins about as many fights, loses 7% to 78% more health and takes a fifth to two thirds
  of a turn more; with the starter it loses Act 1's boss 24 (22) times in 50, the searching player none.
- **Deck manipulation twice beats once** (L26): Act 1's boss 0, 30 and 60 of 60 with no, one and two Read Me the Rules.

## What was carried from round 3, what was dropped, and why

Carried: things frightened to their nerve and caged (the premise), every card free and loud, Hype as built, the dares,
the map of round 3's 10.6 (with LN39's hard count and LN125's Rest kind), Found You!'s hider rule. Dropped: bars, the
push and strain, the class rattle and the held door (the safe line, LN179, LN180); the pot (it did the bars' job,
LN173, LN174); the days on the door and the lock at a hundred (not understood, LN171, LN172; the hundred days now live
as a cell's chalk at home, with the dated comment and a change-list heading, draft 12.4); panic and the burst (the soft
lock's loop, LN152); Shaken (a reason to wait); the half-deck hand (a card found cost nothing); Duck's calm (a cage every
turn is LN153's answer). Draft section 18 gives each row.

Open asks to the gameplay lane: none is assigned to T3. `T7-burst-half` (no stage) is about round 3's burst, which this
draft has none of.

## Decisions the owner might have been asked about

- **Cages count how many go in; bars are gone.** A fixed one door a turn made Block decks beat every route in this
  seat's first pass; cages saved from quiet turns gave each route its reading. Overrule: bars return as the cage's
  capacity in `cage`'s tuning.
- **No held door.** LN179, LN180. Overrule: a held state with a price that rises each turn, read by the slow player.
- **The hundred days leave the fight** (draft 12.4). Overrule: the owner names a job for the days in a fight.
- **Plain draw is a cantrip.** With free cards a quiet draw-2 made the plain deck of three of them the strongest at both
  sizes. Overrule: Read Me the Rules draws 2 at Loud 3.
- **Later acts grow by nerve more than hits.** Tested: at Act 3 with nerve 2.0 times and hits 0.7 times Act 1's the
  four-cantrip plain deck cleared 20 acts of 40 and the Host 7; at 2.6 and 0.6, 7 and 12. Overrule: A4's and A6's numbers.
- **Last to Leave bets two heads.** Its one-head bet was won 284 times of 354 (80%). Overrule: one head.
- **No ask filed.** The screen's cages and Cornered marks are T7's and the shell's; a blind draft leaves the asks to the
  synthesis, which files those the kept mechanic needs.

## Done

The mechanic, its starter and pool of 31 kinds, 14 trophies, its parts and share against the reference's floors (every
count meets them at 34 kinds), three routes read on two seed pools, the waiting and soft-lock answers, two example
fights, the map, the contract, the copy checks, and every name checked against the belongs list, the entries list and
the SCP Wiki's titles (three renamed).

## Open, worst first

1. The Crowd and the Cellmates clear fewer acts than the best plain deck at Act 3's size, losing more health in normal
   fights while winning more bosses (draft 7.2).
2. Everybody's Watching and Mixed Company read worse than the junk card in the starter; Watching's cause is tested
   (it corners things with no cage at the press), Mixed Company's is not found (draft 16.5).
3. The greedy player loses bosses the every-card player wins: a pilot fault, so its route readings are not used (16.3).
4. Look Over There! is the strongest single find, 8.6 health a fight against 10.4 next (16.5).
5. Skip the Intro, Never Seen Anything Like It and Last to Leave's two-head bet are not simulated.
