# The two loops

The owner, 2026-12-05 (`docs/yard/BRIEF.md` 5.6): "I want a super efficient setup: just a gameplay loop and a
graphics loop." and "We'll do the full integration test once at the very end." Each loop is one command, fast
enough to run after every change, and neither needs the other.

| Command | Loop | What it does | When |
|---|---|---|---|
| `pnpm game` | gameplay | Plays and measures the game with no browser: the engine, the content, the rules' text, the text game, the simulated players, the sims. Never builds or tests the client; compiles it (`tsc -p packages/client`, seconds) so the trunk always compiles. | After every change |
| `pnpm game:soak` | gameplay | The slow tests that play whole runs. | Before a step is called done |
| `pnpm game:frames` | gameplay | Plays the game headless and records frames for the graphics loop. | When the game or the frames' list changes |
| `pnpm gfx` | graphics | Typechecks the client, runs its unit tests, builds it, loads every recorded frame with motion frozen, checks what each draws and photographs it, then draws what a hook draws with no save behind it (card and lead galleries, the symbol sheet, the title). Never plays the game. About 1.5 minutes. | After every change |
| `pnpm gfx:input` | graphics | Builds the client and checks drag, aim, keys, touch, tooltips, drawers and motion on loaded states, each a frame or a fixture, never a whole game. About 1 minute. | After a change to input |
| `pnpm full` | neither | Integration: whole runs clicked through a real browser, SPEC §15's acceptance list, sound over a played run, a lost run's account (`pnpm client:e2e`). | Once, before a review stop |

How to work in each loop is below: [the gameplay loop](#the-gameplay-loop) and
[looking at a change (the graphics loop)](#looking-at-a-change-the-graphics-loop).

## The contract between the loops

The gameplay side owns both halves of the contract. The graphics side reads them and changes neither.

- **The protocol's types**: the observation, the events and the save (`packages/core`'s exports, rendered by
  `packages/protocol`). A change to one of them is a contract change: the gameplay side makes it, and its loop
  compiles the client so the trunk never stops compiling, but does not test the client.
- **The frame file**: JSON lines, each one frame:

  ```
  {"id": string, "tags": string[], "save": <a save exactly as the engine writes it and the client's session loads it>}
  ```

  Tags come from this vocabulary and no other, as `packages/sim/src/frames.ts` (`frameTags`) settles them:

  | Tag | Meaning |
  |---|---|
  | `case:<id>` | The case on screen. |
  | `beat:<n>` | The open beat, from 1 (the last once every step has filled). |
  | `tier:normal`, `tier:elite`, `tier:boss` | The case's tier. |
  | `turn-start` | A player turn has just started: the step into this state started it and nothing is played yet (a run's cold open counts). |
  | `tell` | A wave's tell shows: the Scene's, or a waiting enemy due next turn. |
  | `wave-in` | A wave came in at the end of the enemy turn just played; the new turn has just started. |
  | `choice:<kind>` | A choice is pending: a card's (`scryPlace`, `topdeck`, `exhaustFromHand`) or a reward's (`card`, `eliteRelic`, `bossRelic`). |
  | `drunk:<n>` | Augie's Drunk. |
  | `hand:<n>` | Cards in hand. |
  | `enemies:<n>` | Enemies standing. |
  | `dying` | The coming enemy turn, after Block, takes all of Augie's HP (the observation's `incoming.afterBlock` >= HP). |
  | `screen:board`, `screen:study`, `screen:fence`, `screen:reward`, `screen:relic`, `screen:won`, `screen:lost` | A screen between fights: the observation's view (`reward` is a card reward, `relic` an elite's or the boss's relic). |
  | `screen:rest` | The board just after a rest healed: the save is that board, and the client plays its rest beat over it (Rest has no view). |
  | `day:<n>` | The day of the act. On every frame. |
  | `leads:<n>` | Leads open on the board (with `screen:board` or `screen:rest`). |

## Who owns which path

A builder edits only the paths its loop owns, so the two builders never edit the same lines. A path not listed is
neither loop's; change it only when a task says so.

| Path | Owner |
|---|---|
| `packages/core` | gameplay |
| `packages/mechanics` | gameplay |
| `packages/content-noir` | gameplay |
| `packages/protocol` | gameplay |
| `packages/sim` | gameplay |
| `packages/players` | gameplay |
| `packages/wiki` | gameplay |
| `loops/game.ts`, `loops/soak.ts`, `loops/frames.ts`, `loops/steps.ts`, `loops/.gitignore` | gameplay |
| `vitest.config.ts` | gameplay |
| `packages/client` | graphics |
| `loops/gfx.ts`, `loops/gfx-input.ts`, `loops/full.ts` | graphics |

In `package.json`, each loop's own script lines (`game`, `game:soak`, `game:frames`; `gfx`, `gfx:input`, `full`)
belong to its owner.

## The gameplay loop

Each command runs from `yard/` and takes `--workers N`; its default is the machine's fast cores less 4
(`packages/sim/src/pool.ts` `defaultWorkers`, which every sim tool uses too).

- **`pnpm game`** runs side by side: `tsc` on each gameplay package, their tests and bins (`tsconfig.test.json`), the
  loops, and the client (the contract: compiled, never built or tested); vitest's `game` project (every gameplay
  package's `*.test.ts` but the slow ones: the engine, the content and every content lint, the rules' examples, the
  text game, the players' and the sims' unit tests); and `wiki:check`. It prints one line a step and the output of a
  step that failed.
