# X1: a game argument everywhere, and the manifest

2026-12-07. Working notes, appended as I go. Branch yard-new, base de8dadf0.

## Read first
- BUILD.md 0 and row X1; DESIGN 1.1, 2.1 to 2.3, 7.1, 8.1; wave notes 1a, 2a, 3a, 3b, 3c.
- Existing game tables waiting on X1: `harness/cmd/check.ts` (GAMES), `tools/art/check/game.ts` (GAME_ART),
  `harness/run/{guard,lanes}.ts` read `games/<id>/game.json`'s `lanes`.
- `NOIR` GameRef in `packages/sim/src/task.ts`; sim bins import `noir` directly in 8 files.

## Log
- 17:15 base de8dadf0: `trace.ts --workers 2` identical (101 items, 86 s); `digest.ts --out` recorded (101 items, 116 s) to
  the scratchpad as digest-base.txt. Load about 27.
- Plan: core/src/manifest.ts reads through process.getBuiltinModule (core keeps no node types; the client bundles core).
  Paths in game.json are from the repository root, as N2's `lanes` already are. Parts: docs, art, client, wiki, trace,
  story. A loop step may say `needs: <part>`; a game without it lists the step as not run.
- Departures planned: harness/cmd/check.ts GAMES and tools/art/check/game.ts GAME_ART read the manifest (both wait on
  X1 by their own comments); protocol's text game takes --game (Y1's check plays a new game in it).
- 17:30 written: games/{four-dollars,anchor,probe}/game.json; core/src/manifest.ts (+ core/test/manifest.test.ts);
  sim cli.ts `--game` (game, gameId in RunFlags; needBench; oneGame); every sim bin; loops (game.ts and soak.ts only
  read --game once and hand it down: wiki:check gets `--game` and `needs: "wiki"`, the census gets `--game`); frames,
  gfx, gfx-input, full need the client; wiki bins (which-game.ts); session and triage; harness check.ts, owner-runs.ts,
  art.ts and tools/art/check/game.ts read the manifest; the text game takes --game.
- Default outputs that belong to the first game are not written for another: fit's policy/run-policy.json (now
  out/fit-<id>/table.json), build-value's policy/build-value.json, record-hand-run's content-noir test file,
  calibrate's players/pilot-1.json (another game must give --record), forks' out/forks, tune-eval's out/fights.json.
- Real bugs found running random-runs on the probe pack (regression tests in sim/test/game-arg.test.ts, each seen
  failing on its old line): randomEncounterSetup drew a relic from a game with none (TypeError) and HP 30..70 past the
  probe's max of 60 (invariant); findLoops held an undefined relic ("unknown relic undefined"). Fixed in sim/src/bot.ts
  and loops.ts with the first game's rolls unchanged.
- 17:45 after the change, at load 70 to 80: `trace.ts --workers 2` identical (101 items, 0 differ, 384 s); `digest.ts
  --workers 2 --against` the base digest: the same behaviour (101 items, 216 s). The bot.ts and loops.ts fixes were in.
