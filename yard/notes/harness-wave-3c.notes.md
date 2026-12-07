# Wave 3c integration notes (N4a, Q5)

2026-12-07. Integrator's working notes. Base: trunk 10950ab5.

- No `notes/owner-late-notes.md` at the start.
- Builders' full reports read from the workflow journal (the task text cut their lines short).
- Changed paths at the start, sorted:
  - Q5: `packages/sim/src/runlog-{read,compare,report}.ts` (tracked edits), `harness/cmd/owner-runs.ts`,
    `harness/checks/players/c0.check.ts`, `harness/plants/players/weak-reference.plant.ts`,
    `packages/sim/test/{runlog-human.test,scripted-human}.ts`, `notes/harness-Q5.notes.md`.
  - N4a: `harness/run/{bench,disk,reap}.ts`, `harness/cmd/{bench,job,reap}.ts`, `tools/guard/browser-guard.sh`
    (tracked edit), `harness/test/machine/**`, `notes/harness-N4a.notes.md`.
  - Owned by no BUILD.md path list (findings, each named by its builder): `harness/cmd/bench.ts` (BUILD lists
    `harness/cmd/{job,reap,play}.ts`; the builder's brief gave bench), `harness/test/machine/**` and
    `harness/test/owner-runs.test.ts` (tests outside the unit's paths, as N2's were). Each goes in with its unit.

## Step 2 (started before step 1's edits): N4a's tests as they stand

- First run of `harness/test/machine` at load 85 (other sessions' work): 6 of 37 red.
  - 5 job tests: the volume had 4.6 GiB free, under the 5 GiB floor, so every job refused on `disk-floor`. The tests
    read the real volume: they fail whenever this machine's disk is near full. Fixed in the test: the file gives the
    job a made-up volume of 1 TiB (`YARD_TEST_VOLUME_*`), as the floor test already did with 5 GiB.
  - bench "burners in a lane are the harness's": two burners read 0.66 cores at load 85, against a bar of 1.2. ps's
    figure is each process's share of what it got, so the bar was a load reading. Now: own above 0.1 cores, with the
    two processes found; elsewhere none found and own 0.

## Step 1: the bench in stage end (the brief's own line)

- `harness/run/stage.ts` `runLoops`: the bench is read just before each loop. The harness's own load: the four lanes,
  every command a stage end recorded (`<common>/yard/started`) and every job chunk recorded under the run folder, and
  their children. The budget is `scaledBudget(budget, scale)` (lanes.ts, 1 to 2 times). The three bench lines go into
  the end's lines; an over-budget fault names the scaled budget and the base.
- `lanes.ts`: `budgetScale` left the lane config (nothing wrote it; a scale stored in a config is stale by the next
  loop). `bench` takes its place: the workload's threads, and for a test a small workload, its file and the load split.
- `bench.ts`: a smaller workload keeps its best speed only in a file it names (it was never kept); the machine's file
  keeps the standard workload's only.
- `stage.ts` `afterMerge`: the play copy's rebuild runs through `runTracked` under `started/<game>/<stage>`, and step 1
  stops what a killed end recorded there (N4a's lines, and N6's open item on the rebuild).
- `reap.ts` `records`: a folder removed while it is walked is skipped (a job that ends while a stage end reads the run
  folder would have thrown).
- Scratch lanes (`harness/test/stage/scratch.ts`, shared by N2, N6 and N1's tests): the bench reads 1 thread of 200k
  units with no load (about 50 ms an end, against 250 ms with the real load split), its best kept in the scratch
  folder, never in `~/.cache`. The loop takes a `wait <ms>` mode.
- Tests (stage.test.ts, "the bench before the loop", 3 tests): the machine reads ten times slower than its best; with
  the load all the harness's own, a loop whose own tests take 4.5 s fails its 3 s budget; with it all from outside, the
  same loop runs within 6 s (capped at 2) and merges. A killed end's recorded rebuild is stopped by the next end, and a
  rebuild leaves no record. 4 pass with the old over-budget test, tsc clean.
- Plant: the scale from the slowdown alone (`scaledBudget(budget, reading.slowdown)`): the first test fails. Restored.

## Step 2: N4a's check and my plant

- `harness/test/machine` after the two test fixes: 37 of 37 in 44 s at load 64.
- My plant: `loadSplit` without its walk to children. 37 of 37 stayed green. A regression test (a lane's idle process
  whose busy child works elsewhere is the harness's) failed with the plant, and also without it: `loadSplit` read the
  folder only of busy processes, so an idle parent in a lane (a loop's runner waiting on its workers) was never found
  and its busy children counted as outside load, which would earn a loop its budget back. Fixed at the cause: the
  folders of the busy processes and of every parent of one are read (260 ms a split, from 190). The test passes, and
  fails on the plant (ownProcs 1, wanted 2). Restored.
- Live: `yard bench --threads 2` at load 117 read 2.80 times slower, scale 2.00 (capped; no lanes here, so all load is
  outside). `yard reap disk --game four-dollars`: 13.0 GiB plan and the 5 GiB floor against 12.7 GiB free: refused
  (the volume read 4.6 GiB free an hour before; other sessions). `yard reap tmp --dry-run --older-than 10m`: 2717
  folders, 52 MB. `yard reap left --dry-run`: nothing. `yard job A5`: exit 2, names the missing job file.
- Small fix: the sweep's first line printed "older than 0 h" for `--older-than 10m`; it prints the age as given now
  (`ageText` in disk.ts; the disk test's text follows).

## Step 2: Q5's check and my plant

- Rerun: `packages/sim/test/runlog-human.test.ts` 17 pass (5 s, 2 workers); `harness/test/owner-runs.test.ts` 10 pass
  (31 s at load 60 to 117; the builder measured 8 s). `pnpm yard owner-runs` on the trunk: the one line, exit 0,
  nothing written. `yard check --check players.c0` (verdict to the scratchpad): pass, advisory, examined 0.
- The four BUILD.md lines: the count first (harness "counts first"); under ten "n = k, not a measurement" and no flag
  (harness and sim, 9 against 10 runs); a beating deck reopens discovery and is saved as a case (harness, against a
  stand-in best; the builder's probe reading against Q1's real best); a card used as strategy.json lacks is a claim.
- My plant: `shown` returned every path as it is (no `~` for the home folder). 10 of 10 stayed green: every test's
  folders are in the OS temp folder. The record goes to `runs/<game>/players/owner-runs.json`, which git tracks; a run
  read from a folder under the home folder would write the account's name into the public repository. The code was
  right; no test held it. Regression test: with HOME pointed at a scratch folder, a run there is named `~/my-runs` in
  the text and the record, and the folder's path is in neither. Fails on the plant, passes without. Restored.

## Step 3: the loops at the merged head

- `pnpm game --workers 4`: green, 139.7 s at load 76 to 33; again on the final tree, 111.9 s at load 11. 3421 fast
  tests (17 Q5's), harness tests 69 (11 Q5's), every tsc, wiki:check, the ledger check.
- Run directly: N1's dry run 28 pass in 217 s; N2's stage tests 25 pass in 45 s (3 mine); N6's lanes-run 6 pass in 39
  s; N4a's machine tests 39 pass in 40 s (one test text I had left at "24h" after the age-text fix, caught and
  corrected before the final run).
- Added after the first `pnpm game`: the guard's header line for a copy run outside the repository (the hourly job on
  this machine runs a copy in a bin folder, the old script), and a test that such a copy says it needs YARD_GUARD_ROOT
  and works with it.
- `yard ledger check`: ok, pending 135 (136 before). B5.13-beat bound; L85, L89, L90, L99 moved from N4 to N4b.
