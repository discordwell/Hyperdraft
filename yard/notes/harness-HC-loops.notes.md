# Harness unit HC, the loops: running notes

Appended as I go. Continue from here if this file exists.

## 2026-12-08, start

- Read worker.md, poteto-mode SKILL.md, stage-texts-referee.md (asks 6, 7 are mine), stage-texts.notes.md.
- My four items: (1) the whole-game browser test for a shell game, (2) the wiki in pnpm game, (3) the first game's
  frames record before the timed loop, (4) the client build's audio step rewriting two tracked files.

## Findings before building (2026-12-08)

- The expert (`--skill expert`, T2) wins the stub on seeds 1 to 6, Regular and Hard, in 58 to 87 actions, 0.15 s a
  run headless; it only ever ends a turn with `endTurn:` (the template's one end), and every key it picks is in the
  stub client's legal list. So the stub needs no bridge from the pack's keys to its client's.
- The bench's engine is the chassis under a bench (place, lift, fire): its fight keys are not the pack's. A sim player
  plays the pack, so the bench needs a bridge: the pack's state inside its state (`inner`) and a route from a turn of
  the pack's actions to its keys (place each played card, then fire). Declared as an optional `pack` on the shell's
  `Engine`; absent, the engine's state and keys are the pack's.
- Under `?hooks=1` the shell records nothing (main.tsx: runlog null). The whole-game test needs the shell's recorder:
  `?record=1` keeps it under hooks. `?seed=N` (hooks only) makes a run reproducible.
- ShellHooks hands out no observation (`here()` is its hash). The lockstep needs the page's observation to report the
  first difference with both values: hooks `observation()` and `revision()` (the store's count of accepted steps).
- B5.13-record is pending on `check:gate:screen.recording-replays`. That check, reading pnpm full's record, makes the
  J1 and F6 gate words "pnpm full" code. The registry finds checks by file name: no registry edit (the runner builder
  has registry.ts open).
- Item 3: the stage end forgives a loop's time noted in its waits file (`YARD_LOOP_WAITS`, packages/lock/src/waits.ts),
  capped at 60 minutes. The graphics loops' steps note no waits (only `pnpm game`'s steps do). The frames record keeps
  nothing until it finishes (one cache file at the end).
- Item 4: the audio tool is `packages/client/tools/audio/music.ts`, inside the frozen client folder. Its `--ensure`
  (every build) rewrites `src/audio/manifest.gen.ts` and `public/audio/CREDITS.md` whenever it rebuilt a bed
  (`if (changed)`), and a bed rebuilt from a fresh download carries today's date as `checked`.

## Plan

1. Shell: hooks `observation`, `revision`; `?record=1`, `?seed=N` under hooks; `Engine.pack` (PackBridge); the bench's
   bridge; the gesture driver shared by play.spec and the whole test (`packages/shell/gfx/drive.ts`).
2. `harness/checks/screen/whole.ts`: pnpm full's record type and its pure verdicts. `loops/whole.ts`: the driver.
   `loops/full.ts`: a shell game runs it. Check `screen.recording-replays` (J1, F6) and its plants.
3. Wiki: `wiki:check --game` reads the game's wiki module; `pnpm game` runs it for a game that names a wiki.
4. Frames: the record's time is noted as not the loop's; each round kept and resumed; its own budget.
5. Audio: the one-line change in the frozen folder, said and left.

## Item 1: the whole-game test (built 2026-12-08)

- Shell: hooks `observation()`, `revision()` (page.ts, hooks.ts); `&record=1` keeps the recorder under hooks and
  `&seed=N` seeds a run (main.tsx, hooks only); `Engine.pack` (engine.ts `PackBridge`), filled by the bench
  (`state: inner`, `route`: place each card the pack plays where it fits, then FIRE); the template says why it has none.
- `packages/shell/gfx/drive.ts`: `perform` and `still`, moved out of play.spec.ts, which imports them.
- `packages/shell/node/player.ts`: `enginePlayer` (the expert at an engine: one action, or a fight's turn through the
  bridge) and `playOut` (a run on the engine alone). Test `packages/shell/test/player.test.ts` (6).
- `loops/whole.ts`: the driver. `loops/full.ts`: a shell game builds, then runs it.
- `harness/checks/screen/whole.ts` (record, firstDifference, runFaults, plantCaught), check
  `screen.recording-replays` (J1, F6; B5.13-record bound to it in rows.json), plants `screen.whole-diverged`,
  `screen.whole-replay-off`, `screen.whole-blind` on `whole-base.json.gz` (the bench's real record). Test
  `harness/checks/screen/test/whole.test.ts`; the registry test lists the check.
- Runs: stub green in 65.5 s (4 runs, 76 and 87 actions); bench green in 161 s with the three plants caught
  (view-number at the start on gold 100 against 99; refused-action at action 4, fire; dropped-action refused at
  action 11, takeCard not legal there). Bench actions: 62 by drag and 34 by click on Regular.
- Screen check tests 68 green, brief tests 68, harness tests 132, ledger ok.
- For the stage-texts builder: J1.md and F6.md still say `pnpm full` refuses a shell game and the play spec stands in.
  It now plays one: the whole game by the game's gestures, the expert choosing, in step with a headless copy, both
  difficulties at 1440x900 and 1024x768, each record replayed, three plants; the gate check is
  `screen.recording-replays`.

## Item 2: the wiki in the gameplay loop (2026-12-08)

- The first game's wiki check (`pnpm wiki:check`) builds the wiki in memory and runs every check of the build: the
  rules data against the bible, every rule in force with its player text, the example coverage ratchet, the examples,
  the behaviour claims over simulated fights (400 seeds a case), text collisions, the manual, every on-fill effect on a
  page, every pattern on its page, every glossary term in card and relic text linked, player text states results, every
  link to a page. It read Her Mark's data by fixed paths (src/game.ts `loadSource`, data/rules.json, no-example.json,
  coverage-baseline.json, the noir bible) and refused any other game.
- Now it takes a game: the manifest's `wiki` module exports `wikiGame` (build.ts `WikiGame`: source, rules, bible or
  null, noExample, baseline), and `buildWiki(game, opts)` reads those. `wiki:check`, `wiki:build`, `wiki:manual` and
  `extract-rules` take `--game` through which-game.ts `wikiOf`; a module with no `wikiGame` is refused by name. A rule
  book's source is named from its bible's path (same text as before for the first game; extract-rules wrote rules.json
  byte-equal).