- **`pnpm game:soak`** runs vitest's `soak` project, the `*.soak.test.ts` files, which play whole runs or thousands of
  encounters and searches, and the trace gate; beside it the fire census at a small size
  (`packages/sim/bin/coverage.ts 300 30 20`), which fails on a crash, a broken invariant or a run that never ends.
  Every soak test carries its own timeout, long enough for a loaded machine.
- **The trace gate** (`packages/sim/src/trace.ts`, `test/trace/digest.txt`): every named skill plays 6 Regular and 2
  Hard runs and 12 sampled encounters, and the expert's first build plays the STAND-IN bench; each item's digest of
  every action, search result, event and result must match the one recorded. A speed-up never re-records it; a
  change to the game or the bots does: `node packages/sim/bin/trace.ts --write`.
- **The tiers** are vitest projects in `vitest.config.ts`: a test file is slow (`*.soak.test.ts`) when it plays
  whole runs or many searches. Split a file whose cheap part should stay in `pnpm game` (search.test.ts' spend
  scoring is spend.test.ts; its tree against brute force is search.soak.test.ts).
- **`pnpm game:frames`** writes `loops/frames.jsonl` (and keeps it in `loops/.cache`, keyed by a hash of the engine,
  content and bots, so an unchanged game costs nothing). Its states are real play by the named skills, in rounds
  until every needed item has one, and a small set of them is kept that covers: every value of the vocabulary above
  (each Act 1 case, beat, tier, choice, Drunk 0, 3, 5 and 10, hands of 3 to 10, 1 to 6 enemies, every screen, the
  board with 2 to 5 leads; rows of 7 to 9 where real play shows them); every Act 1 case's every beat (its first turn and a later one, a tell, a wave in, where
  real play shows them); each screen between fights on an early, a middle and a late day. The report
  (`loops/.cache/frames-<hash>.report.txt`) names the frame each item got; the command fails when a vocabulary value
  or a case's beat has none. `pnpm game:frames --seed N --every K [--skill S] [--hard]` records one whole run instead, every
  K-th state and the last (`--every 1`: every state between actions, every fight of the run move by move), to
  `loops/.cache/run-<skill>-<seed>-every-<K>.jsonl` or `--out PATH`.

## Playing headless: the text game

A person or a model plays the game with no browser through either of two doors. Both print every screen as text,
name every legal action, and take a number from the list or the action's name.

- **`pnpm play [--seed N] [--hard] [--json]`**: one process for a whole run, one command a line on stdin (`quit`
  ends it). With `--json`, each screen is one JSON line, `{happened, observation, actions: [{n, name, key}]}`, for an
  agent.
