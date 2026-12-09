# Harness HC, the loops

2026-12-08. Branch `yard-hc`. Running notes: `harness-HC-loops.notes.md`. This unit closes asks 6 and 7 of the stage
texts' referee (`stage-texts-referee.md`), and the two loop faults the last harness unit's check left open.

## What changed

**`pnpm full` plays a game the shell draws.** It builds the game, then runs `loops/whole.ts`: the whole game from the
title to an ending, every action made by the game's own gesture (its gesture table, read through
`__yard.gesture`), on each difficulty at 1440x900 and 1024x768. The sim's expert chooses the actions (`--skill expert`:
T2's turn search with the fitted run policy), so a run plays to win and reaches the last act. The expert is told the
page's state through a headless copy of the game's engine, loaded in Node from the game's own client module. The copy
takes every action the page takes, and the test holds the two equal. The expert reads the pack's state inside the copy
by its observation and a public model, as the sim's players do, so it knows no more than the page shows. After every
action the test compares four things: the page's observation and the copy's, the legal actions on each side, every
number the page marks against the engine's value, and whether the page's run moved. It stops at the first difference
and prints the action and both values. The page records the run with the shell's own recorder. The test takes what the
page sends to its run log and replays it through the engine to the copy's final state hash. Three planted faults must
each be caught. The record is `loops/.cache/<id>/full/record.json`.

**A gate check reads it.** `screen.recording-replays` (a gate at J1 and F6) holds B5.13-record, which was pending on
it. It fails on a missing difficulty or size, a run that did not reach an ending in the last act, a divergence, a
record that does not replay to the run's hash, a plant the test did not catch, or a record of another build. Its plants
(`screen.whole-diverged`, `screen.whole-replay-off`, `screen.whole-blind`) are made on a real record of the bench.

**An engine whose keys are not its pack's names how to make them.** `Engine.pack` (`packages/shell/src/engine.ts`
`PackBridge`) gives the pack's state inside the engine's and the keys that make a turn of the pack's actions. The
bench fills it: it places each card the pack plays where the card fits, then fires. The template needs none, and its
comment tells a game's T7 when to add one.

**The shell's hooks.** `observation()` and `revision()` are new. Under `?hooks=1`, `&record=1` keeps the recorder and
`&seed=N` seeds a run. `packages/shell/gfx/drive.ts` holds the gesture driver that the play spec and the whole-game test
share. The play spec in `pnpm gfx:input` stays the short one.

**`pnpm game` runs the game's wiki check.** For a game whose manifest names a wiki, `pnpm game` runs
`pnpm wiki:check --game <id>`. That check builds the wiki in memory from the game's wiki module and runs every check of
the build: every keyword linked, every number on a page equal to the game's data, every rule's text equal to the bible's,
every link to a page that exists. A game with no wiki lists the step as not run. The wiki's check, build and manual
take a game: the manifest's `wiki` module exports `wikiGame` (`packages/wiki/src/build.ts` `WikiGame`: the source, the
rules data, its bible or none, the rules without an example, the coverage floor). The first game's is
`packages/wiki/src/game.ts`.

**The frames record has a budget of its own.** In `pnpm gfx` and `pnpm gfx:input` the first game's frames record runs
first, under 40 minutes of its own (`YARD_FRAMES_BUDGET_S`). Its time is noted as the loop's waiting, which a stage's
end does not count against the loop's budget. Each round of play is kept as it ends, so a stopped record resumes at the
next round. A record stopped at its own budget leaves the loop to run every step but those that read the frames. Those
steps are listed as not run, and the loop does not fail for them.

**The audio step is named and left.** The cause is in the frozen client folder. The one-line fix is in
`yard/packages/client/tools/audio/music.ts`, line 465 in `main`: `  if (changed) {` becomes
`  if (changed && !ensure) {`. A build then restores only the beds git ignores, and only `pnpm client:music` writes
`src/audio/manifest.gen.ts` and `public/audio/CREDITS.md`. The loop keeps putting the two files back until then
(`loops/client.ts` `buildRewrites` says so).

## What a join stage runs now, step by step

J1's row (harness/graph.ts): lanes every lane; work `job`, then `look-fix`; gate "every loop green at one trunk head;
pnpm full; the intro's first-look read; no process left".

1. **The job** (`pnpm yard job J1 --game <id>`, `harness/jobs/J1.job.ts`, the runner builder's), at one head, each step
   once and in order: the head's commit; `pnpm game --game <id>` (now with the game's wiki check when it names a wiki);
   `pnpm gfx --game <id>`; `pnpm gfx:input --game <id>`; `pnpm client:build --game <id>`; `pnpm full --game <id>`; the
   head's commit again, so the result says whether every step ran at one commit. Beside them, each variant is loaded and
   played by random runs to their end. Two parts of DESIGN's row are refused by name: the art top-up and the model pilot
   in the browser.
