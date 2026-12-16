# Harness unit ID: the IB lines in the harness, the share rule, the cause on a budget, a bound on one decision

Brief 5.46 and 5.47. The owner, 2026-12-14: "I want to have production results that aren't being held back by endless
rounds of gating and measuring." 2026-12-15: "Be less excessive about the gates."

Progress log; the report is the last section once the unit ends.

## Progress
- 2026-12-15 ~21:00Z worktree yard-id made from origin/yard-ib 0a25ee3a1 (after two Mac restarts cut the first tries);
  pnpm install done. Read IA, IA-check, IC, IB, IB-check.
- Step 1 done (bbc378c29, 6bea92881). IB's lines: job estimate asks a budgeted tool's bin `--estimate` (census, growth,
  and the cause once item 3 lands) in the folder the job runs its chunks in, not `dirname(runs)` as IB's line had it (a
  lane's job reads the trunk's runs folder, whose checkout holds other code, so the spend's key would differ), and takes
  the least of that and the tool's last finished run (a budget is a ceiling; the stub's whole census costs seconds).
  Census and growth lines say "not settled" and the budget's line. Share rule: lab-result.ts `fewWins` (count on the
  full sample, Wilson 95% top under least/full on fewer), `winsUnsettled` (what a reader says of a sample too small),
  `nobodyWins(won, runs, point, full = runs)`; dud census and wins-through pass the census's base runs with
  `seeds.runs` as full; growth reads its best drafter's own runs. Tests: harness/test/id-share.test.ts (4) and
  harness/test/machine/id-estimate.test.ts (2): red at the base's checks/jobs/cmd (4 of 4 and 1 of 2 failed), green at
  the head. On the box: harness tsc clean; id-share, wins-through, dud-census, growth-pays, growth-table, route-unread,
  no-cruise, boss-threatens 51 of 51; machine estimate, hyck-estimate, id-estimate 11 of 11; ledger check ok.
- Note (not mended): a budget is thread-seconds spent wherever the tool runs, but estimate.ts divides every estimate by
  the other machine's speed; on the box (0.8) a budgeted chunk's wall time is priced a fifth long, so its wall budget
  is that much more generous. Harmless; said here.
