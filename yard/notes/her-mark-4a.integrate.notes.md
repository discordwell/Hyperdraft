# Her Mark 4a, integrate: notes

Part: the integrator of stage 4, wave a (pays, seam, office). Branch `yard-story`, worktree `yard-story`, from
a17a1dd5 (the three parts done and pushed, the tree clean).

## Progress

- 10:50 read the split, the three parts' notes, story v3 BUILD 0/5/7. Nothing uncommitted: every builder committed.
  Load 47 on the machine.
- Two guarded tests stand in `pnpm game` (the anchor's the-boss; harness story.test.ts:145); neither file may be
  touched by this wave (harness/check-files.txt: "a stage that is not a harness: stage cannot merge a change").
- 10:50 `pnpm game --workers 2` at a17a1dd5: 3 of 38 failed in 269.7 s: story check tests (harness story.test.ts:145,
  guarded), art check tests (review/b-quiet/img LFS pointers here), fast tests (anchor's the-boss, guarded).
- `git lfs checkout` (local LFS store, no network) smudged `art-runs/yard-noir/review/b-quiet/img`, `final/B` and
  `style` in this worktree; the tree stays clean.
- Story checks (`--runs` to the scratchpad, so `runs/` is untouched): T2 is 14 checks now (the trunk's
  parity.screen-list is new and fails: no `games/four-dollars/bible/screens.json`); no-text-says-no-effect passes.
- ecf874ac: K2's stale act card fixed (Store.begin clears actCard, beatPanel, closing), office's Ask 2; regression in
  client/test/run/seam.test.ts, failed without the fix.
- aea90d15: the rarity sheet (test hook) set `upgraded` after X4 made it a tier: drawn rarity.spec 4 of 4 red, now
  green. A trunk defect, not this wave's.
- Plants, in a scratch worktree of ecf874ac (so no record in flight saw them): 19 of 19 caught (list in the report).
- 10:55 `pnpm game:frames --workers 2` started: not a cache hit (loops/frames.ts moved at 5f70dc25 after the 09:46
  record), so a full record.
- 11:00 early input specs on the 09:46 frames (port 4871, 2 workers): 226 passed, 3 skipped, 0 failed (peek.spec among
  them: its 10 px is gone).
- Browser plants in the scratch worktree (port 4872): 4 of 4 caught (cutscene.spec, set-words.spec, run-screens.spec,
  hub.spec).
- 11:29 frames recorded: 2,057 s, 323 frames, every needed item, content aad4d23c, hash e16e280d.
- Trace check `node packages/sim/bin/trace.ts --workers 2`: 101 items, 0 differ, identical (847 s). Nothing in a
  gameplay package moved since 406ae456.
- 11:30 `pnpm gfx --workers 2` (port 4871, big-fluffy's final/B) and the text digest's sample to the scratchpad.
- Text digest's sample at aea90d15 to the scratchpad: every item identical to the record (only the header's commit
  stamp differs), so the record stays. Wiki: 168 of 187 covered = the baseline; manual 11,926 words; no raise.
- 11:41 `pnpm gfx` (523 s): typecheck, unit tests, build, facts (361 frames at 5 sizes, 0 mismatches, 14 of 14
  plants), drawn 20 of 20 (rarity fixed) ok; frames: 760 pictures, 24 failing, every one on a fight screen in a class
  the trunk already showed (list in the report); none on an office, Rest, Study, map, seam or cutscene frame. The 28
  act-card pictures are gone (ex__a-full-board__start-A@1440x900 looked at: the office, no card).
- 11:52 `pnpm gfx:input` (149 s): the resize sweep fails the scry screen (Recorder Penhallow's "Enter It in the
  Book" labels, 4 jumps), the trunk's class; the lane stops there, so the input specs run straight next.
- 11:59 input specs straight on the new frames: 226 passed, 3 skipped (paintings.spec), 0 failed. Browser lock
  released; no server left on 4871 or 4872.
- 11:50 bench 1.11, load 19. `pnpm game --workers 2` at aea90d15: 2 of 38 failed (the two guarded tests), 256.6 s;
  art check tests green now.
- aea90d15 and ecf874ac pushed. 12:00 `pnpm game:soak --workers 2` started. Report drafted in her-mark-4a.md.
- 12:38 `pnpm game:soak --workers 2`: 5 of 8 ok in 2,615 s; trace gate (wrapper 600 s), slow tests (fight-log
  lethal 73 s against 60) and sweeps (damage census whole run 668 s against 600) failed on timeouts.
- Alone: fight-log lethal 69.6 s (still over 60): its T2 run lives to win since R1. Timeout 180 s (9fdc3030), passes
  alone. Damage census whole run: 673 s alone; met the stall before D. Timeout 1,200 s (5a54a6db), passes alone.
- Trace actions: 19,029 at b1635c50 (99 run items with actions), 20,577 now (100): the trace's work grew 8%.
- Scratch plant worktree removed. Behaviour digest alone (soak-trace project, YARD_TRACE_WORKERS=2) running.
- Behaviour digest alone (soak-trace, 2 threads, load 7 to 17): timed out again at 1,200 s. Listed.
- The stalled seeds played whole at the head (scratchpad lab `stall-seeds.ts`): greedy regular 1000213, 1000528,
  1001319, 1001949 all won, the bounded rooms passed at 40 returns (turns 44 to 122); expert Hard 1000157 won in 624
  actions, both rooms cracked by turn 8.
- 13:20 the report written (her-mark-4a.md); committed with these notes and pushed.
