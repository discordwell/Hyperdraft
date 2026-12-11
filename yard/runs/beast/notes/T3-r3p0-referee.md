# T3 r3 p0 referee: notes

- Start. Lane: the folder `stage where` prints (branch `yard/beast/T3`, uncommitted, changes under `docs/yard/beast/mechanic/`). Scratch: the folder `stage scratch` prints.
- Late notes read at start: LN6 to LN34, 29 rows.
- Read: round 2's gate verdict, round 3's revise report, round 2's referee notes.
- To do: round 2's referee findings; synthesis.md whole; sim.py and beside.py; rerun the five proofs (dev, confirm) in my scratch; my own probes (held room, plays-everything, decks of 24, single finds); the gate's three parts; 10.6 against core's maker and LN33; the row table; readings.
- Read round 2's referee (six findings) and synthesis.md whole (1704 lines). Late notes re-read: 29 rows, LN6 to LN34, none new.
- Probes to run (scratch, importing the lane's sim.py with -B):
  1. Rerun beside/finds/draws/stall specs on dev and confirm; diff against the kept files.
  2. Plays-everything with decks built to dodge panic (quiet bars: Hold the Door, Last to Leave, Lean on It; Steel Bars + Take Cover) at Act 2 and 3.
  3. Other plain decks of 17 (best single finds: Hold the Door, Steel Bars, Take Cover) beside the route decks; the plain deck holds Found You!, which 14.9 says costs the starter acts.
  4. Each route deck with its scalers swapped for blanks or plain cards: is the lead the count's, or the adders' Block (A Week Goes By, Wait For It)?
  5. Plain 17 with cards that draw; three copies of the top single finds beside three Read Me the Rules.
  6. The held room room by room: prize money per cleared room; the room of three (7.65 against 5.4).
  7. 10.6 against core's MapRules as merged, the story's hard pieces' rows in each act, the reviser's plan probe.
- Scratch set up: withslots.ts (a lease of the worker lock, 4 slots asked), mkspec.py (specA other plain decks and route decks without their scalers; specB the careless player with quiet decks; specC decks of 24 at bigger sizes), run.sh, chain1.sh. Each runs the lane's beside.py with -B; outputs in my scratch only.
- Read sim.py to line 1058 against section 2: push() is strain less the prize taken plus Fright past the nerve; the scarecrow panics too; the hand by count; the lock; the staller. value() has no term for the haul: the searching player does not play for prize money.
- LN33 held: the story's hard pieces stand at rows 6, 6, 7 (Act 1), 5, 6, 7 (Act 2), 4, 7, 8 (Act 3). The reviser's probe used Act 1's rows only. I ran its probe (a copy in my scratch) on the lane's core with each act's rows: 0 faults of 300 each, 2.57 hard rooms a plan, none with none; with round 2's `from` (hard: 3) it finds 11 faulty plans of 300, so the probe sees the fault LN33 names.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- stall repro: my runs of specs/stall.json on dev and confirm equal the kept stall-dev.json and stall-confirm.json row for row.
- Example fight reprints byte-equal. sim.py stops without YARD_TARGETS. Both names tools exit 0 on the document, sim.py, beside.py and the reviser's report (--dir docs/yard/beast/research). My runs left no file in the lane (git status: the reviser's changes only).
- specB (dev, 40 seeds; the player who plays every card, both aims; decks of the starter and seven pool cards). LN32's first proof does not hold for a deck of quiet bars and Block:
  - 3 Hold the Door, 2 Steel Bars, 2 Take Cover at Act 2's size: plays-everything wins 98.8% (98.1% better aim) of fights, 40 bosses of 40, 80 hard of 80, 9 (10) acts of 20. At Act 3's: 85.9% (86.9%), 1 boss.
  - 4 Hold the Door, 3 Take Cover: Act 2 95.3% (95.9%), 38 (40) bosses, 10 (12) acts of 20; Act 3 77.5% (82.5%).
  - 3 Steel Bars, 4 Take Cover: Act 2 86.6% (90.6%), 39 (40) bosses, 8 (3) acts; Act 3 87.2% (88.1%), 38 (40) bosses.
  - 24 cards (5 Hold the Door, 5 Take Cover, 4 A Week Goes By): 100% of fights, 40 bosses and 20 acts of 20 at Act 2's AND Act 3's size, 0.3 to 3.0 health lost in a won fight, no burst.
  - Why (to check): bars stay up while the pen stands open and nothing rattles an empty pen; grown things take turns to reach their nerve, so quiet bars pile past any push before anything runs.
