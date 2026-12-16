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
