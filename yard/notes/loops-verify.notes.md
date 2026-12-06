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
- 16:05-16:18 joined:
  - gfx draws loops/frames.jsonl (required: gfx, gfx:input and run.ts stop with "run `pnpm game:frames` first") and
    the client's own frames (gfx/client-frames.ts, was fixture-frames.ts): the 17 reference states (three on staged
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
- 16:20 nothing about the game changed (scratchpad gate/ = `git archive eabddff2` = trunk 64b1f219 + the gate only,
  checked by `git diff --stat 64b1f219 eabddff2`: trace.ts, bin/trace.ts, index.ts, jobs.ts, digest.txt; the gate's
  code identical at eabddff2 and HEAD):
  - the gate re-recorded at the trunk (`trace.ts --write`, 14.0 s on 15 workers) = the recorded digest.txt, and
    re-recorded at HEAD (scratchpad head/ = `git archive HEAD`, 9.5 s on 8 workers) = the trunk's: sha256 c0e9ea75...
    all three, byte for byte. `node packages/sim/bin/trace.ts` in the worktree: 101 items, 0 differ.
  - The digest covers every action key, every search's numbers, every event, the final state and the run's row and
    stats (timings left out): read in trace.ts.
  - The wiki built at the trunk and at HEAD (`wiki/bin/build.ts --out`): 346 files, `diff -r` empty (every card,
    relic, enemy, case, rule and example's text). `wiki:check` at both: 342 pages, coverage 167 of 185, 15,887 links.
  - `git diff 64b1f219 HEAD` over core, mechanics, content-noir, protocol, wiki, players and docs/yard: core
    (intents, triggers, query, rng, symbols) and mechanics (place, progress, steps) are performance changes only, each
    read: effectiveAction returns the pick when no swap exists (the list would be empty); wildSymbols skips the scan
    with no relic and no Habit (forEachPassive reads only those two); progressSteps and checkVictory read beats in
    place; contentHash memoized per content object; inSymbolOrder an insertion sort on a rank table equal to SYMBOLS'
    order, wilds last (stable, as the sort was); the placement plan cache keys on everything searchPlacement reads
    (steps' key, filled, placed, symbol goal by identity; the optional step when first; the bag; Defeat keys; hold);
    defeatDoneKeys returns none with no enemy defeated; isolated with an empty stack. content-noir/src, protocol,
    wiki, docs/yard: no change. content-noir/test/incoming.ts memoizes fastPace (a test helper). players: one soak test.
  - The client (graphics side) changed how often the stage renders and added a frozen mode behind ?hooks&frozen; a
    player's page draws what it drew, its idles stepped to a quarter pixel (rig.ts, app.ts). No word or picture.
- 16:23-16:30 separate (scratchpad sep/: watch.sh polls `ps` 10 times a second for this worktree's processes and any
  Playwright browser; imports.mjs, loaded into every Node process by NODE_OPTIONS=--import, logs each process's argv,
  every module it resolves from packages/sim or packages/client, and, with a temporary counter in core step(),
  every engine step with its process):
  - `pnpm game` (18.2 s): 168 Node processes, none loaded a packages/client module; no browser, no vite; the client
    only as the native `tsc -p packages/client` (the contract). `vitest list --project game`: 139 files, 0 under
    packages/client.
  - `pnpm game:soak` (81.0 s, load 9-10): 112 Node processes, no client module, no browser, no vite, no client tsc;
    `vitest list --project soak`: 0 client files.
  - `pnpm gfx` with step counted (temporary edit of core step.ts and run.ts, reverted with `git checkout --`):
    - the frames pass's Node process (run.ts): 0 steps. The client's own frames built cold: 312 steps (recipes, not
      frames); warm (hash unchanged): not built, 0.
    - the pages: 1 step on each board frame with Rest legal (run/expert/regular/1056003/34 and /70,
      ex/a-full-board@start at every size): Board.tsx asks session.previewRest(), which steps the engine's Rest on a
      copy to draw what Rest heals (a player's page does the same). The observation carries no Rest heal. Not
      fixed: a contract change (BoardView would carry it); listed for the gameplay side.
    - the client's unit tests (vitest, 55 files): about 20,000 steps, and 11 test files import @yard/sim (SearchBot,
      randomPolicy, publicModel, rand) to play encounters and whole runs through the client's Session
      (test/shared/runs.ts, store-runs.ts; truth, band, stage, preview, preview-beats, save, undo, guided, account).
      So a sim does run inside `pnpm gfx`: the check fails there. The import logger saw no sim module in any other
      gfx process (it cannot see inside vitest's module runner; the grep can).
- 16:30-16:50 breaks (each applied, the loop run, the file restored with `git checkout --`; logs in scratchpad breaks/):
  - gameplay, all five caught by `pnpm game` (the fast tier), none needed the soak:
    1. Jab's damage 6 -> 7 (content-noir cards/starter.ts): 26 tests in 13 files and wiki:check (6 examples fail);
       17.7 s.
    2. a rule's order: an enemy's Block removed after it acts, not before (core enemy-turn.ts): 7 tests ("rules 51, 52,
       53 (order)", "rule 72", "Block gained by its own intent survives into your turn", 4 enemy pattern texts); 18.0 s.
    3. a case's step: the wine cellar's locked door asks 3 keys, not 2: 12 tests (part 1 section 7's replay, lines A,
       A2, C) and wiki:check; 18.9 s.
    4. an enemy's intent: the Pickpocket's cycle Duck Away, Jostle -> Jostle, Duck Away: 37 tests (every case's
       stated incoming range and note) and wiki:check; 19.3 s.
    5. a protocol field renamed: Incoming's afterBlock -> pastBlock in core, protocol and sim (the gameplay side's own
       uses), not the client: `tsc packages/client (the contract)` fails in 0.7 s (client src, gfx, e2e), with
       tsconfig.test.json's tsc and 16 tests; pnpm game exits at 19.8 s.
  - picture, all five fail the frames pass with frame ids:
    1. a chip moved onto a number (IntentChips row 370 px lower, onto the plates): 392 of 478 pictures, rows ("chips
       stand below the top of its head", "the chips of 1 touches plate 1") and faces; 119 s.
    2. a word limit passed (the run bar's ACT 1 + "OF A LONG COLD NIGHT"): 424 pictures, words (a block of 6 words;
       32 words at rest); 119 s.
    3. a pose facing the wrong way (drawnPose takes the left pose on right-facing steps): client unit tests
       (facing.test, 2) stopped `pnpm gfx` at 13 s before the frames pass, so no frame id; the frames pass alone: 394
       pictures, figures ("Augie stands in look; his step's pose is look.left"). Fixed the loop: `pnpm gfx` now runs
       the unit tests beside build, frames and drawn, every part to its end: the same break then reports the unit test
       at 13.3 s and the frames' ids, 110 s in all.
    4. a missing picture (the art copied without bg.case.wine_cellar.webp, YARD_ART_OUT at the copy): caught only by
       luck, figures' feet off the line on the 14 wine cellar frames (the stage drew a drawn stand-in under the same
       key; the picture check let any act picture or stand-in pass). Closed: the picture check fails when a build
       with real case pictures lacks the one the stage names ("the art has no picture bg/case/wine_cellar, which the
       stage names"); green on the full art (271 frames).
    5. a tail through a chip (LineBubble's placement rewards a tail that crosses a chip): client unit tests
       (line-tail.test, 2) at 13 s; the frames pass alone: 5 frames, staged ("the line's tail crosses the chips of
       1", "the arrival big_sal", "the tell").
  - Not breakable in a loop: an art file painted facing the wrong way (the stage draws it as named; no check reads a
    picture's direction). A look's job, listed for `full` and the art review.
- 16:55 loops/README.md read as a newcomer: it lacked how to start (where to run, the art's YARD_ART_OUT, Playwright's
  Chromium, game:frames before gfx), what a frame id means and how to see the run behind it, what the gameplay side
  does when a contract change breaks the client's compile, that a real-play frame's id moves when the game changes
  (specific.ts and known.ts), and what neither loop covers; two paragraphs were stale (the client's stand-in frames;
  "Node works out from the save what a check needs the engine for"). Rewritten. yard/README.md's commands name every
  loop command; packages/client/README.md no longer names the deleted `pnpm test`. run.ts reads YARD_FRAMES as
  gfx:input does.
- 17:00-17:27 timings, alone (scratchpad time/run.sh; three runs each, sequential; load = 1-minute average before
  and after; outputs in time/): game 18.3, 18.1, 18.6 (load 4.5-15.0); soak 70.5, 68.3, 69.3 (10.6-16.6);
  game:frames cold (--force) 26.0, 28.5, 29.0 (13.2-16.6); warm 0.4 x3; gfx 180.6 (frames pass 145.5 under a load
  spike to 22.9), 100.9, 101.8 (9.3-22.9); gfx:input 47.0, 47.0 (1 failed), 46.7 (9.0-12.3); expert a thread
  (`sim:runs --skill expert --runs 20 --workers 0`) 1.130, 1.127, 1.134 s a run; 300 expert runs 151.9, 154.0, 152.7
  (5.6-7.0); idle fight page (gfx/idle.ts v2-first-turn 1440x900, 8 s): new headless Chromium live 0.06 cores x3 at 29
  fps, frozen 0.02 x3, the old headless shell 7.76, 8.42, 8.43.
- gfx:input's one failure: "the rain falls, and stands still under reduced motion": a step of 300 ms on the held
  clock left the rain where it was. Cause: stage/app.ts caps frames only idles or rain move at 60 a second against
  wall time (performance.now()), so a held clock's step within 16 ms of the last render drew nothing. Fixed at the
  cause: the cap holds only on a live clock. `--repeat-each 40` on that test: 4 of 40 failed before, 40 of 40 pass
  after. A player's page (live clock) is unchanged; the frames pass's frozen page returns before the cap.
- 300 expert runs used 3 threads, not the default 8: sim:runs cut the seeds into tasks of 100, so 300 runs were 3
  tasks. Same 300 runs at --task-size 10: 65.9 s on 8 threads, every table identical (diff of the output without its
  cost, wall and progress lines: 238 lines, none differ). Fixed: the default task size is about four tasks a worker,
  at most 100 (cli.ts defaultTaskSize); packages/sim/test/task-size.test.ts holds it (fails on the fixed 100).
- The expert a thread on the same seeds at the trunk (scratchpad gate/, `sim-runs.ts --skill expert --workers 0`):
  dev[0..20) 1.653, 1.642, 1.641 s (HEAD 1.130: 1.45x); dev[0..10) 1.192, 1.183, 1.180 s (HEAD 0.836, 0.818, 0.821:
  1.44x). The 0.8 s target depends on the seeds: met on neither set, 0.82 s on the ten the builder used.
- 17:31-18:10 one refit round alone (`pnpm sim:fit --runs 40 --rounds 1 --dir <scratch> --write <scratch>/table.json`,
  default 8 workers): 2,330 s = 38.8 min, load 6.6 to 22.8 (11 to 14 most of it). Census 11 s, decisions 11 s, 769
  label jobs (729 labels) 2,318 s. Its 769 label files are byte-identical to the gameplay builder's 8-worker round
  (scratchpad fit-round-8, made before this step's task-size change), the fitted weights and rates the same (the
  table's "made" date differs). 25.4 worker-seconds a label (the trunk's 38.4 on 4 workers; the builder's 20 at
  load <= 31).
- 18:11-18:24 second batch (scratchpad time/run2.sh): 300 expert runs at the new default task size 64.2, 67.3, 65.9 s
  on 8 threads (load 6.8-23.6), tables identical to the 3-thread run's; gfx:input after the rain fix 48.6, 47.1, 46.2
  s, all green; `pnpm game` with `pnpm gfx`: 24.6 and 103.9 s, both green; `pnpm game:soak` with `pnpm gfx`: 81.5 and
  109.1 s, both green (load 6.7-17.2).
- 18:25 report written: notes/loops-verify.md.
