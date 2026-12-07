# The game as a training environment, measured

Feasibility study, reinforcement learning on a language model that plays
HYPERDRAFT YARD (2026-12-06). This note covers the environment side only: how
a run is driven from code, how many decisions it takes, how big each decision
is, how fast the engine steps, what teachers and reward signals exist, how
hidden information is kept, what a Python trainer needs, the hardware, and the
run log as a data format. It makes no claim about the models themselves
("Quern", "Inkling"); other notes in this folder cover them.

## Labels

- **[measured]** I ran it today on `yard-core2` (head 157e0833, Act 1 only,
  content of 2026-12-06). Commands and scripts are in the appendix. The
  machine's load average was 250 to 385 on 16 cores throughout, from other
  runs, so every time is an upper bound (see section 5).
- **[checked: path]** I read it today in that file. For a number, that means
  another step measured it and wrote it down; I did not rerun it.
- **[known]** my own knowledge, which may be up to about six months old.
- **[guess]** my estimate, with its reasoning.

No web was used for this note.

## The answer in one page

| Question | Answer | Label |
|---|---|---|
| How a run is driven | Three pure functions over plain-JSON state: `legalActions`, `step`, `observe`. An action is a small JSON object with a canonical string key. A JSON-lines text driver for one game exists (`pnpm play --json`); no batch bridge exists. | checked: `packages/core/src/engine/step.ts`, `packages/protocol/bin/play.ts` |
| Decisions in an Act 1 run, Hard | Expert 166 mean (159 median, P90 211, max 289); newcomer 145 mean (140 median, P90 205). Won runs: expert 168, newcomer 222. | measured |
| Decisions in a fight | Expert 17.6 mean (14 median, P90 37, max 92); newcomer 19.7 mean (17 median, P90 34, max 86). About 4.5 player turns a fight, 3.8 to 4.4 decisions a turn. | measured |
| Decisions between fights, a run | Expert 26.6; newcomer 18.8. Card rewards, the board's day, the Fence, Study, relics. | measured |
| A whole three-act run | 824 actions in the expert's one fully replayed won run. No three-act game is on the gameplay branch. | checked: `yard-acts/yard/notes/acts-check.md` |
| One decision's prompt | About 400 tokens as the text game prints it (median 392 to 399, P90 563 to 576, max 2,212); about 340 in the compact form (brief card texts, spends on one line). The 66 KB manual a model player reads first is about 16,600 tokens. Tokens are characters / 4 throughout. | measured |
| Legal actions a decision | Median 11, P90 25, max 94 (expert) and 141 (newcomer) over all decisions. In a fight, about 70% of the list is end-of-turn spend sets. | measured |
| Engine speed | Under load 250 to 385: `step` 39 µs CPU (81 to 91 µs wall), `observe` 214 µs CPU, the text 35 µs. A step with its observation and text is about 0.3 ms CPU. The 2026-12-02 bench gave 8 µs a step (its load was not recorded). Whole Act 1 runs: random 166 a CPU-second (they die on day 1), greedy 5.5, expert 0.47 (2.1 CPU-seconds a run). | measured; checked: `notes/integrate.notes.md` |
| Cores | Apple M4 Max: 12 performance and 4 efficiency cores, a 40-core GPU, 64 GB unified memory, macOS 26.5.2. | measured (`sysctl`, `system_profiler`) |
| Teachers | The `expert` preset (one-turn search plus a fitted run policy) is the strongest shipped player: 91.7% of Act 1 Hard, 2 of 120 three-act Hard runs. Here it won 181 of 200 Act 1 Hard runs. A forced "owner's deck" line survives Act 1 Hard 96.3%. A strategy-discovery tool (`discover`, branch `yard-meta`) is being built. | checked: `notes/tune-damage-census.notes.md`, `docs/yard/harness/audit-players.md`, `yard-meta/yard/notes/discover.notes.md` |
| Rewards besides winning | HP lost a fight, how a case closed (cracked, passed by fighting, lost) and in how many turns, the T2 leaf value in HP units, lookahead labels, the stand-in bench score of a build, the discover lab's fight value. | checked: code named in section 8 |
| Hidden information | `observe` hides the run seed, the unseen pile's order, next turn's drink rolls and unshown enemy picks. A trainer must see only `observe` and `narrate`/`playerEvents`, never `GameState` or raw step events. | checked: `packages/core/src/engine/public-sample.ts` |
| The owner's own play | No recorded run of the owner's exists on this machine. His account (two Hard runs, the second lost close at the final boss, a draw, Grit, multi-hit and Block deck) is in BRIEF 5.10 and 5.11. | checked (section 7) |

What it means for RL [guess, from the numbers above]: the engine is not the
bottleneck for a language-model player. One decision costs the engine about
0.3 ms of CPU and the model hundreds of generated tokens. The problems are
episode length (145 to 166 decisions for Act 1, about 800 for three acts) and
reward sparsity on Hard (the best shipped player wins 1.7% of three-act runs,
the newcomer preset 7% of Act 1 alone). A trainer should start on single
fights and Act 1, with HP lost per fight as the dense signal, and imitate the
expert before it reinforces anything.

