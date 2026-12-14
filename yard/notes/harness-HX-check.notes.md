# HX check: the log (theory before each run, then what it read)

The independent check and merge of harness unit HX, on branch `yard-hx-a`. Scratch:
`yard-hx-scratch/a/check/`. Every suite and measure runs on the second machine (seat `hx-a`, at most 3 workers);
the Mac runs one test file at a time, one worker.

## 2026-12-14

- Fetched. Heads: A `b12f35a43`, B `b313eab3f`, C `7906caaa6`, trunk `6d0cd9001`.
- A and B share four files only (B's `81c2ace89`, which A cherry-picked as `87f324062`); A and C, B and C share none.
- Merged B with no conflict; the ledger takes B's binds (LN233-235, LN296, LN332-335, LN340: pending to their checks).
  A changed no row. Merged C with no conflict; C changed no row. The trunk at `6d0cd9001` was already in through B.
- Left for the checker, to do: B's lines in `jobs/gate.ts` and `T5.job.ts` (pool-seen, no-cruise measures), the
  remote runner's caches (B's cache folders); C's two T7 items (A's T7 text is at 499 of 500 words); C's line in
  `players/bin/session.ts` (the intro); B's line in the shell (the fight goal names `fellToWin`); A's lines in
  `docs/yard/harness/DESIGN.md` (2.5's bench, 2.8's halt list).
- Left-over lines done: `804b9a8c0` (gate makes pool-seen; no-cruise's census and player-cause; `gate-measures-cover.test.ts`
  red at the merge, 4 missing, green after), T7's 3D paragraph with C's points (497 words, the page guards green),
  the seat's new run prints the intro (`session-intro.test.ts` red then green), DESIGN 2.5 and 2.8.
- Not done: B's "shell goal line names fellToWin": the shell draws no goal line from the view (only delve's own client
  does); it is a game's T7 client's, set aside.
- Suites started on the box at `5e5d83782` (seat hx-a, 3 workers): typecheck, ledger, eight harness suites, then
  `pnpm game --game four-dollars --workers 3`. Log `check/suites-1.txt`.
- Claim 1 (a crashed worker): theory: A's rule "killed again with no failing test is the machine's" also takes a game
  test that brings its worker down every run (an abort, an out-of-memory) for the machine, and holds the stage for ever
  with no round. Real vitest 5.1.2 on a planted aborting test: `Worker exited unexpectedly with signal SIGABRT during
  started state while running test file <abs path>`, no FAIL line. Through the loop's own path (runStep,
  rerunUnderLoad, finish) at `5e5d83782`: EXIT 75, "for the machine alone". Theory held: a defect. Fixed (`de75289b1`
  and the next): a worker killed again running a file it named alone is that file's (a FAIL line names it, so the stage
  end's own reading says whether it is the game's or the harness's); a shared worker's several files each run alone to
  find whose; a worker that died before any file, or by SIGKILL (the system's out-of-memory kill), stays the machine's.
  After: EXIT 1, only the crashing file named. `loops/steps-crash.test.ts` red before, green after.
- `jobs.test.ts` red on the box after the gate fix: T5's chunk list pinned without the pool census; pinned with it.
- Claim 1, the dry run (`hxck-machine.test.ts`, box seat hx-a-ck): theory: a covered fork chunk of another game on 8 of
  8 slots makes the stage end wait to its chunk's end (45 s) and then merge, or hold for the machine; no round. Read:
  3 of 3 (50 s: it waited and merged); a game's own failing test opened round 2; a harness test held as TEST_HOLD with
  the test named. Theory held.
- Claim 3, the fence (`hxck-fence.test.ts`): theory: B's rule names nothing on a cached measure and names and stops a
  hang on a cold one, but a hang among the few chunks a warm cache leaves to play (fewer than 10 played: no stop) is
  named after an hour and never stopped. Read at the merge: the first two pass, the third red ("0 played: running").
  A defect (the job held its gate until its own budget). Fixed: with no fence that stops, a chunk is stopped past
  `UNFENCED_STOP_S` (3 h). B's two files and mine green after.
