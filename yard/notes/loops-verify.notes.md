# Loops step 3: join and verify (notes)

Task: merge yard-core2 (gameplay loop) into yard-screen (graphics loop); check both loops without trusting their
builders: joined, timed, separate, nothing about the game changed, each loop catches what it should, what `full` must
cover, loops/README.md for a newcomer. Report: yard/notes/loops-verify.md.

## Log
- 2026-12-05 15:57: started at 94d7d6df on `yard-screen` (load 6.6). yard-core2 at 22598b5c. Trunk 64b1f219.
- 15:59 `git merge yard-core2`: one conflict, loops/README.md (both sides wrote a section); kept both. typecheck 0.
  Committed 702068c1.
- 16:01 `pnpm game:frames --force`: 155 frames, 336 of 346 items, 26.9 s (load 5 -> 12).
- 16:02 first `pnpm gfx` on the real file (YARD_ART_OUT = B-frozen-1205c): 155 frames, 179 pictures, 15 failing, exit 1.
  Found on reading the loop:
  - gfx/run.ts checkOpts calls core `step` on every frame's save in Node (the heart tag's loss, the largest spend's
    landing): the graphics loop re-plays the gameplay truth that protocol/test/truth (forecast, properties, landing)
    already holds over random encounters. To fix: hold the drawing to the observation and the page's own plan.
  - With the real file the sample (1280, 1024, skin A) shrinks to 8 frames: sampled() keys on the stand-in's id
    prefixes (ref/, first/, ex/).
  - The stand-in (gfx/fixture-frames.ts) plays whole runs and encounters in Node (step); it is still the fallback when
    loops/frames.jsonl is missing.
- 16:05-16:40 joined:
  - gfx draws loops/frames.jsonl (required: gfx, gfx:input and run.ts stop with "run `pnpm game:frames` first") and
    the client's own frames (gfx/client-frames.ts, was fixture-frames.ts): the 17+11 reference states (three on staged
    games) and the 17 examples the specs loaded, 34 frames, kept under a hash of what decides them, so a warm gfx run
    steps nothing. The stand-in's first/*, play/*, run-won and run-lost (whole runs played in Node) are deleted;
    gfx/frames-ready.ts deleted.
  - run.ts: checkOpts no longer steps the engine. The heart check holds the drawn tag to the observation's
    incoming.afterBlock; the ghost check stages the largest legal spend and holds the band to the session's own plan
    (endTurnPlan.landing). That the observation and the plan are what the engine does is protocol/test/truth's
    (properties.test "the shown intents and Incoming...", landing.test), in `pnpm game`.
  - sampled(): the client's own frames, each case's first turn (turn-start + beat:1, else its first frame), the
    first of each screen: 58 frames get the 1280, 1024 and skin A pictures (was 8 on the real file).
  - game:frames (ask 2): every state of one whole fight of the first case (17 states, 3 turns), the wine cellar (7, 3)
    and Big Sal's office (65, 11): the first fight in play order of three turns or more, else the longest. 237 frames.
  - gfx on the joined files: 271 frames, 478 pictures, 15 frames failing at first, every one a drawing finding on a
    state real play reached and no frame of the client's showed (waiting and tell figures and bystanders behind
    fighters or under chip rows, rows of nine, a hand of nine or ten over 30 words, skin A's Fence prices). Each read
    in its photograph; each added to gfx/known.ts held to its frame id (any size), so the same problem elsewhere
    still fails. No picture changed.
  - Every vocabulary value present across the two files (cases 27, beats 1-4, tiers, 6 choices, drunk 0-5 and 10,
    hand 0-10, enemies 0-9, 8 screens, day 1-12, leads 0 and 2-5, turn-start 142, tell 68, wave-in 45, dying 6); no tag
    outside it.
  - `pnpm gfx` green: 112.7 s (frames 92.2: 271 frames, 478 pictures). `pnpm gfx:input` green: 69 passed, 47.7 s.
