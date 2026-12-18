# A3 r2 p0 fixer: notes

Lane: the gameplay lane of delve, at deec99cd6 with revise's 64 uncommitted paths.
Scratch: `pnpm yard stage scratch A3 --game delve --round r2 --part p0 --seat fixer`.
Work list: the referee's findings F1..F18 (of: gate), run/results/A3/r2/p0/referee.md section 6. F19 is tuning (T4's), not mine.

Late notes at first read: 192 rows, LN1..LN376.

## Log
- F1 cause found: the routes lab plays its fights with every foe's health x10; there the t2 turn search (beam 10, rows grown a
  card at a time) fills its beam with a Pick and a Chisel at each block, and the Anvil alone and Temper alone rank below
  them, so the row holding both is never grown. Starter+Temper+Anvil on fight 13 x10: 0 of 128 hands that hold both lay
  both. Whole runs (no stress) lay both in 128 of 128. Mend: the course search seeds every two staying things side by
  side (mechanics/course/row.ts `standPairs`, index.ts seeds). Quick gain of the Anvil for Temper: -1.56 -> +12.0.
  Test: test/pool/fixer-r2.test.ts "the routes measure's pilot lays the Anvil and Temper..." (fails without: 6 of 6 missed).
  A road bonus for a standing maker was tried and is not needed (removed).
- F4: Deep Echo's repeat climbs (`climb`, ops/noise.ts `climbed`): the k-th fire more needs rise(k) marks. Probe: marks
  1,2,3,6,9,12,17,... 367 at Work 30 (was 585 at Work 10). Test fixer-r2 "F4".
- F3 (LN291): noise `bolderAlone`: while only woken foes stand, each gains Rise 1, 2, 3... at each turn's start (rule
  noise.one-a-work). Probe: lone wolf vs a top-metal wall, Wren laying nothing: Wren falls at turn 13 (without: wall 422 at
  turn 29, Wren untouched). Test fixer-r2 "F3". Seed 1001200 not reproduced on today's content (random draft won).
- F7: Frost Wedge (boss, quarry): Cracks gain half again at turn start; a ring each Work. Boss keepsakes 11; plan relics 55.
- F8: core mechCardText/Mechanic.cardText take the run's relics; observe/hand pass them; course words read keptData +
  Dovetail's footing. Mossy Cairn: a Cairn standing digs as a Pick (the face block). Tests fixer-r2 "F8".
- F11: Anvil in edge partners and the smith's best deck (for the Hatchet); Ore Cart out of lode partners.
- F14: count `beyond` declared (course). noise.toward left: the counts reading cannot see past the next turn's start.
- F15: hitGuard scales with "course:Guard Wren has".
- F18: plan cards comment, growth line, promise 33's "lights standing"; rules.json synced.
- F5 cause: the routes lab scales the noise's arrivals x10 with the foes, so its pilot lays no noisy card: Feather and Plug
  laid 0 of 70 hands (x10) vs 34 of 70 (arrivals at own health). Ask A3-stress-arrivals. Plan comment.
- F2 cause: Muffle and Sap pay in the census (+2.88, +1.70) but the partial fit weighs them -12.5, -7.1; the mend is a
  refit (running: fit.sh on snapB).
- Measures running at 09:45: width arms (snapA), fit (snapB), routes + routes-tier (snapB). Lane content d366372f35629b86.
- 10:16: the refit stopped: 39 of 40 decision runs in 41 min, its last stuck, no label begun, under a load near 95. F2's
  refit is left; cause and evidence stand. Coverage runs on the installed table.
- F6 read: 21 sets with intervals above 0 (synergy.log, synergy-stress.log, *-3.log); winning decks by kind from 97
  measuring-player runs (kinds.ts): mason 33% of wins, mixed 27, lode 16, lamplight 10, cairn 7, edge 4, quarry 4.
- F16 so far: seed 1 rides (Spit as a partner), seeds 2-5 arranged with Heaped Cairns.
- The fire census on snapB: 1 T2 run never ended (Regular dev seed 1002124, act 2, the Lake Serpent at 201 behind a wall
  for 100 turns, the census T2 laying Spit and Braces). Cause: the sim's leaf bent an open state under a win that carried
  the open state's own module worth (packages/sim/src/eval.ts `evaluate`, `underTheWin(v, win + hp + mech)`), so Wren's
  Rise to come (statusAtLeaf 120.6) and what stands (course worth 255 open, 31 won) ranked the open state 351.9 above the
  win 300.8. Mend: bend under the win with min(0, mech). The seed then wins. This is LN291's class at its root.