## 1. How a run is driven from code

### 1.1 The core contract [checked: `packages/core/src/index.ts`, `actions.ts`, `engine/step.ts`]

- `newRun(game, { seed, difficulty, ... })` returns a `GameState`. Optional
  fields set the deck, HP, gold, relics, flags and forced rolls, so any start
  can be built. `encounterState(game, setup, seed)` in `@yard/sim` starts a
  single fight from a deck, relics, HP and a case.
- `legalActions(game, state)` returns `{ key, action }[]` in a fixed order:
  plays (hand order, then target), then end-of-turn spend sets (by size, then
  ascending uids), or the answers to a pending choice, or the screen's
  actions. It is empty only when the run is over.
- `step(game, state, action, { events })` never mutates its input. It rejects
  any action whose key is not among the legal keys, and returns the legal set
  with the rejection. On success it returns the new state and event blocks.
  `events: false` skips the log; the state is identical either way.
- `observe(game, state)` returns the `Observation`: `run` (act, day, HP,
  gold, deck, relics, flag meanings), `screen` (one of encounter, board,
  reward, fence, study, over) and `legal`.
- The 17 action types: `play` (card uid, target enemy uid or null), `endTurn`
  (the set of cards to spend, and whether an open optional step takes symbols
  first), `scryPlace` (an index in the window or discard), `chooseCard`,
  `doneChoosing`, `follow` (a lead, a route), `offDuty` (rest, study or
  fence), `walkBeat`, `takeCard`, `skipCard`, `takeRelic`, `buyCard`,
  `buyRelic`, `removeCard`, `leaveFence`, `upgrade`, `finishStudy`. Actions
  name cards and enemies by stable uid, never by hand position.
- An action's canonical key is a short string such as `play:12:e3`,
  `endTurn:4,9:opt` or `takeCard:haymaker`. A recorded key replays exactly.
- Every roll is keyed by what it decides (rule 129), so a run is a pure
  function of seed, setup and actions. The state survives a JSON round trip
  (Tier 0 checks it on every step: `packages/sim/src/bot.ts` line 346), and
  `SCHEMA` is 10.
- On this branch a run ends after Act 1's boss ("won" means Act 1 survived).
  The three-act game is on `yard-hub`.

### 1.2 The text game [checked: `packages/protocol/src/text.ts`, `names.ts`, `narrate.ts`, `bin/play.ts`]

- `renderObservation(obs, opts)` prints the screen: the run line, the case
  track with the open step marked, enemies with intents and computed numbers
  (Incoming after Block, statuses with their rule text), the hand with marks,
  the window, piles, what next turn reads, and the numbered legal actions by
  name. Two options make the compact form: `known` leaves out card texts
  already shown this encounter, and `compactSpends` prints the spend sets as
  one line ("spend 1 to 2 of: ...").
- `actionNames(obs)` names each legal action from the observation alone;
  `parseCommand` reads a number or a name back to a legal action.
- `narrate(events, before, after)` turns a step's events into the lines a
  player is shown. It reads only `playerEvents`, never the unseen order or a
  hidden intent.
- `pnpm play [--seed N] [--hard] [--json]` reads one command a line from
  stdin. With `--json` it prints one line per state:
  `{"happened": [...], "observation": {...}, "actions": [{"n", "name", "key"}]}`,
  and `{"error": ...}` for a refused command. This is a working JSON-lines
  bridge for one game per process, with no reset, no reward field and no
  batch.

### 1.3 How a model player is driven today [checked: `packages/players/src/session.ts`, `bin/session.ts`, `bin/codex-player.sh`, `briefs/newcomer.md`, `notes/tier2-pilot-1.md`]

- The session driver, `pnpm play:session <verb> --dir D`, keeps a run in a
  folder: `new --seed N [--hard]`, `act [--brief] "c1; c2; ..."`, `show`,
  `replay`, `summary`, `check`. A model plays across many shell calls, one
  batch of commands a call.
- A batch stops early when the screen changes, a new encounter or turn
  starts, or a scry reveals a card, because later commands were written
  before the player could see that. A number is refused after the first
  command of a batch, since it names a line of a screen that has changed.
- Every applied action is a line of `log.jsonl` with the typed command, the
  canonical key, state hashes before and after, where it stood, and the
  narration shown. Refused commands go to `rejects.jsonl`. `replay` rebuilds
  the run from the seed and checks every hash.
- The newcomer brief has the model read the manual (66 KB, about 16,600
  tokens) and nothing else, then send whole turns as batches.
  `codex-player.sh` runs Codex (default `gpt-6.2-sol`, 3-hour limit); Claude
  players run as workflow agents with the same brief.
- Pilot 1 (2026-12-03, an older build, Act 1 Regular): 15 runs of Haiku,
  Sonnet, Opus and Codex took 115 to 236 log lines (actions), 62 to 138
  driver calls and 5 to 25 minutes a run; 13 of 15 won. No model has played
  Hard, and only one model pilot ran.

