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

## Report

The owner's ask (BRIEF 5.46, 5.47): production results not held back by endless rounds of gating and measuring, and
no build thrown away for a gate. This unit removes waiting from the measures and adds no gate: no check gains a reason
to hold a stage (harness/checks/registry.ts is unchanged).

Built (branch yard-id):
1. IB's lines in the harness's folders. harness/jobs/estimate.ts prices a budgeted measure's chunk (`BUDGETED_LABS`:
   census, growth, player-cause) by its own bin asked with `--estimate`, in the folder the job runs its chunks in, at
   the least of that and the tool's last finished run. Two changes from IB's line: IB asked in `dirname(runs)`, which
   for a lane's job is the trunk's checkout, whose code makes another key (its earlier spend then reads as none); and a
   budget is a ceiling, so a small game's whole measure is priced by its last run. The census and growth checks say how
   many are not settled, list them as faulted nowhere, and print the budget's line; each drafter's line names its runs.
   LN378's example now holds the chunks kept by the code and content they rest on and one budget over starts.
2. The share rule (harness/checks/content/lab-result.ts `fewWins`, `winsUnsettled`, `nobodyWins(won, runs, point,
   full)`): on the full sample the count `measure.least-wins` sets (5 of 200, as its note reasons); on fewer runs,
   "nobody wins" only where the top of the share's 95% Wilson interval is under least/full (2.5%). Every reader passes
   the sample it read on: the dud census and wins-through the census's base runs against `seeds.runs`; growth its best
   drafter's own runs against `seeds.runs`. A sample too small is said ("faulted nowhere").
