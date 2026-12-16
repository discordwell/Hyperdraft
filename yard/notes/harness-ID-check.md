# Harness unit ID, the check

Brief 5.46 and 5.47. The owner, 2026-12-14: "I want to have production results that aren't being held back by endless
rounds of gating and measuring." 2026-12-15: "Be less excessive about the gates." The checker tries to break each of
the builder's claims (yard/notes/harness-ID.md) with plants of its own.

## Progress
- 2026-12-15 checker start: yard-id at 2de514251; origin/yard-trunk at d15a83130, already merged (nothing newer).
  Read worker.md, harness-ID.md, IC, the remote script.
- Typecheck on the box at 2de514251: 45 projects clean.
- Claim 1 (share rule), plant harness/test/idck-share.test.ts (green on the box): twenty seeds of my own draw at each
  sample size, and the exact chance by the binomial. A sound starter (7 of 200, 3.5%) is faulted on no budgeted sample
  (exact under 0.5% at 150 to 199 runs, 0 under 150); on the full 200 the count faults it 16.8% of the time (as the
  limit set it before this unit). A dead starter (0%) is missed on every sample under 150 runs and caught from 150 on;
  one at 1% (2 of 200) is missed under 150 always, 78 to 87% at 150 to 199, 5% on the full sample. Readers fed my
  numbers (3 of 40, 4 of 100 of 200; 4 of 100 of 100; growth 0 of 120 of 120 and of 200) read the sample they read.
- Claim 3 (cause on a budget), plant packages/discover/test/idck-cause.test.ts (green on the box, 55 s): the real
  bin on the stub, killed (SIGKILL) after its first write, 9 s into a later start, and at a write with more runs; then
  a start that ends at the budget. Every stop's file parses, names both arms with runs of 60, calls no cause; each
  --estimate was the budget less budget.json's spend (31.0, 23.6, 21.6, then 0 of 43.2 s); spent 45.1 of 43.2 (the
  chunks under way when it ran out). The harness's playerTrust reads it as written, player-cause.check faults nothing.
- Claim 3, the cache across an unrelated change (box, scratch commands id/check/unrelated.sh, own.sh): a stub cause
  of 18 chunks, then a statement appended to games/stub-map/content/index.ts: --estimate the same key's spend, and a
  start read 18 of 18 chunks from the cache. Control: a statement appended to packages/sim/src/turn-search.ts (code
  the runs load): --estimate the whole budget, a new key. (A statement appended to the stub's own pack module kept the
  key too: the pack's folder is keyed by its content hash, and an unused export moves no content. Right.)
- Claims 4 and 5, plant harness/test/lanes-run/idck-starts.test.ts: (a) the first start dies with no result, the trunk
  then moves so that the trunk's gate job names the measures by another stamp, and the next advance starts the job
  again under the first key, the lane's head unchanged: green at the head, red at the trunk's advance.ts (d15a83130:
  the second start ran under the trunk's new key). (b) REFUTED, the same class as item 5: a stage the machine's disk
  halted (disk-floor) at its gate, regated once room is made, held again at once: "regated T1: ... the machine refused
  its end again; the run is halted", no job started. Mended in harness/cmd/advance.ts (a disk halt read before the
  last regate starts the job again, which halts itself if the disk still lacks room); red before, green after, with
  gate-measures (whose second disk halt still halts the run), id-regate and ic-alone: 13 of 13.
- Claim 2 (the bound), theory before the runs (written before running them). The bound counts engine steps, so a run
  is the same action for action on a loaded and an idle machine; a decision may pass the bound by what one child or
  one leaf's first round costs (the stub at 2,000 read 2,193 at most). On fixtures at 50,000 the bound is never
  reached, so I read the stub at 2,000 and delve at 10,000 to make it bind, and the fifth game's lane copy at 50,000
  (seed 1001011, where the builder saw one decision at the bound). Cost in strength on dev 170 to 189 of the fifth
  game's lane (seeds the builder did not use), unbounded against 50,000: the bound binds on a run or two, so 18 to 20
  of 20 runs identical, runs won within one, fights a run within 0.3. The first game's trace: no skill states
  maxSteps, so every item I play matches the record.
- The first game's trace, a subset at the head (box, my scratch digest id/check/digest.ts, which calls the sim's own
  traceLine): all 60 encounter items of the five skills and the 8 greedy runs, 68 items, every one the recorded line
  (143 s). A run of the search skills' run items stopped by me after 5 minutes on its first expert run (single thread):
  too slow for one call. Its items cannot move (below: no skill states maxSteps).
