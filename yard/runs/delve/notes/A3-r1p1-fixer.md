# A3 r1 p1 fixer notes

- start: lane yard-trunk-lanes/gameplay, branch yard/delve/A3, head 8750004aa, clean. Scratch:
  yard-trunk-lanes/delve/scratch/A3/r1/p1/fixer. Late notes at first read: 146 rows, LN1..LN191 (last LN191).
- Inputs read: integrator.md (open 1-9). Asks T5-first-minute and T5-lightroom-want already closed by the integrator.
- Plan, worst first: (a) Act 3 stalls seeds 1000045/1000108 (a fight with no end); (b) Temper temperPer 1 (LN167 R1,
  bold.far-stronger) with the 34 pinned tests; (c) Light the Room count from lights that are not Light the Room
  (bold.spike-proved); (d) then routes, census, rest.
- 17:15 done, uncommitted in lane: (1) sim coverage counts payload-laid cards as played + census T2 drafts by the game's
  fitted policy (censusT2); tests in packages/sim/test/coverage.test.ts. Cause found: census laid no reward card in 800
  runs because T2 drafted by four-dollars' table. (2) Light the Room no light (tierPer from 2), copies no partners;
  regression test in test/pool/lamplight.test.ts; example light-room, promise 33, rules.json, client look. (3) temperPer
  1; 36 tests rewritten (work, course, examples, edge, roads, probes-r8/r10, value); rule grammar "a tier".
  Delve suite 1132 pass; client 394 pass; tsc clean. Late notes re-read: 146 rows, none new.
- Next: run measures (coverage census, tiers, routes) under the worker lock; Act 3 stalls (seeds 1000045, 1000108).
- 18:10 census (new tool): 25 cards never played (all fitted weight <= 0: no player chooses them), Lucky Coin never
  held (fence only; buyRelic 0), 1 T2 run capped. T2 500 Regular: 38 stalled + 1 capped. Causes found and fixed:
  (4) leaf paid a kept tier (Hone) as a hit's step on any card: T2 honed a wall forever (dev 1000073); value.ts
  hitsAFoe; test leaf.test.ts. Stalls 38 -> 14. (5) noise woke arrivals for ever after the fight's own foes fell
  (the King fell, his folk came on: p4 dev 1000045 reproduced at temperPer 2; T2 His Folk); noise marked() quiet
  rule; rule noise.one-a-work; test noise.test.ts. (6) census counts payload cards as played (stale-census fix).
- Running: tiers, T2 500 quiet, old-6 quiet, run-15.
- (clock correction: the "18:10" entry above was ~17:40.) 17:47: (7) leaf noise share toward the next mark
  (noise towardNext): T2 sat 60 Works at the Tor laying Find the Grain, a Pick in hand, noise one short of a mark;
  test noise.test.ts. T2 500 with quiet: 49 won (was 28), 14 stalled. Fit restarted fresh (scratch fit/), writes
  players/run-policy.json; integrator's copy kept in scratch run-policy.integrator.json. Asks: A3-coverage-laid
  answered; A3-kept-verdict filed (Struck Lode, LN80). Load ~100.
- 19:20: (8) turn search kept every leaf's EncSim: OOM at 15 blocks / 15 cards (T2 dev 1002159); turn-search.ts
  LeafRead + one kept leaf; soak test games/delve/test/wide-course.soak.test.ts (+ helpers/wide-leaf.ts); fails on
  base (412 MB vs 80 MB). (9) leaf Rise unbounded: Spit on Your Hands for 70 Works (T2 dev 1000570); status.ts cap at
  foes' health; test leaf.test.ts. runs.test LN100 Grain example: noise share flipped grain->lamp on T4 r4 seeds; the
  example now runs without the noise's leaf price (GRAIN_PACK). Tiers at temperPer 1: Temper +34.0, 1.9x (bound 1.6),
  moved to run/lab. Fit done (round 2, lambda 3): Temper 89 -> 30, Struck Lode 120.6 top, positive cards 14 -> 30;
  written to players/run-policy.json. Census 3 running on new policy. page.says-true passes.
- 20:15: (10) wave deadlock (Out of the Lake, dev 1003356): quiet rule counts only standing own foes; test noise.test.ts.
  (9b) growth walked permutations via swaps: Set max size at dev 1002159; GROW_MOST 200k; soak 15-block case. Final:
  census 200/500 T2 won, 22 cards + Lucky Coin never fired (all priced <= skip; 18 wait on A3-fit-partner); T2 500
  stalls 4. Suite 1682 pass (mechanic.contract timeout under load, passes alone); client 394; tsc clean. Stopped
  old-6-all and page.look-alike. Report written: run/results/A3/r1/p1/fixer.md. Late notes at last read: 146, none new.
