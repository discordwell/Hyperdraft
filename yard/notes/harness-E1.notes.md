# E1 notes: one worker lock

2026-12-07. Unit E1 of `docs/yard/harness/BUILD.md` (wave 1). Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Read: BUILD.md 0 and E1; DESIGN.md 2.5 (the slots table), 2.8 (the over-slots halt), 8 (`packages/lock`), 10 row 26;
  `harness/targets.ts` (`slots.sim-workers`), `harness/head.md` (the workers rule); `notes/harness-wave-{1a,2a,3a}.md`.
- My paths: `packages/lock/**` (new), `packages/sim/src/pool.ts`, `packages/discover/src/pool.ts`, this file.
- The retune branch (yard-core2) changes neither pool file since its merge base with the trunk (read with `git diff
  --stat`, nothing written there).
- Load at the start: 10 to 14 (another run's sims).

## Readings (decided, recorded here)

- The folder is `~/.cache/yard/workers` (`YARD_LOCK_DIR` moves it). Not the OS temp folder: a sandboxed session can
  be given its own `TMPDIR`, and then two sessions would count apart.
- One file a holder: `<pid>-<n>-<rand>.json` with its process id, what it wants, the least it starts with, what it
  holds and when it asked. A short `.mutex` file (created exclusively) guards the take; giving back needs no mutex.
- A holder is dead when its process is gone or its file has not been touched for 10 minutes (the heartbeat is every
  30 s). The second rule covers a reused process id and a zombie.
- Shares: each job gets the least it starts with in the order the jobs asked, then the rest is split evenly. A job
  above its share while another waits gives slots back at its next job boundary. So a lab pass holding all 8 slots
  lets a loop in within one lab job, and grows back after.
- A pool starts with what it gets (at least 1) and grows to its `--workers` as slots free. `withSlots` waits for its
  share and then stops growing, since a test runner is sized when it starts.
- A process started by `withSlots` (a test runner and every process under it) is covered by that grant: its pools
  take no slots. Without this a test that starts a pool inside a loop that holds the slots would wait for ever.
- `fastCores()` moves into the lock (the lock is the machine's); `sim/src/pool.ts` re-exports it and keeps
  `defaultWorkers()` with its dated comment.

## Progress

- 11:50 Written: `packages/lock/src/{shares,folder,index}.ts`, `package.json`, `tsconfig.json`, `vitest.config.ts`;
  both pools changed (`sim/src/pool.ts` runJobs, `discover/src/pool.ts` Pool). `tsc -p` clean for lock, sim, discover.
- Tests: `test/shares.test.ts` (6, one a property), `test/lock.test.ts` (14), `test/pools.test.ts` (4, the real pools at
  2 slots), `test/pools.soak.test.ts` (the BUILD check: two processes, OS threads sampled every 100 ms, 3 slots).
- My own mistakes, caught while writing: a lease released while it waited on the mutex made the folder again (now in
  the mutex test; it fails with the fix taken out); a pool gave a slot back before its thread had ended, so the OS
  count could pass the cap for a moment; a pool that saw excess could end more threads than the excess while earlier
  ones were still ending. The last two have no test of their own: the soak check's OS count and the shedding test
  cover them only when the timing falls that way.
- The soak check at 3 slots: 207 samples over 21 s, most live workers 3 (sim 3, lab 3), both running in 180 samples.
  Load 17 at the start, 31 at the end (other processes: the retune's sims at 6 and 4 workers, other builders).
- Plants, each caught, each restored: (A) the take grants one slot past the machine's: 18 fast tests fail and the soak
  check reads 4 workers; (B) the sim's pool starts one thread more than its first grant: the soak check reads 4 OS
  workers while the folder says 3 (only the OS count catches this); (C) every holder taken for alive: the three
  dead-holder tests fail. A first form of plant B was too weak (its bound read `alive` inside the loop, so it never
  added a thread); fixed and rerun.
- 12:05 A running job no longer fails when the folder cannot be written (a full disk): a slot given back still shows
  as held, a slot it cannot record is not taken; a new job fails with a clear error. Test added; a planted throwing
  write fails it.
- `packages/lock/bin/lock.ts` prints the folder; `README.md` written.
- Cost of the lock itself (load about 100): `withSlots(2)` on a free folder, median 4 ms (most 11 ms of 20); a poll
  reading 6 holders, 0.75 ms.
- The sim and lab fast tests at 2 workers (`vitest --project game packages/sim packages/discover`): 42 of 43 files and
  360 of 362 tests pass in 5.7 min at load 50 to 72. The 2 failures are in `packages/sim/test/behaviour-digest.test.ts`,
  another builder's untracked file in progress, not a pool test.

## The check, as BUILD.md words it (final run 12:12, load 148 at the start, 134 at the end: other processes)

- Two processes each asking for 8, sampled every 100 ms: passed at 3 slots. 87 samples over 8.8 s, most live OS worker
  threads 3 (sim 3, lab 3), both running in 72 samples, every slot back at the end.
- A holder killed outright frees its slots within one poll: passed. The waiter held its 2 slots at the first poll after
  the death, 101 ms later.
- `pnpm game` stays inside its budget: not run. The brief keeps the whole loop for the integrator, and at load 100 to
  150 no time would mean anything.
- All 27 tests of the package pass (26 fast, 1 soak); `tsc -p` clean for lock, sim and discover; no error in my files
  from `tsc -p tsconfig.test.json`. No `notes/owner-late-notes.md` at the end.
