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
