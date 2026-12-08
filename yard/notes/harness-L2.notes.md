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

### The twenty slowest fast files at the base (thread-s, collect + tests; diag1, load 11 to 13)

| # | File | s | What it does | Since L1 |
|---|---|---|---|---|
| 1 | sim/damage-census | 151.5 | four whole T2 runs at collect for the census tables, one more T2 run, a study screen, fight-only builds | added (retune) |
| 2 | sim/behaviour-digest | 58.6 | 16 trace-gate items (8 whole greedy runs, 8 encounters) each played 3 ways at collect | changed; runs longer |
| 3 | sim/elite-take | 22.5 | 19 elite fights to the reward screen: 9 cases on loose, 9 on extra loose, Big Sal's again | added (retune) |
| 4 | content-noir/content | 19.0 | content integrity and lints; lint 6's run model over the whole content at collect (18 s) | changed |
| 5 | sim/runlog-read | 14.5 | a greedy run log read back; bot comparisons with fight rollouts (futures 3: 8.5 s) | changed |
| 6 | wiki/build | 14.3 | builds the whole wiki at collect and asserts every check (`wiki:check`'s replacement) | unchanged |
| 7 | content-noir/lints | 13.5 | 195 authoring lints over every case, card and relic | changed |
| 8 | sim/spread | 13.4 | three greedy runs, each ordinary case played again on 4 shuffles | unchanged |
| 9 | sim/frames | 9.7 | frames of real play for the graphics loop: whole runs, tags, scans | unchanged |
| 10 | content-noir/verify-4a/enemies | 8.8 | 400 simulated fights per Act 1 enemy against its wiki sentence | changed |
| 11 | sim/run-policy | 8.3 | the run policy's decisions; sim:fit fitting on labels (rollouts) | changed |
| 12 | lock/lock | 7.7 | the worker lock with real processes, waits and timeouts | unchanged |
| 13 | sim/case-bench | 5.8 | ordinary cases replayed from a run's boards on other shuffles | unchanged |
| 14 | wiki/behaviour | 5.0 | enemy sentences against simulated tracks (60 boss fights at collect) | changed |
| 15 | players/cli | 4.5 | the session driver as separate processes on one run folder | changed |
| 16 | sim/lead-board | 4.2 | rule 149 over 6 whole greedy runs at collect | unchanged |
| 17 | content-noir/act1-leads | 3.1 | 177 tests: Act 1 cases played through the rules (lints 1, 8) | changed |
| 18 | lock/pools | 2.8 | the sim's and lab's pools under the lock, with processes | unchanged |
| 19 | sim/vocab-tier0 | 2.4 | 400 random encounters under Tier 0's checks | unchanged |
| 20 | sim/harness-books | 2.3 | the measured-run harness's books against real runs | changed |

These twenty: 380 of 414 thread-s. By kind: files added since L1 (d2e69ebd), all the retune's: 177.7 thread-s in 12
files (the census 151.5, the elite take 22.5). Files that play whole runs or many fights again and again (1, 2, 3, 5,
8 to 11, 13, 14, 16, 19): about 300. Import and setup repeated by isolation: 1.0 (the 18 files that mock; none of the
new ones does, and none needs a look). The harness's own steps: 53.2 s of wall time beside the fast tests (35.9 s
alone, owner-runs.test.ts 35.4 of it), on vitest's default width outside the loop's 4 workers, so they cost the loop
wall time only through the cores they take.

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

### Cuts, unit 2 (00:30 to 00:34)

- After unit 1, the fast tier alone on 3 workers: 97.1 s, 282.7 thread-s (bench 1.21 before; load 13.5 rising to 52.6
  mid-run, so each file read about 1.37 times its earlier time).
- spread.test.ts: three runs' cases again on four shuffles (13.4 s) tagged `sweep`; the same test on the third run
  alone (5 rows in 0.2 s; rows over 2, where the three runs need over 8) is the sample.
- content.test.ts: lint 6's two tests over the whole content's run model (flagRuns, 18 s at collect) tagged `sweep`,
  the model built lazily in the first of them; R16's test (the model on Act 1 alone, with the vault first) is the
  sample. "every flag read has a writer" stays fast. Both files: 1.2 s fast (were 32.4).

### The samples against plants (00:38)

One plant a moved sweep, all at once, in the five fast files (`--tags-filter '!sweep'`), then restored:

