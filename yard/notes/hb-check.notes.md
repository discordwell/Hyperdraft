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
- Item 2, "a final with the wrong baseline": two code plants in tools/art/finals.ts (a non-idle pose pasted 6 px above
  the baseline; anchor "body" ignored) are caught by finals.test.ts / finals-data.test.ts (5 tests and 1). A data
  plant, the first game's char.augie.boot final moved 60 px up on its own canvas (manifest unchanged), PASSED the art
  check's consistency: it read the canvas and the facing, not where the feet stand. Fixed: consistency fails a figure
  whose alpha box bottom is more than 2 px off the manifest's baseline (BASELINE_SLACK); the first game's 178 finals
  read 0 faults; the plant fails naming char.augie.boot (row 751 against 811). Test in check.test.ts, red without it.
- Item 2, screens and outline plants (scratchpad pics/): the first game's accepted screens at five widths with only
  screen_cleared.1024 given strokes in its band (12.28% against 12.06): 1 of 15 out, that one. Delve's picked Fell
  fight with one figure dimmed 60% toward its ground: caught (median 6.8, 91.1% under). Noon fight with one figure's
  lower 38% printed in its ground: caught on the share alone (42.0% under; its median stayed 14.5+). Gate checks
  art.screens/art.outline through YARD_ART_RUNS on a scratch art run: round 2 fails (4 busy, 2 outline), round 3 passes.
- Item 2, the lint: a test calling readManifest("delve") and a helper naming art-runs/yard-delve are both caught; a
  name built at run time (["del","ve"].join("")) is not (a text lint; reported, not fixed).
- Item 1, frames: a G1 stage end for the first game in the clone's fresh graphics lane, real `pnpm gfx`: failed
  loop.over-budget at 720 s (360 s scaled 2x; bench 2.36x slower, load 42) while `loops/frames.ts` was still
  recording; no process left, CREDITS.md and manifest.gen.ts unchanged, lane clean; no frames.jsonl written (the
  record is cached only when done). Run alone: frames.ts waited on the machine's worker lock (8 of 8 slots held by
  other runs' sims).
- Fixed (stage text): T7.md named no folder for the slice's composed screens, while art.screens (T7, G1, G3, F1) reads
  only `<art run>/final/<style>/screens/` and fails art.no-screens when it is missing. T7 now says where (499 words,
  under the page's 500). Test in stage-texts.test.ts binds the text to screensSource's folder; red without the line.
  screens.check.ts's header named style/<style>/screens; corrected.
- Fixed (stage text): T4 writes the second game's screen marks, and the check matches a mark to its line by the
  table's path, but T4's text named neither path (delve's synthesis names its founder's table parity.md). T4.md now
  names both; stage-texts.test.ts binds T4 and T2.synthesis to parityTablesOf's paths, red without the line.
- Dry run again on a fresh clone at 07b5b927 (scratchpad dry2/): phases A to F, 0 FAIL, the 26 run-twice checks hold;
  T2 round 2's trunk row is the merge that brought the fix.
- pnpm typecheck: exit 0 at 07b5b927.
- Dry run G (dry2): a trunk commit conflicting with T4's round 1 work while it runs: the gate checkpoints, the merge
  is undone (gate.log says so), the gate reads the lane as it is, the end refuses merge.conflict and opens round 2
  (fix 1). Merged by hand in the lane under the subject; `advance --regate T4` reads round 1's gate again: T4 done,
  passed, round 1, fix 0. So a conflict the trunk caused costs no round when the maintainer regates.
- Run folder: commitRunFolder on the dry2 clone: a planted cloud-key shape commits nothing and names
  notes-planted.md:2; a plain note commits; a detached checkout commits nothing and says so.
- The frames record alone in the clone's graphics lane (`node loops/frames.ts --game four-dollars --workers 2`): about
  6 min waiting on the worker lock, then about 7 min at 2 slots, not finished; stopped at 12:59 to keep to two workers
  before pnpm game. No loops/.cache left: nothing of a stopped record is kept.
- Item 4: merged origin/yard-trunk (b1301c7d, 14 commits, Her Mark stage 1) as 101e717d, no conflict; pushed.
  pnpm typecheck exit 0 at the merge. pnpm game --workers 2 running.
- Loops at the merged head (101e717d and after): pnpm typecheck exit 0; pnpm game --workers 2 ok in 251.4 s (3545
  fast tests, harness 112); stage suite 38 (after updating run-folder.test.ts, which expected the old merge: my miss
  when I ran only the held-lane tests, a11c0764); lanes-run 11; tools/art 57; dry run 28 (467 s); codex_image 3.
- Report written: harness-HB-check.md.
