# L1: the gameplay loop inside its budget (working notes)

2026-12-07. Builder's notes, appended as I go. Unit: L1, asked for by wave 3c's record (its first open item) with
N4a's measurements. Paths: the vitest configs and projects, `loops/game.ts`, `loops/soak.ts`, `loops/README.md`,
and test files only to move a slow sweep to the soak tier or to stop needless isolation.

## Start

- Base: trunk de8dadf0 (wave 3c's record). No `notes/owner-late-notes.md` at the start.
- Read: worker.md, BUILD.md 0, DESIGN 2.5 (the budgets: `pnpm game` 90 s, `game:soak` 6 min), wave records 3c and
  N4a's notes; `vitest.config.ts`, `loops/{game,soak,steps}.ts`, `loops/README.md`, every harness vitest config.
- Target: `pnpm game` at 75 s or less at ordinary load on 4 workers, the bench beside each timing.

## Baseline (15:27 to 15:45)

- `pnpm game --workers 4`: green, 116.6 s (fast tests 116.5 s, every other step 15 s or less). Bench before 1.00,
  after 1.06 (outside load only: the retune's tuning run on 6 workers and other sessions).
- The fast tier alone, 3 workers: 114.6 s; `--no-isolate`: 98.8 s with 83 tests in 16 files failing.
- Where the time goes (a reporter of each file's collect and test time, `scratchpad/l1/diag-reporter.mjs`): 309
  thread-s, of it 171 collect and 137 tests. Vitest's "import 55%" is mostly not imports: collect time counts the
  work a file does in its describe bodies. Module imports are 6 s self, 18 s total over the sim package's 35 files.
- The heavy files (thread-s, collect + tests): fork-meter 57.7 (three whole T2 runs on the prior policy, 11 to 51 s
  a run now that runs are three acts), fight-log 40.5, behaviour-digest 35.4 (24 whole greedy runs), lints 32.1 (one
  test, lint 8 with fast fills, 19 s), content.test 17.2 (flag runs at collect), wiki build 12.6, lead-board 11.5
  (40 whole greedy runs), runlog-read 10.8, verify-4a enemies 8.0, lock 6.5. These ten: 232 of the 309.
- Why the 16 files fail shared: every one mocks a module (`vi.mock`); a mock needs a module graph of its own, and a
  mocked module left in a shared worker reaches the next file. 18 fast files mock (two more passed shared by luck).
- Found: the lock's tests (lock.test.ts, pools.test.ts) leave YARD_LOCK_DIR on a removed temp folder, YARD_LOCK_SLOTS
  at 3 and YARD_LOCK_COVER deleted. Isolated, harmless. Shared, a pool in a later file of that worker would lease from
  the temp folder (the lock recreates it) instead of the machine's lock. Fixed: both restore the environment after
  each test (as loops/steps.test.ts does), and `loops/shared-worker.ts` fails any shared file that leaves the
  environment or the working folder changed (it named both files before the fix, passes after).

## Changes so far (15:55 to 16:25)

- `vitest.config.ts`: `game` (shared workers, setup `loops/shared-worker.ts`), `game-isolated` (the 18 files that
  `vi.mock`, found by reading the files), `soak` (+ `SLOW_BY_NAME`: fight-log.test.ts, which the retune edits),
  `sweeps` (the fast files that tag a test `sweep`), `client`. Root `tags: [sweep]`.
- fork-meter and lead-board (the retune does not touch either): the checks moved into `*.suite.ts`; the fast file
  runs them on a cheap sample (3 greedy runs by the prior table; 6 greedy runs, over 1000 boards already), the new
  `*.soak.test.ts` on the old input (2 whole T2 runs; 40 runs). Samples 3.9 s for both; soak 54 s for both.
- lints.test.ts: the fast-fills sweep tagged `sweep` (2 lines changed, apart from the retune's hunks: a three-way
  merge of the file with yard-core2 on scratch copies has no conflict; nor have the other touched test files).
- `loops/game.ts`: `--project 'game*' --tags-filter '!sweep'`; wiki:check dropped (build.test.ts builds the same wiki
  and asserts the same `result.ok`).
- Read (no edit) the retune's diff from the merge base: it changes loops/soak.ts (adds `--tuning`), loops/README.md,
  lints.test.ts, content.test.ts, fight-log.test.ts (the drinking test plays 3 runs, not 1), verify-4a/enemies; not
  fork-meter, lead-board, behaviour-digest, the lock, vitest.config.ts or loops/game.ts.
- The brief's "the trace gate ... stay[s] in pnpm game": the trace gate has been game:soak's since loops-game
  (trace.soak.test.ts); pnpm game holds the behaviour digest's share of its items. Left both where they are.

## Bug: a loop step ends its process while it waits on a busy lock (16:17)

- `pnpm game --workers 4` exited in 14.5 s with "Detected unsettled top-level await" (exit 13) and no line for the
  fast tests: the lock was full (this session's soak 3, the retune's trace --write 3) and the step held 2 of its 3.
- Cause: `Held.keepAlive` refs its poll timer only while the lease holds nothing; a lease holding part of its least
  (`withSlots` asks for `min: n`) has started no worker yet, so nothing keeps the process alive. Reproduced with a
  holder above its share giving back one slot at a time: the waiter exits 13.
- Fixed in packages/lock/src/index.ts (outside my paths; one condition): ref while not ready. Regression test in
  lock.test.ts with fixture `fixtures/step.ts`; it failed before the fix (exit 13), passes after. `yard job` (the
  other withSlots caller) had the same exposure.

## The soak (15:44 to 16:45)

- Baseline `pnpm game:soak --workers 4` (bench 1.05 before, 1.35 after): green in 2885.9 s (48 min). By step: slow
  tests 2885.8 s (1 vitest worker, 17 files), harness dry run 257.3, fire census 163.3, stage tests 63.5, lanes-run
  58.5, machine 45.1.
- The slow tests by file (vitest's results cache; test and hook time): the lab's acceptance probe 1009 s, plant 523,
  habit 308 (1840 of 2878); leaf 276, behaviour-digest.soak 195 (2 threads), runlog 124, ladder 124, trace 88 (2
  threads), hidden 64, fight-log.soak 49, text-game 40, search 21, rule129-probe 15, hidden-twins 14, lock pools 10,
  presets 8, anchor baseline 3.
- So the soak has been far over 6 minutes since Q1's lab acceptance joined it, and on 4 workers it cannot hold 6
  minutes even without the lab: its own work is about 1600 thread-s against 4 x 360 = 1440.
- Changes: `lab-soak` (discover's soak files) leaves the default soak, behind `--lab`; `soak-trace` (the two files
  that start YARD_TRACE_WORKERS threads, found by reading) is its own step, so the trace threads' slots are held only
  while they run instead of beside every slow file for the whole step; the trace gate takes floor((W-1)/2) of W
  workers (1 at 4, 3 at 8), the slow tests the rest less the census's slot; the sweeps run after the census on its
  slot.
- New soak, `pnpm game:soak --workers 4` (bench 1.24 before, 2.66 after; load 16 rising to 72, all from other
  sessions): green in 799.1 s. By step: trace gate 799.1 s (1 thread: the digest's 101 items twice and the trace
  gate's once), slow tests 726.9 (2 workers, 15 files), harness dry run 387.1, fire census 197.3 then sweeps 30.5,
  stage tests 77.1, lanes-run 73.4, machine 50.0. Not run: on 8 workers (the brief's 2-worker rule for sims while the
  tuning run measures); estimate from the same work, about 5 minutes at ordinary load.

## Proofs (16:55 to 17:10)

- Shared workers, files shuffled (`--sequence.shuffle.files`, seeds 11 and 29): 177 files, 3397 pass, 1 skipped
  (the sweep), both orders. (203 s and 436 s: load 72 to 127, swap full, bench 5.7.)
- Plants, each restored: rule 149's on-board filter dropped (core leads.ts) -> lead-board.test.ts' 6-run sample
  fails "never puts two leads to one case"; the fork meter's hunch count off by one (sim fork-meter.ts) -> the greedy
  sample fails "counts a turn with a Hunch or a Floor once"; lint 8's fast fills read as still (incoming.ts) -> the
  sweep's sample "sees two Yard Bulls" fails. The lock's old keep-alive condition -> the regression test fails (exit
  13), the fix passes.
- A three-way merge with yard-core2 on scratch copies: lints, lock and pools tests, fork-meter, lead-board,
  fight-log, vitest.config.ts, game.ts, README and the lock merge clean; soak.ts has 4 conflict regions (the
  retune's --tuning).

## Timing on a loaded machine (16:17 to 17:45)

- Other sessions loaded the machine from 16:00 on: the retune's sims (damage.ts on 6 to 9 cores, trace --write on 4),
  a frame scan on 3, another project's vitest; load 15 to 220, swap 21 to 23 of 24 GB, the data volume 98% full. The
  bench read 1.03 to 5.7.
- `pnpm game --workers 4`, all changes: green in 83.4 s (bench 1.32 before, 1.27 after) and 85.4 s (1.28, 1.31). The
  fast tier alone: 70.2 s (bench 1.29 before, 1.03 after), 240 user-s; 201 thread-s by the reporter (309 at the base).
- Old against new, back to back on the same machine state (the fast tier as at de8dadf0 from a copy of its config and
  the two old files, then the new; `/usr/bin/time`): new 172.1 s wall, 275.5 CPU-s (bench 3.48 to 1.72); old 255.7 s
  wall, 537.6 CPU-s (bench 1.75 to 1.50). CPU 0.51 of the old. At the base's state (114.6 s, 402.5 CPU-s, 3.5 cores
  busy) that is about 59 s for the fast tier, and the loop adds about 2 s (116.6 against 114.6 at the base).
- Not run at ordinary load: none came between 16:17 and 17:45 (the waiting script polled the bench each minute from
  17:06 to 17:25: 1.12 at best).

## At ordinary load (18:03 to 18:13)

| Run | `pnpm game --workers 4` | Bench before | Bench after | CPU (user + sys) |
|---|---|---|---|---|
| Base, de8dadf0 (15:27) | 116.6 s, fast tests 116.5 | 1.00 | 1.06 | 475 s |
| L1, 18:03 | 75.0 s, fast tests 74.9 | 1.06 | 1.28 (load rose mid-run) | 302 s |
| L1, 18:10 | 62.3 s | 1.01 | 1.01 | 265 s |
| L1, 18:12 | 67.4 s, fast tests 67.4 | 1.00 | 1.42 (load rose mid-run) | 288 s |

Every run green: 177 fast files, 3397 tests and 1 skipped (the sweep), the harness's steps and 18 typechecks. The
loop is CPU-bound at about 4 cores in both versions (475/116.6, 265/62.3), so its time follows its CPU: 56% of the
base's at the clean run.

## The soak again (18:13 to 18:25)

`pnpm game:soak --workers 4`: green in 721.2 s (bench 1.08 before, 1.30 after; load 15 rising to 144; the lock was
full at the start, so the slow tests and the trace gate first waited on other sessions' frame scans). By step: trace
gate 681.6 s, slow tests 662.5, harness dry run 488.0, fire census 235.6 then sweeps 29.7, stage tests 72.3, lanes-run
66.5, machine 50.9. CPU 2866 s. The base: 2885.9 s.

## Finish (18:30)

- No `notes/owner-late-notes.md` at the start or the finish.
- Temporary files removed: the two old copies used for the A/B (`packages/sim/test/l1-old-*.l1old.ts`). Scratch
  files only in the session's scratchpad. No browser or server started.