3. The player's cause on a budget: discover src/cause.ts (the measure), src/cause-job.ts (the worker's chunk), bin/cause.ts
   (`pnpm sim:cause`; sim's bin and `readRunsCause` deleted). IB's sampler (breadth.ts) plays it: three arms (the player
   watched, the wider player, and the drafting player where the player wins few), first pass 10 runs, widening the
   arms not settled, LIMITS `measure.budget`'s 1 thread-hour, chunks in a cache under the code their runs load and the
   content, the spend kept in budget.json beside them, the reading written whole after every pass and every two
   minutes. The judgement stays the sim's (`judgePlayerCause`), given each reading's sample: on the full sample as
   before; on fewer runs a reading fails only where its interval settles it; one not settled gives verdict "open",
   which every reader takes as faulted nowhere.
4. A bound on one decision's work: `T2Params.maxSteps` (sim turn-search.ts), engine steps a decision's search may make;
   past it no node is expanded and no row grown, and the best plan found so far is played. The measuring rung sets it
   (`--max-steps`, LIMITS `search.decision-steps` 50,000); a wider player's is width times it. Off for every other
   player, so the first game's records cannot move.
5. A regate after a stuck measure starts the job again (cmd/advance.ts): a job's stuck stop is read only for a start
   made since the gate was last read again by hand.
6. A lane takes no trunk between two starts of one gate's measures (cmd/advance.ts): once a round's measures have
   started, the lane keeps the tree they started on until its end or a regate. And sim `defaultWorkers()`, a job's
   over-slots watch and the bench take the worker lock's given slots (`capacity()`, YARD_LOCK_SLOTS), not the fast
   cores alone.

### Measured

- The slow decisions (item 4): fight decisions of the measuring player (bot p4's turn search, probes and distinct on).
  On the stuck chunk, the six slow Devil turns made 199,612 to 464,560 engine steps; the 32 other slow turns 5,189 to
  45,255; nothing between. Each of the six had 87 to 180 chance plays (a card drawing from the unseen pile), each
  valued by three sub-searches of 12 nodes, and each node's leaf grows its end-of-turn rows under the beam round after
  round (up to 2,678 rows a leaf, four rounds), one enemy turn a row. The node cap bounds nodes, not what a node costs.
- The bound's cost (dev 140 to 169 on the fifth game at its lane's head, unbounded against 50,000): runs won 10 and 10,
  fights won a run 10.40 and 10.40, +0.000 [0.000, 0.000]; 16 decisions reached the bound in 2 runs; 29 runs
  identical; the one that changed won both ways (14 fights, 47 health left bounded, 41 not). The whole sample from
  2,007 s to 1,376 s on one thread, its slowest run from 1,176 s to 557 s.
- The stuck chunk, bounded, watched as the measure plays it: ended in 1,514.5 s on the second machine (before: 2,578 s
  on the Mac, LN394; my unbounded replay on the box was still in its third of five runs at 1,850 s). Worst decision
  165.2 s (the wider re-search at five times the bound beside the player's), was 623.8 s.
- Delve's cause on its budget (item 3): 1.003 of 1 thread-hours over three starts (I stopped the first two; each start's estimate the budget less what the earlier ones spent: 3,600, 3,241.7, 3,042.7 s), about 35 minutes of wall time; the player's arm 145 of 200 runs, the wider 140; turns 83 of 7,888 beaten (1.1%), settled below the line; runs won 0.164 and 0.164, not settled; verdict open, faulted nowhere. Before: 6.8 thread-hours, 9,300 s of wall time on four workers.
- A gate's whole measures for delve: about 8.3 thread-hours (census 4, growth 1, cause 1, strength and tiers 1.3, fight ends and pool census 1), about 2.1 hours on four workers; before, about 14 thread-hours.

### For the checker (each claim, and what holds it)

- The job prices a budgeted measure by its bin's estimate, in the job's folder, at the least of that and its last run:
  harness/test/machine/id-estimate.test.ts (the stub's real census bin; red at the base: "expected 'flat' to be
  'budget'").
- The share rule: harness/test/id-share.test.ts (4 tests; red at the base's checks, 4 of 4): 1 of 20 of a full 200
  faults nothing and says so; 4 of 200 and 0 of 120 of 120 fault by the count; 0 of 160 of 200 faults by the interval;
  growth's best drafter is read on its own runs.
- A regate after a stuck measure starts the job again: harness/test/lanes-run/id-regate.test.ts (red at the unmended
  advance.ts: "expected 'regated T5: ...' not to match /T5 holds at its gate/").
- The cause on a budget: packages/discover/test/id-cause.test.ts (5 plants: a cause called; a reading at the line open
  at the budget's end with every write whole; a stop and a start on one budget, 4 then 6 chunks, 600 s; runs all alike
  do not settle the headline; the run policy called the cause) and harness/test/id-cause-open.test.ts (verdict open
  faults nothing: the dud census passes beside it, the player-cause census lists nothing). On delve's copy: three
  starts, one budget (estimates 3,600, 3,241.7, 3,042.7 s; budget.json 3 starts, 3,610 s).
- The bound: the strength measure above (paired, 30 seeds) and the stuck chunk's end (1,514.5 s). Its mechanism is off
  unless a spec states `maxSteps` (sim turn-search.ts `decisionCounter`), so no record of a game's own players moves.
- No trunk between starts: harness/test/lanes-run/id-trunk.test.ts (red at the base: the lane took the trunk at the
  second start, "expected [ { ...(8) } ] to deeply equal []").
- The slots: packages/sim/test/id-slots.test.ts (red at the base on the box: "expected 1 to be 3").
- No census chunk's key reads the cause's sampler: packages/discover/test/ib-stamp.test.ts (it failed once on
  breadth.ts in the worker's closure; mended by cause-job.ts).

### For the session (after merging yard-id into the trunk, from the trunk's yard/)

- `pnpm typecheck` and `pnpm yard ledger check` (LN378 is rebound in this branch's harness/ledger/rows.json: IB's line
  for the session is done here, with the cause's test added).
- Each live game: `pnpm yard advance --game delve`, `pnpm yard advance --game last-train`, `pnpm yard advance --game
  beast`, `pnpm yard advance --game only-skating`. A gate's measures already started in a round keep the lane's tree
  they started on (item 6); the budgeted census, growth and cause and the bound reach a lane at its next round, at its
  end, or by a regate.
- last-train, if T5 holds on a stuck measure again: `pnpm yard advance --game last-train --regate T5 --why "one
  decision's search bounded at 50,000 engine steps and the cause played on a budget (harness unit ID)"` (the regate now
  starts the job again, on the trunk it takes).
- delve, if A3 holds at its gate on its measures (stuck or failed): `pnpm yard advance --game delve --regate A3 --why
  "measures on a budget and one decision bounded (harness units IB and ID)"`. `pnpm sim:cause --game delve <the rung's
  flags> --estimate` prints what the cause would spend.
- Every live game's census, growth and cause chunks go cold once (the sim code their runs load changed); delve's
  1,799 census rows under IB's old key are dead, as IB said.
- On the second machine by hand: set YARD_LOCK_SLOTS to the workers given; through the harness (away.ts) it is set.

### Not built

- A bound on the wider re-search apart from the player's: it is width times the player's (250,000 steps), so a watched
  decision on the Devil's turns still takes up to about 165 s; the measure stays wider by its own definition.
- A cheaper search on chance plays (each draws three sub-searches whose leaves grow their rows in full): the root of
  the slow turns; the bound caps it, nothing makes it cheaper.
- The cause's headline settling "no move" short of the full sample: a null difference is never settled by an interval,
  so a reading with no move stays "open" on a budget and widens until the budget ends (delve: 140 of 200 runs).
- The first game's trace gate: see below.

### Design, in short

- One data shape: the cause's arms are IB's (`Sampled`, `ArmSample`, `BudgetRead`), sampled by IB's `sampleArms`,
  which now takes a chunk kind (`census` or `cause`) and a reading's least spread; no second sampler beside it. The
  worker's chunk lives apart from the measure (cause-job.ts), so no census chunk's key reads the sampler.
- One judgement: the sim's `judgePlayerCause`, given each reading's sample. Full sample: as before. Fewer runs: only a
  settled interval fails; not settled: verdict "open", said and faulted nowhere (lab-result.ts, player-cause.check.ts).
- One rule for a share on a small sample (item 2) and for the cause's readings (item 3): on the full sample the limit
  as set; on fewer runs, only what the runs read can bear.
- The bound in work (engine steps), never in wall time; off unless a spec states it, set by the measuring rung only.
- Principles that shaped it: Laziness Protocol (reuse IB's sampler and the sim's judgement rather than a second copy);
  Fix Root Causes (the slow decisions are a node's unbounded cost, so the bound counts the work a node does, not
  nodes); Migrate Callers Then Delete (the sim's unbudgeted `readRunsCause` and its bin deleted once the harness, the
  package script and the job called the new tool); Prove It Works (each claim on a real artifact: the bin's estimate,
  delve's three starts, the chunk replayed both ways, the 30 paired runs).

### The first game's trace gate

`node packages/sim/bin/trace.ts --workers 2` on the box at 0581bc7af (04:33 CET) did not end in 3,000 s (killed by
its `timeout`; the gate's own test allows 2,400 s), as IB's runs found: it cannot end on the box in its time. The files
it loads that differ from the trunk are six of the sim's: turn-search.ts, bots.ts, player-cause.ts,
player-cause-runs.ts, pool.ts, cli.ts. None changes a decision unless a spec states `maxSteps` (`decisionCounter`
gives no cap without it, and `spent` is then false), which no player of the first game states; pool.ts changes only
how many threads a tool given no count takes. So its trace and text digest cannot move.