- Gate part 1, new in round 3: core's damage never takes health below 0 and emits no `hp` event when nothing is lost (engine/damage.ts line 83 on), T3-zero-say holds a thing's health at 0, and no hook of the contract hears a card's damage. Section 11 keeps a scare and a card's noise as chassis `damage` operations, so the pen cannot count Fright past the nerve. Panic has no path as written; no ask covers it. The reviser's report says round 3 adds nothing core lacks.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- specA (dev, 40 seeds, the searching player, 320 fights and 40 bosses a deck; decks of the starter and seven cards). Fights won and bosses, Act 2 then Act 3; the kept route decks beside: pot 99.7% 39, 97.2% 31; days 99.7% 39, 99.1% 39; Hype 99.1% 37, 94.4% 22; the reviser's plain 95.9% 27, 91.6% 13 (my run of `plain` gives the same).
  - 3 Steel Bars + 4 Take Cover (round 2's referee's deck): 100% 40 (2.6 health lost); 99.7% 39 (10.1).
  - The plain deck with a card that does nothing in Found You!'s place: 100% 40; 96.6% 29. So the plain base is held down by one card its pilot misplays.
  - The plain deck with three Read Me the Rules for Surprise!, Put Up Bars and Found You!: 100% 40 (1.3); 100% 40 (4.6).
  - 3 Hold the Door, 2 Steel Bars, 2 Take Cover: 100% 40; 87.5% 1. 2 Hold the Door, 2 Steel Bars, 2 Take Cover, Lean on It: 100% 40; 92.2% 15. Plain with two A Week Goes By: 100% 40; 98.1% 34.
  - Each route deck with its three scalers swapped for Put Up Bars, Duck, Lean on It: days 100% 40 (5.4), 98.1% 34 (16.4); pot 100% 40, 94.1% 21; Hype 100% 40, 97.8% 33. With the scalers blank: Act 2 100%, 99.4%, 100%; Act 3 81.9% 0, 81.6% 0, 77.2% 0.
  - So: at Act 2's size the scalers add nothing over three starter cards; at Act 3's the days' add 5 bosses and the pot's 10, and Hype's cost 11. Several plain decks beat every route deck at both sizes.
  - Three copies added to the starter at Act 2's size, fights of 320: A Week Goes By 309, Take Cover 294, Steel Bars 280, A Prize 278, Hold the Door 244; the kept three Read Me the Rules 298. No one card stands out at three copies either.
- The long room (kept results-dev.json): against the plain deck of seventeen's reading the pot reads 2.22 with partners and Hype 2.05 (`against_plain`), both under `routes.line`; against the starter 3.81 and 3.53. Round 2's were 2.63 and 3.33 against plain. 7.2 counts both as clearing while 11.4 asks the harness for a base of the arm's size.
- The held room, by room (kept stall files): `haul` is the mean over won and lost rooms. In the moths' room the staller's 21 wins of 40 each pay 9 (a cell of three by the lock) where the searching player's mean is 5.8; the days deck's searching player takes 9 in 1.8 turns. The square pays the crowd, not the wait; value() does not price the haul. No pay reads days or turns: L76's first half holds by rule.
- Chain 2 reordered: specB confirm, specD (quiet decks at Act 1; decks of 24; the search with quiet decks), specE (confirm seeds for the key rows of specA, and acts), then the reruns of the kept specs.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- why.py (one process): the careless player, 24 quiet cards, the boss at Act 3's size, dev seed 0. Bars on the open pen at each press: 30, 49, 74, 98, 131, 147, 169, 196, 221, 245; the moths run in needing 39 then 71; the door locks at 105 days on turn 10; health 67 of 70 at turn 18. Nothing takes bars from an empty pen, so a deck of quiet bars and Block plays its whole hand and waits.
- specC (dev, the search, decks of 24; things five times Act 1's and six times, hits 1.75). Five times: plain 100% 40 (7.9 health lost); pot 100% 40; days 100% 40; Hype 94.7% 23. Six times: plain 99.7% 39 (12.2); pot 98.8% 36; days 100% 40 (15.7); Hype 93.8% 20. Two helpings of a route in 24: pot 95.6% 27 and 90.6% 19; days 100% 40 and 98.8% 40; Hype 100% 40 and 99.1% 37. No route deck of 24 beats the plain deck of 24 at four, five or six times; the pot and Hype fall under it.
- One slip of mine: I rewrote chain2.sh while its first copy was still waiting, and my pkill did not match it; I killed the first copy by its pid before it ran a job (the harness reported it as a failed background task, exit 143). No output of it exists.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- specB on confirm seeds agrees: plays-everything with 3 Hold the Door, 2 Steel Bars, 2 Take Cover at Act 2's size 97.2%, 38 bosses, 8 (9 better aim) acts of 20; 4 Hold the Door, 3 Take Cover 92.8%, 38 (40), 9 (12); 3 Steel Bars, 4 Take Cover 88.4% (91.2%), 39 (40), 4 (7); the 24 quiet cards 100%, 40 bosses, 20 acts of 20 at Act 2's and Act 3's size.
- specD (dev):
  - Act 1's size, plays-everything: 3 Hold the Door, 2 Steel Bars, 2 Take Cover 100% of fights, 40 bosses, 20 (18 better aim) acts of 20; 4 Hold the Door, 3 Take Cover 98.4% (99.1%), 15 (17) acts; 3 Steel Bars, 4 Take Cover 98.4% (99.1%), 15 (17) acts. The kept plain deck: 31.9%, 0 acts.
  - 24 quiet cards, plays-everything: 4 Hold the Door, 4 Steel Bars, 6 Take Cover wins 100% and 20 acts of 20 at Act 1's, 2's and 3's size and 99.7%, 39 bosses, 17 acts at five times; 5 Hold the Door, 5 Take Cover, 4 A Week Goes By 100% and 20 acts at each act's size, 19 acts at five times. plain24: 45.0% (39.7%) at Act 2's, 14.1% (26.6%) at Act 3's, no act.
  - The search and the one-ply player with the second quiet 24: 100% of fights and 20 acts of 20 at Act 2's and Act 3's size, the same as plays-everything. With that deck the three players do not differ.
  - The search, acts of 20 at Act 2's size: 3 Steel Bars, 4 Take Cover 20; 3 Hold the Door, 2 Steel Bars, 2 Take Cover 19; 4 Hold the Door, 3 Take Cover 20 (99.7%, 39 bosses). Kept: plain 14, pot 19, days 15, Hype 16.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- specE (confirm seeds for specA's key rows) and specEa (acts on dev). The search; fights won, bosses of 40, health lost in a won fight; dev (confirm); Act 2 then Act 3; acts of 20 at Act 2's size:
  - 3 Steel Bars + 4 Take Cover: 100% (100%), 40 (40), 2.6 (3.2); 99.7% (99.7%), 39 (39), 10.1 (10.4); acts 20 (20).
  - Plain with three Read Me the Rules: 100% (100%), 40 (40), 1.3 (1.5); 100% (100%), 40 (40), 4.6 (4.7); acts 20 (20).
  - Plain, a blank for Found You!: 100% (100%), 40 (40), 8.9 (9.7); 96.6% (93.1%), 29 (18); acts 20 (20).
  - Days deck, its scalers swapped for Put Up Bars, Duck, Lean on It: 100% (100%), 40 (40), 5.4 (5.9); 98.1% (99.1%), 34 (37), 16.4 (17.3); acts 20 (20).
  - Pot deck, same swap: 100% (100%), 40 (40), 6.2 (8.1); 94.1% (92.8%), 21 (17); acts 20 (20).
  - Hype deck, same swap: 100% (100%), 40 (40), 5.2 (6.0); 97.8% (98.8%), 33 (36); acts 20 (20).
  - Kept, beside: plain 14 (15) acts; pot 19 (18); days 15 (19); Hype 16 (16).
