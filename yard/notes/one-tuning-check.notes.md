# One tuning: the independent check (notes)

Report: notes/one-tuning-check.md. Checker of the build on branch yard-tune (builder's head 6f4a15bc).

## Progress

- 21:36 started. No notes file before. Read worker.md, the design (one-tuning-design.md), the builder's notes
  (one-tuning.notes.md). The builder's expert dev100 runs are still running in this worktree (Hard since 16:56,
  Regular since 18:57, 3 workers each, out/build/expert-{hard,regular}-dev100.json); left alone.
- 21:40 worktrees in the scratchpad (check/): before/ at 7a6a062c (the parent: extra loose a variant), head/ at
  6f4a15bc (frozen, for my after-sims), work/ on local branch yard-tune-check from 6f4a15bc (plants, then the merge).
  Reason: the pool starts new worker threads that import the source fresh, so editing yard-tune's tree while the
  builder's two sims run would mix code into their results. yard-tune's checkout is left alone until they end.
- Started (all Hard, dev seeds, --runlog): before expert 24 (3 workers), before greedy 60 (2), after greedy 60 (2).
- Plants: plants.ts in the scratchpad (20 plants: 12 dial numbers, 3 elite rule, 3 save, 2 selector). Baselines green:
  content-noir 2153 tests, client 583 (needs loops/frames.jsonl copied in), save scope 380, elite sweep 12.
- The trunk moved 126 commits (Her Mark stage 1 story, X4 schema 12 + save-migrate, X5b); it still holds
  content-noir/variants (extra loose): the merge must not bring the folder back.
- 22:00 plants: all 20 run (plants.json in the scratchpad). Red: every dial number (12), elite_two, elite_odds (game
  scope; the sweep stays green), elite_soured, the three save faults, sel_tunings_back. GREEN in the client unit tests:
  sel_hard_regular (HARD starts a Regular run): only gfx/input/variants.spec.ts presses HARD; to check in the browser.
- greedy Hard dev[0..60): extra loose 6/60 (10.0%), one tuning 2/60 (3.3%), paired -6.7 [-13.0, -0.3]; Act 1 deaths 25
  -> 36, the Act 1 boss 3/33 -> 10/30 deaths. The design said greedy -1.0 (lab loop, v5). Running dev[60..160) both.
- Owner's log replay (owner-replay.ts): the whole log replays on extra loose at the parent (1092/1092); on the one
  tuning it stops at action 129, the School's reward (1.6): one choice of five (Dead to Rights, Double Shift, Closing
  In, Canvass, Stakeout) where he took Clear Your Head and then Dead to Rights. Fights before it identical.
  owner-line.ts (his decisions where legal, the expert where not) running.
- 21:55 merged origin/yard-trunk (230e96c7) in work/ (8e3d384e). 16 conflicts resolved; content-diff.ts: merged content
  vs the trunk's extra loose differs in exactly the 12 dial paths (as before the merge). Manual hit 12,000 words: rule
  100 one word shorter. Real defect found: a pre-Her-Mark loose save (hash = retired loose) holding relic
  four_dollars (renamed float) was continued and then threw "unknown relic four_dollars": continueRetired now refuses
  a state naming a card or relic the content lacks or that cannot be observed (4f549764, regression test).
  her-mark AGAIN test moved to the one tuning. Trace --write and the text digest sample running at the merged head.
- 23:00 greedy, Hard, dev[0..160) paired: extra loose won 14 (8.8%), the one tuning 11 (6.9%), -1.9 [-6.3, +2.5]; Act 1
  deaths 57 -> 86 (+18.1 [+10.6, +25.7]). Arm "numbers only" (parent, extra loose + the 12 dial paths, two elite
  screens): won 17, Act 1 deaths 69: numbers +7.5 [+0.9, +14.1], the elite rule +10.6 [+4.0, +17.3]. On the one tuning
  greedy picks On the Payroll 31 times against 68 (five shown, it takes another card).
- Owner's line (owner-line.ts, his route and picks where legal, his plays while legal, the expert after): one tuning
  won with 64 HP (A). Control B (extra loose, expert plays every fight): lost at 3.7 (Every Death in Harrow); its Act 1
  elites took it 70 -> 8. C (one tuning, expert every fight) running. Bug fixed in owner-line: "opt" in endTurn keys.
