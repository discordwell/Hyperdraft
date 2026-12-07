# X2: proof tools for the refactors (working notes)

2026-12-07. BUILD.md section 4, wave 2, row X2. Base: trunk ef2f9562. No `notes/owner-late-notes.md` at the start.

## Reading

- The trace gate (packages/sim/src/trace.ts) hashes every event, the final state's JSON and the stats. Moving a field
  of state changes it, so it cannot prove a refactor that moves state (DESIGN 9's order table).
- The run log's save converter is `runLogFromSave` / `runLogFromActions` (packages/protocol/src/runlog/build.ts): a
  run rebuilt from its start and its action keys, refused unless the replay ends in the saved state exactly.
- Frames (loops/frames.jsonl) are `{id, tags, save}`, the save a GameState with `schema` (core SCHEMA, 11 now) and
  `contentHash`. Ids name where real play reached them: `run/<skill>/<difficulty>/<seed>/<at>` or
  `encounter/<skill>/[<case>/]<seed>/<at>`. `notes/acts-screen.hales-shadow.frame.jsonl` is a frame at schema 9.
- The graphics loop photographs every frame (packages/client/gfx/run.ts) through `window.__yard` hooks into
  `packages/client/gfx/out/shots/`.

## Log
- 11:40 Wrote `packages/sim/src/behaviour-digest.ts`: a Contract (every read of state the digest's player makes), CORE,
  `playThrough`, `behaviourLine` over `traceItems()`. Plants in `packages/sim/test/behaviour-plants.ts`: Drunk moved
  from `enc.player.drunk` to `enc.mechanics.drunk.level` (X4's kind of move); rule 13 changed (energy 3 to 4).
- 11:47 The move plant, read through a fresh copy of each state, changed the expert's encounter on 7300001 at its 14th
  decision. Cause, found by elimination (fresh copies to the observation, the legal lookup, the step: no change; to the
  bot's model: change): **a real bug in core**. `cloneState` (packages/core/src/engine/clone.ts:71) copies the turn's
  `bothPlayed` and `bothPaired` but shares `bothDead` (rule 168, added with schema 8). A play of a Both card marked dead
  pushes into the state it was stepped from: `step` changes its input, and every T2 search that tries such a play pushes
  into the real state the harness holds (decisions 13 and 22 of that encounter left `bothDead` [3,3,3,3] and
  [11 x 27]). The retune branch's clone.ts has the same line (read with `git show`, read only).
  Fix, one line: `bothDead: [...enc.turnState.bothDead]`. Not my path: listed for the integrator.
- Regression tests in `behaviour-digest.test.ts` ("a state handed to the engine or a bot is never changed"): a dead
  Smoking Gun stepped in the wine cellar; the expert's 30 decisions on 7300001. Both fail on the trunk.
- With the fix applied in a scratch copy of core, mechanics, content-noir, sim, protocol and lock: all 12 tests pass,
  and a fresh copy handed to any reader (the model included) plays the same.
- The plant now hands one decoded object a state to every reader, as a refactored build holds one object a state. It
  passes on the trunk too; the regression tests carry the bug.
- Another builder (E1) is changing `packages/sim/src/pool.ts` (it now imports `packages/lock`). My bin keeps its own
  worker threads and does not use the pool.
- 12:00 The trace gate in the scratch copy with the fix, one thread, 191 s: 101 items, 1 differs (encounter expert
  7300001: the same result and action count, another digest: its state no longer carries the bot's pushes). So the
  fix needs the trace re-recorded for that one line; no other trace item moves.
- 12:00 `convert-frames.ts`: a frame record = start (a run log's setup, or a sampled encounter's start) + action keys +
  what the recording build had (`schema`, `contentHash`, `hash`, and `seen`, the moment as the player met it:
  screen, act, day, HP, gold, legal keys, fight energy/Block/hand/enemies, nothing Drunk). `convertFrame` refuses a
  record whose path plays to another moment (a rule changed). Its test: 8 pass (planted older build: Drunk moved and
  schema SCHEMA - 1; its frames do not load, their records convert, load and equal this build's frames).
- 12:05 `loops/picture-diff.ts` (take / diff / record / convert) and its test: 10 pass, with a scratch vitest config
  (no project includes loops/*.test.ts yet: a line for the integrator).
- Load on the machine is 50 to 72 from other builders' runs; my sim runs use 2 threads.
- 12:10 `digest.ts --out` then `--against` on 2 workers: 101 items, 223 s and 227 s, "the same behaviour". With
  `--content economy.energy=4 --against`: CHANGED, 99 of 101 (40 runs, the bench, 58 of 60 encounters), exit 1.
- 12:20 Soak (`behaviour-digest.soak.test.ts`, 2 threads): the move leaves all 101 items unchanged, 205 s.
- 12:22 `picture-diff.ts record loops/frames.jsonl`: 328 of 328 recorded (the 27 place frames `<id>#map` and so on
  needed the id's `#` part dropped; fixed, with a test). `convert`: 328 converted, 0 refused, all load; each is
  byte-equal JSON to the recorded frame. `notes/acts-screen.hales-shadow.frame.jsonl` (made/, schema 9): refused,
  its id names no play.
- 12:25 Pictures. Two builds of the tree (vite into two folders): their files are byte-equal. But two takes of one
  build differ on 55 to 62 of 328 frames, drawn on the GPU as `pnpm gfx` draws. Findings, by probes:
  - a loaded frame is still over time (shots at 0, 0.4 and 1.9 s equal) and on a reload in its page;
  - fresh pages differ now and then (about 1 in 20 loads), and two browsers of one take differ on 53 to 57 frames;
  - the differences: card art and full-screen scenes resampled another way (up to about 30 in a channel), and on some
    fights the wave's tell chip, the status chip and the Block chip land 2 to 4 pixels from where they did (8525 and
    11320 pixels, up to 230). The chips' jitter is a client fault for the graphics lane: a picture diff cannot tell it
    from a real 2-pixel move.
  - Software drawing with deterministic raster switches (SwiftShader, no GPU raster or compositing, no accelerated 2D
    canvas, no checker imaging, one raster thread): two takes of the 62 noisy frames, 0 unsteady in each, 1 differs
    across the takes (the chip jitter, careless hard 1056192 action 135).
- The take now draws every frame in two browsers in the list's order and lists a frame they drew differently as
  `unsteady` in take.json; `diff` lists and does not judge those. Software is the default render? (deciding on the
  full run).
- Disk: the volume is 99% full (11 GB free). Each take of 328 frames is about 330 MB; I delete takes as I go.
- 12:45 Software is now the take's default (`--render gpu` keeps the GPU). Full run, software, two builds of the tree
  (vite twice into two folders; their files byte-equal): take A 311 s (0 unsteady), take B 344 s (1 unsteady: careless
  hard 1056024 action 148). `diff`: clean, 327 pictures the same, 1 unsteady and not judged.
- Planted shift on real pictures (B copied, one picture moved 2 px right whole, and in another only the END TURN box
  1215..1410 x 825..885 moved 2 px right): both flagged, exit 1. "686063 pixels differ ... B is A shifted by (2, 0)
  over 100.00% of the box"; "9057 pixels differ in x 1217..1412, y 825..885, by up to 204; B is A shifted by (2, 0)".
- `specOf` renamed `skillSpec`: fork-matrix.ts exports a `specOf`, so `export *` of both would clash. The two export
  lines for the integrator typecheck beside the indexes (a scratch file with both `export *`s; a planted clash is
  caught by the same check).
- 13:00 Converted frames drawn (software, build A): `diff` against the recorded frames' take: clean, 328 of 328. The
  client's own 38 frames on both builds: clean, 38 of 38.
- Final runs on the trunk: fast tests 18 pass and the 2 regression tests fail (the core bug); picture diff tests 11
  pass; tsc clean for packages/sim, packages/protocol, loops and tsconfig.test.json. In the scratch copy with the
  one-line fix: 20 of 20, and the soak (every item, the move) passes in 179 s.
- Cleaned up: every take under loops/.cache/pictures (about 2 GB), no server or browser left. Note: `take --build`
  runs vite with the client's config, whose wiki plugin copies the wiki into packages/client/dist/wiki whatever the
  out folder (an untracked build folder, same files).

## Done. Check as BUILD.md words it

| Line | Result |
|---|---|
| The digest is unchanged by a planted move of one field of state | Passed: 16 items (fast) and all 101 (soak, 205 s on 2 threads) |
| ... and changed by a planted rule change | Passed: fast test; the bin over all 101, 99 changed, exit 1 |
| Converted frames load | Passed: the planted older build in the test; 328 of 328 real frames recorded, converted, loaded, byte-equal, drawn clean |
| The picture diff is clean on the same build | Passed in software (the default): 327 the same, 1 unsteady listed; 38 client frames the same. Not clean on the GPU |
| ... and flags a planted shift of two pixels | Passed: synthetic in the test; on real pictures a whole-picture shift and END TURN moved 2 px, both named (2, 0) |
