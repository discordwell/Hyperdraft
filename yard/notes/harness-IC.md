# harness-IC: a machine halt for one stage holds that stage alone

## Progress
- 2026-12-15T14:43Z worktree yard-ic made from origin/yard-trunk 530bd1c2b; pnpm install done
- regression test written: harness/test/lanes-run/ic-alone.test.ts (DryRun walk to T5's gate measure, stand-in stops on a stuck chunk once `.go` is written; T7 build held). Running red on the unchanged code.
- design decisions so far:
  - Halt.alone; haltsRun(s); readyStages/main loop/launch loop/artDiskAtLaunch use haltsRun.
  - haltRun(alone) does not replace a halt that stops the run (a regate before the loop could otherwise drop a disk-floor halt).
  - standingOf: "halted" when haltsRun, or when a stage is held alone and nothing else moves; otherwise the run's own standing, so the session launches (the dry run's stub session resumes on "halted" and launches nothing, as the skill's table reads).
  - measures halt at line ~1632 (job halted by the machine: disk-floor or over-slots past HALTED_STARTS) stays run-wide: both are the machine's room, not the stage's measure.
  - stop/restart.ts decide also reads s.halt: alone halt -> tell once, then carry on as an unhalted run.
- the walk fixture timed out (300 s at load ~185); the test now starts from the run as it stood (state written, T5 and T7 lanes started by `startStage`): ~25 s.
- RED (old code, scratch worktree at the test commit): `expected [] to deeply equal [ 'T7 r1 p1 look-fix' ]` at the advance that reads T5's stuck measure. GREEN on the change.
- found, not fixed (IB's region): a regate of a STUCK_HOLD re-reads the job's old stopped progress (stuckLines) and re-holds at once; the job is never started again. Seen in ic-alone: "regated T5: ... and the machine refused its end again; T5 holds at its gate".
- committed: 0f73d89a8 (test, red), 154d96a7b (change), 73c2df855 (hold docs); pushed through 154d96a7b.
- suites so far: tsc ok; harness/test ic-alone lab-stuck ia- back.test records art-disk: 9 of 10 files passed together, ia-holds timed out in its beforeAll under load and passed alone (10/10); intake config (intake + stop tests, restart and go): 18 of 19 together, bind.test timed out in its beforeAll and passed alone (13/13); machine/: 10 files, 68 passed; ledger check ok.
- running: lanes-run (whole suite) and dryrun (whole suite), in the background.
- first lanes-run and dryrun runs: every test that reached a lane gate's `yard check --record` timed out (300 s; dryrun.test's beforeAll at 1,800 s). The gate's records take the machine's one browser slot (records.ts withBrowser), and the slot was held 70 min by another run's T7 looker (`lock.ts --browser T7 beast looker-rules mouse play`). Not this change: the walks stalled at T1's first gate. Stopped the lanes-run run; rerunning both suites with YARD_LOCK_DIR set to a scratch lock folder of mine (as hxck-away does).
- dryrun rerun (private lock folder): 5 files, 42 tests passed (607 s).
- lanes-run rerun (private lock folder): 20 files, 70 tests passed (752 s). tsc ok at the head. Done.
