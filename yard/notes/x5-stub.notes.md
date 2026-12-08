# X5 integrator and the stub's proof: notes

The integrator of X5 (packages/shell grown beside the first game's client). Builders A, B and C finished and committed
nothing; this unit settles game.ts, adds the workspace and script lines, commits each builder's work, finishes the stub
end to end, runs the gates and writes `yard/notes/harness-X5.md`.

## Progress

- 2026-12-08: read worker.md; the study (plan and notes) in full; the architect's notes; A's, B's and C's notes.
  Worktree at 6f96a9c8 with 93 uncommitted paths (A, B, C).
- 14:00 Committed the builders' work as they left it: A 0c17e480 (loops, checks, plants, readers, shell gfx), C b41ef09b
  (stage), B 031a9a23 (shell core, template, stub). Integration fd80b1c4: game.ts takes Input `newRunPage`,
  `Slice.cancel`, C's three comment fixes; store's LOCAL TYPES gone; package.json client:build, typecheck, shell:test,
  shell:soak; loops/game.ts tsc packages/shell and harness/scaffold/client; harness/run/stage.ts passes --game to pnpm
  gfx; C's dev-page hex moved to src/stage/harness/skin.ts; COPY.json made true (9 merged copies name `into`, A's 3
  left with why, 22 new files) with a copy.test check that would have failed on the 12 absent copies.
  tsc clean: packages/shell, harness/scaffold/client, harness, loops. Shell tests 29 files, 187 + 1 pass.

## Plan for the stub (step 2)

The template is the stub. Keep core's chassis engine; draw:
- run layer: a dig grid in cross-section. Rows are days dug; the row being dug holds one cell per legal board action
  (a lead: a fight; a day off: rest, or a find: the Fence's goods, Study; walkBeat: dig on), the rest solid blocks;
  rows above show the path dug (kept in local state through `kept`).
- rest: offDuty rest routes to a rest page (local state after the step) with the heal and GO ON.
- fight: slots table: hand cards in slot wells; two enemies from the pair case (elite lead) for drag-to-play.
- statuses: scripted frame with statuses set on the state.

## Progress (cont.)

- 14:05 9c0e9b92: the template (= the stub) draws the run layer as a dig grid (grid.tsx), the hand in slots, a choice
  prompt with DONE, a rest page; 18 scripted frames (every page kind, fights of 1/2/3, statuses, a choice, each
  off-duty cell). An open drawer writes data-page-over drawer:<name>; hooks.facts() budget null under a drawer.
  Resize sweep caught the Fence's REMOVE buttons jumping rows (flex-wrap of 13 buttons): removal now draws the deck
  in fixed-width rows.
- Port 4838 (contract spec) is held by the owner's play server (yard-trunk, play-build-1208): gfx:input run with
  YARD_GFX_PORT=4951. Load average 13 to 70 during the runs.
- 14:45 55e80109: gfx/input/play.spec.ts (generic for a shell game, skips the contract page); ShellHooks.gesture.
  Found: enemy drop targets 1440x0 (wrapper of absolute children) so drag-onto-enemy never played (spec fails on it:
  planted, "the drop target is 1440 by 0 px"); the rest page hid walkBeat's control. frames runner: a frame fails when
  a legal action's control is not on the page (planted rest defect caught at 3 sizes). Template offers END TURN with
  nothing spent only.
- pnpm gfx --game stub green (18 frames, 34 pictures, facts 90 files, 6/6 plants); gfx:input --game stub green
  (resize 8 screens, contract, play x2, resize spec).
- 14:50 yard check --stage T7 --game stub (scratch runs): first run failed screen.clipping on 4 pages (enemy plate
  13 px past the right edge at 1024x768) -> 159781df layout + test (fails on old layout). Found by eye: hand's 5th slot
  under UNDO at 1024 -> f336ad61 + test (fails on planted old width). ce52672f: pnpm gfx typechecks a shell game's
  client folder. After gfx + gfx:input on the same build: all six checks pass (90, 90, 90, 8, 90, 90 examined).
- First game: frames.jsonl copied from yard-anim (312 frames, content hash 6e7f6337d7459390 = this worktree's, by a
  scratch hash script); pnpm game --workers 2 and pnpm gfx (YARD_ART_OUT=.../art-runs/yard-noir/final/B) running in
  background; pnpm game waits on the worker lock (8 of 8 held by other runs' labs and sims).
- harness-X5.md written; RESULT_GAME / RESULT_GFX to fill.
- 15:40 pnpm game --workers 2 ok in 667.5 s (37 steps). First game's pnpm gfx (YARD_ART_OUT final/B) green in 971.9 s:
  350 frames, 701 pictures, 0 failing; facts v1 1750 pages, 0 mismatches, 6/6 plants; drawn 20 passed. Its build
  rewrote public/audio/CREDITS.md and src/audio/manifest.gen.ts (checked date): restored with git checkout of the two
  files; client diff vs 261e22a7 empty again. 3f8aee9d: play.spec samples 4.2 s a level.
- Final gate on 3f8aee9d: pnpm gfx --game stub green; gfx:input green (resize 8 screens, contract, play x2, resize
  spec); yard check --stage T7 --game stub: six pass (90, 90, 90, 8, 90, 90). Shell tests 190, soaks 3.
- Next: commit the record, push, build the stub at HEAD, copy to the review folder with BUILT-FROM.txt.
