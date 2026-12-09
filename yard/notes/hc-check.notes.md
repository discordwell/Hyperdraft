# Harness HC check: running notes

2026-12-08. Independent checker of branch `yard-hc`. Report: `harness-HC-check.md`.

## Progress
- [start] Read worker.md, referee asks, HC.md, HC-loops.md. Head at start: 24cb23134.
- Trunk not moved since 230e96c7 (already merged at 660a33d0).
- Scratch clone: $SP/dry/{remote.git,repo} (bare --shared of yard-hc, sparse cone yard docs/yard scripts/roguelike), own
  GIT_CONFIG_GLOBAL (no LFS filters). pnpm install offline: 1 s.
- Lead 1: `setLaneCones`/`laneCones` have no production caller (git grep). Lanes keep the cones `yard new` gave them:
  gameplay/words/harness `yard docs/yard`, graphics + the art run. F1 (gameplay, graphics: primary gameplay), J1 and F6
  (primary gameplay) work in a worktree without the art run. To be shown by the dry run.
- Lead 2: J1.md and F6.md still say `pnpm full` refuses a shell game (the loops builder flagged; not fixed). W1.md says
  the lane's loop does not run the game's wiki checks; it now does. lanes.ts defaultLoop comment still names
  packages/wiki/test/build.test.ts.
- Machine: 8.0 GiB free on the data volume at start; load 24-51.

## Dry run, first walk (scripted gates, real runner, real lanes, stub loops)

- Driver: $SP/dry/drive.ts, setup $SP/dry/setup.sh. Fixture `fx` by `yard new` (LFS on, made-up 100 GiB volume:
  the real disk has 8 GiB and the plan needs 17.9 GiB with the floor), client copied from the template, art named.
- A1..A7, G1..G5, W1 launched and ended; their stub files were accepted by every end (client/ at G2 and G4, the art
  run at G1 and G3, players/, variants/ none yet). Job bills for A2, A5, J1 print (exit 0, under a second).
- DEFECT 1 (severe): J1's gate threw inside advance: `git add -A -- ... art-runs/yard-fx` in the gameplay worktree,
  which is sparse without the art run (`yard new` gives it only to graphics; live delve lanes are the same). Every
  advance after J1's work returns throws there. F1 and F6 the same. Root: a stage of several lanes works in lanes[0].
  Fix: lanes.ts `primaryOf` (graphics when held), startStage detaches every other lane, the brief names it.
  Test: stage.test.ts "a stage of several lanes, on sparse lanes, ..." fails before (the same git error), passes after.

## Fixes and plants so far (committed 188eba71 .. 5ae92b31)

- 188eba71 primaryOf (defect 1). 1a81e52a job folds refuse a chunk missing a field (plant: jobs.test.ts, job.test.ts;
  green before). 53ee9fe8 blind unblind refuses before every breaker reported (plant: blind.test.ts; green before).
  e81f5672 machine.loaded through advance halts, no fix round (plant passed first time: no defect). 5ae92b31 J1/F6/W1.
- Second walk (fixed head, real gates probed): all 21 stage ends after stop 1 merged; J2 and F8 pages written; stops 2
  and 3 left; finished. Real gates: every stage's `yard check --stage` ran; A1 A2 A3 A6 A7 W1 F3 F4 F5 F7 have no
  check (judge line). Threw on stub files (said so by name): art.consistency (poses.json shape), art.coverage, audio.report
  (no `audio` export). Bills: A2 A5 J1 F2 F6 exit 0; F4 exit 2 by name (no variants in tunings: stub work).
- Tests: stage 48, brief 68, lanes-run 14, jobs 22 green.

## The browser test, and the reader gap

- pnpm full --game stub: green, 86.3 s real (load 66 on 16 cores); bench green, 169.3 s. Four runs each, three plants
  caught, act 1 of 1, pages listed.
- My plant (scratch clone only): the page's engine adds one gold to each step from the 30th action, in a browser only.
  Caught in all four runs at action 30 (play:1:e1), by the page's own fold check ("the presented gold differ"); exit 1,
  record says not replayed; dropped-action then reported NOT CAUGHT (the run never reached its end), honestly.
  Frames captured every tenth action (shots-clean/): fights, numbers, hand as expected.
- The record check needs every plant (screen.whole-unplanted), every difficulty and size, an ending in the last act.
  At J1 that means the expert must finish acts 2 and 3 at draft numbers: J1 can fail on acts it does not judge.
- LARGE: no model reader exists. `node harness/readers/stage.ts --game <id>` in a lane writes nothing ("no model reader
  is set ... not written to this tree's runs/"), so screen.first-look examines 0 and fails at G4, J1, F1, F6. Shown on
  stub: G4 gate after pnpm gfx: clipping, glyphs, pending-choice, words pass on 90 pages; first-look fails, examined 0.
- LARGE: no check holds the wiring (a frame for every encounter, finals named). G4's least is the grid's five sizes, not
  the encounters; the stub (template client, no finals) passes every screen check but first-look and the sweep.
- Verified on a copy of delve's state.json: freshWork gives G4 [solo, look-fix] and F1 [author, art-batch, solo,
  look-fix]; A3's critics-revision round seats judge x4, revise, referee. No brief of a later round lacks a text.

## The trunk and the reruns

- Merged origin/yard-trunk 0fceded5 at d40c4a4a, no conflict. pnpm typecheck caught my test's `.sort()` on a readonly
  list: fixed cbff7bea. After the merge: typecheck clean; stage 48, brief 68, job 11 green; pnpm full stub green 87 s;
  harness tests (inside pnpm game) 165 green; the harness's dry run 28 of 28 (600 s).
- pnpm game four-dollars --workers 2 waited on the worker lock (8 of 8 held by other runs' sims) for its fast tests.
- Scratch clones removed; the walk's logs kept in the scratch folder.
- Report: harness-HC-check.md.
- pnpm game four-dollars --workers 2: ok in 1562 s (fast tests 3608 passed after ~17 min on the lock; harness 165).
  lanes-run 14 green after the merge. Trunk not moved since 0fceded5. Done.