- `pnpm game` lists `wiki check` (`node packages/wiki/bin/check.ts --game <id>`, needs `wiki`): run for a game whose
  manifest names a wiki, listed as not run for one with none. For the first game it repeats build.test.ts's build
  (about 18 s on one core, beside the fast tests).
- Tests: packages/wiki/test/game-wiki.test.ts (3: the module by its manifest, the refusals, the game's own rules,
  no-example and floor read); loops/game-arg.test.ts "pnpm game's steps". Wiki tests 111 green.
- For W1: its first unit is now to write the game's wiki module (`wikiGame`) and the game's rules data in the
  RuleBook form (`bible: null` when the data is its own source); the check and the loop take it from there. The
  pages' own words still name the first game in places (glossary.ts, manual.ts's Act 1): the generator's.

## Item 3: the frames record (2026-12-08)

- `loops/frames-rounds.ts`: each round of the record kept as it ends (`loops/.cache/frames-<hash>.rounds/<r>.jsonl`,
  written to a `.part` file and renamed); `loops/frames.ts` resumes after the last round kept (each round's seeds and
  cases follow from the rounds before, so a resumed record plays what it would have), and drops the rounds once whole.
  `--force` drops them first.
- `loops/client.ts`: the record step (recordFirst) has a budget of its own (`FRAMES_BUDGET_MS`, 40 minutes,
  `YARD_FRAMES_BUDGET_S`) and is noted as the loop's waiting in the stage end's waits file (noteWait), so the end does not
  count it (up to its hour's cap). Past its own budget it is stopped with its rounds kept; the steps that read the frames
  (`needsFrames`: client unit tests, frames pass, facts, resize sweep, input specs) are listed as not run and the loop
  does not fail for them. A record that fails (not one stopped) still stops its lane.
- Tests: loops/frames-rounds.test.ts (3), loops/client.test.ts "the frames record's own budget" (3).

## Item 4: the client build's audio step (2026-12-08)

- The cause is in the frozen client folder: `yard/packages/client/tools/audio/music.ts`, run as `--ensure` before every
  build. A fresh lane's downloads cache (`packages/client/node_modules/.cache/yard-audio`) is empty, so `--ensure`
  fetches each bed afresh, builds it with today's date as `checked`, sets `changed`, and writes
  `src/audio/manifest.gen.ts` and `public/audio/CREDITS.md`.
- The one-line fix, not made (the folder is frozen): music.ts line 465 in `main`, `  if (changed) {` becomes
  `  if (changed && !ensure) {`. A build then restores only the beds git ignores; only `pnpm client:music` writes the two
  tracked files. Written at the loop's put-back (`buildRewrites` in loops/client.ts), which stays until then.
- Moved the player to `loops/player.ts` (and its test to `loops/player.test.ts`, in `pnpm game`'s fast tests): the
  shell's no-game test refuses a shell file that imports core's rules or the sim, rightly.
- Proof on the real script: `node loops/frames.ts --game four-dollars` now names its rounds folder as it starts. A round
  0 written there by keepRound (320 played, one state) made the next start print "resumed after round 1, kept from a
  record stopped part way: 320 runs and encounters played, 1 states" and go on to round 2; the planted round was then
  removed. A real round could not be played to its end here: the worker lock was full for over 25 minutes (load 139 to
  154 on 16 cores), the record held one slot and had not finished round 1 when I stopped it to free that slot for
  `pnpm game`. The write path is keepRound after each round (unit-tested in frames-rounds.test.ts).
- `pnpm full --game stub` and `--game bench` again at the head after the trunk merge (the sim's state keys changed):
  both green, 85.2 s and 167.6 s, the same actions and plants caught. `yard check --check screen.recording-replays` on
  each real record, with the build under the root: pass, 4 examined.