### 1.4 How a bot is driven [checked: `packages/sim/src/bots.ts`, `harness.ts`, `model.ts`]

A `Bot` has `decide(obs, model)`: it gets the `Observation` and a
`PublicModel`, which hands out determinized samples of the state keyed by a
fingerprint of public information. `playMeasuredRun` holds the true state and
calls `observe`, `publicModel`, `decide` and `step` in a loop. The audit's
deck lab is the same loop in eight lines over `encounterState`.

## 2. Decisions per fight, per act and per run [measured]

Act 1 on Hard, the first 200 (expert) and 100 (newcomer) seeds of the dev
pool, every action counted as one decision as a stepwise agent would take it.
The newcomer won 7 of 100 Act 1 runs; the expert 181 of 200 (90.5%; the census measured 91.7% on dev[0..300)).

| | expert | newcomer |
|---|---|---|
| fights a run (mean) | 7.9 | 6.4 |
| decisions a run, mean / median / P90 / max | 166.4 / 159 / 211 / 289 | 145.0 / 140 / 205 / 298 |
| decisions a won run (mean) | 168 | 222.3 (7 runs) |
| in fights / between fights (mean a run) | 139.8 / 26.6 | 126.3 / 18.8 |
| decisions a fight, mean / median / P90 / max | 17.6 / 14 / 37 / 92 | 19.7 / 17 / 34 / 86 |
| player turns a fight (mean) | 4.6 | 4.5 |
| decisions a player turn | 3.81 | 4.35 |
| decisions with one legal action (a run) | 3.6 | 2.3 |

By kind, mean a run (the expert's column first):

| Kind | expert | newcomer | Legal actions when it is taken (newcomer, median / P90 / max) |
|---|---|---|---|
| play a card, no target | 39.0 | 37.1 | 15 / 26 / 94 |
| play a card at an enemy | 52.7 | 45.3 | 19 / 31 / 141 |
| end the turn, spending cards | 31.2 | 21.4 | 7 / 16 / 71 |
| end the turn, spending none | 4.6 | 6.5 | 4 / 11 / 23 |
| scry placement | 11.4 | 14.9 | 2 / 4 / 10 |
| hand choice (Exhaust, put on top) | 1.0 | 1.1 | 3 / 5 / 7 |
| card reward (take one of 3, or skip) | 7.8 | 5.5 | 4 / 4 / 4 |
| relic reward | 2.0 | 1.4 | 2 / 2 / 3 |
| board day: follow a lead | 6.0 | 5.1 | 4 / 7 / 9 |
| board day: a day off (Study / Rest / Fence) | 4.0 | 2.5 | 6 / 8 / 9 |
| Study upgrades | 3.5 | 0.3 | 16 / 18 / 21 |
| the Fence (buy, remove, leave) | 3.3 | 4.1 | 5 / 22 / 26 |

Per act and per whole run:

- **Act 1** is the whole run on this branch: the rows above.
- **Three acts** [checked: `yard-acts/yard/notes/acts-check.md`]: the expert's
  won three-act run that the acts check replayed took 824 actions. The audit
  puts a three-act run at "about 150 turn plans and 60 run decisions"
  [checked: `docs/yard/harness/audit-players.md` section 3, an estimate
  there]. I did not measure a three-act run: the task confines my runs to the
  gameplay branch, which has Act 1 only. [guess] 824 is about 5 times the
  168 of a won Act 1 run, so Acts 2 and 3 take about 650 decisions between
  them and run longer than Act 1. That rests on one run.
- **Turn-batched** [measured]: if a whole turn is one model call, as the
  session driver already allows, the newcomer's Act 1 run is 48 calls (no
  scry interruptions) to 64 (a call for each scry or hand choice); the
  expert's 63 to 76. That is the count to budget for a model player, about
  40% of the stepwise count.

## 3. Prompt size of one decision [measured]

Characters / 4 as the token estimate, over every decision of the runs above.
"Full" is `renderObservation(obs)` as the text game prints it, legal actions
included. "Compact" is the same with `known` (card texts already shown this
encounter left out) and `compactSpends`. "JSON" is the `pnpm play --json`
line (narration, observation and named actions), which repeats the legal set
twice.

| Form | expert, mean / median / P90 / max | newcomer, mean / median / P90 / max |
|---|---|---|
| full text, every decision | 400 / 392 / 563 / 1,772 | 409 / 399 / 576 / 2,212 |
| full text, in a fight | 424 / 405 / 571 / 1,772 | 429 / 410 / 583 / 2,212 |
| full text, between fights | 275 / 267 / 525 / 952 | 269 / 256 / 493 / 789 |
| compact text, every decision | 339 / 335 / 452 / 952 | 344 / 344 / 447 / 789 |
| `play --json` line | 2,374 / 2,394 / 3,166 / 6,795 | 2,455 / 2,435 / 3,295 / 8,605 |
| observation JSON alone | 2,122 / 2,191 / 2,711 / 4,479 | 2,203 / 2,232 / 2,853 / 5,423 |
| a whole Act 1 run, full text summed | 66,558 / 64,414 / 83,411 / 119,949 | 59,214 / 56,333 / 84,531 / 122,724 |
| a whole Act 1 run, compact summed | 56,313 / 54,184 / 69,889 / 105,295 | 49,887 / 48,288 / 70,886 / 103,655 |

