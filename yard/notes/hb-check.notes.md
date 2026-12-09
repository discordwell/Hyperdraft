# HB check: notes

The independent check of unit HB (runner and tests; art tools). Branch yard-hb. The checker built none of it.

## Progress

- 2026-12-08: started. Read worker.md, harness-HB.md, harness-HB-art.md, harness-HB-runner.notes.md, harness-HA2.md and
  the asks. yard-hb holds origin/yard-trunk at 36f8b6b8 (0 behind at start).
- Item 1 dry run, on a clone of yard-hb (scratchpad dry/: clone --shared, its own bare remote, four lanes with pnpm
  install, the run folder inside the clone's trunk checkout so advance commits it; driver dry.ts imports yard-hb's
  DryRun stub session). Phases:
  - A: T1 r1 fails on a check the lane lacks; a trunk commit conflicting with the round's work: the regate refuses,
    lane head unchanged, lane clean; conflict taken back, fix + a marker in harness/cmd/check.ts committed on the trunk;
    the regate passes, gate.log shows the marker (the lane ran the trunk's check command). OK.
  - B: T2 r1 fails; fix committed on the trunk while the lane is held; round 2's launch merges it before the brief
    (subject merge(probe T2): the trunk into the lane); round 2's gate passes. OK.
  - C/D: T6 part 1 (job) launches with part 0's work uncommitted: line says so, lane untouched. Trunk conflicts with
    that work: gate checkpoints, merge undone, gate reads lane as is, end refuses merge.conflict, fix round 2 opens
    (one fix round spent); round 2's launch held, line names the file; lane clean. OK as designed.
  - E/F: merged by hand as the line says; T6 ends; the litter loop's sleeper stopped, tracked file written back,
    untracked file removed, ignored file kept, lane clean. OK.
  - DEFECT found: with the run folder inside the repo (as on the real machine), every advance commits it, the trunk
    moves, and the next advance merges the trunk into each ready stage's lane again: the second advance of the dry
    run's "run twice" check makes a lane merge commit that brings only yard/runs/, logs a trunk row under the launch's
    key (so the later merge that brings a real fix has no row), and commits the run folder again. "advance run twice
    changed the run folder" at every launch step. The builder's tests used run folders git ignores, so they never saw it.