- The bound counted in work (box, scratch id/check/bound.sh): each sample played once alone and twice at once (each
  copy loading the other), a digest of every action and search result a run: the stub at 300 steps (5 runs, 13
  decisions at the bound), delve at 400 (3 runs, 10 at the bound), the fifth game's lane copy (6d35bfcb2 with this
  unit's four sim files laid on, scratch commit a2117ba25) at 50,000 on seed 1001011 (1 decision at the bound, 50,001
  steps): every digest the same idle and loaded. At the measuring rung with the stub at 2,000 and delve at 10,000 the
  bound was not reached (941 and 1,391 steps at most): it binds only where a decision's search grows.
- Where I was wrong: the bound is not hard. A decision past it still finishes the child under way, its chance play's
  sub-search's root, the closing-line search (turn-search.ts closingLine, up to 4 times maxNodes plays) and a root
  context computed before the loop: the stub at 300 read 859 steps on one decision (2.9 times), the fifth game at
  50,000 read 50,001. Bounded, and the same on every machine; not "no node expanded past it" in the letter.
- Cost in strength on seeds the builder did not use (the lane copy, dev 170 to 189, Hard, the measuring rung's flags,
  2 workers, scratch id/check/pair.py): unbounded against 50,000, runs won 6 and 6, fights a run 8.95 and 8.95,
  +0.000 [+0.000, +0.000]; 0 of 20 runs differ (result, fights, health curve); 20.1 and 20.0 s a run. The bound did
  not bind there (the same time, the same play): the theory's 18 to 20 identical held at 20.
- The chunk that stuck (the fifth game's lane copy, the chunk's own spec with t2.maxSteps 50,000 and its watch, played
  alone on the box with `discover:chunks one`): done in 1,484.4 s, five runs; 52 decisions over 3 s took 1,271 s, the
  worst 161.9 s (a3_devil turn 4, hand 6), then 154.2, 149.6, 109.9. The builder read 1,514.5 s, 53 decisions, 165.2 s:
  it holds. The live run's T5 stopped again at 04:44Z on this chunk's seeds (1001053 to 1001081) under the old code,
  past a hard bound of 54 minutes; bounded, this chunk is 25 minutes on the box.
- Suites on the box at my head: running (id/check/suites.sh).
- Suites on the box at 7d810be7a (my fix and plants; only notes after it), two workers, a private lock folder:
  typecheck 45 projects clean; `pnpm yard ledger check` ok; harness/test 106 of 107 files, 699 of 706 tests (the 7
  are research.test.ts: no PIL on the box); lanes-run 74 of 74 (my two plants among them, and IC's ic-alone); dryrun
  42 of 42; machine 70 of 70; stage 104 of 104; brief 93 passed, 6 skipped; intake 141 of 142 (stop/test/story.test.ts
  reads pictures, LFS pointers on the box); sim and discover fast tier 786 passed, 19 skipped, 1 failed: runlog-read's
  "a measured disagreement is the mean over several futures" timed out at 60 s, as the builder found it does at the
  trunk's code on that box. origin/yard-trunk fetched at the finish: still d15a83130, already merged.

## Report

The owner's ask (BRIEF 5.46, 5.47): production results not held back by rounds of gating and measuring, and no build
thrown away for a gate. I tried to break each of the builder's six claims with plants of my own. Five stood. One broke
at its edge: a regate after a disk halt held the stage again at once, the same class as item 5. I mended it with a test.

### Refuted, and mended

- A regate after the machine's disk halted a gate's measures (claim 4, "held for another reason"). The halt's own
  message says "once the machine has room, the session reads the gate again" with a regate. The regate read the job's
  old halted result and held the stage again at once, with no job started, whenever the trunk did not change the
  measures' key. Plant: harness/test/lanes-run/idck-starts.test.ts, its second test. Red at the head and at the trunk's
  advance.ts ("regated T1: ... the machine refused its end again; the run is halted"). Mend in harness/cmd/advance.ts:
  a disk halt read before the gate was last read again by hand starts the job again, and the job halts itself if the
  disk still lacks room. Green after, with gate-measures (a second disk halt still halts the run), id-regate and
  ic-alone.

### Held

1. The share rule. Plant harness/test/idck-share.test.ts: twenty seeds of my own draw at each sample size, with the
   exact chance from the binomial. A sound starter (7 of 200) is faulted on no budgeted sample: 0 under 150 runs, at
   most 0.5% at 150 to 199 runs. A dead starter is called "nobody wins" from 150 runs of 200 on, every time. On the full
   sample the count stands as it was: it faults the sound starter 16.8% of the time. Every reader passes the sample it
   read (dud census and wins-through: the census base against seeds.runs; growth: the best drafter's own runs; boss
   reading: its fights, whole). Readers fed my numbers (3 of 40, 4 of 100, 0 of 120) behave as the rule says.
   The cost, measured: a dead starter, or one at 1%, is missed on every budgeted census whose base arm stays under
   150 runs. Delve's budgeted census read its base on 20. A game where nobody wins then gets no players.nobody-wins
   fault until its census reaches 150 base runs. The cause measure gives no sign either, since a headline where every
   arm wins nothing stays "open" on a budget. No sample of 20 can tell 0% from 3.5% (0 of 20 happens 49% of the time at
   3.5%), so the rule is right on its sample. The gap is in the sampling. One fix to consider: let the census widen its
   base arm while the share is unsettled. 150 base runs cost delve about 17 thread-minutes of its 4 hours.
2. The decision bound, counted in work. Scratch id/check/bound.sh and digest.ts on the box. Each sample was played
   alone and then as two copies at once, with a digest of every action and search result. The digests were the same
   idle and loaded on all three samples: the stub at 300 steps (13 decisions at the bound), delve at 400 (10), and the
   fifth game's lane copy at 50,000 (seed 1001011, 1 decision, 50,001 steps). The cost in strength on dev 170 to 189,
   which the builder did not use: runs won 6 and 6, fights a run 8.95 and 8.95, 0 of 20 runs differ. The bound did not
   bind there. The stuck chunk ended in 1,484 s with its worst decision at 161.9 s (builder: 1,514.5 s and 165.2 s).
   The first game's trace: 68 items played at the head (all 60 encounter items of the five skills and the 8 greedy
   runs) match the record. No trace skill states maxSteps. My one correction: the bound is soft. Past it, a decision
   still finishes the child under way and the closing-line search (closingLine, up to 4 times maxNodes plays). The stub
   at 300 read 859 steps on one decision. The overrun is bounded and the same on every machine. The claim "no node
   expanded past it" is not true to the letter.