- The fixed prefix is larger than any decision: the manual is 66,384
  characters, about 16,600 tokens [measured: `wc` on
  `packages/wiki/dist/manual.md`, built 2026-12-06 18:24]. The manual's own
  count is 11,979 words [checked: `notes/tune-midcheck.md`].
- The compact form saves only about 15%, because the observation is already
  short. The text form is about 5 times smaller than the observation JSON,
  which carries every card's text and every action twice.
- [guess] A model player with a cached prefix and no transcript reads about
  16,600 + 340 tokens a decision; an Act 1 run is then 50,000 to 56,000
  fresh prompt tokens, a three-act run about 5 times that. Keeping the
  transcript instead grows the prompt with every decision. In AgenticSTS's
  comparison two agents that kept one used 66 to 90 times more fresh tokens
  per score point, an operational comparison and not an ablation
  (`docs/yard/research/llm-players.md` §2).

## 4. Branching factor [measured]

| Decisions | expert, mean / median / P90 / max | newcomer, mean / median / P90 / max |
|---|---|---|
| all | 13.0 / 11 / 25 / 94 | 13.2 / 11 / 25 / 141 |
| in a fight | 14.4 / 14 / 27 / 94 | 14.3 / 13 / 27 / 141 |
| in a fight, plays and spends on offer | 15.6 / 15 / 27 / 94 | 15.9 / 15 / 27 / 141 |
| of those, plays | 4.5 / 4 / 9 / 33 | 4.9 / 4 / 10 / 25 |
| of those, end-of-turn spend sets | 11.0 / 11 / 16 / 84 | 11.0 / 11 / 16 / 128 |
| between fights | 5.8 / 4 / 13 / 19 | 5.8 / 4 / 18 / 26 |

- The list is dominated by end-of-turn spend sets: every subset of the
  spendable cards up to the spend limit (2 in noir's economy, raised by some
  cards and relics), doubled when an optional step is open
  [checked: `packages/core/src/engine/turn.ts` `spendSets`,
  `packages/content-noir/src/economy.ts` `tuning.spendLimit`]. The widest
  decision measured, 141 actions, is 13 plays and 128 spend sets (newcomer);
  the expert's widest, 94, is 10 plays and 84 spend sets.
- [guess] A network policy should factor the end of turn into one bit per
  spendable card plus the optional flag, which leaves about 5 plays and 5
  spend bits a decision. A model player already gets the spends as one line in
  the compact form.

## 5. Engine speed and cores [measured]

All under a load average of 250 to 385 on 16 cores from other runs. CPU
times come from `process.cpuUsage()` around each call (0.4 µs a call);
wall times from the repo's own bench. Random play inside random encounters,
event log off, unless stated.

| What | Time | Note |
|---|---|---|
| `step` | 39 µs CPU; 81 to 91 µs wall (3 runs of `packages/sim/bin/bench.ts 3000`, 33,291 actions each) | 2026-12-02 on this machine, load not recorded: 8.0 to 8.4 µs wall [checked: `notes/integrate.notes.md`] |
| `legalActions` | 10 to 15 µs CPU | |
| `observe` | 214 µs CPU | the costliest call: it plays the end of the turn forward on a copy (`forecastTurn`) and, in a case with enemies, what clearing the room brings, on a copy redrawn from public information |
| the text (`renderObservation`) | 35 µs CPU | |
| `cloneState` | 2.6 µs CPU | |
| `publicSample` (a determinized copy for a planner) | 36 µs CPU | |
| a step as an environment serves it (legal, step, observe, text) | about 300 µs CPU | about 3,000 to 3,300 steps a CPU-second; random whole runs, which also call `observe` each step, gave 330 µs an action |
| whole Act 1 runs, random policy | 166 runs a CPU-second (18 actions a run; all die on day 1 or 2) | measured: `measure.ts runs 300 hard random` |
| whole Act 1 runs, greedy (G1) | 0.18 CPU-seconds a run, 5.5 runs a CPU-second (100 runs, 53 s wall); 129 actions a run | |
| whole Act 1 runs, expert (T2), Hard | 2.1 CPU-seconds a run, 0.47 runs a CPU-second (40 runs, 6.5 s wall a run); 168 actions a run | today on `yard-meta` at load 20 to 37: 1.10 s a run a thread [checked: `yard-meta/yard/notes/discover.notes.md`]; mean 0.6 to 1.1 s, some runs up to 4.5 s alone [checked: `yard-bots/yard/notes/bots-check.md` D5] |
| whole Act 1 runs, expert, Regular | 3.3 CPU-seconds a run, 0.31 runs a CPU-second (40 runs, 10.9 s wall a run); 164 actions a run | |
| a three-act Hard run, expert | 4.6 s a thread at load 30 to 60 (most die in Act 2) | checked: `docs/yard/harness/audit-players.md` A5 |
| an elite or boss fight in the lab, T2 | 0.3 s (start deck) to 0.7 to 2 s (a real build) a thread | checked: `yard-meta/yard/notes/discover.notes.md` |

