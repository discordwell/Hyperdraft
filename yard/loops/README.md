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

Every command but `pnpm full` is a skeleton for now: it prints what it will do and exits 1.

## The contract between the loops

The gameplay side owns both halves of the contract. The graphics side reads them and changes neither.

- **The protocol's types**: the observation, the events and the save (`packages/core`'s exports, rendered by
  `packages/protocol`). A change to one of them is a contract change: the gameplay side makes it, and its loop
  compiles the client so the trunk never stops compiling, but does not test the client.
- **The frame file**: JSON lines, each one frame:

  ```
  {"id": string, "tags": string[], "save": <a save exactly as the engine writes it and the client's session loads it>}
  ```

  Tags come from this vocabulary and no other (the meanings are this skeleton's reading of the names; `pnpm
  game:frames`' builder settles them and keeps this table in step):

  | Tag | Meaning |
  |---|---|
  | `case:<id>` | The case on screen. |
  | `beat:<n>` | The open beat. |
  | `tier:normal`, `tier:elite`, `tier:boss` | The case's tier. |
  | `turn-start` | A turn as it starts, before any play. |
  | `tell` | A wave's tell shows. |
  | `wave-in` | A wave has just come in. |
  | `choice:<kind>` | A choice is pending (a card's choice, or a reward's: `card`, `eliteRelic`, `bossRelic`). |
  | `drunk:<n>` | Augie's Drunk. |
  | `hand:<n>` | Cards in hand. |
  | `enemies:<n>` | Enemies standing. |
  | `dying` | The coming enemy turn would kill Augie. |
  | `screen:board`, `screen:study`, `screen:fence`, `screen:reward`, `screen:relic`, `screen:rest`, `screen:won`, `screen:lost` | A screen between fights. |
  | `day:<n>` | The day of the act. |
  | `leads:<n>` | Leads open on the board. |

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
| `loops/game.ts`, `loops/soak.ts`, `loops/frames.ts` | gameplay |
| `vitest.config.ts` | gameplay |
| `packages/client` | graphics |
| `loops/gfx.ts`, `loops/gfx-input.ts`, `loops/full.ts` | graphics |

In `package.json`, each loop's own script lines (`game`, `game:soak`, `game:frames`; `gfx`, `gfx:input`, `full`)
belong to its owner.
