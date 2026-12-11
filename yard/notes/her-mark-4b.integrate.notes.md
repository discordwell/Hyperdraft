# Her Mark 4b, integrate: notes

Part: the integrator of stage 4, wave b (Act 2). Branch `yard-her-acts`, worktree `yard-her-acts`, from 1602cdee9
(engine's commits pushed; act2's and screen's work, and engine's files that read it, uncommitted in the tree).
Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/integrate/`.

## Progress

- 10:22 read worker.md, the split, the three parts' notes. 107 tracked files changed, 11 untracked. Load 3.5.
- 10:25 words checks at the start: census, sections, join, apply, bible pass; rekey --dry-run lists LeadCard.tsx:215
  «New today» for a person (act2's note: its git baseline, clears once the table is committed).
- 10:30 screen's Asks item 5 (act2's marks, unanswered) built here, each looked at on sampled encounters (scratch
  `integrate/looks/states.ts`, `pnpm gfx --frames <looks> --tag turn-start`, port 4871, B-frozen-words3):
  - Down the cage 0.14 to 0.2 (Augie hauls the cage from outside it; Nell clear).
  - The rally's first frame: Dunne 0.58 to 0.44 (seen whole between Augie and the fight).
  - The rally's reverse shot: The men's debts 0.12 to 0.2 (Dot clear); Dunne off the reverse shot (the told last wave
    stood on him at 0.42, and at 0.2 three names under figures made 32 words at rest); his shout comes with his face.
  - The picket line's urn 0.8 to 0.1, Off the scabs' wagon 0.24 to 0.26 facing it (left).
  - Sluice Gate's strikers {0.9, 0.1} to {0.2, 0.2} (in the water by the gate, upstage at the left; 0.47 was behind
    Hale once a fourth enemy stands, the catwalk too small); Get the men out faces them (lint 20).
  - Looks: 0 failing over 28 frames after the moves.
- 10:35 found: a voice with no figure (Dunne's shout off the reverse shot) stood on the IN PLAY rail and hid its label
  (contrast 2.8). Fixed at its cause: LineBubble.tsx `voicePlace` moves right past the rail (and any block) and the
  rail's children are measured blocks. Regression: client test/encounter/line-tail.test.ts. Plant (the old return)
  caught: the new test fails.
- Content tests brought to the marks: flood.test.ts (the strikers' spot), acts-2-3.test.ts (Dunne off the reverse shot).
  content-noir 2,229 pass. typecheck 31 clean. Words tools: census re-run (LineBubble.tsx:212 to :232, Strand's two
  lines), rekey renamed 2; the five checks pass; rekey --dry-run lists only LeadCard.tsx:215 (above).
- 10:45 more marks, from looks keyed by enemy count (the real rally always has both calendar flags, so 3 fighters at
  the start and 4 by turn 2, the row reaching 0.4): Dunne 0.44 to 0.34; Gorski off the first frame (on the dais at 0.9,
  then 0.845, the third to sixth fighter stood on him; he stays in the reverse shot); Section Four's Dig them out 0.62 to
  0.5 (Augie stood on the trapped miner: known.ts's base entry). Remaining look failures are base classes: a told wave
  with no free stretch stays behind a fighter (rally, 4 fighters), 6 fighters' chip rows, a 5-word card name, a by-then
  mark 14.8 px.
- 10:50 commits: 621b6d679 (act2's content, all six units: one commit, since they share files and were never built
  apart), 1f38ce27e (words: table, tools, bible), 7a80a42d0 (R2's property, the deferrer, the digest tests), 10e5e3db4
  (wiki), 88aaa4628 (W11), e5eb82648 (W13), 3a3a8a94e (K5 and the frames' tags), 86c6480fa (the voice bubble). Pushed.
- rekey --dry-run (default baseline 1f38ce27e, written before the client's commits) lists LeadCard.tsx:215 «New today»
  (a twin line); with --since HEAD it plans and lists nothing.
- 10:57 frames record (2 workers) and trace --write (2 workers) started. Trace: 101 items in 685 s. Against engine's
  record of the tree at 05:46 (scratch engine/trace-wt1.txt): every play the same (the marks move no play; digests move
  with the content hash). Against the base (c9db978c6): 13 same, 88 moved, as engine's report says.
- Text digest's sample written: greedy hard 1063052's text 422 chars shorter (the text game lists who stands in the
  picture; Gorski and Dunne each leave one picture), behaviour the same.
- Story checks (scratch runs/ and runs-base/, base = a scratch worktree at c9db978c6): see the report.
- Plants in the scratch worktree `integrate/wt` (at 86c6480fa): 26 run; 22 caught at once; 4 green (C7's old flag id,
  C5's water hurting Hale hidden by the Divers' Block, item 2's step name, C6's policeman on another kind): tests added
  (ee2e32a61), each replanted and caught.
- Slip: the scratch worktree's `pnpm gfx` recorded its own frames first (no loops/frames.jsonl there) on 8 workers
  (gfx's record step does not take --workers); 567 s, finished. Next time copy frames.jsonl into a scratch tree first.
- 11:20 frames record done: 1,349.6 s on 2 workers, rounds 1 and 2 (952 s, 1,090 s), 0 needed items missing, 50 place
  frames. Records committed (66d73454f): trace and text digest.
- 11:16 `pnpm game --workers 2` (1): 5 of 38 red in 240 s at load 15 to 29: tsc tsconfig.test.json (my new test,
  `act2.calendar` possibly undefined: fixed), the story check tests (the two guarded readings), games/four-dollars/art
  tests (pale_crawler_act2 and mayor_hale had no image job: ENEMY_NAMES aliases them as Benny Lusk is aliased; fixed,
  74d4f9500), harness tests (bin.test.ts "yard status", passed alone, 310 of 310), the art check tests (LFS pointers;
  `git lfs checkout` of review/b-quiet/img, final/B, style from the local store, tree clean; 58 passed alone). Fast
  tests 4,159 passed, 22 skipped.
- Stopped my own scratch gfx run (it was rendering the client's music in the scratch tree, waiting on the worker lock);
  the strikers' browser plant ran there later, after gfx:input, with the main tree's generated music copied in.
- 11:20 `pnpm game` (2) and `pnpm gfx --workers 2` (port 4871, B-frozen-words3) started.
- `pnpm game --workers 2` (2): 1 of 38 red in 262.6 s (the story check tests: the guarded :165 and :192). Fast tests
  4,159 passed, 22 skipped. The wiki check: 364 pages, 168 of 188 rules with an example.
- `pnpm yard art check` (YARD_ART_RUNS at yard-wb's art run): coverage fails on 5 keys, as screen listed
  (mayor_hale, pale_crawler_act2, person/clerk, office/glass/nell, office/prop/note.pour_night); the rest pass.
- `pnpm gfx` frames: 367 frames, 772 pictures, 21 failing (screen's 33 less the 12 the marks cleared: strikers 5, urn
  1, Dot 1, chairman 4, trapped miner 1). Every one of the 21 is a base class (list in the report). 40 known findings
  printed "not seen in any frame" (known.ts is guarded): the Union Hall chairman and Section Four's trapped sandhog are
  cured by the marks; the rest moved with the record's ids.
- `pnpm game:soak --workers 2` started.
- Looked at the record's frames of the restaged cases (rally 253 and 264, Section Four 145, Down Number Nine 179, the
  picket line 289, the flood 299 and 411, the calendar 269#calendar): each figure seen, Dunne named, the strikers by the
  gate, the traits and the water chips drawn.
- Client unit tests alone: 98 files, 693 pass. R2, R6 and the wiki follow-ups' tests alone: 28 + 2 pass.
- Report drafted in her-mark-4b.md; pending: gfx's facts and drawn, gfx:input, the strikers' browser plant, the soak.
- `pnpm gfx --workers 2`: 971 s. Frames red (21, base classes); typecheck, unit tests (stage.test.ts alone after a
  load timeout), build, facts (1,835 pages, 0 mismatches, 22 of 22 plants, 710 s), drawn 21 of 21 pass.
- `pnpm gfx:input --workers 2` started (port 4871).
- `pnpm gfx:input --workers 2`: green in 530 s (resize sweep ok, 14 screens, 3 plants caught; 249 passed, 1 skipped:
  verify-b's Room 9 seat).
- The strikers' browser plant in the scratch tree (its music copied from the main tree's generated audio so the build
  skips rendering it; port 4872): 16 of 29 Sluice Gate pictures fail "3 covers 53% of p:strikers's face". Restored.
  Browser lock released; nothing listens on 4871 or 4872.
- Soak so far: machine 42, stage 52, lanes-run 24, harness dry run 29 pass; the fire census (300 30 20) 1,987.5 s, 0
  problems, 0 stalemates. Started `trace.ts --workers 2` (the gate's own check) beside it, since the soak's trace gate
  has timed out on one thread at 4a and for engine.
- Guarded files: none of the wave's 121 changed paths is on harness/check-files.txt.
- Soak: slow tests 19 files, 73 tests pass (2,058.7 s); the sweeps and the trace gate's step still running at 12:13
  (load 48 to 52: other sessions' jobs).
- Stopped my own extra sim test run (not a loop step) to take load off the soak.
- 12:17 the trace gate's own check, `node packages/sim/bin/trace.ts --workers 2`: 101 items, 0 differ, identical
  (1,012.6 s at load 8 to 52).
- Soak's trace gate step failed after 3,000.9 s: both soak-trace files on their timeouts on the one thread `--workers 2`
  gives them (trace.soak.test.ts 600 s, behaviour-digest.soak.test.ts 2,400 s), as at 4a and for engine. The gate's
  own check passed on 2 workers (above). The behaviour digest started again alone (YARD_TRACE_WORKERS=2).
- 12:42 soak: the sweeps step failed (1 of 6 files, 1 of 22 tests, 2,446 s at load 40 to 61). The soak loop now runs
  each timed-out file again alone itself (loops/steps.ts), the behaviour digest first, so I stopped my own copy of that
  run (it doubled the work).
- 12:51 the sweeps run alone one by one: content and lints (3), elite-take and spread (9), the behaviour digest's (6)
  pass; the one left, `damage-census.test.ts` (T2's whole run on dev 7, 1,200 s), started alone.
- Removed the scratch worktree `integrate/wt` (plants done). Report and log committed, 5a4432468.
- 13:20 `damage-census.test.ts`'s sweeps alone (my run, load 15 to 60 from other sessions): 3 pass; "whole runs: a fight
  row for every fight the fight log books, and the build the run ended with" ends in 1,374 s, over its 1,200 s timeout
  (T2's whole run on dev 7 completes; no stall). 4a measured it at 668 to 674 s alone; engine's soak on the same plays
  (07:43 to 09:10, load 9 to 26) passed every sweep. Read as load; the timeout is left as it is.
- 14:00 `pnpm game:soak --workers 2`: 2 of 8 steps red in 9,003 s, on timeouts only, each run again alone by the loop
  and timed out again: the trace gate's step (behaviour-digest.soak 2,400 s, trace.soak 600 s) and the sweeps' step
  (damage-census whole run 1,200 s). Every failure a TestTimeoutError, no assertion. The other six steps pass.
- Report and log brought to the soak's end; committed and pushed.
