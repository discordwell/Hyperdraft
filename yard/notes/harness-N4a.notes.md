# N4a: jobs, the reaper, the disk plan, the bench (working notes)

2026-12-07. Builder's notes, appended as I go. Unit: BUILD.md section 4, wave 3, row N4, the half that needs no play
server. Paths: harness/run/{disk,reap,bench}.ts, harness/cmd/{job,reap,bench}.ts, tools/guard/**, tests in
harness/test/machine/**.

## Start

- Base: trunk 10950ab5 (wave 3b's record). No `notes/owner-late-notes.md` at the start.
- Read: worker.md, BUILD.md 0 and N4, DESIGN 2.1 (jobs), 2.3 (stage end step 4, sim output), 2.4, 2.5 to 2.8, 3.6;
  the four wave records; lanes.ts, stage.ts, push.ts, packages/lock.
- Machine at the start: 16 cores (12 fast), load 38 (another session's work), 12 GB free on the data volume.
- Found: `tools/guard/browser-guard.sh` names the account's home folder as its default root, in a public repository.
  Mine to fix (tools/guard/**): the root becomes this repository's worktrees, read from git.
- Ledger rows pending on N4: L85, L99 (the play copy: N4b's), L89 (`check:gate:run.job-bill`), L90
  (`check:gate:run.browser-hygiene`). Registered checks are not on my paths; I can propose defaults.

## Built (14:30)

- `harness/run/reap.ts`: process table with group and CPU; `runTracked` (runTimed with a pid record written by the
  shell before exec); `scanStage`/`reapStage` (records, lanes by cwd or name, after `since`, children and group;
  spares this process's parents, other sessions, play copies, standing daemons); `reapLeft`; `loadSplit` for the bench.
- `harness/run/bench.ts`: fixed integer-hash workload on N threads; best speed kept in `~/.cache/yard/bench.json`;
  `scaleFrom(slowdown, load)` = 1 + (slowdown-1) x outside share, capped at `loop.bench-scale`.
- `harness/run/disk.ts`: volumes (real, made-up for tests, env-driven for a bin test); the plan; sparse lanes
  (`makeSparseLane`, `setLaneCones`, `stageNeedsArt`); pruning (`pruneRounds`, `pruneBuilds`, `pruneByAge`); the temp
  sweep (`suitePrefixes` read from the code, `sweepTemp`).
- `harness/cmd/{bench,reap,job}.ts`. Job specs: `--spec file.json` or `harness/jobs/<stage>.job.ts` by name.
- Tests in `harness/test/machine/` (4 files, 34 tests at this point), all green.
- Real bug in my own first draft: `node -e code arg` puts arg at argv[1], not argv[2]; tests caught it.
- `yard reap tmp --dry-run --older-than 10m` on this machine: 2578 of this suite's folders (46 MB) from 26 prefixes.
- `yard reap disk --game four-dollars` with the first game's art run: 13.2 GiB plan + 5 GiB floor vs 9.6 GiB free:
  refused. A 120-picture game: 4.6 GiB + floor fits, just.

## Plants (14:30 to 14:35), each caught, each restored (grep PLANT: none left)

- reap: other-session rule dropped -> "never touches a process of another session" fails.
- reap: age filter dropped -> "counts only what the stage started" fails.
- reap: runTracked writes no record -> the killed-advance test and the job's kill test fail.
- disk: shared prefix counted whatever it holds -> the sweep test fails.
- disk: a run in progress does not keep its build -> the builds test fails.
- disk: lane made without the volume check -> "refuses a lane on a volume made too small" fails.
- bench: scale ignores who the load is from -> two scale tests fail. No cap -> the cap test fails.
- job: restart runs every chunk -> the kill test fails. No floor check -> the floor test fails. Chunks outside the
  lock -> the bill test fails (covered=false).
- guard: the old script (home path as root) -> both guard tests fail.

## Where pnpm game's time goes (14:27 to 14:41)

Each step alone, one after another, load 20 to 28 (another session's work), then the loop whole (scratchpad script).
- fast tests (vitest `game`, 3 workers, as `pnpm game --workers 4`): 143.0 s alone; 133.2 s inside the whole loop.
  178 files, 3421 tests. Vitest's own split: import 54%, tests 46%. Test bodies sum to 176.6 thread-s.
- wiki:check 11.2 s; harness tests 11.6 s; shapes and briefs 4.9 s; art check 2.5 s; intake 1.2; screen 1.2;
  play-server 1.1. Every tsc is 0.1 to 0.8 s (tsc is TypeScript 7, native). Serial total 182 s.
- The whole loop: 133.5 s, FAIL on one step at this head (not one of mine; the tail I kept shows only the ok steps).
- Test bodies by package: sim 75 thread-s (35 files), content-noir 65 (52), protocol 16, lock 10.
- Longest single tests: content-noir lints "lint 8 with fast fills" 24.6 s; verify-4a enemies 11.3 s a file (400
  fights x 17 enemies); runlog-read "a measured disagreement is the mean over several futures" 9.3 s; fork-meter
  "no Paired card with pairs off" 8.9 s; fight-log "lethal left standing" 8.5 s; behaviour-digest 4.2 + 3.5 s.
- Import cost: a package run alone (3 workers): sim 212.9 s wall with import 69% (load rose to 49 during it);
  content-noir 34.8 s, import 29%; wiki 14.1 s, import 90%. One file alone imports in 0.1 to 0.3 s; plain node
  imports core, content, sim in 80 to 140 ms. So the cost is vitest re-evaluating the graph per isolated file.
- `--no-isolate` on the whole tier: 108.2 s against 143.0 (load 15 against 20 to 25), but 16 files fail (83 tests):
  core (13 files), mechanics (2), protocol example-runner (1). The other 162 pass without isolation.

## Bench live (14:41)

`yard bench` at load average 25.8: ps showed 7.9 cores busy, all outside (no lanes here); 8 threads at 451 ms
against 421 ms on a free fast core: 1.07 times slower; scale 1.07. Load average overstates CPU contention here.

## Later (14:45 to 14:55)

- Added a bin test of `yard reap stage` on real lanes (makeLanes + startStage on a scratch repository): the lane
  record's `since` and lanes are read; only the process started in the stage's lane after the stage is stopped.
- It found a bug in my reaper: `kill -0` answers yes for a zombie, so a stopped process whose parent had not read its
  exit counted as still running ("nothing was running" printed, though it had been stopped). The table now drops
  zombies and the stop loop reads `ps` state. Caught while writing; the bin test holds it.
- `yard reap stage` for a stage that no longer holds its lanes counts only what it recorded, unless `--any-age`.
- A job's result names its chunk files relative to the result's folder (no absolute path in the tracked run folder).
- `yard reap output` takes `--cache` more than once. Dry run here: nothing to prune (facts cache from today, no jobs).

## Finish (14:55)

- `pnpm game --workers 4` whole, second run, load 12 to 14.5: green in 127.2 s (fast tests 127.1 s). The first whole
  run (load 23) failed one step whose output I did not keep; the second passed every step.
- `yard bench --threads 4` right after, load 13.5: 1.00 times slower, scale 1.00. So at ordinary load the loop is over
  its 90 s by its own tests, and the bench rightly does not excuse it.
- Final: `tsc -p harness` clean; `harness/test/machine` 37 tests in 5 files, 35 s; no `yard-n4a-*` folder and no test
  process left. No `notes/owner-late-notes.md` at the finish.
- Deleted nothing in the repository. Tests delete only their own folders in the OS temp folder. `yard reap tmp` was
  run only with `--dry-run` (2578 folders listed). `yard bench` writes `~/.cache/yard/bench.json` (outside git).