- **The limiter is not settled.** `step` costs 39 µs of CPU today against 8
  µs of wall time on 2026-12-02. Two causes fit, and I could not separate
  them without a quiet machine: CPU time inflates under contention (shared
  caches, threads moved to efficiency cores), and the rules have grown since
  2026-12-02. One check points at contention: the same expert Act 1 Hard run
  cost 1.10 s a thread at load 20 to 37 today (discover notes) and 2.1
  CPU-seconds here at load 300. So the quiet-machine cost of today's build is
  unverified [guess: 2 to 5 times faster than the table].
- The timing passes did the work they claim: the uninstrumented expert pass
  on dev[0..40) won the same 37 runs in the same 6,717 actions as the
  instrumented pass on those seeds.
- Node runs one thread a process. One process a performance core gives 12
  environments in parallel; the four efficiency cores are slower.
- [guess] At about 3,000 to 3,300 steps a CPU-second, 12 processes serve
  about 36,000 to 40,000 steps a second under today's load, about 250 Act 1
  runs a second at 145 to 166 decisions. That is far
  more than any language model generates decisions; it matters only for a
  small network policy or for search inside training.
- **Cores on hand** [measured: `sysctl hw.ncpu hw.memsize hw.perflevel0.physicalcpu
  hw.perflevel1.physicalcpu`, `system_profiler SPDisplaysDataType`]: Apple M4
  Max, 16 cores (12 performance, 4 efficiency), 40 GPU cores, 64 GB unified
  memory. The rented server (GTX 1080 with 8 GB, 64 GB RAM) is as the task
  states it; I did not log in to it.

## 6. Teachers and their strength on Hard

### 6.1 The presets and bots [checked: `packages/sim/src/cli.ts` SKILLS, `bots.ts`, `turn-search.ts`, `encounter-search.ts`, `lookahead.ts`]

| Player | In a fight | Between fights | Budget | Act 1, Hard | Three acts, Hard |
|---|---|---|---|---|---|
| random (R0) | a random kind of action, then a random action of it | the same | none | 0 of 300 [measured] | 0 |
| greedy (G1) | one play at a time, by T2's leaf | the expert's run policy | 1 node a decision | 49 of 100 [measured] | not run |
| **expert** (T2) | searches the turn: beam 10, 120 nodes, 3 re-drawn samples at a draw (less one standard error), scry placed one card at a time, a separate search for a winning kill | linear scores fitted to lookahead labels (6.3) | 1.1 s an Act 1 run a thread at load 20 to 37; 2.1 CPU-seconds at load 300 | 91.7% (275 of 300) [checked: `notes/tune-damage-census.notes.md`]; 181 of 200 (90.5%) on dev[0..200) [measured] | 2 of 120 won, 16 reach Act 3 [checked: `audit-players.md` A5]; 0 of 100 on confirm seeds [checked: same, section 1.3] |
| mid | T2 picking at random among plans within 10 HP-equivalents of its best | the expert's table | as T2 | 20.3% [checked: census] | 6 of 100 reach Act 2 [checked: audit 1.3] |
| newcomer | T2 within 7, rushing the case's named enemy | a table fitted to 14 model-player runs, sampled at temperature 4 | as T2 | 7 of 100 [measured]; its fight dial and rush were fitted to model players on older rules and are uncalibrated since 2026-12-04 | not run |
| careless | T2 within 14, the same rush | the newcomer's | as T2 | not run | not run |
| C3 | T2's 4 best plans that start differently, each rolled 12 turns ahead on 8 samples with a small T2 | the expert's | about 5 times T2 | not run in whole runs | in the audit's lab, 23 of 28 fights against T2's 24 |
| P4 | T2 | the best 4 options each played 3 sampled futures a day ahead, plus the boss as a probe | 1 to 4 minutes a run | not used since 2026-12-03 | not run |

- **Forced builds** [checked: census]: `--archetype SYMBOL`, `--prefer` and
  `--omit` cards, relics or leads, `--upgrade-first`. The "owner's deck"
  line (prefer the Grit, multi-hit, draw and Block cards the owner named;
  upgrade those first) survives Act 1 Hard 96.3% (289 of 300) against the
  expert's 91.7%, paired +4.7 points [1.1, 8.2]. It is the strongest line
  found. Forced decks by theme symbol are weaker (57.7% to 83.7%).
- **Deeper search does not help much.** Twice and five times T2's budget won
  no more lab fights, and a search four times larger cut Act 1 Regular damage
  by only 1.4 HP a run [checked: `audit-players.md` section 3 row I;
  `notes/tune-midcheck.md`].