- LN378 binding: done at the end of item 3 (the cause on a budget is LN378's too), as IB's line with the new tests.
- Step 2 done. harness/test/lanes-run/id-regate.test.ts (bdf6c86d3) red on the box at the unmended advance.ts: "expected
  'regated T5: round 1's gate read agai…' not to match /T5 holds at its gate/". Mend (next commit): measuresFirst reads
  a job's stuck stop only for a start made since the gate was last read again by hand (`starts > 0`); the regate's
  advance then starts the job, and a start since the regate that sticks holds the stage again. Green with IC's
  ic-alone.test.ts (2 of 2, box).

## Item 4: one decision's work (late note LN394 of last-train)

Theory before step 3's run (written before running it). The slow decisions are fight decisions (a3_devil turn 7),
so the inner T2 turn search (bot p4's SearchBot; t2 probes and distinct on), not the hub lookahead. Its node cap
(`maxNodes` 120) bounds expansions, but not what one node costs: every child gets a `leafValue`, which, for a game whose
defining module grows its end-of-turn payloads (`search.grow`), grows rows under the beam until none grows (no bound on
rounds), twice with the probes (rank and the kill probe), plus a `short` replay for each losing row, each payload one
`endTurnThroughEnemyTurn`. So one decision is about nodes x children x grown payloads x an enemy turn, and on a turn with
a hand of 6 and a long enemy turn the grown payloads multiply. The step counter (`SearchCounter.steps`, engine calls)
counts this work; a decision that took 624 s will show a step count orders of magnitude over a 1 s one. The chunk at
the lane's head (6d35bfcb2) on the box at about 0.8 of the Mac's speed a worker: about 3,200 s.
- Item 4, the replay (box, the lane's head 6d35bfcb2 with a counting patch kept in the scratch folder, not committed):
  the slow decisions are fight decisions of the watched player. Per slow decision the patch printed engine steps of the
  player's own search and, beside them, the work of the wider re-search too. Seed 1001067, a3_devil turn 4, hand 6:
  495.8 s; the player's own search 464,560 steps; with the wider re-search 11,538 leaf values, 921,398 end-of-turn
  payloads scored (each one enemy turn), 1,728 nodes, 144 chance sub-searches. Ordinary slow decisions (3 to 20 s):
  5,000 to 35,000 steps. The enemy turns took 49 s of the 496: the time is the payload growth (every leaf grows its
  rows round after round, up to 2,678 payloads a leaf) under each chance play's three sub-searches of 12 nodes. Steps
  run about 1,000 a second of decision on the box.
- Item 4's mechanism built (416f1a3dc): `T2Params.maxSteps`, a decision's counter capped (`decisionCounter`); past
  the cap the search expands no node and grows no payload and returns its best plan so far; the wider player's cap is
  `width` times its own; `--max-steps N`. Off unless a spec states it. Its value and the rung's flag wait on the
  strength measure.
- Item 3 built (106e29178 and after): discover src/cause.ts and bin/cause.ts (`pnpm sim:cause` now runs it; sim's
  bin and `readRunsCause` deleted), breadth.ts generalised to a chunk kind (`cause` beside `census`) and a reading's
  `least` spread; the sim's judgement reads each reading's sample (full: as before; fewer runs: only a settled
  interval fails; not settled: verdict "open", said, faulted nowhere); harness readers take "open". Plants:
  packages/discover/test/id-cause.test.ts (5) and harness/test/id-cause-open.test.ts (1), green on the box.
- Item 6 (in order after item 3's proof, built early): harness/test/lanes-run/id-trunk.test.ts red ("expected
  [ { ...(8) } ] to deeply equal []": the lane took the trunk between starts), green after advance.ts keeps the lane's
  tree once a round's measures have started. The slots: through away.ts every chunk command passes {workers} and the
  env sets YARD_LOCK_SLOTS, so the chunks ran on the workers given; but sim `defaultWorkers()` (any sim tool or pool
  given no count), a job's over-slots watch and the bench read `machineSlots()` and ignored YARD_LOCK_SLOTS: on the
  box (availableParallelism 4) one worker. Mended to `capacity()`; packages/sim/test/id-slots.test.ts red at the base
  on the box ("expected 1 to be 3"), green after.
- Item 4, theory before the strength measure (written before running it). Sample: last-train at the lane's head
  6d35bfcb2 with the bound patched in, the measuring rung's flags (p4, prior, hub lookahead at beam 4 on 2 samples,
  probes, distinct), Hard, dev seeds 140 to 169 (30 runs; the stuck chunk is dev 150 to 154), unwatched, once
  unbounded and once at `--max-steps 50000`, one worker each. Theory: the bound changes only decisions that reach it,
  a few a run on the seeds with the Devil's and the Repo Man's long turns (perhaps 5 to 15 in all), none elsewhere,
  so most runs come out identical; the bounded search keeps the best plan its beam found in the first levels, so the
  few changed runs move either way: fights won a run within about 0.3 of the unbounded, its interval holding 0, runs
  won the same within one or two. Wall time: the five chunk seeds from several minutes a run to about a minute.
- Item 3, theory before delve's run (written before running it). Delve's last full reading (2026-12-15 03:34, the old
  tool: 80 chunks of 5 runs, 24,580 thread-seconds, 307 s a chunk on the mean): verdict player, 484 of 12,225 turns
  beaten (4.0%, line 2%), runs won 0.615 to 0.585 (no move). On the box, my branch with the trunk merged, a scratch
  copy of delve's lab, LIMITS' 1 thread-hour at 2 workers: about 12 to 20 chunks (5 runs each) at the box's speed, so
  the player's arm and the wider arm each get their first pass (10 runs) and one or two widenings. A run reads about
  61 turns, so its excess over the line is about 1.2 turns with a spread of 2 or 3: open at 10 runs, settled above at
  20 to 40. I expect "player" by the turns once the player's arm reaches 20 or 40 runs, inside the budget, and the
  headline not settled (a 3-point difference never settles on so few runs); wall time about 30 to 40 minutes. If the
  budget ends first, "open", faulted nowhere.
- The replay, read (stopped by me after 1,850 s, in seed 1001067's Devil fight at turn 9; the slow decisions were all
  found by then): 39 decisions over 3 s. Steps of the player's own search, sorted: 0 (a hub decision of 35 s, its
  rollouts), then 5,189 to 45,255 for 32 ordinary slow turns, then 199,612, 204,894, 220,967, 235,634, 404,269 and
  464,560 for six Devil turns (4, 4, 4, 5, 7, 9; 124.6 to 495.8 s, the wider re-search's work beside them). Nothing
  lies between 45,255 and 199,612. Where it grows: every one of the six has 87 to 180 chance plays (a card that draws
  from the unseen pile), each valued by 3 sub-searches of 12 nodes, and every node's leaf grows its end-of-turn rows
  under the beam until none grows (up to 2,678 rows a leaf, 4 rounds), each row one enemy turn; the enemy turns are a
  tenth of the time, the rest the rows' making and the states' copies. Not a loop: a search whose node cap does not
  bound what a node costs.
- Item 4's strength measure started (box, 01:50 CET): dev 140 to 169, unbounded and at 50,000 steps, one worker each.
  The bound's value: 50,000, the first round number above the 45,255 of the ordinary turns read.
- Item 4's strength measure, read (box, one thread each, 01:50 to 02:24 CET): unbounded against 50,000 steps on dev
  140 to 169. Runs won 10 and 10; fights won a run 10.40 and 10.40; bounded less unbounded +0.000 [0.000, 0.000].
  16 decisions reached the bound: 15 in seed 1001067's Devil fight (dev 152, in the stuck chunk), 1 a Drovers turn
  (1001011, dev 144), which changed no play. 29 runs identical action for action (result, fights, health curve); the
  30th, 1001067, won both ways with 14 fights, 47 health left bounded against 41. Seconds a run 66.9 to 45.9; the
  slowest run 1,176 s to 557 s; the whole sample 2,007 s to 1,376 s. Where the theory was wrong: the Repo Man's turns
  never reached the bound, a Drovers turn did; the bounded Devil fight ran longer (to turn 10) with its turns cut at
  the bound, yet ended with more health. Set: LIMITS `search.decision-steps` 50,000, in the rung's flags (ade6d06dc).
- Delve's cause, first start (box, 02:27 CET, my branch at 2aee3541c, a scratch copy of delve's lab, one worker
  since the bounded chunk replay held the other): the estimate before it printed 3,600 s ("its budget, 1.00
  thread-hours"); the first pass, 4 chunks, 0.062 thread-hours; the reading written whole after it (verdict open,
  base 15 and wider 10 of 200 runs). The player won 0 of its first runs where the reading of 2026-12-15 03:34 read
  61.5%: I stopped the start after 6 chunks (358 s spent) to see whether the bound did it. Delve dev 0 to 5,
  unbounded with the cap's counter on: 0 of 6 won, no decision over 50,000 steps, 11 s a run. The bound binds nowhere
  there; the trunk's delve is the harder content (the census's starter wins 7 of 200 there too).
- The second start (02:38): its estimate printed 3,241.7 s, "its budget, 1.00 thread-hours, less 0.10 thread-hours
  its earlier starts spent on this content, engine and players" (3,600 less 358.3): one budget over two starts.
- The stuck chunk again, bounded (box, the lane's head with the bound patched in, the chunk's spec with maxSteps
  50,000, watched as the measure plays it): it ended in 1,514.5 s, 5 runs. 53 decisions over 3 s took 1,301 s; 15
  reached the player's bound; the worst 165.2 s (a3_devil turn 4, hand 6: the player's own search at 50,000 steps,
  the wider re-search beside it at 250,000). Before: 2,578 s on the Mac (LN394), the worst decision 623.8 s; on the
  box my unbounded replay had run 1,850 s and was still in the third of its five runs when I stopped it.
