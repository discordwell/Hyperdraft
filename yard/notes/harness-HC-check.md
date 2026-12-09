# HC, checked

2026-12-08. The independent check of unit HC on branch `yard-hc` (the runner's part, `harness-HC.md`, and the loops'
part, `harness-HC-loops.md`), against the asks in `stage-texts-referee.md`. I built none of HC. Running notes:
`hc-check.notes.md`.

## For the maintainer

**What a stage after the first stop does now.** On a fixture game made by `yard new`, every stage from A1 to F8
launched from `advance`, wrote the files its text names, and ended through the real lanes and the real guard. The
gates were read twice: by a scripted registry so the walk went on, and by the real `yard check --stage` in the lane.

| Stage | Launch | Its end takes the text's files | Its gate |
|---|---|---|---|
| A1, A3, A6, A7, W1, F3, F5, F7 | a workflow; every brief has its text | yes | no registered check: `advance` prints the judge line, and the session judges by hand (W1's and F5's wiki check runs in their end's loop once the manifest names a wiki) |
| A2, A5, F2 | a job that prints its bill, then a seat | yes (`players/`, the sim) | A2 none (judge line); A5 and F2 hold only `players.c0`, an advisory: no check reads the certificate |
| A4 | a workflow | yes | the story checks run |
| G1, G3 | an art batch, after the disk is read again | yes (the art run) | the art checks run |
| G2 | a build, then lookers | yes (`client/`) | parity and the screen checks run |
| G5 | a workflow | yes (`audio/`) | `audio.report` runs |
| F4 | a workflow, then a job | yes (`variants/`) | no check; the job refuses by name until the pack lists its variants |
| G4, J1, F1, F6 | a workflow or a job with its bill | yes, since this check's fix (below) | **cannot pass**: `screen.first-look` is a gate and has no reader |

**Which stages cannot end with no hand work, and why.**

1. **G4, J1, F1 and F6 cannot pass their gates.** `screen.first-look` reads the reader stage's verdicts. No model
   reader exists. `node harness/readers/stage.ts --game <id>` in a lane prints "no model reader is set" and writes
   nothing, so the check examines no frame and fails. On the stub game, after `pnpm gfx`, G4's gate passed clipping,
   glyphs, the pending choice and the words on 90 pages and failed first-look with 0 examined. G4, J1 and F6 would
   spend their fix rounds and halt with the gate red; F1 would step back to the pool (A3), which cannot mend it. The
   tool missing is a `Reader` (`harness/readers/types.ts`) that asks a model about a frame's picture.
2. **J1's `pnpm full` must finish every act.** `screen.recording-replays` fails a run that ended before the last act
   (`whole.ts` `runFaults`). At J1 the later acts are at draft numbers. If the expert dies in act 2 on all 40 seeds,
   J1 fails on acts it does not judge. Decide whether J1 holds the run to the end of Act 1.
3. **The judge line stages** (A1, A2, A3, A6, A7, W1, F3, F4, F5, F7) end only on the session's `--judged`. That is
   the designed path, the referee's ask 11, and not this unit's.
4. **F7's shelf** (ask 8) is still outside every lane: its changes are asks.

**What a join stage runs** (J1; F6 is the same with `yard check --all` and a play part):

1. `advance` starts J1 on its branch in **the graphics lane's worktree** (the gameplay and words lanes are held,
   detached at the trunk). The launch line is `cd <graphics lane>/yard && pnpm yard job J1 --game <id> ...`.
2. The job, at one head: the head's commit; `pnpm game` (with the wiki check once the manifest names a wiki);
   `pnpm gfx`; `pnpm gfx:input`; `pnpm client:build`; `pnpm full`; random runs under each variant; the head again.
   It refuses by name the art top-up and the model pilot in a browser. Its bill printed in under 2 s.
3. `pnpm full`: the build, then each difficulty at 1440x900 and 1024x768 from the title to an ending, the sim's
   expert choosing, the page held equal to a headless copy after every action, each record replayed to the copy's
   hash, and three plants each caught. The record goes to `loops/.cache/<id>/full/record.json`.
4. The look-fix rounds: lookers by mouse, a fixer in the lane that owns the fault.
5. The gate: `yard check --stage J1`: the record, the screen checks, first-look, audio and art coverage.
6. The end: the trunk merged into the lane, each lane's loop at the merged head, the push. `pnpm full` is not run
   again there.

## What I fixed

| Commit | Defect | Regression test |
|---|---|---|
| `188eba71` | **J1, F1 and F6 threw inside `advance`.** `yard new` makes the lanes sparse and gives the art run to the graphics lane alone; the live lanes are the same. A stage of several lanes worked in its first lane, the gameplay lane. Once the trunk held the art run, the gate's checkpoint ran `git add -A -- ... art-runs/yard-<id>` there, git refused a path outside the sparse cones, and every later `advance` threw. Found by the dry run at J1. Now a stage that holds the graphics lane works in its worktree (`lanes.ts` `primaryOf`), the others are detached at the trunk, and the brief names that lane. | `stage.test.ts` "a stage of several lanes, on sparse lanes, ...": fails before with the same git error |
| `1a81e52a` | **A job whose chunk lacks a field folds green.** The ladder (A5, F2) and the pilot's job (A2) read a chunk with no `rows`, a row with no `result` or `seed`, or no cards, as nothing: a rung with no runs, a win rate short of those runs, no card used. Now the fold names the chunk and the field, and the job exits 1 with no result. | `jobs.test.ts` (five plants), `machine/job.test.ts` |
| `53ee9fe8` | **The blind pair could be unblinded early.** `yard blind unblind` wrote the key into the run folder whenever asked. Now it refuses until every breaker has its report, and names those that have none. | `blind.test.ts` |
| `5ae92b31` | J1.md and F6.md said `pnpm full` refuses a shell game and the play spec stands in. W1.md said the generator holds one game and the loop does not run the wiki check. All three are no longer so. | the brief tests (68), each text under a page |
| `cbff7bea` | My own test sorted a read-only list; `tsc` caught it after the merge. | `pnpm typecheck` |