| Plant | The fast sample that failed |
|---|---|
| spreadRuns plays every sample on the same shuffle (fights.ts) | sim:spread "... on one run (pnpm game's sample)" |
| extra loose's take no longer puts a power first (core rewards.ts) | elite take "extra loose: closing big_sals_back_office ..." |
| abLines' paired difference off by 0.5 (damage-table.ts) | census tables "ab pairs runs by seed ..." on greedy runs |
| the moved Drunk read back one higher (behaviour-plants.ts) | digest sample "is unchanged by a refactor ...", "where the trace gate's proof ...", "reads nothing a move could touch ..." |
| the rule plant changes nothing (behaviour-plants.ts ruleChanged) | digest sample "is changed by a rule change ..." |
| the flag model never marks a write read (flag-runs.ts) | content "lint 6 finds review finding R16 ..." |

8 failed, 117 passed, 21 skipped. A content change that leaves a flag dead in Act 2 or 3 is caught by `game:soak`'s
sweep, not by `pnpm game`: the trade L1 made for lint 8's fast fills.

## The second lever: a stage end runs only what its diff can reach (a design, not built)

Not built: the first lever reached the target (below), and the second is neither small nor provably safe today.

What it would take:

- `harness/run/stage.ts`, `runLoops`: after step 2's merge the trunk is an ancestor of the merged head, so the stage's
  own change is `git diff --name-only <trunk>..<head>`. Pass it as `pnpm game --game <id> --since <trunk>`. One line.