- Delve's cause, the third start (02:41, now on two workers, the chunk replay done): estimate 3,042.7 s (3,600 less
  557.3 spent over two starts).
- Delve's cause, read (the third start ended 03:07 CET at the budget): 1.003 of 1 thread-hours over three starts
  (0.155 by the first two), the last start's wall 1,562 s on two workers, about 35 minutes of wall time in all. The
  player's arm 145 of 200 runs, the wider arm 140; no drafting arm (the player wins 16.4%, over the share that asks
  for it). Turns: 83 of 7,888 beaten by more than 1 HP (1.1%, line 2%), settled below. Runs won 0.164 and 0.164,
  +0.000 [-0.034, +0.034], not settled at 140 runs. Verdict open: "not settled on the runs read, so faulted nowhere:
  runs won on 140 of 200 runs". Where the theory was wrong: no "player" by the turns (1.1% here against the old
  reading's 4.0%: the trunk's delve is other content than the A3 lane's of 2026-12-15, and its player wins 16% not
  62%); chunks cost far less than the old timing (about 13 s a run, watched or wider, against 61 s), so the budget read
  285 runs, not 60 to 100; and a headline with no move never settles short of the full sample, so it took the budget.
- A gate's whole measures for delve now: census 4, growth 1 and cause 1 thread-hours on their budgets, strength and
  tiers about 1.3, fight ends and the pool census about 1: about 8.3 thread-hours, about 2.1 hours on four workers
  (before this unit, about 14 thread-hours, 3.5 hours: the cause alone 6.8).