- **The discovery tool** [checked: `yard-meta/yard/notes/discover.notes.md`,
  head 10bff928]: `pnpm discover --game <module>#<export> [--hard]` plays a
  game no one has explained to it: a deck lab on fixed elite and boss fights
  with shared shuffles, card values by forcing in and out, usage modes,
  upgrade values, pairs, a build search inside what a run can reach, forced
  whole-run arms for each kind of between-fight action, a refit of the pilot's
  leaf, and the pilot's regret against a deeper search. It found all three
  planted answers on a generated game (six seeds, 6 thread-minutes each). On
  noir a full run is "hours, not minutes": a fight of a real build costs 0.7
  to 1.9 thread-seconds under load, and the noir run was still going this
  evening with a disk cache so it can resume. First readings in its notes:
  spending Spit on Your Hands is worth +4.8 HP a fight [2.3, 7.4] on 64
  held-out fights, and the best build on Act 1's own fights is a Block engine
  that outlasts them in 15 turns, so it now reads builds again against
  enemies with 1.5 times the HP as a stand-in for later acts. No noir report
  exists yet. Baseline it measured: the expert survives Act 1 Hard 63 of 80
  (79%) at its start commit 2562539f.

### 6.2 What the teachers are worth to a learner [guess]

- The expert is the cheapest demonstrator: 1.1 to 2.1 CPU-seconds an Act 1
  run, so 12 processes give 20,000 to 39,000 runs and 3 to 6.5 million
  labelled decisions an hour. It is also weak where it matters: it never sees past the next enemy
  turn and scores cards one by one, so cloning it caps the student near
  1.7% on three-act Hard.
- The owner's-deck line is the better target for the draft, and the expert's
  T2 is still its fight pilot.
- The lookahead labels (6.3) are already a policy-improvement step: each
  option of a run decision is played to the end of the act on shared samples.
  A trainer could use them as advantage targets for run decisions.

### 6.3 How the expert decides what a good move is [checked: `packages/sim/src/eval.ts`, `policy.ts`, `fit.ts`]

This answers the owner's question "What rules is it using? How does it know
what's a good move?"

- **In a fight** it tries the ways to play this turn (which cards, in which
  order, at which targets), up to 120 positions. For each it ends the turn
  there, spends the cards left in the best way, runs the enemy turn on a
  sample of what is hidden, and scores the position in HP units: 1 per point
  of its own HP, -0.6 per enemy HP left, -4 per enemy still standing, +14 per
  case step filled and +10 for a step's progress, +150 for winning the fight
  and -1,000 for dying, plus fixed prices for statuses (its own Grit +2 a
  stack, an enemy's Shaken +2, Exposed +0.5), for Drunk, for Junk and for the
  cards it will draw next. It plays the best line and searches again when a
  draw shows something new. These weights were set by hand and checked by
  A/B runs, mostly on Act 1 Regular.
- **Between fights** it scores each option as a weighted sum of what the
  card, relic or upgrade does, read from the card's rules data: damage,
  Block, draw, scry, energy, statuses, Grit, symbols against the deck's,
  cost and more, 25 features in all. The weights are fitted by ridge regression: from real
  decisions, each option is played to the end of Act 1 by T2 on shared
  samples and valued at minus the HP lost, minus 100 for a death. The shipped
  table was fitted from 1,105 decisions of 60 runs.
- **Its blind spots** [checked: `audit-players.md` 1.2]: nothing after the
  next enemy turn except through fixed weights (Grit is worth 2 HP a stack on
  turn 1 of a ten-turn boss and on the last turn of a short fight alike); no
  term for how cards work together; spending a card valued at a flat half;
  labels that end with Act 1 and were made on Regular.

## 7. The owner's play against the bots

**Telemetry: none found** [checked today, 20:55]:

- `playtests/owner-runs/` in this worktree is empty, as the run-log step
  found at 17:07, 19:20 and 19:40 [checked: `yard-ux/yard/notes/runlog.notes.md`].
  No other worktree has an owner-runs folder, and `yard-ux`'s dev log folder
  (`packages/client/.runlog/`) does not exist.
- The builds the owner played from (`art-runs/yard-noir/review/play-build-1204`,
  yard-hub 17a6f39b, and `play-build-1206`, yard-hub cc6254d2) keep the run in
  the browser's local storage only (`yard.noir.save`, a journal of action keys
  for the current run). `play-build-1204/send-run.html` posts that save to a
  local port; no saved copy of a sent run is on disk.
- So every comparison below is with the owner's own account, not his logs.

**What he reported** [checked: `docs/yard/BRIEF.md` 5.10, 5.11]: two runs on
Hard on build 17a6f39b; the second lost "close" at the final boss. His deck:
draw-heavy, Grit (strength) gain, multi-hit, big Block; spending Spit on Your
Hands for Grit was "incredibly powerful". Study is the usual day off, Rest is
for when you must.

**Against the expert on the same build** [checked: `audit-players.md` 1.3,
2.1, A4, A5]:

