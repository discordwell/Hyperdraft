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
- 17:46 `pnpm game` (four-dollars, 4 workers, load 175): one failure, core's determinism lint: manifest.ts in core/src
  had regex literals, an unsorted sort and (unseen by the lint, caught by reading why it exists) platform access through
  process.getBuiltinModule. The lint is right: core keeps no platform access. Split: core/src/manifest.ts is the shape,
  parseManifest, needPart, gameArg, withoutGame (pure, no regex, exported from core's index); core/node/manifest.ts is
  the read (readManifest, gameIds, pathIn, packUrl), imported by path. Determinism lint 20/20.
- My plants: parseFlags ignoring --game: 4 tests of sim/test/game-arg.test.ts fail. sim-runs building its tasks from
  `parseFlags([]).game`: the first end-to-end test passed it (it ran random-runs only), so it now also runs sim-runs
  on a worker thread and reads its encounter table; it fails on the plant ("to include 'crates_off_the_molly_b'").
- 17:47 to 18:00 `pnpm game --workers 4`: four-dollars green 219 s (3450 tests, wiki:check 359 pages); anchor green 161 s
  and probe green 166 s, each printing "not run wiki:check: <id> has no wiki (yard/games/<id>/game.json names none)".
- 17:47 to 18:10 every sim command with --game probe, then --game anchor, one at a time on 2 workers at most, smallest
  sizes (script in the session's scratchpad, not tracked). 50 runs:
  - Ran, exit 0, on both: random-runs, bench, sim-runs (with --runlog), runlog (on those logs), sim-ab, coverage,
    fights, card-arms, dial, forks-search, sim-spread, sim-cases (harvest and boards), tune-eval (harvest and score),
    record-hand-run (plays; the steering is the first game's, so it reports misses and writes nothing), players-record
    (loads the game's pack from --root; an empty batch), forks (fork 1), fit (one round; anchor 830 s), digest (probe
    leaves out the bench item and says why: 100 items; anchor 101).
  - Ran, exit 1 on its own verdict: loops on probe ("3 of 3 or fewer distinct cards ... give back more energy and more
    cards": the probe pack's energy card loops). Exit 0 on anchor.
  - Ran on anchor, refused on probe naming the part: sim-bench, build-value ("probe has no STAND-IN bench: its content
    lacks the bench's cases wine_cellar, ...").
  - Refused on both, naming the part: calibrate ("players/pilot-1.json holds four-dollars's players; give <id>'s with
    --record PATH"), trace ("<id> has no trace: yard/games/<id>/game.json names none, and the trace gate needs one").
- Harness: `yard check --check players.c0 --game probe` reads the manifest and passes (examined 0); `--game delve` is
  one line, exit 2: "no game 'delve'; the games are anchor, four-dollars, probe". `yard art check --game probe`: "probe
  names no art run". Session: `new --game probe` writes game "probe" to session.json and says it has no story; a run
  begun before X1 names "noir" and is read as four-dollars.
- 18:12 at 32e99326 (the code as committed), load 11: trace gate identical (101 items, 69 s); digest the same behaviour as
  the base.
- Removed after: packages/sim/out/forks-{probe,anchor} (ignored output of the sweep). No process left.

## Open
- The bots play every game by the first game's run policy table (policy/run-policy.json) and EVAL_WEIGHTS. sim:fit
  on another game writes its table to out/fit-<id>/table.json, loaded with --policy; nothing loads it by default.
- The STAND-IN bench, the trace gate's record and the model players' record are the first game's. A third game gets
  none until it records its own (`trace` in its game.json, then trace.ts --write; --record for calibrate).
- The client, frames, the wiki and the art tool's noir catalog draw Four Dollars alone; their commands refuse another
  game until X5 (client skin, wiki data) and M2 (art from the game's tables).
- `pnpm game --game <new id>` typechecks the game's pack (steps.ts forGame) but runs only the fast tests vitest's game
  project names (packages/<the gameplay list>/test). Y1's scaffold must add a new pack's tests there, or the project
  must take games/*/.
- harness/run/lanes.ts still derives a game's docs folder and art run from its id (docs/yard/<id>,
  art-runs/yard-<id>). Four Dollars' game.json adds its content package and art run to its lanes; its documents
  (docs/yard/noir) are in no lane.
- Session runs now record the manifest's id; harness/cmd/owner-runs.ts never read a session's game, so nothing there
  changes.
