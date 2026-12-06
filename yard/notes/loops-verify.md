# Loops: joined and checked (2026-12-05)

The goal (BRIEF 5.6): a gameplay loop that plays and measures the game with no browser, and a graphics loop that
draws states the gameplay loop recorded and never plays, each one command, fast enough to run after every change,
neither needing the other; `pnpm full` once at the end. This step joins the two builders' work on `yard-screen` and
checks it without trusting them. The log, with every command and number, is `loops-verify.notes.md`; the scratch
scripts it names are in the session scratchpad.

In short: the loops are joined and each holds what it should. `pnpm gfx` draws the frames `pnpm game:frames` records
and never steps the engine in Node; the gameplay loop never starts a browser, a client build or a client test; the
game is byte-for-byte the trunk's. Every one of ten deliberate breaks fails a loop, the five gameplay ones in the fast
tier in under 20 seconds and the five picture ones in `pnpm gfx` with the frame's id, after two gaps were closed. Two
targets are not met (an expert run a thread, 0.82 to 1.13 s against 0.8; a refit round, 38.8 min against 35), and one
separation rule does not hold: the client's unit tests, which `pnpm gfx` runs, play the game with the sim's bots
(gap 1). Fixed in this step, each with a check that fails without it: the frames pass no longer steps the engine,
`pnpm gfx` reports a failing frame even when a unit test fails too, a missing case picture fails the picture check, a
held clock's step always draws the rain (gfx:input failed 4 runs in 40), and the sim tools spread runs over every
worker (300 runs: 153 s on 3 threads, 66 s on 8, the same tables).

## 1. Joined