- `loops/game.ts`: with `--since`, read the changed paths and map each to what it reaches; run the steps and vitest
  files reached, and all of them when any path is unmapped (fail closed). The typechecks and the behaviour digest's
  sample (the trace gate's share in `pnpm game`) always run.
- The map is the hard part. Imports give most of it: the workspace's package graph (a change to `packages/core`
  reaches every package and the harness, which import it), or vitest's own module graph per test file (`vitest
  --changed` reads it). Files read by path do not appear there: 19 fast test files read outside their own package by
  path (docs/yard, games/*, art-runs, another package's folder: content-noir's story, act1-leads, content-plan,
  variants and acts-2-3 tests read `docs/yard/noir`; core's manifest test and the loops' and sim's game-arg tests read
  every `games/*/game.json`; delve's pack test, the anchor's, protocol's hand-run and six sim tests read other
  packages' files), and so do sources they call (core's manifest reads a game's `docs`, the wiki's rules read
  `docs/yard`, the harness's brief generator reads the docs). A hand map drifts the first time a test adds a
  `readFileSync`; a map traced from a run (an fs hook in the setup file, per test file) covers only the branches that
  run, and a `globSync` over `games/*` reaches a new game's files that no earlier trace saw.
- The proof the brief asks for, as plants: a change to `packages/core/src/**` mapped to every step; a change to
  `yard/games/delve/bible/**` mapped to delve's tests (`games/delve/test`) and the story check tests only; an unmapped
  path (say `yard/vitest.config.ts`) mapped to everything. These are tests of the map against itself; what makes it
  safe is that every read is in the map, which only the fs trace can show, and only for the paths a run read.
- Why it would be sound where the map is complete: a test's result is a function of what it reads. If none of what it
  reads differs from the trunk, which passed at its own stage end, its result at the merged head is the trunk's.
  Induction over stage ends keeps the trunk green. Nondeterminism (timing, load) is outside that argument either way.

What it would buy, measured: the harness's own steps run beside the fast tests on vitest's default width and end
first (harness tests 38 to 41 s, every other step 9 s or less, against the fast tests' 65 to 71 s), so skipping them
saves no wall time. The saving is in the fast tier itself, for a stage whose diff no fast test reads: a story stage
that writes `docs/yard/<game>/**`, `yard/games/<game>/bible/**` and its game's test would run delve's tests, the story
checks and the typechecks, about 10 s instead of about 66. Showing that no fast test reads those paths needs the fs
trace above (core's manifest and the game-arg tests glob `games/*`, so a bible's sibling `game.json` is read by them),
which is the part that is not small.

### Housekeeping (00:41)

- `fight-log.test.ts`, slow under its fast name until the retune merged (L1's open item), is
  `fight-log-runs.soak.test.ts`; `SLOW_BY_NAME` is empty. Same tier, same tests.
- `loops/README.md` and the comments in `vitest.config.ts` and `loops/game.ts` say what L2 moved and the loop's time.

## Results

### `pnpm game --workers 4`, by step

Before: b2d7cebd. The four-dollars run in this worktree; delve, anchor and probe in a sparse worktree of b2d7cebd in
the scratchpad (`git worktree add --detach`, `pnpm install --offline`), one run each. The base delve run had no vitest
results cache (files not run longest first); the anchor and probe runs after it had one, which put the census first
and cut about 30 s. After: this branch, three runs a game, each started when the bench read 1.10 or less (polled each
30 s). Load is the 1-minute average. Every run green.

| Run | Total | Fast tests | Harness tests | Shapes, briefs | Intake | Screen | Story | Art | Play server | Ledger | Longest tsc | CPU s | Bench before, after | Load before, after |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base four-dollars 00:05 | 197.9 | 197.9 | 53.2 | 11.6 | 4.9 | 5.5 | 5.8 | 5.7 | 4.8 | 0.2 | 3.4 | 587 | 1.05, 1.04 | 8.9, 12.2 |
| base delve 01:09 | 174.7 | 174.7 | 39.6 | 8.9 | 4.6 | 4.8 | 5.3 | 4.6 | 4.4 | 0.2 | 2.9 | 524 | 1.04, 1.03 | 14.0, 11.8 |
| base anchor 01:12 | 145.2 | 145.1 | 38.7 | 8.1 | 3.6 | 3.0 | 3.3 | 4.3 | 2.4 | 1.0 | 2.2 | 516 | 1.06, 1.16 | 12.9, 15.1 |
| base probe 01:15 | 142.8 | 142.7 | 40.1 | 8.7 | 3.8 | 3.4 | 3.5 | 4.6 | 2.6 | 1.0 | 2.5 | 512 | 1.06, 1.06 | 15.1, 14.6 |
| four-dollars 1, 00:44 | 70.6 | 70.5 | 40.4 | 8.5 | 3.6 | 3.2 | 3.6 | 4.5 | 2.9 | 1.0 | 2.3 | 319 | 1.08, 1.11 | 10.8, 18.4 |
| four-dollars 2, 00:48 | 68.0 | 68.0 | 39.2 | 6.9 | 3.3 | 2.8 | 3.0 | 4.0 | 2.3 | 0.8 | 2.2 | 307 | 1.00, 1.26 | 12.3, 17.2 |
| four-dollars 3, 00:51 | 66.4 | 66.4 | 39.8 | 8.6 | 4.1 | 3.3 | 3.5 | 4.6 | 2.6 | 0.7 | 2.4 | 297 | 1.05, 1.03 | 13.2, 20.5 |
| delve 1, 00:52 | 66.5 | 66.5 | 38.2 | 7.5 | 3.7 | 3.3 | 3.4 | 4.5 | 2.6 | 0.9 | 2.4 | 299 | 1.04, 1.21 | 20.5, 21.8 |
| delve 2, 00:56 | 66.7 | 66.7 | 37.9 | 7.8 | 3.8 | 3.1 | 3.4 | 4.4 | 2.6 | 0.6 | 2.2 | 298 | 1.06, 1.21 | 15.0, 15.0 |
| delve 3, 01:00 | 64.7 | 64.7 | 37.9 | 8.0 | 3.6 | 3.3 | 3.3 | 4.4 | 2.4 | 0.7 | 2.3 | 294 | 1.06, 1.06 | 13.5, 19.6 |
| anchor 1, 01:02 | 64.8 | 64.7 | 37.9 | 7.7 | 3.6 | 3.1 | 3.2 | 4.3 | 2.5 | 0.5 | 2.1 | 294 | 1.04, 1.10 | 13.5, 17.2 |
| anchor 2, 01:03 | 68.5 | 68.5 | 38.8 | 8.6 | 3.5 | 3.1 | 3.4 | 4.5 | 2.4 | 0.8 | 2.4 | 304 | 1.08, 1.09 | 17.2, 20.0 |
| anchor 3, 01:04 | 66.1 | 66.1 | 39.3 | 8.8 | 3.9 | 3.1 | 3.6 | 4.6 | 2.5 | 0.8 | 2.3 | 302 | 1.06, 1.08 | 19.5, 19.9 |
| probe 1, 01:05 | 68.5 | 68.5 | 41.4 | 7.9 | 3.5 | 3.1 | 3.2 | 4.3 | 2.4 | 0.9 | 2.4 | 302 | 1.06, 1.04 | 19.9, 22.2 |
| probe 2, 01:07 | 64.9 | 64.9 | 38.2 | 8.2 | 3.8 | 3.2 | 3.4 | 4.5 | 2.5 | 0.9 | 2.3 | 296 | 1.02, 1.01 | 22.2, 19.2 |
| probe 3, 01:08 | 64.7 | 64.7 | 38.2 | 7.6 | 3.5 | 3.1 | 3.1 | 4.2 | 2.3 | 0.9 | 2.2 | 294 | 1.02, 1.09 | 19.2, 15.2 |

Best of three and median: four-dollars 66.4 and 68.0 s; delve 64.7 and 66.5; anchor 64.8 and 66.1; probe 64.7 and
64.9. The fast tests are the critical path in every run; the loop is CPU-bound (about 300 CPU-s against 587 at the
base). Fast tests: 189 files, 3490 pass, 22 skipped (the sweeps: lints' fast fills, as at the base, and the 21 L2 tagged);
base 3500 pass, 1 skipped. 3512 against 3501: the 11 samples are new tests (the census's 4 on greedy runs, the digest's
6 on its sample, spread's 1).
Earlier, at heavier load: 89.4 s (bench 1.35 before, 1.21 after; load 20 to 27) after units 1 and 2.

### `pnpm game:soak --workers 4` (01:17 to 01:47)

One run at this branch (bench 1.05 before, 1.00 after; load 14.3 at the start, about 34 at its height, 9.1 at the end).
2 of 8 steps failed, neither from L2's change (below). CPU 5396 s.

| Step | Time | Result |
|---|---|---|
| machine tests | 47.7 s | 39 pass |
| lanes-run tests | 63.9 s | 6 pass |
| stage tests | 67.1 s | 25 pass; the file failed its afterAll guard, which compares `git worktree list` before and after: I committed in this worktree (de14001b to ddda6ad0) and removed the scratch base worktree while it ran. Rerun alone at 01:48 with nothing else moving: 25 pass, green, 40.6 s |
| harness dry run | 306.8 s | 28 pass |
| slow tests (2 workers) | 1126.2 s | 16 files, 57 pass (fight-log-runs.soak.test.ts among them, as fight-log.test.ts was) |
| fire census (small), then | 1534.4 s | green |
| sweeps (after the census, 1 worker) | 242.3 s | 6 files, 22 pass: lints' fast fills and L2's 21. At L1 this step held only lints' sweep, about 30 s |
| trace gate (1 thread) | 1800.9 s | both tests timed out: behaviour-digest.soak at its 1,200 s, trace.soak at its 600 s |

The trace gate's work is the base's byte for byte (`git diff b2d7cebd` is empty on packages/sim/src, packages/sim/bin,
trace.soak.test.ts, behaviour-digest.soak.test.ts, behaviour-plants.ts and loops/soak.ts; vitest.config.ts' soak-trace
selection and timeout are unchanged), so its timeout at 4 workers is the base's, from the retune's longer runs: L1
timed the step at 681.6 s before the retune on the same one thread. The census grew the same way (L1: 163 to 236 s).

The sweeps run after the census on its slot, so L2's 210 s of sweeps lengthen the soak only when the census plus the
sweeps outlast every other step: here they ended at about 1777 s, beside the trace gate's 1801. Before L2 the soak was
already far past its 6 minutes on 4 workers (L1: 721 s before the retune; now the census alone is 1534 s).

## Left

- The fast tier's heaviest files now (thread-s at load 21 to 25): the digest's sample 21.6, runlog-read 17.5 (its
  futures regression test, 8.5 s at ordinary load), wiki build 16.5 (`wiki:check`'s replacement), lints 16.0, frames
  12.4, elite take 12.3 (nine loose fights, kept fast as the take's content coverage), verify-4a enemies 11.9 (400
  fights an enemy, for stated chances), run-policy 10.1. None is a sweep with a natural sample; each would cost
  coverage or a regression test's input.
- The soak does not hold 6 minutes on 4 workers (the census 1534 s, the trace gate past its timeouts); the census and
  the trace gate grew with the retune's runs. L1's lever stands: fold the trace gate's check into the digest's play.
- The second lever is a design (above), not built.
- No `notes/owner-late-notes.md` read or written. Nothing pushed. Scratch files and the base worktree were in the
  session's scratchpad; the worktree is removed.

## The check (an independent checker, 01:50 onward)

### `pnpm game --workers 4` at 02b44aaa (the builder's head), timed again (01:51 to 01:57)

Each run started when the bench read 1.10 or less (it did at once each time). Load is the 1-minute average; CPU is the
loop's user plus system seconds. Every run green: 189 files, 3490 pass, 22 skipped. The machine was lighter than in the
builder's runs (load 5 to 13 here, 11 to 22 there), which explains most of the difference.

| Run | Wall s | Fast tests s | Harness tests s | CPU s | Bench before, after | Load before, after |
|---|---|---|---|---|---|---|
| four-dollars 1, 01:51 | 59.6 | 59.3 | 34.5 | 272 | 1.00, 1.00 | 5.4, 6.3 |
| delve 1, 01:52 | 59.6 | 59.2 | 34.8 | 273 | 1.00, 1.01 | 6.3, 9.3 |
| four-dollars 2, 01:53 | 62.0 | 61.7 | 35.7 | 283 | 1.01, 1.03 | 9.9, 9.7 |
| delve 2, 01:54 | 61.0 | 60.7 | 35.1 | 277 | 1.01, 1.02 | 9.7, 13.4 |
| four-dollars 3, 01:55 | 60.8 | 60.5 | 35.6 | 279 | 1.02, 1.08 | 13.4, 10.4 |
| delve 3, 01:56 | 62.0 | 61.7 | 35.2 | 282 | 1.01, 1.01 | 10.4, 11.6 |

Best of three and median: four-dollars 59.6 and 60.8 s; delve 59.6 and 61.0 s. Inside the 90 s budget by about 28 s.

### Plants (02:00 to 02:15), each run with `pnpm game`'s own flags (`--project 'game*' --tags-filter '!sweep'`), then restored

| Plant | `pnpm game` | The sweep | What it means |
|---|---|---|---|
| spreadRuns follows any tier, not only ordinary cases (sim/src/fights.ts) | fails: spread's one-run sample (an elite row) | fails | the sample holds |
| pour_night's extra-loose line dropped, its take three rares again (variants/extra-loose.ts) | fails: board-data.test.ts "on extra loose, every elite's take is a power or a rare card" | fails: elite take, pour_night | a fast test outside the moved file already guards each case's take |
| the census's rows lose every fight after Act 1 (sim/src/damage-census.ts) | green | fails: T2 whole run, 8 rows against 21 | **a missing sample**: greedy on dev seed 7 dies at Act 1's boss, so the sample never crossed an act. Fixed (eb8e3ce8): the greedy whole run plays dev seed 36, which reaches Act 3 in 0.3 s, and both runs assert that they cross an act. Now the sample fails, 8 rows against 20 |
| a write of cufflink as an Act 3 case closes, which only Act 1 reads (act3/cases.ts) | green, all 3490 fast tests and every typecheck | fails: lint 6, "cufflink @ case the_lamplighters_round onClose" | **a missing sample** for the content (R16's test guards the model, not the content). Fixed (eb8e3ce8): "lint 6, act by act", each act's model alone (about 0.2 s for all three): a write needs a reader in its act or a later one, a read a writer in its act or an earlier one. Sound against the sweep, since a run never goes back an act. It fails on the plant and passes on the content |
| the census's rows lose the elite fights | green | green | neither run fights an elite (both seed 7 runs; T2 meets two bosses and no elite); no loss from the move |
| an encounter's digest line keeps its result and length but loses its decisions' hash (sim/src/behaviour-digest.ts) | green | green | neither the sample nor the whole share catches it: the digest test guards the move and the rule change, not the hash. The base has the same gap; no loss from the move |
| Flurry's base hits 4 to 5 under extra loose only (variants/extra-loose.ts) | green, all 3491 fast tests | the default soak plays loose and does not see it; `pnpm game:soak --tuning extra-loose`'s trace gate does: the 12 greedy encounter items of the trace gate under extra loose, against digest.extra-loose.txt, differ 12 of 12 on the plant and 0 of 12 on the clean tree (a scratch worktree, 3.8 s) | see below |

Fixed by the check (eb8e3ce8): `packages/sim/test/damage-census.test.ts` and `packages/content-noir/test/content.test.ts`
(the two rows marked a missing sample). Clean, both files: 101 pass, 6 skipped, 5.1 s.

**The extra-loose number.** Only the extra-loose soak catches it, and the trace gate records the state's JSON, which
holds the content's hash, so it catches every change to extra loose's content, meant or not. `pnpm game` cannot tell a
meant change of a tuning's number from a slip, and a stage's end runs only `pnpm game`, so a slip in extra loose reaches
the trunk and stays until someone runs `pnpm game:soak --tuning extra-loose`; the plain soak does not. That was so at the
base too (the trace gate has been the soak's since L1, and L2 moved nothing about tunings). For a stage that changes
four-dollars' numbers it is not enough: such a stage's done should include the extra-loose soak, or the plain soak
should run the trace gate under each named tuning. Left open; not L2's change.

**Selective running** was not built, so there is no selector to construct an unreachable change against.

### The trace gate on loose (02:07 to 02:18)

`node packages/sim/bin/trace.ts --workers 8` at 741949ee: 101 items, 0 differ, identical, in 624.9 s (1605 CPU-s;
bench 1.05 before and after, load 14.1 before, 11.6 after, other runs sharing the machine).

### `pnpm game:soak --workers 4` at 741949ee (02:29 to 02:59)

1801.5 s, 7 of 8 steps green; bench 1.11 before, 1.02 after; load 12.2 before, 7.8 after; 5187 user and 282 system s.
A scratch worktree ran a 4-second script beside it at 02:40 (the extra-loose plant above); nothing else of mine.

| Step | Time | Result |
|---|---|---|
| machine tests | 46.9 s | 39 pass |
| lanes-run tests | 63.0 s | 6 pass |
| stage tests | 67.5 s | 25 pass (no commit and no worktree change in this repository while it ran) |
| harness dry run | 263.3 s | 28 pass |
| slow tests (2 workers) | 716.0 s | 16 files, 57 pass |
| fire census (small) | 1108.6 s | green |
| sweeps (after the census) | 232.8 s | 6 files, 22 pass, eb8e3ce8's T2 act assertion among them |
| trace gate (1 thread) | 1801.1 s | both files timed out, as in the builder's soak: behaviour-digest.soak at 1,200 s, trace.soak at 600 s |

`git diff --stat b2d7cebd HEAD` is empty on packages/sim/src, packages/sim/bin, packages/core, content-noir's src and
variants, behaviour-digest.soak.test.ts, behaviour-plants.ts, trace.soak.test.ts and loops/soak.ts: the timeout is the
base's. The trace gate's own check passed apart (above, 624.9 s on 8 workers).

### The trunk

`git fetch origin yard-trunk` at 01:58, 02:59 and before the push: still b2d7cebd, this branch's base. `git merge
origin/yard-trunk`: already up to date. Nothing under games/delve or runs/delve to take.

### `pnpm game --workers 4` at 2f7a1710, the check's samples in (03:00 to 03:13)

Same method as above. Every run green: 189 files, 3491 pass, 22 skipped. The machine was busier (other runs); after
delve 1 the bench read 1.51, and four-dollars 2 waited from 03:02 to 03:06 for it to read 1.10 or less.

| Run | Wall s | Fast tests s | Harness tests s | CPU s | Bench before, after | Load before, after |
|---|---|---|---|---|---|---|
| four-dollars 1, 03:00 | 64.0 | 63.6 | 37.2 | 293 | 1.01, 1.05 | 7.1, 11.1 |
| delve 1, 03:01 | 66.4 | 66.1 | 37.7 | 298 | 1.02, 1.51 | 11.1, 14.0 |
| four-dollars 2, 03:06 | 69.8 | 69.5 | 41.8 | 313 | 1.06, 1.04 | 32.1, 22.2 |
| delve 2, 03:07 | 70.0 | 69.6 | 40.6 | 308 | 1.09, 1.02 | 21.1, 14.5 |
| four-dollars 3, 03:09 | 69.4 | 68.9 | 42.7 | 302 | 1.03, 1.01 | 14.5, 16.5 |
| delve 3, 03:10 | 66.1 | 65.8 | 39.0 | 297 | 1.02, 1.03 | 16.5, 15.7 |
| anchor, 03:11 | 65.3 | 64.9 | 38.7 | 295 | 1.02, 1.02 | 15.7, 14.1 |
| probe, 03:12 | 64.0 | 63.7 | 37.0 | 292 | 1.02, 1.05 | 14.1, 12.9 |

Best of three and median: four-dollars 64.0 and 69.4 s; delve 66.1 and 66.4 s. Anchor 65.3, probe 64.0 (one run each).
All inside 90 s by 20 s or more. `pnpm yard ledger check` at 2f7a1710: exit 0 (202 rows).
