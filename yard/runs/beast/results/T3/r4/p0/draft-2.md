# T3 r4, draft-2: the box

The draft is `docs/yard/beast/mechanic/draft-2.md` in the gameplay lane (the checkout `yard-trunk-lanes/harness`, branch
`yard/beast/T3`), written blind from the owner's words of 2026-12-12 and the research done again. It replaces the file
of the same name from round 1. Its throwaway simulation and every result file are in the seat's scratch,
`yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-2/` (`sim.py`, `trace.py`, `runall.sh`, `lease.mjs`, `out-dev/`,
`out-confirm/`, `example-monitor.txt`). No code changed; nothing committed.

## The design in five lines

- What is scarce in a turn is room in the box: every card is loud and drives things toward their nerve, whatever
  reaches its nerve runs into the box at once, and at the press the box holds only what its bars can take.
- Every press shuts the door or bursts the box. Nothing waits behind an open door (LN179). A loose thing frightened
  past half its nerve is Cornered and bites harder each turn it stays loose (LN180).
- Three counts the player grows: Fright on each thing, bars on the box, Hype on him (kept as built, LN175). The pot
  and the days are gone from the fight (LN171, LN173, LN174). Nine kinds of count on the screen, each with what
  raises it and what it does for him (draft 2.9, LN172).
- Two core mechanics by their parts (LN177, LN189): the cage (Fright in, bars to hold it) and the show (Hype), each
  with makers of several shapes, a multiplier, converters, protectors, cash-ins and trophies. A pool of 48 card kinds
  and 15 trophies; Loud is the price 22 of the 48 pay, as Exhaust is the Ironclad's (draft 3).
- Three routes, each arranged: the stampede (Spooked things), the show (Hype), the build (bars kept by Scaffolding and
  doubled). Dares stay as the risk module, judged at the next shut so no rule fires on an announced turn (L75).

## The gate, part by part (graph.ts T3: by hand)

1. **The module's contract fits (6.1; X4-contract).** Draft section 11.1 names every member of `box` (defining) the
   contract has, with its job: `atZero: "stays"`, `cardOp` with its target (the run-in happens inside it), the press in
   `turnEnd` with one `defeatEnemies(..., "caged")` a press, `enemyOp` (`burst`, `cut`, `shut`), one `endTurn`
   payload, `draw` (half the deck), `intentHidden`, `progress` (never falls), `value` (a cage priced above the room
   it leaves, per HR-A), `scales` for every reader, `run` (the block), no `hub`. 11.4: no new core member is needed;
   every one is HR-A's or older.
2. **Three or more growth systems (L9).** Draft section 6: the deck, Ruth's pages, trophies, the block, with how each
   multiplies the others and a worked case.
