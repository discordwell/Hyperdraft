# Wave 3c: N4a and Q5 integrated

2026-12-07. The integrator's record for two units of `docs/yard/harness/BUILD.md`: N4a (wave 3, the half of row N4
that needs no play server) and Q5 (wave 2). Base: trunk 10950ab5. Working notes: `notes/harness-wave-3c.notes.md`. No
`notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| Q5, human runs | 158b48ca |
| N4a, jobs, the reaper, the disk plan, the bench | 7dd245d7 |

## What the integration added

Every changed path belonged to one of the two. Three were outside their unit's BUILD.md paths, each named by its
builder: `harness/cmd/bench.ts` (BUILD listed `harness/cmd/{job,reap,play}.ts`; the builder's brief gave bench),
`harness/test/machine/**` (N4a's tests) and `harness/test/owner-runs.test.ts` (Q5's, in the folder `pnpm game`'s
harness step runs). Each went in with its unit; BUILD.md's N4a row now lists the first two.

- **The bench in `stage end`** (the brief's line). `runLoops` reads the bench just before each loop and runs it
  within `scaledBudget(budget, scale)`, 1 to 2 times. The harness's own load is the four lanes' processes, every
  command a stage end recorded, every job chunk recorded under the run folder, and their children; only the rest
  earns time. The bench's three lines go into the end's lines, and an over-budget fault names the scaled budget and
  the base. `budgetScale` left the lane config (nothing wrote it, and a stored scale is stale by the next loop);
  `bench` takes its place (threads, and for a test a small workload, its file and the load split). A smaller
  workload now keeps a best speed only in a file it names, so no test writes `~/.cache/yard/bench.json`.
- **The play copy's rebuild** runs through `runTracked`, and step 1 of `stage end` stops what a killed end recorded
  (N4a's lines, and N6's open item). `records` skips a folder removed while it is walked.
- **Tests for it** (`harness/test/stage/stage.test.ts`, "the bench before the loop"): the machine reads ten times
  slower than its best; with that load all the harness's own, a loop whose own tests take 4.5 s fails its 3 s budget;
  with it all from outside, the same loop runs within 6 s and merges; a killed end's recorded rebuild is stopped by
  the next end, and a rebuild leaves no record. A plant that scales by the slowdown alone fails the first. The
  scratch lanes that N2's, N6's and N1's tests share read a bench of 1 thread and 200k units with no load (about
  50 ms an end).
- `loops/soak.ts`: the step "machine tests" (N4a's 39 tests, about 40 s). `loops/README.md`: the step, and how a
  loop's budget is read at a stage end.
- `yard/.gitignore`: `runs/*/jobs/` (a job's chunks are sim output; its result is tracked).
- `harness/check-files.txt`: `harness/run/{bench,disk,reap}.ts` (N4a's ask, now that `stage end` calls them) and
  `harness/cmd/owner-runs.ts` with `packages/sim/src/runlog-compare.ts` (Q5's ask: what reopens discovery, what is a
  claim, the held-out size, and C0's rule that no flag moves under `cert.c0-runs`).
- `harness/ledger/rows.json`: B5.13-beat bound; L86's example names the bench; L85, L89, L90 and L99 now wait on N4b.
- `harness/targets.ts`: `loop.bench-scale` is held by `yard bench`, read by `stage end`. `harness/cmd/advance.ts`:
  STATUS.md's load line no longer promises what N4 would count; it says what the journal and the bench do.
- `BUILD.md`: row N4 split into N4a (done here) and N4b (the play copy, the two gates N4a left, and `owner-runs` when
  a run ends); section 1 lists both. `DESIGN.md` 2.5 and 0.4: the bench is `yard bench`, read by `stage end` before
  each loop; 2.3 cites N4a; 4.6 names the shape `owner-runs` reads from `strategy.json` and `cert.json`.

## N4a: jobs, the reaper, the disk plan, the bench

**What exists.** `harness/run/reap.ts`: `runTracked` (a command with its process id on disk before it runs),
`scanStage` and `reapStage` (a stage's recorded commands, what works in or names its lanes after it started, and their
children and groups; never this process or its parents, another live session's processes, a play copy or a standing
daemon), `reapLeft`, and `loadSplit` for the bench. `harness/run/bench.ts`: a fixed workload on N threads against the
machine's best speed (`~/.cache/yard/bench.json`), and `scaleFrom`: 1 + (slowdown - 1) x the outside share, capped
at 2. `harness/run/disk.ts`: the disk plan and its refusal under plan plus the 5 GiB floor, sparse lanes and cones,
pruning by rule (two rounds of a job's chunks, three kinds of build, caches by age) and the temp sweep (only this
suite's prefixes, only directly in the OS temp folder). `yard job` (bill first, chunks under the worker lock, the
floor before every chunk, continues after a kill, a wall budget, the over-slots halt), `yard reap stage|left|tmp|
output|disk`, `yard bench`. `tools/guard/browser-guard.sh` reads its roots from git and no longer carries the
account's home folder.

**What its check proved.** 39 tests in 5 files, 40 s at load 11 (37 of the builder's, 2 mine), and the stage tests'
3 above.

| BUILD.md line | Result |
|---|---|
| Three kinds of build are kept and an older one is removed | The prune rule passes over the layout N4b's server must write. Serving them is N4b's |
| A run in progress stays on its build | N4b's (the server). The disk half, that such a build is never pruned, passes |
| A job prints its bill, writes chunks and continues after a kill | Pass: killed in its third chunk, the next start stops the orphaned chunk, keeps c1 and c2, runs c3 again, finishes |
| `yard new`'s disk plan refuses on a volume made too small | Pass on made-up volumes. Live: Four Dollars' plan (13.0 GiB and the floor) against 12.7 GiB free, refused. `yard new` (Y1) is not built |
| The reaper leaves no process of a stage's tree | Pass, through `yard reap stage` on real lanes of a scratch repository and in the stage end above |
| The bench scales a budget only for outside load, by at most 2 | Pass, now in `stage end` too. Live at load 117 with no lanes: 2.80 times slower, scale 2.00 |

**Found on the first run.** 6 of 37 red at load 85. Five job tests read this machine's disk, which had 4.6 GiB free,
under the floor, so every job refused: the test file now gives jobs a made-up volume of 1 TiB. The bench's burner
test wanted 1.2 cores from two burners and got 0.66 under load: it now asks for the processes and some CPU.

**My plant.** `loadSplit` without its walk to children: 37 of 37 stayed green. The regression test I wrote for it (an
idle process in a lane whose busy child works elsewhere is the harness's) failed with the plant and without it.
`loadSplit` read the folder of busy processes only, so an idle parent in a lane, such as a loop's runner waiting on its
workers, was never found, and its children's load counted as outside: a loop could earn its own budget back. Fixed
at the cause: the folders of the busy processes and of every parent of one are read (260 ms a split, from 190). The
test passes, and fails on the plant.

**Also fixed.** `yard reap tmp --older-than 10m` printed "older than 0 h". The guard, copied outside the repository
as the hourly job runs it, finds no worktree and exits 2: its header now says to give that job YARD_GUARD_ROOT, and a
test holds the message and the fix. The installed copy on this machine is the old script and still works.

**Open.**

- `pnpm game` is over its 90 s budget at ordinary load by its own tests: 127 s at load 12 (the builder's, bench 1.00)
  and 112 s here at load 11. With the bench wired, a stage end in the gameplay, words or harness lane
  fails L86 at ordinary load until the fast tests are faster. The builder's three proposals (run the fast tier
  without isolation but for the 16 files that need it, 108 s against 143; move the 25 s lint sweep to the soak; cut
  the fight counts in unit tests that play fights) touch the gameplay packages the retune also changes, so they are
  left for the retune's merge or the unit that owns the fast tests.
- Not wired, with reasons: sparse lanes in `makeLanes` and the art cone in `startStage`. Both refuse under the real
  volume's floor, so every scratch-lane test (N1, N2, N6) would fail whenever this disk has under 5 GiB free, as it
  had today; and the cone names `art-runs/yard-<game>`, where Four Dollars' art is `art-runs/yard-noir` until X1's
  `game.json` names it. Fetch, push and the token's renewal still run through `runTimed`, not `runTracked`.
- No job file exists (`harness/jobs/<stage>.job.ts`): `yard job A5` names the missing file. `yard new` should call
  `planFits(planFor(...))` (Y1). The journal's load sample is the load average; only `yard bench` and `stage end`
  split it.
- The temp leak: 2717 folders (52 MB) from 50 prefixes, listed by suite in N4a's notes. `yard reap tmp` was run only
  with `--dry-run`.
- The bench's best speed only rises, so a first reading on a loaded machine can under-scale. A process that leaves
  its group, its lanes and was never recorded cannot be traced.

## Q5: human runs

**What exists.** `pnpm yard owner-runs` reads every person's run on disk (the play copy's logs, sent saves, the
client's dev logs, YARD_HUMAN_RUNS, `--from`) and prints the count first. Per run: drafted, upgraded, removed; what was
played most and for what; the deck against the search's best; the line against each player's on the same start, with
agreement by kind of decision; the final deck in the lab against the search's best over at least 48 held-out fights;
the run's tuning and schema. Then C0: each act's boss reached by people and by each player. A deck that beats the best
reopens discovery and is saved as a case; a drafted card used, or an upgrade taken, as `strategy.json` does not hold
is a claim; under ten runs "n = k, not a measurement" and no flag moves. Recorded in
`runs/<game>/players/owner-runs.json`. `players.c0` (advisory) with its plant `players.weak-reference`.

**What its check proved.** Rerun here: the sim's 17 tests (5 s) and the harness's 11 (10 of the builder's and mine).
On the trunk `pnpm yard owner-runs` prints its one line and writes nothing; `yard check --check players.c0` passes,
examined 0.

| BUILD.md line | Result |
|---|---|
| On logs made by a scripted player with a known deck and result: the count is printed first | Pass |
| Under ten human runs it prints "n = k, not a measurement" and moves no flag | Pass: a certificate gap below the people's is planted and nothing moves; 9 runs against 10 in the sim test |
| A scripted deck that beats the search's best in the lab reopens discovery and is saved as a regression case | Pass against a stand-in best on Four Dollars (no Four Dollars lab report exists), and the builder's reading on the probe game against Q1's real best: +1.8 HP (0.4 to 3.1) over 48 fights |
| A card the script used that `strategy.json` lacks becomes a claim | Pass, and it stops being one once the file holds it |

**My plant.** `shown` returned every path as it is, so a folder under the home folder kept the account's name. 10 of
10 stayed green: every test's folders sit in the OS temp folder. The record is in a folder git tracks, in a public
repository. The code was right; no test held it. Regression test: with HOME pointed at a scratch folder, a run read
from there is `~/my-runs` in the text and in the record, and its path is in neither. It fails on the plant and passes
without.

**Open.** Nothing acts on "discovery reopens" (no step back to A5, no lab pass reads the claims); no unit has it.
Nothing starts `owner-runs` when the owner's session ends: N4b's row now says a run that ends starts it. On Four
Dollars it prints "no lab report for noir" until a search's best exists, and the anchor's content is also named noir
(pass `--lab`). Until Q3 lands the lab reads a three-act deck on Act 1's fights, and on a named tuning it names the
tuning without playing it. The flag moves only once Z2 writes `cert.json`'s `c0.gap`. After the retune's merge,
protocol's `setupOf` and `runLogFromSave` must carry the tuning, or tuned saves are refused by content hash. Routes
in `strategy.json` are not read. Not run: a Four Dollars lab reading against a real best (Q1's pass is 5 to 14 hours
at 2 workers), C0 with the expert over ten runs.

## Ledger rows

`yard ledger check` exits 0. Pending: 135, down from 136 (D1 36, Z2 22, D2 15, Y1 12, Z1 12, X5 8, M2 5, Q6 5, S2 5,
N4b 4, Q4b 4, R1 2, X4 2, E3 1, U0 1, V1 1). Held by prose alone: 10.

| Row | Was pending on | Now | Why |
|---|---|---|---|
| B5.13-beat | Q5 | default, `harness/cmd/owner-runs.ts` | `pnpm yard owner-runs` prints its count first; on the trunk, "Human runs: 0 (n = 0, not a measurement)" |
| L85 | N4 | pending, N4b | The play copy serves the latest build after every merge: the server is N4b's |
| L99 | N4 | pending, N4b | The served play copy is the whole run: the server is N4b's |
| L89 | N4 | pending, N4b | Its holder is the gate `run.job-bill`. The bill exists (`yard job` prints it and records the measured cost), but DESIGN 9 marks L89 "Caught" by split-half agreement on the fixture's 27% labels, which no job reads. A default on `job.ts` would drop that, so the gate stays owed, now in N4b's row |
| L90 | N4 | pending, N4b | Its holder is the gate `run.browser-hygiene`. The hourly guard is built; one browser job at a time needs the slot file of 2.5, which no unit had. Both are in N4b's row |

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers | Green on the final tree, 111.9 s at load 11 (140 s on the first, at load 76 falling to 33): 3421 fast tests in 178 files, the harness's 69 tests, shapes and briefs 57, intake 60, screen checks 42, art check 14 (10 skipped), play server 5, every typecheck, `wiki:check`, the ledger check |
| N2's stage tests (`game:soak`), run directly | 25 pass, 45 s |
| N6's lanes-run (`game:soak`), run directly | 6 pass, 39 s |
| N1's dry run (`game:soak`), run directly | 28 pass, 217 s at load 33 falling to 11 |
| N4a's machine tests (`game:soak`, new), run directly | 39 pass, 40 s |

The commits hold the tested tree byte for byte: the shared files (rows.json, check-files.txt, DESIGN.md) were split
by unit for the commits, then restored and compared.

## What I did not run, and why

- `pnpm game:soak` as a whole: its other steps are the gameplay soak and the fire census, and other sessions measure
  on this machine. I ran its harness steps directly.
- The graphics loop: not this wave's (gfx:input is red on the trunk on three known client faults).
- No lab pass and no tuning sim. The Q5 tests read the lab on 0 threads; `yard bench` ran once on 2 threads.
- `yard reap tmp` for real (it deletes outside the repository), real lanes in this repository, any install of the
  guard. The two `pnpm game` runs added their share of the known temp leak (the suites N4a lists); I left those
  folders, as the builder did.