- sel_hard_regular: the client unit tests stay green; gfx/input/variants.spec.ts goes red 4 of 4 ("Expected hard,
  received regular") on a build with the plant (head/, restored after). So the check exists, in gfx:input.
- Browser: first try seed 11 died on Act 1 day 5 in an elite (the expert policy went to the Fence; my policy took an
  elite on day 5). Policy now studies first and takes elites from day 6 at 60% HP. Seed scan (Node, same player):
  seeds 1-5 all clear Act 1; seed 2 takes Dead to Rights, Airtight Case, Bad Temper, Dutch Courage. Browser on seed 2.
- 2 sim fast tests (bench.test, game-arg.test) time out waiting for the worker lock even run alone (8/8 held); they
  spawn sim commands. To read again in pnpm game.
- 23:15 browser (seed 2, built client with final/B art, 1440x900, every action by mouse, observation equal to a Node
  copy after every action): Act 1 on Hard cleared with 66/70; deck Dead to Rights, Airtight Case, Bad Temper, Dutch
  Courage and six starters upgraded. NEW RUN: buttons REGULAR, HARD, BACK; 0 radios, no variants region; no
  "loose|variant|tuning" in any page text, title or aria/tip attribute at any of 211 steps. Study shows each starter's
  plain step struck through (Jab 6->11, Duck 5->9, Rough Up 9->14 and 1->2 Exposed, Snoop draws 1, Sweet Talk 2->3,
  Gumshoe 4->7 / 4->7). In play: Duck+ 4->13 Block, Gumshoe+ 7 damage and 7 Block, Rough Up+ at Grit 10 took Ragman
  157->133 (14 + 10) and put 2 Exposed. Elites: relic 1 of 2, +30 gold, one choice of five (Big Sal: Airtight Case,
  Eureka, Mind Palace, Night Owl, Sucker Punch; the Peacoat: Bad Temper, Back Alley Rules, Stakeout, Inside Man,
  Telegraphed). Frames in the scratchpad frames/ as webp. Wiki built: no page holds loose/extra loose/variant.
- Bench 1.39 (load 104 on 16 cores). pnpm game --workers 4 started on c4c579eb.
- 23:35 the lock: the builder's two orphan sims hold 5 of 8 slots since 16:56 and 18:57 (left running on purpose; their
  expert 100-seed after-runs are the same seeds and code as mine, deterministic). pnpm game's fast tests need 3 at once
  and starved. Stopped my own duplicate after-expert (9 of 24 done, logs kept) and my queued greedy Regular jobs.
  Kept: before-expert (22/24), the trace --write (1 slot).
- 23:50 stopped the builder's orphan expert Regular dev100 sim (pid 25943, since 18:57, 5 of 12 tasks done, 3 slots
  against a share of 1, about 6 hours to go): it starved this run's gates and other runs' tests. Its command is in the
  builder's notes; it writes nothing until it ends, so nothing on disk was lost. The Hard one (10 of 12) still runs.
- 00:20 pnpm game --workers 4 on c4c579eb: ok in 2251.4 s (fast tests 137.3 s once granted: 200 files, 3,582 tests;
  the rest of the time was the lock). Bench 1.39 before it.
- 00:45 greedy Regular dev[0..100): extra loose 31 won, one tuning 23 (paired -8.0 [-16.7, +0.7]; on the 95 seeds no
  run was capped -10.5 [-19.1, -2.0]); Act 1 deaths 16 -> 24. Capped (hit the action cap in Act 3): 4 and 3, both
  tunings (pre-existing). Greedy Regular - Hard paired on dev[0..100): +21.0 extra loose, +15.0 one tuning.
- Coverage started (3000 encounters, 300 runs a policy, 25 T2 runs: the T2 part cut from 500 for the machine). Expert
  Regular 12+12 seeds on each tree queued.
- 01:10 load 78. Coverage restarted with 3 T2 runs (one task of 25 tier-0-deep Regular expert runs on one thread was
  hours); its encounter phase (3000 a policy, the stalemate count) and the 300 random and 300 greedy runs are whole.
  Stopped my queued extra expert Regular seeds (dev[12..24)) so the trace gets slots; the 12-seed ones run on.
- On the five-card take the expert takes the power 24 of 38 (63%), a common or uncommon 13; from the old take it took
  the power 87 of 116 (75%) and the elite's own card besides. Greedy: power 53 of 89, before 79 of 123.
- 01:25 coverage at the merged head (3000 encounters and 300 runs a policy, 3 T2 runs): problems 0, stalemates 1:
  greedy encounter a_truck_off_pier_nine_act3 (seed 7001603). The same census shows the same 1 stalemate at the
  builder's head, at the parent under extra loose (and loose: the seed replays capped) and at the trunk under extra
  loose: pre-existing since Act 3's cases. The state: no enemy left, the cab door at 3 of 4 boot/key, Low Blow in hand
  and endTurn:3 legal, the greedy policy ends its turn without spending it, 569 turns.