| | the owner | the expert preset |
|---|---|---|
| Three-act Hard | 2 runs; the second reached the final boss and lost close; how the first ended is not recorded | 2 of 120 won; 16 reach Act 3; 29% die in Act 1 |
| Spit on Your Hands | spent for Grit, his key card | spent 83% of the times it is in hand at a turn's end, but played 40% of the times drawn; the drafter ranks it 25th of 100 |
| The deck | draw, Grit, multi-hit, big Block | takes Haymaker at 97% of offers, Iron Jaw (Block that grows with Grit) at 0 of 29, Cross-Reference (draw) at 4% |
| Days off | Study usually, Rest when he must | Act 1 Hard on today's build: Study 1.80, Rest 0.98, Fence 1.20 a run [checked: census] |

The audit's verdict: "It is far below the owner ... by most of a run." The
forced owner's-deck line is the one player that beats the expert on Hard
(section 6.1). Once the owner plays a build from `yard-ux` on, every run is
recorded as he plays (section 10), and `pnpm sim:runlog` compares each of his
decisions with a bot's on the same state. How the bot judges a move is in
section 6.3.

## 8. Reward signals besides winning [checked: the code named]

| Signal | Where it is | Grain |
|---|---|---|
| Run result: won, lost, act and day reached | `state.screen` (`over`), `RunRow` (`sim/src/metrics.ts`) | run |
| HP lost a fight, HP at its end before the heal | `RunRow.fightHp`, `hpCurve`; the census | fight |
| How a fight ended: victory by cracking the case (rule 39), passing it by fighting (rule 181), or a loss; the turn it ended | `encounterEnded` event, `run.lastEncounter` (`core/src/state.ts`) | fight |
| Case progress: steps filled, symbols placed, optional steps, the rival's meter | the observation's `beats`, `optional`, `meter` | turn |
| Damage dealt, statuses applied, the largest turn, Grit and Bleeding by turns 3 and 6 | `sim:damage` census (`sim/src/damage-census.ts`) | turn, fight |
| T2's leaf value in HP units (the score in 6.3) | `sim/src/eval.ts` `evaluate` | after each turn |
| Lookahead label: an option's value as minus HP lost over the rest of the act, minus 100 for a death | `sim/src/fit.ts` | run decision |
| The stand-in bench: a build played into ten harder Act 1 cases, minus HP lost a fight, a death 100 more | `sim/src/bench.ts`, `build-value.ts` | build at the end of an act |
| The lab's fight value: HP left, a loss counting minus 40% of max HP, on fixed fights and shuffles | `yard-meta` `packages/discover` | build |
| Gold, relics, deck size, upgrades | the observation's `run` | any time |

[guess] For a learner the usable dense signal is HP lost per fight plus the
fight's result, with the run's result at the end. The leaf value is a ready
potential for shaping, but it carries the expert's blind spots into the
student. The bench and lab values grade a build without playing the rest of
the run, which is what a draft decision needs.

## 9. Hidden information [checked: `packages/core/src/engine/public-sample.ts`, `observe.ts`, `sim/src/model.ts`, `sim/test/hidden-twins.soak.test.ts`, `protocol/src/narrate.ts`]

- **Hidden:** the run seed and forced rolls (rule 129), and with them next
  turn's drink misses and dead symbols (rules 166 to 168); the order of the
  unseen draw pile (rules 85 to 90; its contents are public, as the deck
  minus every visible pile); each enemy's intent under Smoked Glasses (V34f);
  the pick under a Hesitate a card made (rule 56); a Scene's Quiet. Everything
  else in `GameState` is on the screen. The list lives in one file next to the
  state types, so a new hidden field is hidden there or nowhere.
- **What may be shown:** `observe` and `narrate`. The forecast inside
  `observe` runs on a copy whose hidden parts are drawn again from a fixed
  public seed, so it reads nothing hidden. A step's raw events do carry the
  unseen order and hidden picks; only `playerEvents` filters them (shuffles
  shown in uid order, hidden intents dropped).
- **What a trainer must never get:** the `GameState`, a step's raw events,
  the seed, or a clone of the true state to search in. A planner inside
  training gets `publicSample` copies, as the bots' `PublicModel` does.
- **How it is checked:** the hidden-twins soak test builds twins that differ
  only in a hidden part (seed, unseen order, a hidden pick) and asserts the
  same observation gives the same samples, plan key and decision. It ran for
  the expert and newcomer presets in the bots check.
- [guess] A bridge that returns only the observation (text or JSON), the
  legal keys and the narration is safe by construction; one that returns the
  state "for convenience" leaks the draw order.

## 10. The run log (branch `yard-ux`) as the data format [checked: `yard-ux/yard/notes/runlog.notes.md`, `packages/protocol/src/runlog/format.ts`]

- JSON lines, one file a run: a header (`format: 1`, game, build commit,
  content hash, schema, tuning hash, setup with seed, difficulty and cold
  open, run and player ids, who played: human, bot preset or model), one line
  per committed action (`n`, `key`, time in ms, undos, look-ups, a state hash
  every 50 actions), and a footer with a summary readable without replay
  (result, act, day, HP, deck, relics, each case's tier, how it closed, turns,
  HP lost, the biggest turn).
- Options, status and what happened are not stored: they are rebuilt by
  replaying the keys through the same build. A 500-action run is about 25 KB.