2. **`pnpm full --game <id>`** inside the job, for a game the shell draws:
   - The game's build (`packages/shell/bin/build.ts`). A failed build stops here.
   - In Node: the game's client module (through vite, as the build loads it), its pack, and the sim's expert.
   - Each difficulty's seed: the first of 40 whose run, played by the copy alone, reaches the last act and ends, a won
     run first.
   - One browser. For Regular and Hard, at 1440x900 and at 1024x768: a fresh page with `?hooks=1&record=1&seed=N`; the
     title's NEW RUN, the difficulty, START; then the expert's actions by their gestures, each checked as above, to an
     ending; then the page's record replayed to the copy's final hash.
   - Three planted runs at Regular, 1440x900: a view that shows one more than the engine's number, a fight's control
     that moves the game on that takes no press, and a recorder that leaves out action 3. Each must be caught.
   - The record written to `loops/.cache/<id>/full/record.json`. Any fault exits 1.
   - For the first game, `pnpm full` runs its own e2e as before (the client's slow tests, then `pnpm client:e2e`).
3. **The look-fix rounds**: the lookers read the screens, including the intro's first look, and the fixer mends.
4. **The gate** (`pnpm yard check --stage J1 --game <id>`): `screen.recording-replays` on the record `pnpm full` wrote
   at the job's head, the screen checks (clipping, pending choice, covered, words at rest, words at rest on a fight,
   glyphs, the resize sweep, the first look), the audio report and art coverage. The gate's words "every loop green at
   one trunk head" and "no process left" are read from the job's result.
5. **The stage's end** (`yard stage end`): the trunk merged into the lane, then each lane's loop at the merged head
   under its budget. `pnpm game --game <id>` runs with the wiki check. For a game with a client, `pnpm gfx --game <id>`
   runs too. For the first game, `pnpm gfx` records the frames first under their own budget. Their time is not counted
   against the loop's budget, and a record stopped at its own budget resumes on the next loop and fails nothing. `pnpm
   full` is not run here. It runs once in the job.

F6 runs the same `pnpm full` in its own job, and the same check at its gate.

## Proved

| What | Result |
|---|---|
| `pnpm full --game stub` (build, then the test, at the head after the trunk merge) | green in 85.2 s: four runs (Regular 76 actions, 65 by click and 11 by drag; Hard 87), each won in act 1 of 1, in step, its record replayed to its hash; plants caught: view-number at the start (gold shown 100, the engine 99), refused-action at action 4 (`endTurn:`), dropped-action refused at action 10 |
| `pnpm full --game bench` (the same) | green in 167.6 s: four runs (Regular 96 actions, 62 by drag and 34 by click; Hard 108), each won, in step, replayed; plants caught: view-number at the start, refused-action at action 4 (fire), dropped-action refused at action 11 (`takeCard:scaffold_brace is not legal there`) |
| `yard check --check screen.recording-replays` on each real record, the build under the root | pass, 4 examined, on both |
| `pnpm game --workers 2` on the first game | ok in 1318 s wall: the fast tests (3607 passed) waited about 16 minutes for the worker lock (load 139 to 154 on 16 cores) and ran 327 s; the wiki check 30 s; harness tests 148 |
| The frames record's resume, on the real script | a round kept in its folder made the next start resume after it; a whole round could not be played here, the lock being full (notes, item 3) |
| `pnpm gfx --game stub`, `--game bench` (2 pages) | green in 18.4 s and 17.4 s |
| `pnpm gfx:input --game stub`, `--game bench` | green in 232 s and 242 s; the play spec on the shared driver |
| `pnpm typecheck` | clean |
| The loops' own tests | 6 files green, among them the player (6), the rounds (3), the record's own budget (3), the wiki step |
| The shell's unit tests | 33 files, 214 tests green |
| The screen checks' tests | 68 green, `whole.test.ts` and the registry's list among them |
| The wiki's tests | 11 files green, `game-wiki.test.ts` among them |
| `yard ledger check` | ok, B5.13-record held by `screen.recording-replays` |

## For the other builders

- `harness/stages/J1.md` and `F6.md` still say `pnpm full` refuses a game the shell draws and that the play spec
  stands in. It now plays the whole game, and `screen.recording-replays` is in both gates.
- `harness/run/lanes.ts` line 182 says the words lane's wiki checks are `packages/wiki/test/build.test.ts`. They are now
  the `wiki check` step of `pnpm game --game <id>`, for the game's own wiki.
- W1's first unit now writes the game's wiki module, which exports `wikiGame`, and the game's rules data in the
  RuleBook form. `bible` is null when the data is its own source. The check and the loop take the module from there.
  The pages' own words still name the first game in places (the glossary's title rule, the manual's Act 1). Those are
  the generator's.
