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
- Fixed (28f9ecfb, pushed): trunkIntoHeld skips a trunk whose commits the lane lacks touch only yard/runs/; tests in
  stage.test.ts and launch-trunk.test.ts, each red with the skip off.
- Item 3, real pictures (copied to scratchpad pics/, refs = yard-hb's docs/yard/delve/style/references.json,
  `yard art check <dir>/screens --game delve --parts screens,outline --workers 1`):
  - the first game's three accepted screens resized to 1024/1280/1440/1920/2560: 15 of 15 pass screens (screen_cleared
    sits on the line at every width: 12.1/11.4/11.2/10.5/10.7; office hues 3.83 to 3.86). Outline: no masks, fails as
    designed (no mask = not read).
  - delve round 3 picked (packet/screens/picked, 10 screens with masks): PASS; fights Fell 9.5/8.4, Noon 11.6/10.4,
    Salt 10.6/9.3 at 1024/1440; 19 figures, weakest 14.5 median, 11.8% under.
  - delve round 2 picked (git 1aba42b0, from the LFS store): FAIL on exactly the two fights: Noon 18.4% (1024, line
    12.1) and 14.7% (1440, line 11.2); Salt 13.8% and 11.9%. Also outline fails the Fell's figure at 538,223 (median
    13.0, 17.3% under at 1024; 14.1, 21.4% at 1440). Round 2 further: same four busy faults; Fell figure 14.0 at 1024.
  - delve round 1 (draft-1/screens): all 6 fights fail on hues (2.48 to 2.96) and Noon/Salt on busy (21.0/17.3,
    14.5/12.5); no masks.
- Item 2, plant "a parity line missing from a game's own table" (fixture lamp, a copy): parity.screen-list stayed
  green when the game's own table lost a line (16 of 16 marked) and when the table was not found at all (renamed to
  parity.md: 15 of 15, the reference game's alone). Marks naming the same table by another path, and a line renamed in
  the table, were caught. Fixed: a mark naming a line no table read holds is the fault parity.stray-mark
  (reference/parity.ts strayMarks); regression test in parity.test.ts, red with strayMarks returning nothing.