- Written by the browser client (Settings, RECORD RUNS, on by default), by
  `pnpm sim:runs --runlog DIR`, by `pnpm play --runlog FILE`, and by the
  session driver. `pnpm sim:runlog <files>` reads them, classifies decisions
  by kind (play, spend, scry, hand, pick, relic, day, fence, study) and
  compares each with a bot's choice on the same state.
- As training data [guess]: replaying a log gives (observation, legal set,
  chosen key) at every decision, the exact tuples behaviour cloning needs, and
  the footer gives fight-level rewards. The catch is the build: a log replays
  only on its content hash. The owner's 17a6f39b saves (schema 9) are refused
  by today's build and need a scratch checkout of that commit. A data set
  should store the commit with each log, which the header does.
- Not merged to `yard-core2`; nine defects from its look are open, among them
  that abandoned runs count as losses and that a torn line refuses a whole run.

## 11. What a Python trainer needs

Nothing below exists yet; each item names what it builds on [guess, from
sections 1 to 10].

1. **A batch bridge in Node**, one process a performance core, each holding
   K environments, speaking JSON lines over stdio. Requests: `reset {env,
   seed | setup, difficulty, start: run | act | fight}`, `step {env, key}`,
   and optionally `teacher {env, preset}` (the expert's choice, for
   imitation). Replies: `{env, obs, text, legal: [keys], names, happened,
   reward: {hpLost, fightEnded, way, won}, done, info: {act, day, hp}}`. It
   wraps `newRun` or `encounterState`, `step` with events on (for `narrate`),
   `observe`, `renderObservation` and `actionNames`, all of which exist.
2. **Observation encodings.** For a language model, the text (about 400
   tokens) or its compact form (about 340), with the manual as a cached
   prefix. For a network, a featurizer from the observation JSON. The run
   policy's card features (`sim/src/policy.ts`, 25 features read from each
   card's rules data) are a ready card encoder.
3. **The action space.** An index into the legal list, keyed by canonical
   key, works as is. A network does better with the end of turn factored into
   per-card spend bits (section 4).
4. **Versioning.** Each episode records the commit and content hash, since a
   content change silently changes the task. The seed pools (dev, confirm,
   frozen; `sim/src/seeds.ts`) separate training from evaluation seeds.
5. **Throughput** at about 3,000 to 3,300 steps a CPU-second under load, with an 8.8 KB
   observation JSON a step (about 30 MB/s a process) or 1.6 KB of text. JSON
   parsing in Python costs about as much as the step [guess]; send text or
   features, not the full observation, when the policy is a network.
6. **A curriculum** the engine already supports: single fights from a setup
   (`encounterState`), Act 1 runs, then three acts once the three-act game is
   on the trainer's branch.

## 12. Hardware on hand

- **The laptop** [measured]: Apple M4 Max, 12 performance and 4 efficiency
  cores, 40-core GPU, 64 GB unified memory, macOS 26.5.2. Today it also ran
  the other gameplay measurements at a load of 250 to 330.
- **The rented server** [as the task gives it; not checked]: a GTX 1080
  with 8 GB of VRAM and 64 GB of RAM.
- The environment needs CPU only: one Node process a core and about 0.3 ms of
  CPU a step. All GPU memory is left for the model.

## 13. Risks and unknowns

- Every time here was taken under heavy load. The quiet-machine cost of
  today's build is unknown; the only lighter-load figures are the 8 µs a step
  of 2026-12-02 (load not recorded) and the 1.10 s expert run at load 20 to
  37 in the discover notes.
- Act 1 only. A three-act decision count is one replayed run (824 actions);
  the per-kind mix of Acts 2 and 3 is unmeasured.
- The decision counts are the bots'. A model or human that plays differently
  (more scry, longer fights, more Fence visits) moves them; the newcomer's
  longer fights (19.7 decisions against 17.6) show the size of
  that effect.
- The game changes daily (the summons change of 5b18dbed re-recorded the
  trace today). A trained policy is tied to one content hash.
- No owner telemetry exists yet; section 7 compares bots with his words only.

## Appendix: how the numbers were made

Scripts in the session scratchpad (not in the repository):
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/rl-env/measure.ts`
and `analyze.ts`. They import the packages of
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2/yard` by path and
change nothing there.

- `node measure.ts decisions 200 hard expert hard-expert.json` and
  `decisions 100 hard newcomer hard-newcomer.json`: whole Act 1 runs on
  dev[0..N), the preset's flags from `SKILLS`; at each decision the kind,
  the legal count (and how many are plays and spends), the full and compact
  text, the `play --json` line and the observation JSON. `node analyze.ts
  <file>` prints the tables.
- `node measure.ts speed 3000`: random play in 3,000 random encounters,
  then 600 with `observe`, the text, a clone and a public sample timed each
  step. `node packages/sim/bin/bench.ts 3000` three times (wall clock).
- `node measure.ts runs N hard|regular random|greedy|expert`: whole runs
  without instrumentation, CPU and wall time.
- Load average during the runs: 250 to 385 (`uptime` before and after each).