## Plants

| Plant | Result |
|---|---|
| A machine fault: a loaded bench at the cap | halts (`machine`), the stage stays at its gate, no fix round, the regate line printed. Caught on the first try; the test is kept (`machine-halt.test.ts`, `e81f5672`) because only the lock-wait fault was planted through `advance` before. |
| A lane merge that conflicts | already held: `stage.test.ts` (end and gate), `launch-trunk.test.ts` (launch). All green after the merge. |
| A job whose data is missing a field | stayed green. Fixed (`1a81e52a`). |
| The wiring of G4 skipped | stays green, except for first-look. No check holds a frame for every encounter or a final named in the client's art table: the screen checks' least is the grid's five sizes. The stub's template client, with no finals and no encounter frames, passed every screen check but first-look and the resize sweep. Large: it needs a frame-to-encounter tag and a check. Reported, not fixed. |
| The blind pair unblinded early | stayed green. Fixed (`53ee9fe8`). |

## The dry run

A `git clone --shared` of `yard-hc` with a bare remote of its own, sparse like the live lanes, a fixture game made by
`yard new` (Git LFS on; a made-up volume, the real disk then had 8 GiB free against a 17.9 GiB plan), the client
copied from the template and the art named, the run set just after stop 1, and stub loops at the ends. The driver
(`drive.ts` and `setup.sh` in my scratch folder) launched every line, wrote each stage's files in its lane, wrote the
workflow records, ran each job's bill, and ran the real gate in the lane.

- First walk, at HC's head: A1 to A7, G1 to G5 and W1 ended; **J1's gate threw** (defect 1).
- Second walk, at the fix: all 21 stage ends after stop 1 merged, the J2 and F8 pages were written, stops 2 and 3
  were left, and the run finished. No brief said "No stage text exists". The bills of A2, A5, J1, F2 and F6 printed;
  F4's refused by name (the stub pack listed no variants). Every real gate ran and said why it failed on stub files.
  `art.consistency`, `art.coverage` and `audio.report` report a malformed file as "threw: <file>: <what>", which
  names it.
- On a copy of delve's `state.json`: `freshWork` gives G4 `solo, look-fix` and F1 `author, art-batch, solo,
  look-fix`; an A3 fix round seats the four critics, the revise seat and the referee.
- The jobs' chunks were not run: each asks four worker slots, over this unit's two.

## The whole-game browser test

| Run | Result | Time |
|---|---|---|
| `pnpm full --game stub` | green: four runs won in act 1 of 1, in step, replayed; three plants caught | 86 s |
| `pnpm full --game bench` | green: the same, 96 and 108 actions | 169 s |
| `pnpm full --game stub` after the trunk merge | green | 87 s |
| My plant, in a scratch clone: the page's engine adds one gold a step from the 30th action, in a browser only | caught in all four runs at action 30 (`play:1:e1`), by the page's own check ("the presented gold differ"); exit 1, "not replayed"; dropped-action then said NOT CAUGHT, since its run never reached its end | 35 s |

Load was 60 to 67 on 16 cores. Frames taken every tenth action show the fights, the hand and the numbers as the
engine holds them.

**Is it honest about what it did not reach?** Mostly. Each run line says the act reached of how many, the pages it
saw, and whether its record replayed. The record check fails a missing plant, size or difficulty. It does not say,
and nothing else says, that it loads no variant (the texts now do), checks no words but the numbers marked by
`data-value-of`, and never resizes or reloads mid-run (J1's screen lens does those by hand). The first difference of
my plant was named by the page's error, not by the two gold values.

## The trunk

`origin/yard-trunk` (`0fceded5`, 100 commits: the second site unit, the shell's record and run log) merged with no
conflict (`d40c4a4a`). At the merged head, from `yard/`: `pnpm typecheck` clean; the stage tests 48, briefs 68, jobs
22, the job runner 11, lanes-run 14 and the harness's dry run 28 of 28 green; `pnpm full --game stub` green in 87 s;
`pnpm game --game four-dollars --workers 2` ok in 1562 s (the fast tests, 3608 passed, waited about 17 minutes for
the worker lock, 8 of 8 slots held by other runs' sims; the harness tests 165; the wiki check). The branch is pushed.
The trunk is not.

## Open

- A model reader for `screen.first-look` (stops G4, J1, F1, F6).
- A check that the wiring was done: a frame for every encounter of the act, and every final named.
- Whether J1's whole-game run must finish the drafted later acts.
- From before: the tools the jobs refuse for, ask 8 (the shelf), ask 11 (stages with no registered check, and A5 and
  F2 passing on one advisory), the archetype flag and `Example.teaches`.
- The harness's own dry run walks full checkouts, not sparse ones, which is why it missed defect 1. The stage test
  above now holds that class.
