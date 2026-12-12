# A2 r1 p1 solo notes

- 11:31 start. Lane: yard-trunk-lanes/gameplay (branch yard/delve/A2, clean at 1118114c0). Scratch: yard-trunk-lanes/delve/scratch/A2/r1/p1/solo.
- Late notes read at start: 141 rows, LN1..LN164 (LN164 new since launch list, placed A2). A2 rows: LN29, LN42, LN43, LN52, LN56, LN59, LN66, LN164.
- Job (p0): t2 --policy prior, regular, dev 0-99: 0 won, every reward skipped, 75 die at fight 6 (The Thaw elite).
- sim:fights on the job's pilot (scratch fights-job-pilot.*): 3.94 fights a run; elite fights 57.5 HP lost a fight.
- CAUSE 1 (read in code): the run policy scores a card by its face's features (policy.ts cardFeatures/faceFeatures); delve's
  faces carry no effect (the course fires them), so every card scores take(-2)+cost(-2.19 x width)+takeDeck < skip (0).
  Every reward and the first morning (content.firstChoice, LN122) are skipped by every harness player, the measuring
  player included (RUN_SEARCH rolls out hub acts only). fit.ts fits only keys in PRIOR_WEIGHTS.
- No search.json: measuring player searches at T2's beam 10; the lane's strong player (runs.ts STRONG) at 60.
- Since base 28b40f2dc: map, runWorth 3, noise cell 10/20 a fight won, midpoint fell 4->2, magnitudePast/digPast, first choice.
- Action count (scratch count.ts, count-job-pilot.json): 100 runs, 3299 Works, 10 with a strictly dominating neighbour
  (swap of two equal-width cards, or one more hand card on a free block, stepped on the true state): 4 Chisel held with a
  block free, 4 wall after Chisel (debatable: Chisel raises the wall's tier), 1 Brace after Chisel, 1 dig in place of a kill.
- packages/sim policy.ts: firedByModule/moduleCardKey/priorWeights; bin/fit.ts passes priorWeights(game). Fit running:
  --bot t2 --policy prior --hard --seeds dev, dir games/delve/players/fit, write players/run-policy.json.
- test/pilot.test.ts: 11 end-turn actions x right/wrong x 2 pilots (measuring player, job's pilot) all pass at once;
  forge: forgeChoice raised the Fold that does not count (T5-forge-fold) -> fixed in players/runs.ts; forgeMenu lists the
  counted copy first (mechanics/course/forge.ts). Both regression tests fail without their fix.
- LEAF DEFECT found by count.ts + why.ts: a light beside the course was priced by the hits of every foe behind the front with
  no bound, so felling a weak foe behind lowered the leaf (1000045 fight 7 t6: 45.6 hold Chisel vs 38.6 fell the wolf).
  All pilots (t2, t2 beam 60, c3) held the Chisel. Fixed in value.ts lightWorth (per foe capped at its fall's worth);
  regression test pilot.test.ts on fixture a2-chisel-held.json fails without the fix. value.test.ts break V16 plant updated.
- "wall laid after Chisel" flags (4): the leaf already prices the better row higher; t2 at beam 10 misses it (beam 60 finds 3 of 4).
- Owner-line probes (players-run.ts, Hard, dev 0-199, on the map): head Tor 44/193 (22.8%), 2.84 fights before;
  runWorth 1 +1.0 [-3,+5]; +cells 0 +1.6 [-2,+6]; harderOre 0 +0.0 [-4,+4]. Fight count before the Tor dominates.
- Search: row.ts `swapped` (any two cards of one width) replaces liftedFirst in course search.grow; the job's pilot's
  3 remaining order misses -> 0 plainly wrong of 2916 Works (count-job-pilot-swap.json); regression test on fixture
  a2-wall-first.json (red with grow = grownInto alone). Delve suite 742 pass. The 100 empty Works are each run's last Work
  (every row the hand allows ends the run).
- Owner-line headfix (leaf + swap) vs head: Tor 44/194 vs 44/193, paired +0.0 [-1.4,+1.4]: not the Tor gap's cause.
  Seed spread: dev 200-399 Tor 35/189 (18.5%) vs 0-199 22.8%.
- Asks: T5-forge-fold answered; T5-smith-forge declined to A3 (LN138/145/147/149 place Temper at A3).
- Round 1 fit table: lambda 1000; take +4.83, cost -0.43; Cairn +20.4, Temper +18.4, Lode +8.9; Drive -9.75, Pick -9.8.
  Held-out value lost 45.3 -> 6.4 HP; split-half where it matters 97.5% of 40.
- Hard, dev 0-99, the job's pilot (t2): prior 0 won, 0 reach act 2, Tor 0/15, 2.99 fights, 0 of 300 offers taken;
  round-1 table 6 won, 94 reach act 2, 47 act 3, Tor 94/97, Mason 47/90, 10.3 fights, a card at every offer
  (Temper 227/228 first mornings, Cairn 137/137, Drive Home 0/223, Pick 0/110). Measuring player prior (dev 0-39):
  0 won, 23 reach act 2, Tor 23/33, 0 of 224 offers.
- Report draft written: results/A2/r1/p1/solo.md (placeholders FIT, READ, LN164, ROWS, DECISIONS, DONE).
- Fit done (1749 s): round 2 lambda 300; held-out value lost 29.4 -> 10.1 HP (random 25.7); split-half where it matters
  89.4% of 311 (card 87.5% of 224, board 95.9% of 74, fence 84.6% of 13); all labels 50.5% of 928. trust.split-half 60
  -> used. Table: Temper +43, Cairn +34, Lode +21.6, Light the Room +14.1, Drive -13.6, Hone -14.1, Pick -11.6, take +5.2,
  takeDeck -0.94, elite +30.9, eliteDay +41.3. Labels (23 MB, 1,014 files) moved to scratch fit-labels/; the lane keeps
  config, tables, census, decisions, cards.tsv, board.tsv (348 KB).
- Job pilot, final table, Hard dev 0-99: 9 won, 95 act 2, 58 act 3, Tor 95/99, Mason 58/92, 998 of 1086 offers taken.
- Measuring player, r1 table, dev 0-39: 6 won, 38 act 2, 25 act 3, Tor 38/40, Mason 25/36.
- LN66 probe (job pilot, r1 table): firstHand 2 less 0, acts cleared +0.01 [-0.13, +0.15]; wins 6 vs 4.
- pilot.test.ts now 54 tests (+ first choice taken; the module card feature). Sim + delve fast tests: 1270 pass. tsc ok.
- sim:ends (measuring, fitted, 40 dev): 442 fights, 27 slow, 0 cannot end, 0 the player's. discover:boss (24 confirm x3):
  Tor idles (16%), King idles (14%), Mason 6%; Temper taken at every offer by both fitted players, Drive Home 0 of 229.
  Census not run (about 145 thread-hours at its own size with the measuring player): left to A3.
- Measuring vs job pilot, fitted, dev 0-39 paired: wins 6 vs 4, acts +0.07 [-0.18, +0.33]; 109 vs 1 thread-s a run.
- Delve soak files pass (game.soak, first-minute.soak). Report filled: results/A2/r1/p1/solo.md. Late notes: 141 rows, last LN164.
- 12:37 done. countsOne shared (forge.ts export, runs.ts import); delve suite 746 pass. Final late-notes read: 141 rows, LN1..LN164. Report: results/A2/r1/p1/solo.md. Nothing committed (stage end commits).