- Findings so far: (1) plain decks outrun every route deck, worst 4; (2) plays-everything wins with quiet bars and Block, worst 4; (3) panic has no path in the contract as 11 writes Fright, worst 3; (4) no route clears routes.line against a plain deck of its size, worst 3; (5) small things, worst 1.
- Now: the reruns of the kept specs (finds, draws, beside on both pools); the report.
- Report drafted at run/results/T3/r3/p0/referee.md (five findings: worst 4, 4, 3, 3, 1; twenty-three readings). Two places wait on the reruns.
- specD on confirm seeds agrees: plays-everything at Act 1's size 100% and 20 acts (3 Hold the Door, 2 Steel Bars, 2 Take Cover), 97.8% and 13 acts (4 Hold the Door, 3 Take Cover), 98.8% and 17 acts (3 Steel Bars, 4 Take Cover); both quiet decks of 24 100% and 20 acts at each act's size, 18 to 20 acts at five times. The search and the one-ply player with the quiet 24: 100% and 20 acts at Act 2's and 3's size on confirm too.
- Reruns equal to the kept files so far: stall dev and confirm; finds dev (58 rows); draws dev (33 rows); sim.py's own parts on dev (players, acts, dare, routes, crowd: every key of results-dev.json equal). Waiting: beside dev, finds confirm, draws confirm, beside confirm, sim.py on confirm.
- 14.4 held against the kept otherway-dev.json by script: every cell I read matches. With round 2's plain numbers (12, 13, 12) at Act 3's size: plain 93.8% and 20 bosses, Hype 94.1% and 21, pot 98.8% and 36, days 99.1% and 40. So the cut took 7 bosses from plain, 5 from the pot, 1 from the days and none from Hype.
- Late notes re-read: 29 rows, LN6 to LN34, none new.
- Reruns, all done: stall, finds, draws and beside on dev and confirm, and sim.py's own parts on dev and confirm. Every one equals the kept file (cmp.py; ten files). Not run again: specs/otherway.json, and the cmp-*.txt comparisons of rounds 1 and 2.
- Report finished: run/results/T3/r3/p0/referee.md. Five findings (worst 4, 4, 3, 3, 1): plain decks still outrun every route deck; the player who plays every card wins with quiet bars and Block; panic has no path through the contract; no route clears the growth line beside a plain deck of its size; small things. Twenty-three readings. The gate's three parts fit by their words but for panic's path.
- Both names tools exit 0 on my report and these notes. The lane holds the reviser's 17 changed files only, all under docs/yard/beast/mechanic/; no bytecode folder; nothing committed; no ask filed; no process of mine left running.
- A second slip of mine: one names-tool run wrote a temp file of a few lines to the OS temp folder and removed it at once; every other scratch file is in my seat's folder.
- Late notes re-read before finishing: 29 rows, LN6 to LN34, none added while I worked.
