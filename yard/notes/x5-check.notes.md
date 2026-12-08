# X5 check: running notes (independent checker)

2026-12-08. Branch yard-shell at 99f64ffb (= origin/yard-shell). Trunk origin/yard-trunk at 8e0fca85, merge-base 261e22a7, so the trunk has moved.

## Plan
1. Play the stub in a browser by mouse at 1440x900 and 1024x768, each motion level.
2. Follow the recipe on a scratch game in a temp copy: bench of 3 slots firing left to right, cross-section dig grid.
3. Plant six faults: namespace, lint, screen check, frames record, motion off, manifest field.
4. First game untouched; pnpm game at 4 workers; pnpm gfx; merge trunk if moved; push.

## Progress
- [ ] read study, record, X5-shell.md, BUILD.md
- [x] read study (plan + notes), record harness-X5.md, X5-shell.md, x5-stub notes, BRIEF 5.4/5.13/5.16
- 15:19 merged origin/yard-trunk (8e0fca85) -> a98542c0; stage.ts conflict: took trunk's loopFor (subsumes the shell's --game line). harness stage tests 28 pass.
- 15:20 pnpm game --workers 4 started (bg; waits on the worker lock, 8/8 held by other runs).
- 15:25 stub built at a98542c0, served by tools/play-server on 4961 (logs to scratchpad/runlogs).
- Drive A (scratchpad/drive/hooks-drive.mjs) at 1440x900: title -> WON in 98 s, 5 fights, every action by mouse.
  LIGHT idle breath 4.05/3.78 px; LIVELY 5.27/4.91; OFF 0. Enemy turn LIGHT: attacker moved 702 px, hero knocked 31 px, hero flashed; LIVELY 710/48; OFF 0 moved, no flash.
  Plates/statuses never moved; intent row moved 24 px only when the intent changed (one chip -> two).
  Reload mid-fight + CONTINUE: kind, legal, truth, hand equal. UNDO by mouse restores legal. Undo not kept over reload.
  DEFECT (template): the hand and the draw/discard counters are drawn from the shown obs (before the step) during the whole
  enemy turn, then jump to the new hand in one frame at the replay's end (video frames b-009 -> b-010, 40 ms); no card flies.
  The presented View has hand/unseen/discard folded per event; the template ignores them.
  Resize: screenshot taken right after setViewportSize shows a stale frame (run bar twice, END TURN cut) and the video
  screencast lags viewport changes; an in-page ResizeObserver (after layout, before paint) shows END TURN inside the window
  in every frame -> tooling artefact, not a defect.
- Drive A at 1024x768: title -> WON, 6 fights, same motion numbers (LIGHT 4.05 breath, attacker 473 px, hero 23 px knock; LIVELY 5.27/478/34; OFF 0/0/no flash). No findings.
- Drive B (player-drive.mjs, no hooks, play-server): two cards 60 ms apart both taken; a card then END TURN 100 ms later both taken;
  during the enemies' turn a card click only skipped (no play in the record); 300 ms inert after. Run to LOST at Instant.
  Record: 227-line jsonl in the play-server's logs, 9 POSTs, run kept in yard.stub.runs.
  Reader: `pnpm sim:runlog <logs>` refuses ("a run of scaffold, not noir ... Replay it with commit a98542c0" -- wrong remedy);
  with `--game stub` reads 1 run, 225 decisions. `yard owner-runs --game stub --from <logs>` reads it; its hint line
  "pnpm sim:runlog <file>" omits --game (pre-existing, packages/sim/src/runlog-report.ts:452).
- Fight start (video 25 fps): page cuts from the grid; stage blank 1 frame, backdrop next frame, hero pops in next; the
  enemy's plate and intent show ~250 ms over an empty spot before its figure walks in; energy shows 0 until the turn beat.
- 15:55 pnpm game --workers 4 on a98542c0: ok in 955.3 s (fast tests 196 files 3527 tests; most time waiting for the lock).
- First game's pnpm gfx (art final/B) running in bg; frames 350/701 pictures 0 failing.
- Recipe (task 2) in a temp copy (scratchpad/tree, its own git repo): scaffolded game `trench` with harness/scaffold/scaffold.ts
  gameFiles (what yard new writes; yard new itself is T0 with intake, lanes and trunk commits). cp template, name client,
  tsc 1 s, client:build 2.5 s: as the recipe says. Then wrote a bench engine over the chassis (engine.tsx: place/lift/fire,
  widths by cost, no energy), a bench fight (fight.tsx), an SVG cross-section run layer (grid.tsx); adapted views, beats,
  facts, slice, index. tsc clean.
- Plants so far (temp tree): lint direct import of a game's content: RED (caught). lint import of the client template
  (harness/scaffold/client/table.tsx, which imports the scaffold's content and core) from a shell file: GREEN -> defect.
  OFF plant in rig.sample (moves at off): RED, 3 motion tests. director.reduced=false alone: no observable effect (rig gates).
- First game's pnpm gfx (art final/B): frames 350/701 pictures 0 failing, facts v1 1750 pages 0 mismatches 6/6 plants, drawn 20 pass;
  FAILED only on a 5 s timeout in packages/client/test/stage/stage.test.ts at load 32; that file alone: 6/6 pass in 2.4 s.
- Scratch game in temp tree: pnpm gfx --game trench green (19 frames, 35 pictures, facts 95, 6/6 plants); gfx:input: resize
  sweep 8 screens + contract + resize spec pass; play.spec part 1 fails "continued": its policy loops place/lift (a
  reversible non-move-on pair) and never reaches the run layer; part 2 fails: no recorder (correct catch).
  yard check T7 trench: pending-choice fails (my page drew no prompt: correct catch); clipping passed a control partly under UNDO.
- Plants: (c) END TURN 72 px wide, overflow hidden -> "END T": pnpm gfx green, all screen checks pass -> DEFECT.
  (d) stub's facts copied into trench's folder: with trench built -> untrusted (caught); with trench's dist absent ->
  all checks pass on the stub's 90 pages -> DEFECT. (f) delve manifest naming a missing client: readManifest accepts,
  clientOf says shell, client:build dies in a vite stack, T7 "examined 0" -> DEFECT. (a) trench ns "stub": builds, 190
  shell tests pass; in one browser a trench run overwrote yard.stub.save, stub's title lost CONTINUE -> DEFECT.
- Fixes in the worktree, each with a test that fails without it: template hand from the presented view (template.test);
  clientRefusal ns === id at boot (game.test); lint bans harness/scaffold/client from shell src (no-game.test); manifest
  refuses a missing client (core manifest.test); facts index and sweep record name their game, readers refuse another's
  (facts-checks, sweep tests); walker labelCut + clipping fault + plant screen.v2-label-cut + live plant "label cut"
  (v2-checks, gfx/test/facts.test).
- 16:40 commits 65cc6e26..7a617aa6 (six fixes). Worktree stub at the final head: pnpm gfx green 14.5 s (8 of 8 plants),
  gfx:input green 190.5 s (both play.spec parts with the new hand), yard check T7 stub six pass (90,90,90,8,90,90).
  Cut label replanted in the worktree's template: screen.clipping fails 30 pages; reverted, ok again.
  After-fix trace: the hand empties card by card through the discards and fills card by card through the draws.
- Report written: notes/harness-X5-check.md. Evidence sheets in the main worktree art-runs/yard-noir/review/x5-check/.
- Final pnpm game --workers 4 and the first game's pnpm gfx running on 7a617aa6.