3. The cause on a budget. Plant packages/discover/test/idck-cause.test.ts runs the real bin on the stub and kills it
   (SIGKILL) at three points: after its first write, inside a pass, and at a later write. A last start then ends at the
   budget. Every stop's file parses, names both arms with their runs and calls no cause. Each --estimate was the budget
   less what the earlier starts spent (31.0, 23.6, 21.6, then 0 of 43.2 s). All the starts together spent 45.1 s: the
   budget, plus the chunks under way when it ran out. The harness's reader faults nothing on the verdict "open". A
   start after an unrelated game's file changed (games/stub-map) read 18 of 18 chunks from its cache. A change to code
   the runs load (sim turn-search.ts) made a new key with a whole budget.
4. The regate of a stuck measure starts its job again (the builder's id-regate, and lanes-run 74 of 74). IC's rule
   holds (ic-alone). IA's rule holds (the IA tests in harness/test and lanes-run).
5. The lane takes the trunk between rounds only. Plant idck-starts.test.ts, first test: the first start dies with no
   result, then the trunk moves so that its gate job names the measures by another stamp. The second start played under
   the first key, and the lane's head did not move. Red at the trunk's advance.ts (the second start ran under the new
   key), green at the head. A job the machine halted leaves a result naming its stamp, and the lane kept its tree in
   that case before this unit too. The slots: no path reads the fast cores alone any more (sim defaultWorkers, a job's
   over-slots watch and the bench read capacity()).
6. No new gate, and no check with a new reason to hold. No holds fact changed and no check file was added. My mend
   adds no reason to hold: it removes one. `pnpm yard ledger check`: ok. I bound no ledger row. The tests the builder
   named for items 5 and 6 are on no row, and I touched none.

### For the session (after merging yard-id into the trunk, from the trunk's yard/)

- `pnpm typecheck && pnpm yard ledger check`.
- last-train: T5 r2 holds on a stuck measure, the same chunk's seeds (halted 04:44Z). Run `pnpm yard advance --game
  last-train --regate T5 --why "one decision's search bounded at 50,000 engine steps and the cause played on a budget
  (harness units ID and IB)"`. The regate takes the trunk into the lane, and the job starts again under the new key.
- delve: A3 r1 is waiting on its measures job under the old code. Run `pnpm yard advance --game delve`. If A3 then
  holds at its gate on its measures, run `pnpm yard advance --game delve --regate A3 --why "measures on a budget and one
  decision bounded (harness units IB and ID)"`.
- beast: T7 r11 holds on the machine's refusal of its end. Run `pnpm yard advance --game beast`, which reads its end
  again by itself.
- only-skating: T7 r2 is running. Run `pnpm yard advance --game only-skating`.
- Census, growth and cause chunks of every live game go cold once, because the sim code their runs load changed.