- 10:40: the measuring player farmed too under the old bound (Shim, Brace, Brace at the saved state); with min(0, mech) it
  and a probing T2 lay Chisel, Pick, Pick and win. Tests fixer-r2 "LN291 (F3): ..." (fixture test/fixtures/a3r2-serpent-farm.json).
- Snapshots load two copies of core (relative imports vs @yard/* through the lane's node_modules): t2 dev 300..307 differ
  from the lane on 3 of 8 seeds. Snapshot readings are other samples, not the lane's paths; the gate's coverage runs in the
  lane (coverage-lane.sh). The width arms on snapA were stopped (old bound; one run farming for an hour); arms2.sh reruns
  best decks and widths on snapB with the bound mended, 80 runs each.
- 10:44: the fire census in the lane (bound mended): 16 cards never played (Muffle, Standing Stone, Set the Foot,
  Counting Stones, Read the Stones, Staggered Stones, the Anvil, Lamp Niche, Night Eyes, Dowsing, Quarryman's Bar, Hold
  the Split, Fault Line, Sap, Clear the Rubble, Counterweight), Lucky Coin, 0 problems, 1 sampled stalemate. Written to
  run/lab/coverage.json.
- Drive Home seeds 1-12: arranged 9, rides 2 (Spit taken as a partner), pool-fed 1.
- 11:20: snapshots read differently from the lane even with the same code: the routes base on snapB read early 12.2,
  late 13.3 (growth 1.09) and in the lane 14.8, 13.0 (0.88), the pair seeds making no difference in either. The snapshot
  loads core twice (relative imports and @yard/* through the lane's node_modules). So every snapshot reading (revise's
  arms on snap1/snap2 too) is of an engine that is not the lane's. Stopped the snapB jobs (arms2, routes-tier, strength,
  the 20-run fit at 620 of 639 labels). Kept as indications only: snapB routes (1 arranged route, 26 pool-fed), arms2
  best decks (edge 79/80, cairn 80/80), decks by kind, synergies, Drive Home seeds. Re-reading in the lane: routes, arms.
- Lane readings: width0 37/60 (Temper 1 of 58 offers, Fold 51 of 52, Prop 15 of 15); width4 stopped at 42 min unread
  (width0 took 10); best route decks edge 34/40, cairn 40/40, mason 40/40; strength: none carries at the starter's
  tier, Cairn carries tier 3 (1.7x Read the Grain), Temper in no tier's top eight. F1: temperPer stays 2. F12: stays 0.
  Routes (lane, 3 workers) running since 11:51; decks by kind and synergies in the lane after.
- 12:42: the eval.ts bound broke the sim contract test X4c 7 (a module's worth counts in full at an open leaf however
  large). Moved the mend into delve's course leaf: at an open leaf what the course is worth past what the run carries out
  (ore dug, the pack's ore) is at most what felling every foe standing is worth at the leaf (value.ts `FIGHT_CAP`,
  `courseValue`); eval.ts back as it was. The farm state: the measuring player and a probing T2 win; fixer-r2's two
  tests fail with FIGHT_CAP Infinity. value.test.ts's NO_CAP plant lifts it too.
- 12:52: FIGHT_CAP flattened ordinary positions (3 tests: first-minute budget turn, probes-r9 R1 and R2). Replaced by a
  contract member: core Mechanic.wonValue (what a won leaf now holds of the module's worth) and mechWonValue; sim
  evaluate bends under w.win + hp + mechWonValue (X4c 7 kept: a module with no wonValue counts in full). Course wonValue =
  the ore dug and the pack at the run's price; noise 0. All targeted tests pass; fixer-r2's two fail without it.
- 12:51: routes in the lane written to run/lab/routes.json (content d366372f35629b86): 3 separate arranged routes (Fold +
  Raise a Course + Buttress; Light the Room; Every Weak Spot), self-starting Struck Lode (kept), Drive Home pool-fed
  (filler 2.65 [2.32, 2.91] against 2.50), Temper dead at 2.41 with the Anvil, Feather and Plug dead, Burst rides Struck
  Lode. bold.routes passes; bold.spike-proved fails on Drive Home (band).
- 13:25: discover's idck-cause test fails in the lane with or without this seat's core and sim changes (HEAD versions put
  back, still fails; the trunk passes): a fault of the lane's base. mechWonValue returns null where no module states one.
  Drive Home lane seeds 1-9 read; the sim and discover suites running (suite-10).
- 13:50: report written to run/results/A3/r2/p0/fixer.md. Drive Home lane seeds 1-12: arranged 7, rides 4, pool-fed 1.
  Late notes at the last read: 192 rows, LN1..LN376, unchanged.
