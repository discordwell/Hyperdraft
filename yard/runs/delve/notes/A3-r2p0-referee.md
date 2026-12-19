# A3 r2 p0 referee: notes

- Started. Lane: the gameplay lane (`pnpm yard stage where A3 --game delve`). Late notes read at start: 192 rows, LN1..LN376 (last LN376).
- Read revise.md, the four critics, revise's decisions (its scratch decisions.json), r1's referee for format, plan.ts, the A3-placed late notes in full (43 rows).
- Dumped the decided pool from the engine (lane working tree, revise's uncommitted changes): 106 kinds (6 starter, 100 dealt), Hook held out, 47 keepsakes + 7 waiting. Scratch: pool.json, cards.txt, sig.py, sig.txt.
- Structure test (numbers removed, selectors and flags kept): only Pick/Mattock (both starter) match exactly. Near pairs by one selector: Bar/Brittle (by), Sap/Find the Grain (who), Read the Grain/Shim (at), Pen Them In/Bright as Day (count), Hold the Split/Brace the Door (count), Wedge/Sap (status), Sledge/Hatchet (who), Dazzle/Ambush (who).
- Found: the Anvil is in no road's partners (skeleton ROAD_POOL.edge) and not in the smith's best deck (players/decks.ts), though bold R2 asked both. Census routes read the edge deck without it.
- Plan counts: cards 101 = 100 dealt + Hook held (skeleton convention); comment says all four held cards are in (Hook is not). relics 54 = 47 + 7. 
- Fresh run-folder verdicts (16:31Z): bold.routes pass (4: Capstone+Landslide, Fold+Raise a Course, Light the Room, Every Weak Spot), spike-proved pass (Struck Lode apart), fire-census fail (18 cards + Lucky Coin).
- Late notes re-read at this append: 192 rows, LN1..LN376, unchanged.
- Probe (scratch loop-probe.ts, loop-probe.txt): Deep Echo, Read the Grain, Dowsing, Pick on the face, laid each Work from a 4-card deck on delve_fight_5: the dark's marks double every Work (1, 2, 4, 9, 18, 36, 73, 146, 292, 585), ore dug with them; with health raised, a step takes 0.8 s at Work 21 and 14.8 s at Work 25 (time doubles each Work). Revise's open item 10 is a real defect, reproduced. Control without Deep Echo in loop-probe-noecho.txt.
- Routes reading (run/lab/routes.json): Temper's partner search had 98 candidates (the Anvil, Mark, Heirloom, Hone among them) and chose none. Revise's reason "no card in its hands works an edge" is wrong for the partner phase.
- Late notes re-read: 192 rows, unchanged.
- Revise's LN302 arms (its scratch arm-temper-*.json): both drafted arms took Raise the Fold on 84-90 of ~90 offers (the snapshot's fixed seeds), the Anvil did not exist yet; makers taken: Hone 25, Heirloom 15, Mark 6 picks in 100 runs. So 55 of 100 is a reading of Temper beside the Fold, not of the smith's route.
- Boss keepsakes counted: 10 (LN362 asks 11). plan.scalesSaid stale vs faces (base problem, T4's check).
- Late notes re-read: 192 rows, unchanged.
- Report written: run/results/A3/r2/p0/referee.md (findings F1-F19, owner readings O1-O3, rows table section 4).
- Late notes re-read before finishing: 192 rows, LN1..LN376, unchanged.