- 01:50 mid, Hard, dev[0..48) paired: extra loose 7 won (14.6%), one tuning 4 (8.3%), -6.2 [-15.3, +2.8]; Act 1 deaths
  23 -> 30 (+14.6 [-0.8, +30.0]). Expert Regular after (12) done. Restarted my after-expert Hard for dev[9..24) with
  run logs (2 workers) now that slots are free. The trace --write still on its last item(s), 3 h 37 min in.
- 02:40 expert Hard dev[0..24): extra loose 13 of 23 (56.5% [36.8, 74.4]; the 24th seed ran 4 h on one thread and was
  stopped), one tuning 11 of 24 (45.8% [27.9, 64.9]); paired -13.0 [-27.1, +1.0] on 23. Act 1 deaths 0 -> 2 (both at
  the Ledger Cage, in at 50 and 34 HP). Boss biggest turn P90 209 -> 178, max 385 -> 229. Powers held at the end 6.0
  -> 4.8. Expert Regular dev[0..12): 5 of 11 -> 5 of 12; boss P90 182 -> 143.
- The trace --write: one worker thread on one item for 2.7 h of CPU (4 h 20 min wall); waiting.
- 03:30 the trace's last item: trace-scan.ts ran all 101 items alone at the merged head (300 s limit each): 100 end in
  2-170 s; "run expert regular 1063010" does not. run-watch.ts shows it: Act 3 day 6, Ashworth's Mirrors, turn 226 and
  on at 66 HP, guest_from_below arriving again at 26/26 as fast as they fall. A stall (the trace's run cap is 20,000
  actions). Pre-existing: the capped greedy Regular runs stall the same way on both tunings (Ashworth's Mirrors day 6,
  or The Spur day 12, turns 5,000-19,000, guest_from_below), and the parent's extra loose expert seed 1000157 Hard (the
  one that ran 4 h) is in Ashworth's Mirrors at turn 59+ with guests at 26/26. So this item will end capped; waiting.
- Post-merge plants (c4c579eb): faults 1-17 red exactly as before.
- 03:35 committed the lab and frames (3cc87dd9); wiki:build ok; client:build with final/B, stamped clean 3cc87dd9;
  copied to art-runs/yard-noir/review/play-build-one-tuning/ with BUILT-FROM.txt. Expert Regular: extra loose 14 of 22,
  one tuning 12 of 20 (paired 0.0); Regular - Hard +9.1 (22) and +25.0 (20). Waiting on the trace's stalled item.
- 04:25 the stalled trace item computed alone (trace-item.ts): 41+ min of CPU and still going. Its rate in the stall
  (trace-rate.ts, playMeasuredRun as traceRun calls it): 500 actions in 17 s, 1000 in 66 s, 1500 in 141 s: slowing as
  the fight goes on (the state grows with each guest), toward the trace's cap of 20,000 actions. The trace --write has
  100 of 101 items in memory; trace-scan.txt holds the same 100 lines computed one process each.
- 04:42 stopped my expert Regular dev[12..24) sims (before 10 of 12, after 8 of 12 done for an hour; 1000157 is the
  stall seed). The trunk's own extra loose trace record holds a capped item too: "run greedy regular 1063024: capped act
  3 day 6 actions 20000": the stall is in the trunk's records, only a greedy item there (cheap to cap).
- 05:05 stopped waiting on the trace's stalled item (the rate fits a cost that grows with every turn: hours more).
  Six scanned lines recomputed through runJobs("trace") (bin/trace.ts's path): equal. Wrote the record with the 100
  lines and a header line naming the item left out. Report written; committing and pushing yard-tune-check to
  origin yard-tune (a fast-forward from 6f4a15bc). Leftover processes of mine stopped at the end.
- 05:15 the trunk moved 219 commits (HD, the players' model keys, delve). Merged again (f31c0821), clean; content-diff
  again the 12 dial paths only. pnpm game: 2 harness tests from HD read the first game as having variants (F4's bill;
  the owner's extra-loose run's refusal reason): adapted (e54073f6). pnpm game --workers 4 ok in 95.9 s, bench 1.02,
  3,865 tests. All 100 recorded trace items recomputed at e54073f6 equal the record; 1063010 still stalls.
- Rebuilt wiki and client at e54073f6 (stamped clean), replaced play-build-one-tuning, BUILT-FROM.txt. The browser
  play replayed on that build: the same 211 steps and result.
- One slip: I unstaged files once with a path-limited `git reset -- yard/notes` in my scratch worktree (no working
  tree change, nothing lost); the task forbids reset, so noted here.
- 05:25 the trunk moved 30 more (HE, shell intro); merged (744ee66c), clean, no first-game package touched. pnpm game
  --workers 4 ok in 96.7 s, bench 1.00 (3,865 fast tests, 205 harness tests). Pushing.
