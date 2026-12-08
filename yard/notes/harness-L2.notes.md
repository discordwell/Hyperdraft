# L2 notes: `pnpm game` inside its budget again, on the joined game

Unit L2 (2026-12-08). Worktree yard-l2, branch yard-l2. Goal: `pnpm game` at 75 s or less on 4 workers at ordinary
load, for four-dollars and for delve; anchor and probe green and inside the budget too. Method: L1's
(notes/harness-wave-3d.md). Every timing has the bench (`pnpm yard bench`) and the load beside it.

## Log

### Baseline (00:05 to 00:15)

- `pnpm game --workers 4` at b2d7cebd: green in 197.9 s (fast tests 197.9 s: 189 files, 3500 tests and 1 skipped;
  harness tests 53.2 s; shapes and briefs 11.6 s; every other step 6 s or less). CPU 564 user + 23 sys. Bench 1.05
  before (load 8.9), 1.04 after (load 12.2).
- The fast tier alone, 3 workers: 152.3 s (JSON reporter) and 165.2 s (the diagnostic reporter,
  `scratchpad/l2/diag-reporter.mjs`: each file's collect and test time). 414 thread-s, of it 243 collect and 171 tests.
  Load 11 to 13.
- The isolated project (18 files that `vi.mock`) costs 1.0 thread-s in all. None of the retune's new files mocks.
  Needless isolation is not where the time went.
- The critical path: damage-census.test.ts, 151.5 s on one worker (137 s of it collect: four whole T2 runs in a describe
  body). The other two workers ran 124.9 s and 123.1 s.
- Harness tests alone: 35.9 s wall, owner-runs.test.ts 35.4 s of it (11 tests, each `ownerRuns` replays runs and plays
  greedy on the same start; the lab arm plays 48 fights). Beside the fast tests in the loop: 53.2 s.
- A CPU profile of one T2 census run (10.4 s): flat, no hot spot (endTurnSpend 23% inclusive, cloneState 8.5%). The
  engine is not one fix away from fast.
- flagRuns (content.test.ts lint 6's model) alone: 17.6 s, the search itself (key building 24%, readLater 29% self).

### Cuts, unit 1 (00:20 to 00:30)

- damage-census.test.ts: the tables over four T2 runs and the T2 whole run tagged `sweep`, played lazily in the first
  test that reads them; the same tests on greedy runs of the same seeds stay fast. Fast: 5.9 s (was 151.5). Sweep in
  the soak's `sweeps` project: 4 pass in 153 s.
- behaviour-digest.test.ts: the share (16 items, 3 plays each) tagged `sweep`; the same tests on a sample (first item
  of each kind, first three greedy encounters: 6 items) fast. Counts and the moves floor are per share (6/2/2/>4 and
  1000 on the share; 1/1/1/>2 and 300 on the sample, which makes 432 moves). The rule property holds on the sample (5
  of 6 differ, needs more than 4). Fast: 19.4 s alone (was 58.6).
- elite-take.test.ts: closed() caches each game's case (Big Sal's office was fought twice); extra loose on the first
  elite fast, the other eight tagged `sweep`. Fast: 10.4 s (was 22.5).
- Tried and dropped: memoizing flagRuns' case plays by (case, flags), its set texts and its site names. The model met
  so many distinct (case, flags) pairs that the memo ran the heap out (4 GB) where the search alone holds about 21 s
  and less. The helper is back as it was.

### Cuts, unit 2 (00:30 to 00:35)

- After unit 1, the fast tier alone on 3 workers: 97.1 s, 282.7 thread-s (bench 1.21 before; load 13.5 rising to 52.6
  mid-run, so each file read about 1.37 times its earlier time).
- spread.test.ts: three runs' cases again on four shuffles (13.4 s) tagged `sweep`; the same test on the third run
  alone (5 rows in 0.2 s; rows over 2, where the three runs need over 8) is the sample.
- content.test.ts: lint 6's two tests over the whole content's run model (flagRuns, 18 s at collect) tagged `sweep`,
  the model built lazily in the first of them; R16's test (the model on Act 1 alone, with the vault first) is the
  sample. "every flag read has a writer" stays fast. Both files: 1.2 s fast (were 32.4).
