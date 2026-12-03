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
| `pnpm sim:runs --bot t2 --runs 300` | Plays whole runs with a bot (`random`, `greedy`, `t2` turn search, `c3` encounter search) on a seed pool across worker threads, and prints win rate, HP per case, turn classes, card, relic and lead tables. Writes the stats as JSON under `packages/sim/out/`. Every flag is listed in `packages/sim/src/cli.ts`. |
| `pnpm sim:ab --a "..." --b "..."` | Plays two bot or tuning configurations on the same seeds and reports the paired difference with a confidence interval. |
| `pnpm sim:coverage [encounters] [runs] [t2runs]` | The fire census: random and greedy encounters and runs plus T2 runs, every step under the Tier 0 checks, then every card never played, relic or Habit trigger never fired, enemy or Scene action never shown, lead never offered, case never started, flag never set and counter at zero. Exits 1 on any crash or broken invariant. |
| `pnpm wiki:build` | Builds the wiki into `packages/wiki/dist`: a page per card, relic, enemy, status, keyword, rules section and worked example, with the rules quoted from the bible. Runs every check first. |
| `pnpm wiki:check` | Runs the wiki's checks alone: the rules data against the bible, every example through the engine, enemy sentences against simulated fights, card text against effects, links, and the rule-coverage ratchet. `--raise-baseline` records new coverage. |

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
| `packages/content-noir` | The noir game as data: `cards/` (the starter deck, part 4's 100 reward cards by group, 3 Junk), `relics/` (56, by job), `act1/` (enemies, elites, the Ragman, the spine, variant cases, street cases, leads), `act3/` (the Chorister sample), `flags.ts`, `acts.ts`, and the executable examples. |
| `packages/protocol` | The observation as text, action names, command parsing, step narration, and `bin/play.ts`. |
| `packages/sim` | The bots (random, greedy, turn search T2, encounter search C3) that see only the observation and public samples, the measured-run harness, the worker pool, the fire census, `bin/random-runs.ts`, `bin/bench.ts`, and the Tier 0 property tests. |
| `packages/wiki` | The wiki generator and its checks (`bin/build.ts`, `bin/check.ts`), and its own worked examples. |