- **`pnpm play:session <verb> --dir D`**: a run folder, one process a batch, which a model player uses one shell
  call at a time: `new --dir D --seed N` starts the run; `act --dir D "c1; c2; ..."` applies commands in order (a
  batch stops when the screen changes under it, a fight ending or a choice opening, and says which commands it did
  not apply); `show`, `replay` (every logged hash checked), `summary` (the result as JSON) and `check` (the player's
  report) read it.

`packages/players/test/text-game.soak.test.ts` plays a whole Act 1 run to its end through each door with the
expert's choices (in the slow tier).

## Looking at a change (the graphics loop)

Run every command from `yard/`, with `YARD_ART_OUT` set to the art the build should copy (for example
`art-runs/yard-noir/final/B-frozen-1205c` in the main checkout); without it the build draws its stand-ins.

1. After a change, run `pnpm gfx`. It fails on a typecheck error, a unit test, a frame whose drawing breaks a check,
   or a drawn suite test. A failure prints the frame's id and its problems, one line each.
2. Look at the sheets: `packages/client/gfx/out/sheets/index.html` (or the PNGs beside it). `by-case` and `by-screen`
   hold every frame at 1440 by 900, `sizes` the sample at 1440 by 900, 1280 by 720 and 1024 by 768, `skin-a` the
   sample in skin A, and `failing` every failing frame large, its problems listed. A failing frame has a red border
   and its id and first problem written over its picture. The photographs are in `gfx/out/shots/`, the checks' full
   results and each frame's time in `gfx/out/report.json`.
3. To draw one case or one screen alone, in seconds: `pnpm gfx --tag case:wine_cellar`, `pnpm gfx --tag screen:fence`,
   `pnpm gfx --id ref/v2-boss` (repeat `--tag` to narrow, `--tag '!turn-start'` to leave a tag out). With a tag or an
   id the loop builds and draws only (no typecheck, unit tests or drawn suite).
4. After a change to input, run `pnpm gfx:input` (a file or `-g "a title"` narrows it).

The frames come from `loops/frames.jsonl` when `pnpm game:frames` has written it, else from the client's own
(`packages/client/gfx/fixture-frames.ts`: the reference states, every Act 1 case's first turn, three encounters
played to their end and a won and a lost run, recorded headless in Node); `YARD_FRAMES=<file>` names another.

### How the frames pass works

`packages/client/gfx/run.ts` serves `dist/` on port 4831 and opens four pages in Playwright's Chromium in its new
headless mode, which draws WebGL on the GPU (`gfx/browser.ts`). Each page is frozen (`?hooks=1&frozen=1`): the
clock held from the start, every idle, the rain and every CSS transition and animation at its end, every placement
snapped, and the stage rendering one frame when a state or an image lands. For each frame a page loads the save
(`__yard.loadSave`), waits for its fonts, images and stage (`__yard.settled`), runs the checks in the page
(`__yard.check`, `src/shared/hooks/checks.ts`), photographs it, and reads the photograph's text contrast. Node works
out from the save what a check needs the engine for: the heart tag's loss and where the largest spend's symbols land.

### Adding a check

- A rule every state of a kind must keep (a fight screen, a screen between fights): a function in
  `src/shared/hooks/checks.ts`, called from `checkPage` for the screens it applies to, returning its problems as
  sentences. It runs on every frame at every size.
- A check one frame alone needs: an entry in `packages/client/gfx/specific.ts` naming the frame.
- A state no save holds, drawn by a hook: a test in `packages/client/gfx/drawn/`.
- An interaction: a test in `packages/client/gfx/input/`, opening a frame with `loadFrame(page, tags)`
  (`gfx/input/frames.ts`) or a fixture with `__yard.load`; animation is checked by holding the clock
  (`__yard.clock.freeze()`) and stepping it (`advance(ms)`), never by waiting.
- A finding on a state the owner has not ruled on: an entry in `packages/client/gfx/known.ts` with why. It is reported
  and does not fail the loop; one no frame shows any more is printed so it can be cut.
