# YARD

**To make a new game, or lead one: [`docs/yard/HOW.md`](../docs/yard/HOW.md).** This page is about the code.

The deterministic TypeScript core of HYPERDRAFT YARD, a harness for
roguelike deckbuilders, with its first game: a film noir detective game. The
rules are in `../docs/yard/noir/bible/01-mechanics.md`, and the design of this
code is in [DESIGN.md](DESIGN.md).

## Requirements

Node 24 or later and pnpm 10. Node runs the `.ts` sources directly, so there is
no build step.

## Commands

Run each command from this directory. Work happens in two loops, each one command, neither needing the other: the
gameplay loop (`pnpm game` after every change, `pnpm game:soak` before a step is done, `pnpm game:frames` to record
what the graphics loop draws) and the graphics loop (`pnpm gfx` after every change, `pnpm gfx:input` after a change
to input). `pnpm full` is integration, run once before a review. How to work in each loop, the contract between them
and who owns which path are in [`loops/README.md`](loops/README.md).

| Command | What it does |
|---|---|
| `pnpm install` | Installs the pinned toolchain (TypeScript 7, Vitest 5, fast-check 4). |
| `pnpm typecheck` | Typechecks every package, the tests and the scripts. |
| `pnpm game` | The gameplay loop, after every change: typechecks the gameplay packages and compiles the client, runs their fast tests (units, the content lints, the determinism lint, the wine cellar example, the Tier 0 properties) and `wiki:check`. |
| `pnpm game:soak` | The gameplay loop's slow tier, before a step is called done: the tests that play whole runs, the trace gate and a small fire census. |
| `pnpm game:frames` | Records the frames the graphics loop draws: real play by the named skills, a small set covering every tag of the vocabulary, every Act 1 case's beats and three whole fights, to `loops/frames.jsonl` (cached by a hash of the game). `--seed N --every 1` records one whole run state by state. |
| `pnpm gfx` | The graphics loop, after every change: typechecks the client, runs its unit tests beside the build, draws every recorded frame with motion frozen, checks what it draws and photographs it into contact sheets (`packages/client/gfx/out/sheets/`), then the drawn suite. Never plays the game. Needs `pnpm game:frames` first and `YARD_ART_OUT` for the real art. `--tag case:<id>` or `--id <frame>` draws a case or a frame alone. |
| `pnpm gfx:input` | The graphics loop's interaction checks: drag, aim, keys, touch, tooltips, drawers and motion on a held clock, on loaded frames. |
| `pnpm full` | Integration, once before a review: whole runs clicked through the page in lockstep with a Node copy, every example clicked, SPEC §15's acceptance list, sound over a played run, a lost run's account (`pnpm client:e2e`). |
| `pnpm play` | Starts the text game: a whole run on Regular, seed 1. |
| `pnpm play --example wine-cellar` | Starts the text game on the wine cellar with the bible's stated shuffles and arrivals, so section 7's replay can be played by hand. |
| `pnpm sim` | Plays 2,000 random encounters and 400 whole runs with Tier 0 checks on every step, and prints outcomes per case and each mechanic's counter. Exits 1 on any crash or stuck state. Since Stalling went (encounter v2, 2026-12-04) a random deck that can neither close its case nor lose is a stuck state; the maintainer's rulings 10 and 11 ended the ones found (`packages/sim/test/stalemate.test.ts`), and random decks are drawn with an Attack card, as every deck a run can hold has one (rule 126). Tier 0 also checks that no enemy turn of a case with enemies starts on an empty board (rule 180). |
| `pnpm bench` | Prints microseconds per action on one thread. |
| `pnpm sim:runs --bot t2 --runs 300` | Plays whole runs with a bot (`random`, `greedy`, `t2` turn search, `c3` encounter search) on a seed pool across worker threads, and prints win rate, HP per case, turn classes, card, relic and lead tables. Writes the stats as JSON under `packages/sim/out/`. `--skill expert`, `mid`, `newcomer`, `careless` or `greedy` names a skill from one table in `packages/sim/src/cli.ts`, where each says what it is fitted to; every sim command takes it. `--salt N` plays a seed another way under the same skill. Every flag is listed in that file. |
| `pnpm sim:ab --a "..." --b "..."` | Plays two bot or tuning configurations on the same seeds and reports the paired difference with a confidence interval. |
| `pnpm sim:fights --skill newcomer --runs 200 --workers 4` | Plays whole runs and reports them fight by fight, per case and per case kind: HP lost (mean, median, P90), turns, one-turn closes, deaths and the turn they came, damage by source (each enemy intent, the Scene, Bleeding, your own cards), the turn each step filled, turns without progress, turns on a Defeat step and on any step that takes no symbols, turns that lose symbols (rule 28), turns ending with one enemy standing and with one the hand could have killed (ruling 9), drinking by the Drunk each turn read (turns, misses and the enemy HP they cost, cards with dead symbols, HP lost in fights with a turn read at 3 or more), act damage, HP at the boss, off-duty days, the time each run took and each Habit's plays over its draws, and ordinary fights against the act1-rulings' lines and Slay the Spire's (clean share, median, mean, P90, 11+, deaths, length, one-turn closes, the growth thirds and passing by the deck's home symbol), and each ordinary case against the same lines (its spread, length, closes in one turn and in two, the share passed by fighting and the HP each way cost, and the HP each third of its fights paid by growth for the day: cards gained, starting cards removed, upgrades and relics, a point each, less the median of the fights met that day). With `--a "..." --b "..."`, two configurations on the same seeds with each difference and its 95% interval. `--case id,id` keeps named cases. |
| `pnpm sim:fit` | Refits the run policy (card rewards, relics, the Fence, Study and Rest, which leads to follow) to the game as it is now, and writes its table to `packages/sim/policy/run-policy.json`, which every bot loads. Run it after any change to cards, relics, cases or the economy. It measures the play rates (a census of 40 runs), then labels decisions by lookahead (each option of a card reward, board day or Fence screen taken on the same public samples and the act played out by T2: survival first, then act damage, plus `--bench-acts` acts (default 0, measured; 8 fights each) of the STAND-IN bench's value of the build the act leaves, played by G1), fits the weights with each benefit held at zero or more and each cost at zero or less and prints how well they predict held-out decisions, with each reward card's lookahead verdict in `packages/sim/out/fit/cards.tsv`. Every stage is saved under `--dir`, each label as it lands (one job a decision), so a stopped fit carries on from its labels when run again; `--bench` labels the STAND-IN bench too (any `--bench-acts` above 0 does). With `--content`, `--tuning` or `--hard` it fits that game and writes `<dir>/table.json`, which `--policy PATH` plays by. The default (`--runs 40,20`: 40 labeled runs, then 20 played by the first fit; 4 samples a decision) runs on the default workers (the fast cores less 4, every sim tool's); `notes/loops-game.notes.md` has its measured time. `--refit` alone takes seconds. |
| `pnpm sim:bench --skill expert --runs 50 --workers 4` | The STAND-IN bench (until Acts 2 and 3 exist): plays a preset's runs to the end of Act 1 and scores each build they leave on ten harder fights made from Act 1's cases (every enemy with more HP and harder hits, steps asking more, waves a turn earlier; `packages/sim/src/bench.ts`), each from full HP, played by `--bench-skill` (default expert) on `--bench-samples` shuffles (default 2): HP lost and deaths by fight, and the bench's value of a build with its 95% interval. `--starter` scores the starter deck; `--bare` also scores each build without its relics, paired. Every line it prints says it is a stand-in. |
| `pnpm sim:spread --skill expert --runs 60 --samples 8 --workers 4` | The draw's spread: plays a preset's runs and plays every ordinary case they follow again from the board it was followed from, the same deck into the same case, on `--samples` other shuffles; prints, overall and by case, the HP a shuffle costs, the spread within a fight against the spread between fights, and the share of fights with a clean shuffle and a costly one. |
| `pnpm sim:cases --skill expert --boards FILE --workers 4` | The case bench: ordinary cases one at a time, from the boards a preset met them on. `--harvest FILE` plays the preset's runs (`--runs`, `--seeds`) and writes every ordinary case's board (the state it was followed from, and the follow; a cold open by its seed). `--boards FILE` plays each board again, the same deck into the same case, on `--shuffles` shuffles (default 4) under the content given (`--content`, `--tuning`), so a change to a case is read on the decks that really met it; prints the ordinary lines, each case against the rulings' lines and the draw's spread by case. `--case id,id` and `--max N` (boards a case) narrow it; `--a "..." --b "..."` plays two configurations on the same boards and shuffles and gives each case's difference with its 95% interval. |
| `pnpm discover --game @yard/content-noir#noir --hard --budget full` | The strategy-discovery player (`packages/discover`, its README): plays a game it knows nothing of and writes what a strong player would learn to `packages/discover/out/<game>-<difficulty>-<seed>/report.md` and `report.json`: the strongest builds a run can reach and what they are made of, every card's and relic's value by forced in and out, how each card is best used (played, spent for its text, spent for its marks), what each upgrade and each kind of action between fights is worth, the outliers, the gap between the shipped expert and the strongest line found, and the pilot's regret against a deeper search. Every claim is a paired difference with its interval and is measured again on held-out shuffles. `--fights a,b --hp N` plays those cases and no whole run; `--set key=value` moves one number of the budget; `--workers N` (default 4). |
| `pnpm discover:plant --seeds 1,2,3` | The proof that the discovery player finds what is there: runs it on generated games (`packages/content-plant`) that hide a two-card combination, a card whose spending beats its play and an upgrade worth far more than the others, among decoys. Prints what it found for each and exits 1 unless every game passes. |
| `pnpm discover:probe --seeds 1,2 --mode lab\|runs` | The second proof, on a game its builder never saw (`packages/content-probe`): a pair by enabling (a card that cannot be played without the other), a card that pays only at three copies, a trap, and a day off that beats the reference's mix. Prints what the report says of each and what it read; exits 1 if the trap is called good. `pnpm discover:probe-truth` measures each plant without the tool. The three-copy card is a known miss (`notes/discover-verify.md`). |
| `pnpm sim:calibrate --skill newcomer --salts 50 --dev 300 --workers 4` | Reads a bot against the model players of `playtests/pilot-1` (their record, `packages/sim/players/pilot-1.json`): plays their four seeds once per salt and the dev pool, and prints each line that decides Act 1 (survival; HP lost, turns and the turn the named enemy died at normal cases, each elite and the boss; Study, Rest and the Fence a run; fights and leads a run; plays and spends a turn) with the players' mean and standard error and the bot's z, then the bot's draft read on the players' own card rewards and the take rates of the cards they saw most. `--fit PATH` plays nothing and writes a run policy table fitted to the players' card rewards and board days (`packages/sim/policy/newcomer.json` is one). `packages/sim/bin/players-record.ts` rebuilds the record by replaying the logs on the build they were played on. |
| `pnpm sim:coverage [encounters] [runs] [t2runs]` | The fire census: random and greedy encounters and runs plus T2 runs, every step under the Tier 0 checks, then every card never played, relic or Habit trigger never fired, enemy or Scene action never shown, lead never offered, case never started, flag never set and counter at zero. Exits 1 on any crash or broken invariant. |
| `pnpm sim:forks` | Plays bible part 1 section 9's forks 1, 2, 4, 6, 7 and 8 (Fork 3 is retired: the owner set drinking's numbers): every arm on the same dev seeds under T2 and the skill dial's middle, and under the archetype-forced decks where a fork is per archetype; reruns any arm that looks better on the confirm pool. Writes a table per fork with its thresholds to `packages/sim/out/forks/`. `--runs N`, `--forks 1,4`, `--no-confirm`. |
| `pnpm wiki:build` | Builds the wiki into `packages/wiki/dist`: a page per card, relic, enemy, status, keyword, rules section and worked example, with the rules quoted from the bible. Runs every check first. |
| `pnpm wiki:check` | Runs the wiki's checks alone: the rules data against the bible, every example through the engine, enemy sentences against simulated fights, card text against effects, links, and the rule-coverage ratchet. `--raise-baseline` records new coverage. |
| `pnpm client:dev` | Starts the browser game on Vite, port 4317, after syncing the art and rendering the sounds. |
| `pnpm client:build` | Writes the browser game as a static site to `packages/client/dist/`, with the wiki copied to `dist/wiki/` when `pnpm wiki:build` has run. Every URL is relative, so the site works from any subpath. |
| `pnpm client:test` | Runs the client's Vitest suites alone (vitest's `client` project; `pnpm gfx` runs them). |
| `pnpm client:e2e` | What `pnpm full` runs: builds the site, then plays it in Chromium through the real controls (`packages/client/e2e/`): a won Act 1 run, a run that ends in a death and every executable example, checking the page against a Node copy of the game after every action; SPEC §15's acceptance list; the sound over a played run; a lost run's account. Writes screenshots, `shots/cue-census.json` and `shots/acceptance.json` under `packages/client/`. |

**Tunings.** The game ships two named tunings (BRIEF 5.11): **loose**, the content as written and the default, and
**extra loose**, which sets numbers on top of it (`packages/content-noir/src/tunings/`; the wiki's Tunings page lists
every difference). A run is started under one and keeps it in its state. Every sim command takes `--tuning
extra-loose` (a bare name; `--tuning path=value` stays a number override), as do `pnpm play`, `pnpm play:session new`,
`pnpm game:soak` and `pnpm game:frames`. The wiki is loose's (its worked examples check loose's numbers); every
page says so, and its Tunings page shows every number extra loose changes, cards and relics in the text each prints.

`pnpm play` takes `--seed N`, `--hard`, `--tuning NAME`, `--example ID` and `--json`. With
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
| `packages/client` | The browser game: a static React and Pixi site that runs `step`, `legalActions` and `observe` in the page and animates each step by replaying its events. Its own [README](packages/client/README.md) says how it is laid out. |
