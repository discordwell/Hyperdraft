# YARD

The deterministic TypeScript core of HYPERDRAFT YARD, a harness for
roguelike deckbuilders, with its first game: a film noir detective game. The
rules are in `../docs/yard/noir/bible/01-mechanics.md`, and the design of this
code is in [DESIGN.md](DESIGN.md).

## Requirements

Node 25 or later and pnpm 10. Node runs the `.ts` sources directly, so there is
no build step.

## Commands

Run each command from this directory.

| Command | What it does |
|---|---|
| `pnpm install` | Installs the pinned toolchain (TypeScript 7, Vitest 5, fast-check 4). |
| `pnpm typecheck` | Typechecks every package, the tests and the scripts. |
| `pnpm test` | Runs every test: units, the content lints, the wine cellar example and the Tier 0 properties. |
| `pnpm lint` | Runs the determinism lint on `core` alone. |
| `pnpm play` | Starts the text game: a whole run on Regular, seed 1. |
| `pnpm play --example wine-cellar` | Starts the text game on the wine cellar with the bible's stated shuffles and arrivals, so section 7's replay can be played by hand. |
| `pnpm sim` | Plays 2,000 random encounters and 400 whole runs with Tier 0 checks on every step, and prints outcomes per case and each mechanic's counter. Exits 1 on any crash or stuck state. |
| `pnpm bench` | Prints microseconds per action on one thread. |

`pnpm play` takes `--seed N`, `--hard`, `--example ID` and `--json`. With
`--json`, each state is one JSON line holding what happened, the observation
and the numbered actions, for an agent. `pnpm sim` takes
`[encounters] [runs] [seed]`. Set `YARD_RUNS` to raise the number of Tier 0
property runs, and `YARD_DEEP=0` to skip the event fold and JSON checks in
`pnpm sim`.

## Playing

The screen shows the case track, the enemies with their intents, the incoming
damage, your hand, the window and the legal actions. Type an action's number,
its name (case and the order of spent cards do not matter) or its key. Lines
starting with `>` say what the last action did.

```
> Spent Snoop + Shot of Rye: lens, lips.
> 1 on Calm her (1).
> Calm her is filled.
> 1 on Find the bottle (1).
> Sewer Rat: you take 2.
> Scene: Sewer Rat 4 arrives (HP 5).
```

## Layout

| Package | Holds |
|---|---|
| `packages/core` | State, actions, the engine, the effect interpreter, text, the run layer, observe and examples. No dependencies, no Node or DOM. |
| `packages/mechanics` | The case track and drinking, plugged into core's slots. |
| `packages/content-noir` | The noir game as data, and the executable examples. |
| `packages/protocol` | The observation as text, action names, command parsing, step narration, and `bin/play.ts`. |
| `packages/sim` | The bots, `bin/random-runs.ts` and `bin/bench.ts`, and the Tier 0 property tests. |