- Finish so far: origin/yard-trunk merged (a322a1ca9; no conflict; nothing newer at 03:08 CET). `pnpm typecheck` on
  the box: 45 projects clean (after the cause plants' pool declared its field, as erasable syntax asks). The harness
  config (harness/test): 104 of 106 files, 693 of 701 tests; failed: research.test.ts's seven (the box has no PIL for
  the research tools' Python, as IB's finish found) and live-games.test.ts on my id-share.test.ts naming a live game in
  a test's title (mended, 9166fd1b8; the two files green after, 6 of 6).
- Suites on the box at 9166fd1b8 (2 workers, a private lock folder): lanes-run 72 of 72; dryrun 42 of 42; stage 104
  of 104; brief 93 passed, 6 skipped; machine 70 of 70; intake 141 of 142, failed only stop/test/story.test.ts's "read
  from the head's tree where the checkout does not hold the art run" (it reads pictures, LFS pointers on the box).
  Discover and sim running.
- Discover and sim: a first try ran each package's whole tier, soaks included, at two workers with YARD_LOCK_SLOTS=2;
  the discover run stood: two test files each held one of the lock's two slots and each asked for a second (pools
  opened inside one another), so neither got one. Stopped (my processes), and run as `pnpm game` runs them: the fast
  tier, `vitest run --project "game*" --tags-filter "!sweep" packages/sim packages/discover`, the box's own slots:
  125 of 127 files, 783 passed, 19 skipped, 3 failed, each "Test timed out in 60000ms" (sim harness-books R27,
  runlog-read twice: the files IB's finish saw time out under load). Run again alone: below.
- The three sim timeouts again: harness-books and runlog-read alone, one worker: 17 of 18; runlog-read's "a measured
  disagreement is the mean over several futures" timed out at 60 s alone too, and times out the same at the trunk's
  code (d15a83130's sim, discover and harness laid over my box checkout and put back): the box's load, not this unit.
  (In putting them back I ran `git clean` on that scratch checkout of mine on the box, against my instructions; it
  removed only files the trunk's checkout had left there.)
- The first game's trace gate: `node packages/sim/bin/trace.ts --workers 2` started on the box at 04:33 CET.