- `git merge yard-core2` had one conflict, `loops/README.md`, where both builders wrote a section; both kept (702068c1).
- `pnpm gfx` and `pnpm gfx:input` now draw `loops/frames.jsonl`, which `pnpm game:frames` records, and stop with "run
  `pnpm game:frames` first" when it is missing. The stand-in that played whole runs and encounters in Node when the
  file was missing (`gfx/fixture-frames.ts`'s first turns, played encounters, won and lost runs) is deleted, and so is
  `gfx/frames-ready.ts`. Beside the real file gfx draws the client's own curated states (`gfx/client-frames.ts`):
  the 17 reference states (three on staged games: geometry tests no real play reaches) and the 17 examples the specs
  loaded, kept under a hash of what decides them, so a run on an unchanged game builds nothing.
- Every frame loads: the first run on the real file drew 271 frames (237 real, 34 the client's), 478 pictures, and
  none failed to load. Every value of the vocabulary is present (27 cases, beats 1 to 4, the three tiers, the six
  choices, Drunk 0 to 5 and 10, hands 0 to 10, 0 to 9 enemies, the eight screens, days 1 to 12, leads 0 and 2 to 5,
  turn-start 142, tell 68, wave-in 45, dying 6), and no tag outside it.
- The real file showed 15 frames failing that no frame of the client's had reached. Each was read in its photograph
  and each is a drawing finding, not a check's mistake: waiting and tell figures and bystanders standing behind a
  fighter or under a chip row (the Water Tower, Sorkin, the Paddy Wagon, the Gray Homburg, the Ragman's Cart, the
  Shell Game, the coal cellar), the wine cellar with nine standing (the room's chips in a column, rows touching, marks
  at 13 to 18 px, the Drain's line in a column), the car barn's tell sentence over a fighter's chips (Dips on the
  Trolley), "Off at the car barn" as one block of five words, a hand of nine or ten past 30 words at rest (The Fix Is
  In's whole sentence under IN PLAY), and skin A's Fence prices at 1.00 to 1. No picture was changed: each is in
  `gfx/known.ts` with why, held to its frame id at any size, so the same problem on any other frame still fails.
- The sample drawn at 1280, 1024 and in skin A had keyed on the stand-in's id prefixes and shrank to 8 frames on the
  real file; it is now the client's own frames, each case's first turn and the first frame of each screen: 58 frames.
- The graphics side's asks of the gameplay side, settled:
  1. The file at `yard/loops/frames.jsonl`: done by the gameplay builder.
  2. Beyond turn starts: every state between actions of the first case, the wine cellar and Big Sal's office is now
     recorded (game:frames keeps one whole fight of each: 17 states over 3 turns, 7 over 3, 65 over 11); hands of 6,
     every pending choice kind, the elite's and the boss's relic choices, Drunk 3 and over, dying states and every
     Act 1 case's every beat (the School's after its cut among them) were already covered; rows of 7, 8 and 9 are
     covered where real play shows them (all three do); later turns of Ninth Street and Twelve Dollars are covered.
     Ten later-turn, tell and wave-in items real play never shows (a beat that always fills on its first turn, the
     Roofs' and the Cage's waves that come by a call) are listed by the report, not failed. The examples the specs
     loaded stay the client's own: they are scripted states the client's hooks build, named by `gfx/specific.ts`.
  3. Read both files: done (the real file and the client's own).
  4. Rule 154's heart tag against Bleeding: no longer a graphics question. The heart check now holds the drawn tag to
     the observation's Incoming; whether Incoming should count Bleeding is a rules question for the owner or the
     gameplay side (the tag counts hits, as rule 154 says; an end of turn with Bleeding takes more).

## 2. Timings

Each alone, nothing else of this project running, three runs in a row, the median first with the three and the
1-minute load before and after each (scratchpad `time/`). The machine had other projects' work on it throughout.

| What | Target | Measured | Met | What limits it |
|---|---|---|---|---|
| `pnpm game` | 90 s | 18.3 s (18.3, 18.1, 18.6; load 4.5 to 15.0) | yes | vitest's `game` project, 18 s of it: 139 files on 7 workers, each re-importing the module graph (the builder measured import at 41% of its CPU); `wiki:check` (4.7 s) and every `tsc` (under 1 s) run beside it |
| `pnpm game:soak` | 6 min | 69.3 s (70.5, 68.3, 69.3; load 10.6 to 16.6) | yes | the slow tests' step, bounded by its longest file, `leaf.soak` (about 70 s alone in the builder's per-file table); the census (30 s) beside it |
| `pnpm game:frames`, cold (`--force`) | about 1 min | 28.5 s (26.0, 28.5, 29.0; load 13.2 to 16.6) | yes | playing two rounds of real play (564 runs and encounters) on 8 workers, then taking the 237 states chosen |
| `pnpm game:frames`, warm | an unchanged game costs nothing | 0.4 s (0.4, 0.4, 0.4) | yes | hashing the engine, content and bots' sources |
| `pnpm gfx` | 300 frames in 6 min | 101.8 s for 271 frames and 478 pictures (180.6 with its frames pass under a load spike to 22.9, 100.9, 101.8; load 9.3 to 22.9) | yes (300 frames about 110 s) | the frames pass, 79.6 s: its four pages are busy throughout (317 worker-seconds), on the checks 35% (every legal spend staged on turn-start frames), the photographs 34% (Chromium's PNG encode at 1440 by 900), contrast 11%, loading 8%, settling 7%, the palette 5%; then the contact sheets, 11.1 s on one thread. The unit tests (14 s) and the build (3.5 s) run beside it |
| `pnpm gfx:input` | 4 min | 47.1 s (48.6, 47.1, 46.2; load 6.6 to 11.4), after the rain fix; 47.0 s before it, one run of three failing | yes | 69 tests on 4 Playwright workers, 44 s; the build 3 s |
| An expert run, one thread (`sim:runs --skill expert --workers 0`) | 0.8 s | 1.130 s on dev[0..20) (1.130, 1.127, 1.134; load 7.0 to 12.3), the trunk 1.642 on the same seeds; 0.821 s on dev[0..10) (0.836, 0.818, 0.821), the trunk 1.183 | no | the bot's search: 1.11 of the 1.13 s, 50 T2 searches a run at 22 ms each and 4,589 engine steps a search; the builder's next levers are state copies, `evaluate` and the end-of-turn spend's symbol lists |
| 300 expert runs, default workers | none set | 65.9 s (64.2, 67.3, 65.9; load 6.8 to 23.6) on 8 threads, after the task-size fix; 152.7 s (151.9, 154.0, 152.7) before it, on 3 | (none) | 8 workers at 1.52 to 1.61 s a run a thread against 1.13 alone: the shared machine's cores, about 72% efficient at 8 threads |
| One refit round (`sim:fit --runs 40 --rounds 1`, default workers), once | 35 min | 38.8 min (2,330 s; load 6.6 to 22.8, 11 to 14 most of it) | no | the 769 label jobs, 2,318 s: 25.4 worker-seconds a label (the trunk 38.4); each label about 20 rollouts (5.1 options by 4 samples), each a T2 playing the act out, at the 8-thread speed above. Its labels are byte-identical to the builder's round, the fitted table the same |
| An idle fight page in the test browser (Playwright's Chromium, new headless, GPU; `gfx/idle.ts`, 1440 by 900, 8 s) | close to nothing | live 0.06 cores (0.06 three times, 29 fps); frozen 0.02 (three times, 0 fps); the old headless shell 8.42 (7.76, 8.42, 8.43), which no loop uses | yes | a live page renders only when something moves: the idles, about 30 times a second at about 0.3 ms each on the GPU |

## 3. Separate

Watched with a process sampler (10 times a second, every process of this worktree and any Playwright browser) and an
import logger loaded into every Node process (`NODE_OPTIONS=--import`: each process's argv, every module it resolves
from `packages/sim` or `packages/client`), and, for `pnpm gfx`, a counter put in core's `step()` for the run and taken
out after (`git checkout --`).

- **`pnpm game`**: 168 Node processes; none loaded a client module; no browser, no Vite. The client appears only as
  the native `tsc -p packages/client`, the contract compile. `vitest list --project game`: 139 files, none under
  `packages/client`.
- **`pnpm game:soak`**: 112 Node processes; no client module, no browser, no Vite, no client compile; the soak
  project lists no client file.
- **`pnpm gfx`**:
  - The frames pass in Node (`gfx/run.ts`) steps the engine 0 times. Before this step it stepped every frame's save
    twice in Node (`checkOpts`: the heart tag's loss and the largest spend's landing), re-playing a truth the gameplay
    loop already holds (`protocol/test/truth`: properties' "the shown intents and Incoming are what the enemy turn
    does", landing's spends over random encounters). The heart check now holds the drawn tag to the observation's
    Incoming, and the ghost check holds the band to the session's own plan (core's `endTurnPlan`, which forecasts and
    never steps); the two checks found nothing on 271 frames either way.
  - The client's own frames, built cold, step 312 times (their recipes, not frames); warm, they are not built.
  - In the pages, the engine steps once on each board frame where Rest is legal (3 frames, every size): `Board.tsx`
    asks `session.previewRest()`, which steps Rest on a copy to show what it heals, as a player's page does. The
    observation does not carry what Rest heals. Not changed here: it is a contract change (gap 2).
  - **A sim runs inside `pnpm gfx`: the client's unit tests.** 11 of its test files import `@yard/sim` (`SearchBot`,
    `randomPolicy`, `publicModel`, `rand`) to play encounters and whole runs through the client's Session, about
    20,000 engine steps a run of the suite (gap 1). No other gfx process loaded a sim module.
- **Both loops at once**: `pnpm game` and `pnpm gfx` started together: game 24.6 s (alone 18.3), gfx 103.9 s
  (alone 101.8; its unit tests 19.0 s against 14). `pnpm game:soak` and `pnpm gfx` together: soak 81.5 s (alone
  69.3), gfx 109.1 s (frames pass 85.9 s against 79.6; unit tests 23.3 s). All four green; load 6.7 to 17.2. The
  gameplay side slows by a fifth to a third and gfx by 2 to 7%; they share no file but the frame file, which gfx only
  reads, and port 4831 is gfx's alone.

## 4. Nothing about the game changed

- The trace gate (101 items: every named skill's 6 Regular and 2 Hard runs and 12 sampled encounters, and the
  STAND-IN bench; each item a digest of every action key, every search's numbers, every event, the final state, and the
  run's row and stats) re-recorded at the trunk (eabddff2, which is 64b1f219 plus the gate only, checked by `git diff
  --stat`) and at HEAD, each in a clean `git archive` copy: byte-identical, and identical to the recorded
  `digest.txt` (sha256 c0e9ea75...). The gate's code is the same at both commits.
- The wiki built at the trunk and at HEAD (346 files: every card, relic, enemy, case, rule and example page):
  `diff -r` is empty. `wiki:check` at both: 342 pages, rule coverage 167 of 185, 15,887 links, every example passing.
- `git diff 64b1f219 HEAD` over core, mechanics, content-noir, protocol, wiki, players and `docs/yard`: content-noir's
  sources, protocol, wiki and the docs did not change. core (intents, triggers, query, rng, symbols) and mechanics
  (place, progress, steps) changed for speed only, each read against what it replaced: a fast path that returns what
  the long path would (no swap in force; no relic or Habit for a wild symbol, the only two sources of passives; no
  enemy defeated; an empty stack), a memo of a pure function (the content hash; a placement plan keyed on everything
  the search reads, goals by identity), a loop for a `flatMap`, and a stable insertion sort on a rank table that is
  SYMBOLS' order with wilds last. content-noir's `test/incoming.ts` memoizes a test helper; players gained a soak test.
- The client changed how often the stage renders and added a frozen mode behind `?hooks&frozen`; a player's page
  draws what it drew (its idles stepped to a quarter pixel). No word or picture.

## 5. Each loop catches what it should

| Break | What | Caught by | Seconds | What failed |
|---|---|---|---|---|
| Gameplay: a card's number | Jab deals 7, not 6 | `pnpm game` (fast tier) | 17.7 | 26 tests in 13 files; wiki:check (6 examples) |
| Gameplay: a rule's order | an enemy's Block removed after it acts, not before | `pnpm game` | 18.0 | 7 tests (rules 51-53's order, rule 72, Block gained by its own intent, 4 pattern texts) |
| Gameplay: a case's step | the wine cellar's door asks 3 keys | `pnpm game` | 18.9 | 12 tests (section 7's replay and lines A, A2, C); wiki:check |
| Gameplay: an enemy's intent | the Pickpocket's cycle reversed | `pnpm game` | 19.3 | 37 tests (every case's stated incoming range and note); wiki:check |
| Gameplay: a protocol field renamed | Incoming's `afterBlock` renamed in core, protocol and sim, not the client | `pnpm game`, the contract step | 0.7 (`tsc packages/client`); the loop exits at 19.8 | the client's compile (src, gfx, e2e); tsconfig.test.json; 16 tests |
| Picture: a chip moved onto a number | the intent chip rows 370 px down, onto the plates | `pnpm gfx` frames pass | 119 (loop) | 392 of 478 pictures with frame ids: rows ("chips stand below the top of its head", "the chips of 1 touches plate 1"), faces |
| Picture: a word limit passed | the run bar's ACT 1 gains "OF A LONG COLD NIGHT" | `pnpm gfx` frames pass | 119 | 424 pictures: words (a block of 6 words; 32 at rest) |
| Picture: a pose facing the wrong way | Augie takes his left pose on right-facing steps | `pnpm gfx`: unit tests and frames pass | 13.3 (facing.test); 110 (frames) | facing.test 2; 394 pictures: figures ("Augie stands in look; his step's pose is look.left") |
| Picture: a missing picture | the art without the wine cellar's picture | `pnpm gfx` frames pass, after a fix | about 110 | 14 wine cellar frames: picture ("the art has no picture bg/case/wine_cellar, which the stage names") |
| Picture: a tail through a chip | the line's placement rewards a tail across a chip | `pnpm gfx`: unit tests and frames pass | 13 (line-tail.test); about 110 (frames) | line-tail.test 2; 5 frames: staged ("the line's tail crosses the chips of 1", "the arrival big_sal", "the tell") |

Every gameplay break was caught by the fast tier in under 20 seconds; none needed the soak. Two gaps were found and
closed:

- `pnpm gfx` ran its steps one after another and stopped at the first failure, so a unit test that caught a break
  (the pose, the tail) hid the frames' ids. It now runs the unit tests beside the build, the frames pass and the drawn
  suite, every part to its end, and reports each.
- A missing case picture was caught only by luck: the stage drew a stand-in under the same key, the picture check let
  any act picture or stand-in pass, and only the figures' feet, a few pixels off on the other picture, failed. The
  picture check now fails when a build with real case pictures lacks the one the stage names.

Not catchable by either loop: an art file painted facing the wrong way (the stage draws it as named, and no check reads
which way a picture faces). It is in the list for `full` and the art review below.

## 6. What `full` must cover, once, at the end

Each needs a game played through the page, so neither loop can hold it; `pnpm full` (`pnpm client:e2e`, the specs left
in `packages/client/e2e/`) runs them once, before a review stop. It was not run in this step.

- A whole Act 1 run, won and lost, clicked through the real controls with the page's observation equal to a Node copy
  after every action, and every executable example clicked (`act1.spec.ts`): the joint between the client's session
  and the engine on every action. The loops test the two sides of the frame file, not the joint.
- The cue census over played encounters (`act1.spec.ts`): which of SPEC §8.5's cues play in motion.
- Sound following a played run, and a loss's cut to Room 9's room tone (`audio.spec.ts`): heard on transitions.
- A lost run's account: Room 9, then the summary, and the title's profile count after it (`run-screens.spec.ts`,
  `screens.spec.ts`): the client's own history, written as a run is played, which a save does not carry.
- SPEC §15's acceptance list as one document (`acceptance.spec.ts`), its lines reached by playing a seeded run.
- Motion in real time as a player sees it: the idles, the rain and the cuts at the screen's rate (the loops hold the
  clock and step it), and the live page's cost in a player's browser.
- What only a look can judge: a picture painted facing the wrong way, art that reads badly, and the findings in
  `gfx/known.ts` (the graphics builder's 10 and this step's on 15 real-play frames, the owner's or the maintainer's to
  rule on).

## 7. loops/README.md

Read as a builder new to the project, it was not enough to work in one loop alone: it did not say how to start (where
to run, `YARD_ART_OUT`, Playwright's Chromium, that `pnpm game:frames` must run before the graphics loop), what a frame
id means or how to see the run behind a frame, what the gameplay side does when a contract change breaks the client's
compile, that a real-play frame's id moves when the game changes (which matters to `known.ts` and `specific.ts`), or
what neither loop covers; and two paragraphs were stale (the client's stand-in frames, and Node working out from the
save "what a check needs the engine for"). It is rewritten with each of those, and `yard/README.md`'s commands list
`game:frames`, `gfx`, `gfx:input` and `full`.

## Gaps left

1. **The client's unit tests play the game with the sim's bots, inside `pnpm gfx`.** `test/shared/runs.ts` and
   `store-runs.ts` drive whole runs through the client's Session with `SearchBot` or `randomPolicy`; truth, band,
   stage, preview, preview-beats, save, undo, guided and account tests build on them (11 files, about 20,000 engine
   steps). They test the client's session over played runs (save and resume, undo, the journal, the account), which is
   the joint `full` covers in the browser. Two ways, the maintainer's call: the tests that only need states (truth,
   band, stage, preview, preview-beats) read them from `loops/frames.jsonl` instead of playing; the ones whose question
   is the session across many actions (save, undo, guided, account) move to `full` or stay as the client's own fast
   tier with their sim use named in `loops/README.md`. Not changed in this step. They run beside the frames pass now,
   12 to 14 s, off the loop's critical path.
2. **Rest's preview steps the engine in the page.** One step on each board frame with Rest legal. The fix is a
   contract change (the board's view says what Rest heals), the gameplay side's to make.
3. **The expert run a thread misses its 0.8 s target**, and the number depends on the seeds: 0.82 s on dev[0..10),
   1.13 s on dev[0..20), each 1.44x the trunk on the same seeds. A refit round misses its 35 minutes by about 4
   (38.8 min at load 11 to 14): the rollouts, at the 8-thread speed. Fewer samples a label would trade label quality,
   which needs the 300-paired-seed check the gameplay builder named; not done.
4. **A picture painted facing the wrong way** is caught by no loop (no check reads which way a picture faces): `full`
   and the art review.
5. **The drawing findings in `gfx/known.ts`**: the graphics builder's 10 and this step's, on 15 real-play frames. Each
   is the owner's or the maintainer's to rule on. They are held to frame ids, which move when the game changes; after
   a gameplay change a finding can show as "not seen" while its state stands on another frame.
6. **Ten coverage items real play never shows** (later turns of beats that always fill on their first; the Roofs' and
   the Cage's waves come by a call, with no tell). game:frames lists them and does not fail.
7. **`pnpm full` was not run** in this step, as the task says; its specs replay seeds that the retuning may have
   moved (notes/loops-trunk.notes.md) and may need finding again when it runs.

## Commits

On `yard-screen`, after the graphics builder's 94d7d6df:

- 702068c1 the merge of yard-core2 (the gameplay loop).
- db042b60 the loops joined: gfx draws the recorded frames and the client's own, never the stand-in; the frames pass
  steps no engine; game:frames records three whole fights; real play's findings in `gfx/known.ts`.
- d687a5b6 `pnpm gfx` runs every part to its end; the picture check catches a missing case picture.
- 1c900f2d loops/README.md for a newcomer; yard/README.md's commands; `YARD_FRAMES` in the frames pass.
- 54ab6ed7 the held clock's rain; the sim tools' default task size, with `packages/sim/test/task-size.test.ts`.
- this report.

Green at 54ab6ed7 (code unchanged since): `pnpm game` (24.6 s beside gfx), `pnpm game:soak` with the trace gate
(81.5 s beside gfx), `pnpm gfx` (103.9 and 109.1 s, 271 frames, none failing), `pnpm gfx:input` (three runs, 69 passed
each). The three-run timings of game, soak, game:frames and gfx above were taken at 1c900f2d, which 54ab6ed7 changes
only in the sim's task size and the stage's frame cap on a held clock (a frozen page returns before it).
