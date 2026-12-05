# The two loops

The owner, 2026-12-05 (`docs/yard/BRIEF.md` 5.6): "I want a super efficient setup: just a gameplay loop and a
graphics loop." and "We'll do the full integration test once at the very end." Each loop is one command, fast
enough to run after every change, and neither needs the other.

| Command | Loop | What it does | When |
|---|---|---|---|
| `pnpm game` | gameplay | Plays and measures the game with no browser: the engine, the content, the rules' text, the text game, the simulated players, the sims. Never builds or tests the client; compiles it (`tsc -p packages/client`, seconds) so the trunk always compiles. | After every change |
| `pnpm game:soak` | gameplay | The slow tests that play whole runs. | Before a step is called done |
| `pnpm game:frames` | gameplay | Plays the game headless and records frames for the graphics loop. | When the game or the frames' list changes |
| `pnpm gfx` | graphics | Loads recorded frames into the client with motion frozen, checks what is drawn and photographs it. Never plays the game. | After every change |
| `pnpm gfx:input` | graphics | Checks dragging, aiming, keys and touch on a handful of frames. | After a change to input |
| `pnpm full` | neither | Integration: whole runs clicked through a real browser, and independent looks that play the game in one. Today it is `pnpm client:e2e` unchanged. | Once, before a review stop |

The gameplay commands are built (below); a graphics command still a skeleton prints what it will do and exits 1.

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