3. **The risk module writes none of the defining module's state (L62).** Draft sections 5, 11.2 and 11.3: `dare`
   keeps its own list, reads only the box's public `shut` and `burst` events, bills through `dealHit` and pays through
   `gainGold`; its `writes` names only `dare`; the test plan (byte-equal box state around every dare member, and a
   planted dare that takes a bar stopped by the engine's comparison).

## The task's list, item by item

| Item | Where in the draft |
|---|---|
| What is scarce, in one sentence | 1 |
| Engine size from the research's account | 12 (`engine-costs.md` section 3, row by row: all S but the `box` module and the client, M) |
| A whole example fight, turn by turn | 9 (Act 1's Hall Monitor room, the simulation's search, seed 1000024) |
| Three or more growth systems that multiply; the routes, each scaler and what feeds it | 6, 7.1 to 7.3 |
| Each route breaks the game a little once arranged; none alone or beside any cards | 7, 14.3, 14.4 |
| The research's copy checks, a line each | 13 |
| Hidden intent only with a visible answer (B5.23) | 8 (hiders; SCP-3125 found again each turn it is aimed at) |
| The built things of a fight, and what is made from what | 10.1, 10.2 |
| The map: kinds, rows, widths, spacing; a harder fight pays more | 10.6 (with LN33, LN39's counts and LN125's either stop) |
| The simulation: random, greedy, search over the same fights; each scaler alone, with partners, among random cards | 14 |

## The simulation's numbers, with their population

Population: 20 dev seeds (1,000,000 + 7i + 3), then 20 confirm seeds (2,000,000 + 7i + 3), never the frozen pool;
eight Act 1 fights a seed (160 fights a player a deck), 10 acts with health carried; one process under the worker lock.
Confirm in brackets.

- **The players, the starter at Act 1's size.** Fights won: random 15.0% (9.4%), plays everything 51.9% (38.8%),
  greedy 62.5% (61.9%), search 100% (100%). Acts cleared of 10: 0, 0, 0, 8 (0, 0, 0, 7).
- **Route decks beside plain decks of their size**, the search. Act 2's size, 17 cards: plain 95.6% (91.2%) and 15
  (12) bosses of 20; stampede, show and build each 100% and 20 (20). Act 3's size, 24 cards: plain 97.5% (99.4%) and
  18 (20); routes 99.4% to 100% and 19 to 20.
- **Each scaler three ways** (the routes measure's long room, the search; alone / with partners / partners only /
  among random cards). Act 2's size: stampede 1.30 / 2.27 / 1.23 / 1.43; show 1.03 / 2.20 / 1.03 / 1.71; build
  1.63 / 3.31 / 1.39 / 1.86. Act 3's: 1.38 / 2.40 / 0.98 / 1.57; 1.11 / 2.79 / 1.21 / 1.91; 1.58 / 3.76 / 1.51 / 2.10.
  Confirm orders them the same (draft 14.4). Each needs its partners.
- **The safest slow line (LN180).** Bars first, a little Block, a scare only when the box can take everything: wins
  84.4% (80.6%) of Act 1's fights and no boss, losing 35.2 (33.4) health in a won fight against the search's 14.8
  (16.0), over 6.04 turns against 3.76. What presses it: the room's hits every turn and the Cornered bite. No state
  stops a thing's move.
- **A card that draws (L26).** Two draws: 8.1 (6.4) health lost and 19 (18) acts of 20; two dead cards: 15.6 (14.0)
  and 11 (9).
- **Each rule the other way** (draft 14.6): Cornered, a cell taking every bar, panic and Spooked's half push each
  chosen on its reading; v0.5's Shaken in Cornered's place lets the careless player win two thirds of Act 1's fights.
- **No soft lock (LN154).** No fight in any result file ran to the 60-turn cap (`capped` 0 everywhere).

## What was carried from v0.5, what dropped, and why

Draft section 16. Carried: the premise and Duck's calm (LN152 to LN154), nerve, Fright, panic, class as what it takes
to hold, every card Loud, no energy, the half-deck hand, Hype and its readers, dares, the block, Ruth, Nan, hiders,
the Site's plan, the bosses. Dropped: the pot (it did the bars' and Fright's jobs at one press), the days and the
hundred-day lock (paid nothing before a hundred, rose from a cost, fired on a count), the held door (the safe wait),
the rattle, Shaken (it made Fright a guard), the scarecrow, and bars standing after a shut. New: Cornered, Spooked, a
burst that calms what it lets out, mid-turn run-ins, 24 new card kinds and 7 new trophies.

## Open, worst first

1. **The stampede and the build forgive careless play.** At Act 2's size the player who plays every card wins 88.8%
   (87.5%) of fights with the stampede and 81.9% (80.6%) with the build, against 30.0% (28.1%) with the plain deck.
   Theory: each scaler acts on every thing at once and its quiet partners hold whatever runs in, so order and aim
   matter little once it is down. Whether each still asks enough late in a run is LN137's; the pool stage reads it.
2. **The stampede's spike reads under `routes.line`** in the long room at both sizes (2.26 to 2.48). Theory: the long
   room brings in one unspooked thing for each caged, so the chain runs through two at most; a room of four to six is
   longer. The numbers to move are Party Popper and Air Horn's reach.
3. **At Act 3's size a plain deck of 24 is level with the route decks** (v0.5's open case): Act 3's things are A4's
   and A6's to size against the deck Act 2 leaves.

Not done: 14 of the pool's 44 card kinds and the dare cards are not simulated (named in draft 14.9); the bosses of Acts
2 and 3, the Porter, the guards' cuts, the Hall Monitor's door and the hiders are not simulated; the asks for the box's
plate and the panic bar are named in draft 11.4 and not filed, since the synthesis files the chosen draft's asks.

One process note. At 23:15Z I stopped a stale run of my own with `pkill -f` on two patterns; the second,
`sim.py .*--pool confirm`, could have matched another seat's confirm run had one been going. Every later run of mine
went under the worker lock. A seat that finds a confirm run cut short at that time should run it again.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN200, 86 rows, none added while I worked.
The result lists each row.
