# Wave 3b: N6, N5, X2 and E1 integrated

2026-12-07. The integrator's record for four units of `docs/yard/harness/BUILD.md`: N6 (wave 3), N5 (wave 4), X2
(wave 2) and E1 (wave 1). Base: trunk ef2f9562. Working notes: `notes/harness-wave-3b.notes.md`. No
`notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| X2, proof tools for the refactors | 175837cc |
| E1, one worker lock | 3ac30ba3 |
| N6, `advance` runs every stage in its lane | 32891768 |
| N5, intake, the stop page, the restart job | 0729ed65 |

## What the integration added

Every changed path belonged to one of the four, except tests that a unit's change needed in another unit's folder,
each named by its builder as a departure: N6's edits to N1's dry run, N2's stage test and N3's late-notes and runner
tests; X2's tests in `packages/sim/test`, `packages/protocol/test` and `loops/picture-diff.test.ts`. Each went in
with the unit that needed it.

- `node harness/intake/integrate.ts apply` (after N6's files): N5's edits to `brief/generate.ts`, `cmd/note.ts`,
  `ledger/check.ts` and `cmd/advance.ts`. `check` exits 0.
- X2's one-line fix in core, `packages/core/src/engine/clone.ts`: `cloneState` now copies `turnState.bothDead`. The
  trace gate was recorded again on 2 workers (60 s): one line moved, `encounter expert 7300001`, with the same result
  and 30 actions.
- `export *` of `behaviour-digest.ts` from `@yard/sim` and of `convert-frames.ts` from the run log's index.
- `package.json`: `typecheck` adds `tsc -p packages/lock`; new scripts `lock`, `sim:digest`, `gfx:pictures`.
  `pnpm install --offline`: the lock gains `packages/lock: {}`.
- `vitest.config.ts`: "lock" joins the gameplay packages; the `game` project takes `loops/*.test.ts`.
- `loops/steps.ts`: a step with `slots` runs under `withSlots`, its `--maxWorkers` cut to the grant less `inner`;
  `vitest()` holds its workers plus `inner`. `loops/steps.test.ts` holds that (mine).
- `loops/game.ts`: `tsc packages/lock`; the step "intake, stop page, restart job" (N5, 60 tests, 4 s).
- `loops/soak.ts`: the slow tests hold their workers plus the trace gate's threads; the census holds 1 slot; the step
  "lanes-run tests" (N6, 6 tests).
- `loops/README.md`: the worker lock and `pnpm lock`, the new steps, the dry run's time, and how to prove a refactor
  that moves state with `sim:digest` and `gfx:pictures`.
- `harness/check-files.txt`: `harness/intake/{rules,fixtures}.ts` (N5) and `packages/lock/src/**` (mine: it holds
  `slots.sim-workers`, which `harness/targets.ts` says the lock holds).
- `harness/ledger/rows.json`: L63 and L138 bound (below).
- `DESIGN.md` 1.4: the late-note timing rule. 2.3, checked against `harness/run/stage.ts`: `stage start` gives a stage
  a branch of its own and never resets a lane; a stage that holds a lane but no longer runs is parked and later
  resumed; step 1 refuses only a row written before the round was launched; step 4 reaps what the end itself left;
  sim output is pruned by N4's disk plan, not by `stage end`. N6's new paragraph rewrapped to the document's width.
- `BUILD.md`: section 1 lists N6 in wave 3 (its row in the wave 3 table was N6's). Y1 now needs N1 to N6, and its
  check names the lanes made first.

## N6: `advance` runs every stage in its lane

**What exists.** `yard advance --repo` drives N2's lane functions. At launch a ready stage gets `stage start`; a stage
of the run that holds the lane but no longer runs (a step back, a certificate renewal) is parked first, its work
committed on its branch, and resumed at its next start. At the gate the round is checkpointed and `yard check` runs
by the lane's own tree. The 2.6 reading is taken on a copy; only a reading that merges calls `stage end` (F4's drop
calls `stage drop`). A refused end is the blocking gate `run.stage-end`, its faults written into the verdict file,
and goes to a fix round. N1's merge stub is gone. A brief names its lane and the command `pnpm yard stage where
<stage> --game <id>`. The late-note timing rule: a row written after a stage's last read is owed by the next round
launched; the last stage does not close while a row is owed.

**What its check proved.** All five lines pass, rerun here on the final tree: N1's dry run 28 of 28 in 346 s, N6's
lanes-run 6 of 6 in 70 s, N2's stage tests 22 of 22 in 59 s, side by side at load 197 falling to 34.

| BUILD.md line | Result |
|---|---|
| The dry run of the whole graph passes through real lanes of a scratch repository with a bare remote | 28 pass. Every finished scenario's lane stages merged through their lanes; no `yard/` branch or held lane left |
| A planted stage that edits a check file blocks at `run.stage-end`, and the run carries on after the fix round | lanes-run: T6 blocked with the check-file fault in its verdict file, merged at round 2 |
| A killed session carries on from disk mid-lane | lanes-run (killed in the end's loop) and the dry run's kill test pass |
| `advance` run twice changes nothing | The dry run's replay test and lanes-run's lane and ref checks pass |
| A late row written between the agents' last read and the collection is carried and then taken, not red | lanes-run: LN1 owed, carried by T2's briefs, taken; the counter-case turns red and refuses its end |

**My plant.** I had `advance` write `gate.log` and `stage-end.log` without its scrubber. All 6 lanes-run tests stayed
green. The T6 test held the verdicts, the journal and the state free of the lanes' folder and the home folder, but
not the round's logs, and not the run folder, which in a test sits in the temp folder rather than under home. The
logs held `wrote <the run folder>/verdicts/T6.json`; on a real machine that path names the account, in a folder git
tracks. The code was right; no test held it. Regression test: the logs join the list and the run folder joins the
forbidden folders. It fails on the plant and passes without it.

**Open.**

- The soak's budget. The dry run took 322 s and 346 s here at loads between 13 and 200, against `loop.soak`'s 6
  minutes. I kept the budget and the step: it is under budget at ordinary load, and N4's bench scales a budget for
  outside load (at most 2 times). Nothing reads `loop.soak` in code yet; the lanes run `pnpm game`.
- N6's own: parking is not journaled (the lane records, the branch and STATUS.md hold it); a park checkpoints before
  it checks for stray files, so it can commit and then refuse; the play copy's rebuild records no process id, so a
  killed advance there leaves it running; a reopened stage whose orphaned workflow still works in its lane refuses the
  park until it ends; who commits `yard/runs/<game>/` on the trunk checkout is not settled.
- Not run: real lanes in this repository (`stage lanes --make`, a stage start or end on the real trunk). Each would
  make worktrees, branches and pushes here.

## N5: intake, the stop page, the restart job

**What exists.** Intake: the judge (the model) behind a `Judge`, with a recorded stub, the session's own reading as a
file, and a model run as a command. The judge marks each remark; code sets binding, holder and scope from DESIGN
1.5's table (`harness/intake/rules.ts`). `pnpm yard note apply` writes the raw message to the inbox outside git, rows
to the ledger and to the late notes at their stage, and binds brief-held rows to stages in `harness/intake/carry.json`
(a G4 brief now carries 3 rows, not 26). `pnpm yard stop <n>` writes one self-contained HTML page from a run folder,
and the page stage of `advance` writes it. `yard go` leaves a stop (unanswered questions take their default, logged);
`yard direction` records the asked step and one beyond for F4. `yard restart` claims, ticks, installs only with the
owner's words.

**What its check proved.** All four lines pass, rerun here: 60 tests in 4 s (59 of N5's and mine below).

| BUILD.md line | Result |
|---|---|
| Intake over the four fixture messages of 1.5 returns the marks named there | The careful recorded reading passes all four; the first game's readings fail each |
| A stop page renders every part of 1.3 from a run folder, spoilers folded shut, the marks page first when asked | Pass, and through `advance`: the dry run now reads `stops/<n>/index.html` at each stop of both scenarios |
| In a test the restart job starts a headless session that runs `advance` after the session is killed | Pass, with a stand-in session |
| It is installed for real only after the owner's yes | Install refuses without `--owner-said`; nothing is in `~/Library/LaunchAgents` |

Two tests had to change once the edits landed: N1's stops test wanted `page.md` where the stop now points at
`index.html`, and N5's "without the edit the ledger check refuses it" imported the real `check.ts`, which carries the
edit once applied. It now runs the pre-edit text beside the mirror.

**My plant.** I made the page's HTML escape the identity. 58 of 59 stayed green (the 59th was the ledger test above).
An agent's result is untrusted text and the page is published, so a question holding `<script>` would run. The code
was right; no test held it. Regression test: an agent's question with `<script>` is escaped. It fails on the plant
and passes without it.

**Open.** Intake runs neither the sweep (1.4 step 6) nor the proof that a new check fails on the owner's build (step
7). No model has read the four fixtures yet (K1). A direction after F4 does not reopen F4. The stop page's inputs
(`play.json`, `look/`, `spoilers/`, `changes.tsv`, `caps.tsv`) have no writers yet. Whether a headless `claude -p`
can launch workflows is for the owner at install. Not run: any model call, any real install.

## X2: proof tools for the refactors

**What exists.** `packages/sim/src/behaviour-digest.ts` and `pnpm sim:digest --out | --against`: at every decision of
the trace gate's items, the legal actions offered, the action taken and the health, then the result.
`packages/protocol/src/runlog/convert-frames.ts`: a frame as its start and the actions that reach it, made again in a
new build and refused when it plays to another moment. `loops/picture-diff.ts` (`pnpm gfx:pictures`): take, diff,
record, convert; software drawing by default, two browsers a take, unsteady frames listed and not judged.

**The bug it found.** `cloneState` shared `turnState.bothDead`, so a play of a Both card marked dead changed the state
it was stepped from, and every search that tried one changed the state the harness held. X2's 2 regression tests
failed before the fix and pass after it. I added a class test in core: a copy shares no object with its state but the
readonly ones (the forced rolls, the cards, the defs). It failed before the fix on `turnState.bothDead` alone.

**What its check proved.**

| BUILD.md line | Result |
|---|---|
| The digest is unchanged by a planted move of one field of state, and changed by a planted rule change | X2's fast tests on 16 items pass (23 with the picture diff's, 54 s on 2 workers) |
| Converted frames load | The planted older build's frames convert and load (9 tests with mine) |
| The picture diff is clean on the same build | Two software takes of all 366 frames (328 recorded, 38 the client's), 349 s and 360 s: clean, 365 the same, 1 unsteady (careless hard 1056024, action 148, the frame X2 named) |
| ... and flags a planted shift of two pixels | A 160 by 70 box of one real picture moved 2 px right: "6481 pixels differ in x 602..762, y 400..470 ... B is A shifted by (2, 0)", exit 1 |

The takes (724 MB) were deleted; no browser was left.

**My plant.** I took the content-hash line out of `frameLoads`. All 8 conversion tests stayed green: the planted older
build fails on its schema first. A frame saved on other content at this schema would load and draw a state of the
wrong game. The code was right; no test held it. Regression test: such a frame does not load. It fails on the plant
and passes without it.

**Open.** On some fights a chip lands 2 to 4 px off between page loads (a client fault for the graphics lane); on the
GPU, art is resampled differently. `frameLoads` would pass a wrong-shaped save with the right schema. When the retune
joins, most frame records will be refused and must be recorded again. `loops/frames.jsonl` predates the clone fix;
`pnpm game:frames` records it again, since the engine's hash changed. The digest and the picture diff are not on the
check-files list, as the trace gate is not. Not run: `sim:digest` over all 101 items (`--out` then `--against` is
about 8 minutes on 2 workers; the fast tests and X2's own run cover it), the digest's soak, a conversion across a
real older checkout.

## E1: one worker lock

**What exists.** `packages/lock`: a counting lock for the machine, one file a holder in `~/.cache/yard/workers`, 8
slots here (the fast cores less 4; `YARD_LOCK_SLOTS` lowers it). A dead holder's slots go back at the next poll (100
ms); a file untouched for 10 minutes is taken back. Shares: each job's least in the order asked, the rest split
evenly; a job above its share gives slots back at its next job boundary. The sim's and the lab's pools start a thread
a granted slot and give it back when the thread ends. `withSlots(n, fn)` holds slots while a test runner runs and
covers what it starts. `pnpm lock` prints the holders. The loops' vitest project steps now hold their slots.

**What its check proved.**

| BUILD.md line | Result |
|---|---|
| Two processes each start a pool asking for 8: the live worker threads of both never pass 8 | E1's soak (OS threads sampled every 100 ms, at 3 slots) not rerun here: it starts 3 sim and lab threads at once, over my limit of 2. The same property on the lock's folder is in the fast tests, and my plant fails it |
| A holder killed outright frees its slots within one poll | Fast test passes (26 of 26 of the package's fast tests) |
| `pnpm game` stays inside its budget | 174 s at load 69 to 208, against 90 s: not inside. Another run's sims held the load. 3a measured 109 and 125 s at load 15 to 35 before any of these units |

**My plant.** I made the lock count only its own process's holders. 6 of the 26 fast tests failed: the two-process
cap, the killed holder, the covered child, the pool that waits on another process. Caught. I also planted a loop step
that ignores its grant: my `loops/steps.test.ts` fails on it.

**Open.** A zombie or a reused process id is freed only by the 10-minute rule. The other `pnpm game` steps (the
harness's vitest configs, about 15 tsc runs) are not under the lock. The soak's slow-tests step on a short grant
still runs the trace gate on its full threads, covered by the step's lease, so it can sit above its grant. A lab
thread that dies with an error keeps its slot until the pool closes. The lab's report still prints its asked workers.
DESIGN 2.8's over-slots halt needs a reader.

## Ledger rows

`yard ledger check` exits 0. Pending: 136, down from 138 (D1 36, Z2 22, D2 15, Y1 12, Z1 12, X5 8, M2 5, Q6 5, S2 5,
N4 4, Q4b 4, R1 2, X4 2, E3 1, Q5 1, U0 1, V1 1). Held by prose alone: 10. No row was pending on N6, X2 or E1.

| Unit | Row | Holder |
|---|---|---|
| N5 | L63 | default, `harness/cmd/go.ts` (a question left unanswered at a stop takes the default the page stated, logged in decisions.tsv with how to overrule it) |
| N5 | L138 | default, `harness/cmd/direction.ts` ("looser" records looser-1, the asked step, and looser-2, one beyond, for F4 to build and serve, as a late note placed at F4) |

Nothing is left pending on N5. L138's "both can be played" is F4's and the play copy's to keep; the default holds the
recording.

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers | Green, 174 s at load 69 to 208: 3404 fast tests in 177 files, intake and the stop page (60), the harness (58), shapes and briefs (57), screen checks (42), art check (14, 10 skipped), play server (5), every typecheck, `wiki:check`, the ledger check |
| N1's dry run (`game:soak`), run directly | 28 pass, 346 s |
| N2's stage tests (`game:soak`), run directly | 22 pass, 59 s |
| N6's lanes-run (`game:soak`), run directly | 6 pass, 70 s |

The commits hold the tested tree byte for byte (the shared files were split by unit for the commits, then restored
and compared), but for one comment brought up to date in `packages/lock/vitest.config.ts`.

## What I did not run, and why

- `pnpm game:soak` as a whole: its other steps are the gameplay soak and the fire census, and another run measures on
  this machine. I ran its three harness steps directly. The soak project now also holds X2's digest soak (about 3.5
  minutes on 2 threads) and E1's pools soak (10 to 20 s, 3 threads).
- The graphics loops: not this wave's.
- No lab pass and no tuning sim. The trace gate's recording ran on 2 workers.
- Real lanes in this repository, any model call, any real install of the restart job.
