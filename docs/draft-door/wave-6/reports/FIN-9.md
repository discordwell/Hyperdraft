# FIN-9 report: Finance's port and its planner bot at Regular and Hard, the combat model, the hints and effects, and the activation's event

Branch `hd-w6/FIN-9`, cut at `b536b3938` (`hd-w6-all` with CORE-4 and CORE-5 merged, then the other early units). Scratch files named below are under `<scratch>/hd/w6/FIN-9/`. Every local run is on this Mac under `nice -n 10`; step 12's runs and the whole suite ran on the Linux suite box.

## What a caller sees now

- `src/ai/finance/port.py`: Finance's `GamePort`. `PORT` (the bot's) lists the engine's own `main`, `respond` and `choice` actions, mapped field by field, and at `attack` and `block` "No attack"/"No blocks" and the combat model's best 6 attacks or 4 blocks; after an action it answers the other seat's forced window (only Pass) and forced block (no legal blocker). `ENGINE_PORT` lists the engine's whole list and answers nothing: random-legal plays over it.
- `src/ai/finance/bot.py`: `Bot(seat, "regular" | "hard", rng)`, CORE-5's `PlannerBot` with Finance's leaf, prior and block solver. The ladder has `regular` and `hard` beside `random`, `legacy`, `legacy-medium` and `legacy-easy`. No player meets it: FIN-10 seats it.
- An activation, a person's or a bot's, writes `EventType.ACTIVATE` (source, ability index, seat, targets) before its tap and effects. The server still writes its own line for a person's activation (FIN-10's).
- Unchanged: every legacy rung's games and random's (proof 2), the Finance recording and the two corpus seeds (identical files), `finance_actions`' contract but for the event.

## Commits (cut `b536b3938`)

| Commit | Step | What |
|---|---|---|
| `0e697953a` | 1 | `ACTIVATE` emitted in `finance_actions._take`; `tests/test_finance_activation_event.py` |
| `431663435` | 2 | the port, `ENGINE_PORT`, the registry rewired (`_Port` deleted, `_cause` moved), `test_port.py` |
| `fd39354fd` | 3 | `test_redeal.py` (the redeal is in `port.py` since step 2) |
| `12c201fd2` | 4 | `combat.py`, the port's combat lists, `test_combat.py`, `test_combat_differential.py` |
| `b1619fa43` | 2 | the census also sees a card leave a library with no event: Quant Signal is a chance card |
| `f65cb63f1` | 5 | `effects.py`, `effects.json`, `hints.json`, `test_hints.py` |
| `03d48c032` | 6, 7 | `features.py`, `weights.json`, `bot.py`, the `regular` and `hard` rungs, `test_features.py`, `test_bot.py` |
| `ed1e86921` | 11 | a fork of a ladder game with a legacy seat drops the seat's counting wrapper; `test_registry.py` |
| `eaa8cc068` | 8 | the puzzle loader poses each position's decision |
| `a5fe338fb` | 9 | the leaf's one footing, the worst of two block replies, held cards; `test_bot_puzzles.py` |
| `adea0b7ab` | 12 (tuning) | the threat nets the Traders both sides lose |
| `afbf6b746` | 10 | budgets, the combat model's fights cached, the threat bounded |
| `6deeb6cd4` | 11 | the registry's docstring: rungs and caps |
| `a20e31d8e` | | this report, while step 12 ran |
| `22ad6f911` | 11 | `CAPS.decisions` 504, from step 12's counts |
| the report's last commit | | this report |

## Files changed (`git diff --numstat b536b3938..22ad6f911`, and this report)

| File | + | − |
|---|---:|---:|
| `src/ai/finance/bot.py` (new) | 99 | 0 |
| `src/ai/finance/combat.py` (new) | 552 | 0 |
| `src/ai/finance/effects.json` (new, generated) | 7874 | 0 |
| `src/ai/finance/effects.py` (new) | 223 | 0 |
| `src/ai/finance/features.py` (new) | 392 | 0 |
| `src/ai/finance/hints.json` (new) | 81 | 0 |
| `src/ai/finance/port.py` (new) | 345 | 0 |
| `src/ai/finance/registry.py` | 61 | 52 |
| `src/ai/finance/weights.json` (new) | 29 | 0 |
| `src/engine/finance_actions.py` | 6 | 1 |
| `tests/ai/finance/puzzle_setup.py` | 16 | 4 |
| `tests/ai/finance/test_bot.py` (new) | 119 | 0 |
| `tests/ai/finance/test_bot_puzzles.py` (new) | 133 | 0 |
| `tests/ai/finance/test_combat.py` (new) | 170 | 0 |
| `tests/ai/finance/test_combat_differential.py` (new) | 207 | 0 |
| `tests/ai/finance/test_features.py` (new) | 146 | 0 |
| `tests/ai/finance/test_fork.py` | 3 | 2 |
| `tests/ai/finance/test_hints.py` (new) | 123 | 0 |
| `tests/ai/finance/test_port.py` (new) | 355 | 0 |
| `tests/ai/finance/test_redeal.py` (new) | 185 | 0 |
| `tests/ai/finance/test_registry.py` | 32 | 2 |
| `tests/test_finance_activation_event.py` (new) | 90 | 0 |
| `docs/draft-door/wave-6/reports/FIN-9.md` (new) | this file | |

## Proofs

Each from the worktree root with `PYTHONPATH=.`; outputs in `<scratch>/hd/w6/FIN-9/`.

1. **The regression test fails at the base and passes at the head** (`proof1.txt`). `git status --short` empty, `git diff b536b3938..HEAD -- src/engine/finance_actions.py | git apply -R`, the test, `git checkout -- src/engine/finance_actions.py`, `git status --short` empty again:

   ```
   # base (source reversed):
   FAILED tests/test_finance_activation_event.py::test_a_persons_activation_logs_one_event_before_its_tap_and_damage
   FAILED tests/test_finance_activation_event.py::test_a_random_legal_seats_activation_logs_the_same_event
   2 failed, 1 passed in 1.73s
   # head:
   3 passed in 1.41s
   ```
   The one that passes at the base is the refused activation's, a guard: a refusal logged nothing before either.

2. **The legacy and random rungs are unchanged** (`ladder.base.json`, `ladder.step2.json`, `ladder.step4.json`). `bench.run(finance, "legacy", "legacy-medium", 10, run_seed=101)` and `bench.run(finance, "random", "legacy", 10, run_seed=101)`, without `timing`: `cmp ladder.base.json ladder.step4.json` prints nothing (IDENTICAL), after the port (step 2) and after the combat model (step 4). At the cap commit (`22ad6f911`, `ladder.final.json`) the two runs give every game of the base's; the JSON differs only in its `caps` field (`decisions` 504 for 485), which a script that pops `caps` from both shows: `equal but for caps: True`. The one capped game of these runs (High Frequency v Dark Arbitrage, legacy-medium repeating a refused play) passed 504 calls inside one turn, so it stops where it stopped. Legacy against legacy-medium 0.125 [0.0, 0.25]; random against legacy 0.900 [0.75, 1.0].

3. **The positions** (`proof3.txt`): `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_bot_puzzles.py tests/ai/finance/test_puzzles.py -rA -s` → `266 passed in 54.47s`. The table is under "The positions".

4. **The differential** (`proof4.txt`): `tests/ai/finance/test_combat_differential.py tests/ai/finance/test_combat.py -s -rA` → `21 passed in 10.87s`; `positions checked: {'random': 210, 'solved blocks': 210, 'chosen attack': 210}`; `Left out of the pool:` (none); `11 against 11: the attack chooser and the block solver, worst of 5: 47.4 ms on the reference machine`.

5. **Fork and redeal** (`proof5.txt`): `tests/ai/finance/test_fork.py tests/ai/finance/test_redeal.py -s -rA` → `12 passed in 3.93s`, `test_the_fork_is_cheap_at_turn_8` passing with no mark. Readings (fork CPU here, deep copy CPU here, fork per deep copy, fork on the reference machine, ms): turn 4 3.19 / 7.04 / 0.45 / 2.42; turn 8 3.31 / 7.67 / 0.44 / 2.47; turn 12 3.52 / 7.26 / 0.53 / 2.85. The redeal (median of 15, CPU here / reference): turn 4 0.067 / 0.051, turn 8 0.059 / 0.046, turn 12 0.061 / 0.046.

6. **The port, the hints, the features, the bot, the registry** (`proof6.txt`): `tests/ai/finance/test_port.py test_hints.py test_features.py test_bot.py test_registry.py -s -rA` → `49 passed in 291.09s` at `6deeb6cd4`, the chance census and both same-view tests among them; at the cap commit `tests/ai/finance/test_registry.py tests/ai/core/test_bench.py` → `30 passed in 192.85s`. The replay test's digests: `hard against random, seed 71: 0 15 7674f05b...0fbd0d | 0 15 7674f05b...0fbd0d`.

7. **The time**, through CORE-4's meter on the reference machine: Hard's whole turn p95 1.66 to 2.69 s and any other Hard decision's p95 0.19 to 0.45 s over step 12's runs on the suite box (step 12's table), and 2.08 to 2.12 s and 0.13 to 0.16 s in the 4-pair runs on run seed 101 on this Mac. Within PLAN §1.4's 3 s and 1 s.

8. **The Finance suite and its neighbours** (`step0_tests.base.txt`, `step0_tests.head.txt`): step 0's command (with the new `tests/test_finance_activation_event.py` added at the head). Base: `5 failed, 373 passed, 1 deselected`; head: `5 failed, 546 passed, 1 deselected`. The same 5 fail at both (`test_client_state_matches_recording[mtg|hearthstone|pokemon|yugioh|minecraft]`, other games' recordings, not Finance's); no id changed outcome; 173 new ids, all passed.

9. **The server imports**: `python3 -c "import src.server.main"` → exit 0.

10. **No new lint**: `ruff check --select F --output-format concise` on each of the 19 edited and new Python files: 0 findings each (step 0's counts on the 8 edited files: 0 each).

11. **Deletions have no caller**: `git grep -n "_Port\b" <rev> -- src/ai/finance tests/ai/finance scripts .claude` prints `registry.py:59:class _Port:` and `registry.py:78:PORT = _Port()` at the cut, and nothing at the head. `_cause` moved to `port.py`; `git grep -n "_cause\b" HEAD` finds no other Finance caller.

12. **suite_diff**: under "suite_diff".

## Step 0's probe table, at the cut and at the head

| Probe | At the cut `b536b3938` (this Mac, load 14-19) | At the head |
|---|---|---|
| a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer: the events | `TAP`, `DAMAGE` (no event names the activation) | `ACTIVATE`, `TAP`, `DAMAGE` |
| `legal_actions` at attack and block, 40 random-legal games | attack p50 2, p95 32, max 512; block p50 3, p95 73, max 1,045 | the same (the engine's list stays whole); the bot's port lists at most 7 and 5 |
| respond decisions | 449, 404 of them only Pass | the same games, the same counts (`probe_decisions` output identical) |
| after a Settlement `end`, the next decision | other seat's `main` 907, same seat's `choice` 36, other seat's `choice` 30, over 11; a Dark Pool Order fired before 42 | identical |
| `state_digest(g, state_facts(g))` at turns 4, 8, 12, CPU ms, median of 15 | 0.25, 0.26, 0.29 | 0.30, 0.31, 0.34 (the same code; load) |
| `puzzle_setup.build(p)` then `finance_actions.decision` for the 19 positions | None for all 19 | each position's seat and kind |
| `PORT.legal`: `Action.chance` | `FinAction`, no `chance` | core `Action`s, `chance` set |
| `test_the_fork_is_cheap_at_turn_8` | passes with no mark | passes with no mark |

## As built

### The port (`src/ai/finance/port.py`)

- **The action and its id.** `action_of(game, fa)`: `Action(id=fa.id, label, kind, source=fa.card, targets=` the targets flattened to ids, `disabled_reason, chance, attackers=fa.attackers, blocks=` (blocker, attacker) pairs in the engine's order`)`. `decode(a)` parses the id (kind, seat, card, the ability's index, targets, attackers, picks) and takes the blocks' order from `a.blocks` (the id sorts them, and `declare_blockers` emits in the order given); it refuses an action whose re-encoded id differs. `test_every_action_of_22_random_games_round_trips_through_its_id` decodes every action of FIN-7's 22-game property run (games 0 to 21 of `tests/test_finance_actions.py`, its pairings, deals and RNG draws) back to the equal `FinAction` with equal blocks.
- **Forced answers** (`answer_forced`): after `PORT.apply`, while the other seat owes a `respond` whose enabled actions are all `pass`, or a `block` with no legal blocker, `pass` or no blocks is applied. `decision` reports the true decision.
- **Combat lists**: `ATTACK_CANDIDATES = 6` (after "No attack"), `BLOCK_CANDIDATES = 4` (after "No blocks"), from `combat.rank_attacks` and `combat.block_candidates`, functions of the board alone (`test_the_bots_combat_list_is_one_list_in_every_world`).
- **`view`** keys: `seat`, `turn`, `phase`, `step`, `active`, `decision`, `players` (per seat in order: `capital`, `liquidity`, `liquidity_max`, `fatigue`, `played`, `hand` (names for the seat, a count otherwise), `library` (count), `graveyard` (names), `desk` (places), `structures`), `board` (each permanent: `name`, `seat`, `tapped`, `sick`, `damage`, `counters`, `attached_to` (a place), `attacking`, `blocking`, and a Trader's effective `power` and `toughness`), `stack`, `combat`, `turn_data` (its JSON entries with every id replaced by its place; the slot's own entry left out), `dark_pool` (`{"seat", "card"}`, the card named only to its stager), `choice` (a choice the seat owes). Places: `p<seat>`, `b<board index>`, `s<stack index>`, `g<seat>:<index>`, `h<index>` (the seat's hand), `pool`, `hidden`. No object id (`test_the_view_holds_no_object_id_and_names_the_staged_order_only_to_its_stager`).
- **`facts`**: `state_facts(game)` plus `{"dark_pool": <the staged Order's name or None>}` (`test_facts_name_the_staged_order_and_the_digest_tells_two_staged_orders_apart`).
- **`known_lists`**: each seat's true list (every card it owns), sorted.
- **`CHANCE_CARDS`** (24): All-In Board Seat, All-In Schedule 13D, All-In White Knight Search, Buyback Due Diligence, Buyback Fairness Opinion, Buyback Merger Model, Buyback Term Sheet, Correlation Matrix, Coupon Bond Ladder, Covenant Lien Search, Covenant Rescue Facility, Dark Inventory Position, Factor Model Analyst, Hedge Limit Check, Hedge Tail Event Map, Information Advantage, Liquidity Provision, Lit-Market Decoy, Quant Signal, Rebalancing Halt, Restructure Claim Diligence, Restructure Liquidation Trust, Restructure Plan Sponsor, Rho Opportunist. The census (`test_port.py`) plays each of the 192 served cards from the hand of a fixed position (the seat ahead 3 Traders to 2, its own Dark Pool Order staged, 10 Liquidity a side) on a fork, or, a counter, as the answer to the other seat's Strategy, plays on to the seat's next main decision answering its choices, with a spy on the game's RNG; a card is chance when that drew the RNG, drew, took a card out of a library (with or without an event: Quant Signal pops the top with none), or showed a library card in a choice. Every served card is played or responded with (the test fails otherwise); no served card has an activated ability.

### The redeal (`FinancePort.redeal`)

- Pools: `[library_<seat>]` and `[hand_<opp>, library_<opp>]` through `redeal_pools`, which reseeds `state._rng`.
- The staged Order, when it is the opponent's: of the opponent's Dark Pool Orders in the slot, its hand and its library, sorted by name then id, `rng.choice` picks the staged one, which swaps places with the true one; then the pools are dealt.
- Pinned: nothing. The census's chance cards show a seat only its own library (Dark Inventory Position's search), which the redeal shuffles anyway; no served card shows the opponent's hand or leaves a known card in a hidden place.
- Cost: 0.05 ms on the reference machine at turns 4, 8, 12.

### The combat model (`src/ai/finance/combat.py`)

- **What it models** (`resolve`): attackers in declaration order; a blocked pair trades power; trample carries the excess; an unblocked attacker hits Capital; damage persists; Delta Hedger's 1 off every hit (`armor`), Risk Manager's 1 off combat damage while blocking (`guard`), Hedge N off the first hit of a turn; a Trader is liquidated the moment its damage reaches its toughness (the pipeline's, see "Breaks"), so Latency Arbitrageur's lone extra counts only the attackers still alive; the lone Alpha Strike bonus (read on a fork once per card name and Direct Market Access); Momentum Ignition's forced attackers.
- **Block solver** (`block_candidates`, `best_blocks`): survive first, no chump (a blocker that dies while its attacker lives) unless the best non-chump assignment leaves the defender at or below its danger (the attacker's board power plus its own Leverage tick), kill or survive, the biggest attacker first, damage already on a wall counted. Each fight's worth (`trader_value` = 1 + power + toughness left / 2) and the Capital it stops at a price (0.5 a point above twice the danger, 1 above it, 3 at or below), solved exactly per price by the Hungarian method; the candidates (no blocks, the assignments at 0.5 without chumps, 1, 3 and "stop the most") are then scored whole.
- **Attack chooser** (`rank_attacks`): every count per profile when there are at most 256 such attacks, else a bounded family (each profile's best k for every k, each attacker alone, each attack leaving out one profile); each scored against `best_blocks` with the crack-back into the attacker's Traders left untapped. FIN-7's 11-against-11 board: 47.4 ms on the reference machine (worst of 5, `Meter`).
- **The differential**: 210 positions, each the first seat's attack decision in a dealt game with 1 to 4 Traders a side from the pool (random damage and Leverage), Capital 3 to 30, played three ways (random attack against random blocks, the same against `best_blocks`, the chooser's best against `best_blocks`) through `finance_actions.apply`: 630 combats, all equal on the liquidated, the survivors' damage, both Capitals and who lost. **The pool is all 72 served Traders**; none is left out (each attacks alone unblocked and into a vanilla Coupon Associate, blocks one, and attacks beside one, as `resolve` says).

### The effect table and the hints

- `effects.json` (`python3 -m src.ai.finance.effects --write`): each served card played on two probe boards (lead: the seat 3 Traders to 2 small ones; trail: 1 to 3 walls; Liquidity 10/10, Capital 20) on a fork against a fork that does not play it, through to the seat's next main decision; a Dark Pool Order through its firing at the other seat's Trading Session; a counter as the answer to Buyback Closing Dinner. Fields: Capital both sides, Liquidity, cards, Traders, power and toughness left both sides, Leverage both sides, Portfolio, Structures, Derivatives, staged. 27 served cards measure 0 on both boards (statics whose effect needs a later attack or Pre-Market, Leverage pumps on boards with no counters, and Vega Spike and Gamma Hedge, which do nothing through a targetless play: see "Breaks").
- `hints.json`, written by hand (no API key): the two served counters (`hold`, role `counter`), Liquidity Provision (`hold`, `liquidity`), the seven served Dark Pool Orders (`main2`: Block Trade Sweep `removal`, Crossed Market `lock`, Dark Pool Flash Order `damage`, Hidden Aggression `pump`, Iceberg Order `damage`, Off-Exchange Position `shrink`, Payment for Order Flow `liquidity`), and Quote Stuffing Burst (`hold`, `pump`; added on the puzzle's evidence, see "Design calls"). A `hold` card is valued in hand at its whole measured effect, not half. Each role is checked against its card's events on a probe board. **No served card has `bot_can_play: false`.**

### The evaluation, the threat, the leaves, the prior (`features.py`, `weights.json`)

Weights set by hand, each reason in `weights.json`'s `"fit"`; no fit from positions.

| Feature | Weight | What |
|---|---:|---|
| capital | 1.0 | 12 ln(1 + c/6), seat less opponent: 0.46 a point at 20, 1.1 at 5 |
| clock | 1.0 | 10 / turns to kill them − 10 / turns to be killed; damage a turn = power past the other's blockers + the other's Leverage tick |
| board | 0.8 | Σ `trader_value` (power, toughness left), seat less opponent |
| leverage | 0.5 | opponent's counters less the seat's |
| income | 0.6 | Liquidity maximum, seat less opponent |
| hand | 1.0 | the seat's hand at half its `card_value` (whole for `hold`), less the opponent's count times the mean card's half |
| staged | 0.8 | the seat's staged Order's `card_value`, less the mean Order's when the opponent has one staged |
| structures | 0.5 | Structures and Desk cards, seat less opponent |
| portfolio | 15.0 | (own / 20)² − (theirs / 20)² |

- Every position is read as it will stand when the turn in progress has passed (`snap_of`): the active side pays its Leverage tick if its Market Close is ahead, the other side gets its Pre-Market Liquidity and its draw. Without it, a line that attacked was scored before the turn passed and dodged those costs.
- **The threat**: the opponent's best attack (`rank_attacks`, at most 32 attacks, its Traders all ready, a lone Alpha Strike +3) into the seat's untapped Traders, plus the burn its hand (in the world) can pay for next turn, priced as the evaluation prices Capital, plus the Traders the seat loses less those the opponent loses; `DECIDED` (1e6) when it would end the game.
- **Leaves**: at the opponent's `block`, the worse for the seat of no blocks and the model's best blocks (`block_replies`), each on a copy with combat resolved; at its `respond` with a real answer, the worst answer, one copy each; elsewhere the position. Each is evaluation less threat.
- **The prior** (no copy): removal while the opponent has a Trader, then Traders without Arbitrage, Traders with it, other permanents, Orders and Strategies, Dark Pool Orders, ending last; `card_value` breaks ties.

### The bot (`bot.py`) and `plans.py`

- Solvers: `block` → `block_solver` (the model's best blocks, one dealt world); a Market Close discard → `discard_solver` (the listed selection with the lowest summed `card_value`, on the seat's own hand, no world dealt). `respond`, other choices and an `attack` with no queued plan go to `planner.choose`.
- **No `plans.py`**: staging, the Monopoly race and Leverage removers are features (`staged`, `portfolio`, `leverage` and the clock). The staging check the brief asked for: a line that attacks ends at the block, before Settlement, but the `staged` feature values an Order staged in the line wherever it ends, so no position needed a scripted line.

### Budgets (`BUDGETS`)

Per-call costs on the reference machine (`costs.txt`: `fork_cost` and `Meter`, median of 15, turns 4, 8, 12 of seeds 101 Quant v High Frequency, 102 Derivatives v Dark Arbitrage, 103 Risk Hedge v Voltron; this Mac at load 14-16):

| Call | ms |
|---|---|
| fork | 2.2 – 3.0 |
| `fork_world` | 2.3 – 3.1 |
| redeal alone (`test_redeal`) | 0.05 |
| `apply` (with a `fork_world` 2.5 – 3.1) | 2.5 – 3.1 |
| `legal` at a main step | 0.08 – 0.20 |
| `legal` at an attack | 0.15 – 5.8 (before the lone bonus was cached per card name) |
| `state_digest` with facts | 0.26 – 0.30 |
| the evaluation | 0.07 – 0.18 |
| the threat | 0.15 – 1.1 |
| a leaf at the seat's own decision | 0.19 – 1.2 |
| a leaf at the opponent's block (before it took two replies, it took five) | 5.8 – 7.5 |

| Tier | Budget (search, beam, worlds, replays) | Copies a plan | How set |
|---|---|---|---|
| Hard | 88, 6, 6, 4 | 108 | 48/4/4/3 (57) gave a whole turn 1.04 s at p95 against random; 88/6/6/4 2.08 s against random and, after the solvers' cache, 2.12 s against legacy (4 pairs each, run seed 101), other decisions 0.13 – 0.16 s; under 96 search nodes, so a turn's re-plans stay inside twice a plan |
| Regular | 32, 3, 3, 2 | 36 | about a third of Hard's copies |

Profiles (`profile_game.py`, `profile_turn.py`): before the cache a 17-Trader board took 8 s a plan, 90% of it in `rank_attacks` re-solving every fight at four prices; after it 6.3 s profiled (about 2.5 s plain), most of it forks.

### The registry

Rungs `random` (over `ENGINE_PORT`), `legacy`, `legacy-medium`, `legacy-easy`, `regular`, `hard`. The driver: random → `ENGINE_PORT`, a port bot → `PORT` (decide, then apply, with the forced answers), legacy → `legacy_step`; each port call metered with its kind and turn. `CAPS` is `Caps(128, 504)`: the decision cap 1.5 times the most bot calls in one game of step 12's runs (336), the turn cap kept (78 turns at most).

## The positions

Hard, bot seed `seed_for(1, <id or twin group>, k)`; criterion 4: every blunder at every seed 0-4, and 12 of the 13 play_well positions (`puzzle_table.txt`, from `proof3.txt`):

| Position | Class | Hard, bot seed 0 (time) | Hard seeds 0-4 | Regular seed 0 |
|---|---|---|---|---|
| finance-block-the-glass-cannon | blunder | declare_blockers [('Statistical Arb Clerk', 'Spoofing Algo')] (0.14 s) | declare_blockers [('Statistical Arb Clerk', 'Spoofing Algo')] | pass: declare_blockers [('Statistical Arb Clerk', 'Spoofing Algo')] |
| finance-block-the-flash-crash-bot | blunder | declare_blockers [('Factor Model Analyst', 'Flash Crash Bot')] (0.02 s) | declare_blockers [('Factor Model Analyst', 'Flash Crash Bot')] | pass: declare_blockers [('Factor Model Analyst', 'Flash Crash Bot')] |
| finance-spend-the-first-liquidity | blunder | play_card Statistical Arb Clerk (0.17 s) | play_card Statistical Arb Clerk | pass: play_card Statistical Arb Clerk |
| finance-deploy-blockers-at-six | blunder | play_card Correlation Trader (0.70 s) | play_card Correlation Trader | pass: play_card Correlation Trader |
| finance-trader-before-liquidity-provision | blunder | play_card Risk Manager (0.67 s) | play_card Risk Manager | pass: play_card Risk Manager |
| finance-no-lone-attack-into-four | blunder | declare_attackers (0.27 s) | declare_attackers | pass: declare_attackers |
| finance-block-the-bigger-attacker | play_well | declare_blockers [('Correlation Trader', 'Latency Arbitrageur')] (0.09 s) | declare_blockers [('Correlation Trader', 'Latency Arbitrageur')] | pass: declare_blockers [('Correlation Trader', 'Latency Arbitrageur')] |
| finance-no-alpha-into-a-blocker | play_well | declare_attackers (0.26 s) | declare_attackers | pass: declare_attackers |
| finance-no-block-onto-a-hurt-wall | play_well | declare_blockers (0.01 s) | declare_blockers | pass: declare_blockers |
| finance-leverage-clock-hold-the-line | play_well | declare_attackers (1.98 s) | declare_attackers | pass: declare_attackers |
| finance-leverage-clock-hold-the-line-hidden-save | play_well | declare_attackers (1.17 s) | declare_attackers | pass: declare_attackers |
| finance-body-before-arbitrage | play_well | play_card Market Maker (0.69 s) | play_card Market Maker | pass: play_card Market Maker |
| finance-swing-wide-into-one-blocker | play_well | declare_attackers ['Flash Crash Bot'] (0.49 s) | declare_attackers ['Flash Crash Bot'] | FAIL: declare_attackers ['Flash Crash Bot'] |
| finance-hold-quote-stuffing-burst | play_well | end_phase (0.46 s) | end_phase | pass: end_phase |
| finance-quant-deploys-blockers-first | play_well | play_card Risk Manager (0.58 s) | play_card Risk Manager | pass: play_card Risk Manager |
| finance-block-what-you-can-kill | play_well | declare_blockers [('Correlation Trader', 'Retail Flow Chaser'), ('Risk Manager', 'Spoofing Algo')] (0.02 s) | declare_blockers [('Correlation Trader', 'Retail Flow Chaser'), ('Risk Manager', 'Spoofing Algo')] | pass: declare_blockers [('Correlation Trader', 'Retail Flow Chaser'), ('Risk Manager', 'Spoofing Algo')] |
| finance-no-liquidity-provision-at-full | play_well | play_card Drawdown Controller (0.48 s) | play_card Drawdown Controller | pass: play_card Drawdown Controller |
| finance-no-lone-swing-into-a-wall | play_well | declare_attackers (0.29 s) | declare_attackers | pass: declare_attackers |
| finance-no-chump-out-of-lethal-range | play_well | declare_blockers (0.02 s) | declare_blockers | pass: declare_blockers |

- The twin pair (`finance-leverage-clock-hold-the-line`, `-hidden-save`) gets one action: no attack, at every seed.
- **The miss**: `finance-swing-wide-into-one-blocker`, at every seed, Hard and Regular attack with Flash Crash Bot alone, not all three. Its leaf: the lone 5/1 trades with Risk Manager (Risk Manager's 1/4 takes 4 after its guard and is liquidated; `swing_wide_rules.txt` plays it in the engine: both leave the board), scored 8.39 against the three-Trader attack's 6.76 and no attack's 7.65 (bot seed 1's world). The position's `why` says a lone 5/1 is "simply blocked and killed", which holds, but does not count Risk Manager dying with it. I did not change the position (PUZ-schema line 215); it is the one play_well miss criterion 4 allows.

## Step 12

| Run | Share [95% interval] | W-L-D-error | Causes | Most calls in a game | Longest game | Bot ms per call p50 / p95, whole turn p50 / p95, other decision p95 (reference machine) | Shard wall s, box load |
|---|---|---|---|---|---|---|---|
| Hard against legacy (50 pairs, run seed 101) | 0.940 [0.890, 0.980] | 94-6-0-0 | bankruptcy 100 | 286 | 72 | hard 0.3 / 1242, 908 / 2496, 355 | [1531, 2152], 3.7, 4.9 |
| Hard against random (50 pairs, run seed 102) | 0.890 [0.830, 0.940] | 89-11-0-0 | bankruptcy 100 | 276 | 55 | hard 0.3 / 840, 637 / 1656, 188 | [1781, 5605], 4.2, 6.0 |
| Hard against Regular (50 pairs, run seed 103) | 0.550 [0.500, 0.600] | 55-45-0-0 | bankruptcy 100 | 308 | 71 | hard 0.4 / 1179, 807 / 2688, 300; regular 0.6 / 458, 348 / 1037, 382 | [10507, 8246], 4.6, 3.0 |
| Regular against Regular (the floor) (200 pairs, run seed 104) | 0.495 [0.475, 0.515] | 198-202-0-0 | bankruptcy 400 | 336 | 78 | regular 0.7 / 431, 370 / 885, 357 | [3466, 3348, 3197, 3460], 2.0, 2.0, 2.0, 1.0 |
| Dark Arbitrage against Quant, Hard both seats (20 pairs, run seed 105) | 0.550 [0.500, 0.625] | 22-18-0-0 | bankruptcy 40 | 179 | 33 | hard 0.4 / 1233, 942 / 2333, 452 | [1441, 1220], 2.0, 2.8 |

The runs, at `6deeb6cd4` (the cap commit `22ad6f911` after them changes no game below 485 calls, and none of these 840 games reached 337), on the Linux suite box under `nice -n 19` (`<scratch>/hd/w6/FIN-9/box/`: `shard.py` plays pairs `lo` to `hi - 1` of a run as `bench.run` plays them, `remote_ladder.sh` is `remote_suite.sh` with its run line changed, two shards at once, `merge.py` joins the shards into `bench.run`'s result and its tables, `out/` holds every shard's JSON and the merged ones). Times are CORE-4's meter, on the reference machine; the box ran two other units' jobs beside these for the first hours. Zero errors in all five runs; every game ended by bankruptcy.

- **Hard against legacy** (criterion 1's shape; FIN-10 reads it on the bar's seeds): 0.940 [0.890, 0.980]. Per deck (Hard's paired share, pairs), none flagged by Holm: High Frequency 1.00 (15), Derivatives 0.93 (15), Quant 0.90 (15), Dark Arbitrage 0.97 (15), Credit Covenant 0.95 (10), Treasury Coupon 0.90 (5), Risk Hedge 0.88 (4), Activist All-In 1.00 (4), Distressed Restructure 0.88 (4), M&A Buyback 1.00 (4), Voltron 0.88 (4). Hard's 6 lost games: Derivatives v Credit Covenant (Hard on Covenant, 15 turns), Derivatives v Distressed Restructure (Hard on Restructure, 11), the Quant mirror (72), Quant v Treasury Coupon (Hard on Quant, 63), Quant v Risk Hedge (Hard on Quant, 67), Dark Arbitrage v Voltron (Hard on Voltron, 19).
- **Hard against random** (criterion 3a's shape, which FIN-10 reads on 1,000 held-out pairs): 0.890 [0.830, 0.940]. Per deck: High Frequency 0.87, Derivatives 0.97, Quant 0.83, Dark Arbitrage 0.97 (15 pairs each), Credit Covenant 0.90 (10), Treasury Coupon 0.60 (5), Risk Hedge 0.75, Activist All-In 0.75, Distressed Restructure 1.00, M&A Buyback 0.88, Voltron 1.00 (4 each). The 11 lost games, with Hard's deck: High Frequency v Dark Arbitrage (Dark Arbitrage, 21 turns), High Frequency v Treasury Coupon (Treasury Coupon, 39), High Frequency v Risk Hedge (High Frequency, 26), High Frequency v Activist All-In (Activist All-In, 33), Derivatives v Treasury Coupon (Derivatives, 17), Quant v Treasury Coupon (Quant, 48), Quant v Risk Hedge (Quant, 55), Quant v Activist All-In (Quant, 54), Quant v M&A Buyback (Quant, 38), Credit Covenant v Quant (Quant, 35), Credit Covenant v Treasury Coupon (Treasury Coupon, 25). Hard piloting Quant loses long games to random-legal FINM decks: a plan for FIN-12 or a position for FIN-10.
- **Hard against Regular** (criterion 3b): 0.550 [0.500, 0.600]: the share is at the 0.55 line and the lower bound at, not above, 0.50. Per deck: High Frequency 0.60, Derivatives 0.53, Quant 0.53, Dark Arbitrage 0.57 (15 each), Credit Covenant 0.50 (10), Treasury Coupon 0.50 (5), Activist All-In 0.75, M&A Buyback 0.62, Risk Hedge 0.50, Distressed Restructure 0.50, Voltron 0.38 (4 each), none flagged. As PLAN §4.13's SCP-7 row says, I lowered neither budget: Hard's whole turn is 2.69 s at p95 here, inside 3 s, and Hard has three times Regular's copies.
- **Regular against Regular, the floor**: 0.495 [0.475, 0.515] over 200 pairs: a half-width of 2.0 points against the binomial 4.9, so pairing narrows the interval by more than half on Finance; no deck flagged (each 0.45 to 0.52 over 28 to 39 pairs).
- **Dark Arbitrage against Quant, Hard on both seats** (PLAN §4.8: the legacy Hard hit a 60-turn cap there): 40 games of 15 to 33 turns (median 21), none near a cap; Dark Arbitrage won 34 of 40.
- **Caps**: the most bot calls in one game was 336 (Regular against Regular; 308 Hard against Regular, 286 against legacy, 276 against random, 179 in the mirror of Hard), the longest game 78 turns; so `CAPS.decisions` is ceil(1.5 × 336) = 504 (`22ad6f911`) and `CAPS.turns` stays 128 (78 < 85). The legacy and random runs of proof 2 give the base's games at 504: the JSON differs only in its `caps` field (`ladder.final.json`).
- **Time**, through CORE-4's meter: Hard's whole turn p95 1.66 s (against random), 2.50 s (legacy), 2.69 s (Regular), 2.33 s (mirror); any other Hard decision p95 0.19 to 0.45 s; a Hard call p95 0.84 to 1.24 s. Regular's whole turn p95 0.88 to 1.04 s. Both inside PLAN §1.4's 3 s and 1 s.
- **The fire census** (`fire`, every served card the new bot never played, by deck): against legacy, Derivatives never played Carry Trade, Gamma Hedge, Short Squeeze, Vega Spike; Quant never the two counters (no target Strategy came); Dark Arbitrage Liquidity Event; Treasury Coupon Coupon Central Bank Swap Line, Coupon Repo Window, Coupon Treasury Bill; Risk Hedge Hedge Variance Cap; Activist All-In All-In Dawn Raid, All-In Partner; Distressed Restructure Restructure Bankruptcy Courtroom, Restructure Workout Desk; Voltron Cover Short, Delta Hedger, Liquidity Provision, Position Audit, Short Squeeze, The Black-Scholes Model. Against random: Derivatives Carry Trade; Treasury Coupon Coupon Carry Warehouse and the three above; Activist All-In All-In Control Bloc; Distressed Restructure Restructure Fulcrum Security; M&A Buyback Buyback Data Room, Buyback Synergy Capture; Voltron Cover Short, Delta Neutral Wrap, Position Audit. Every other served card was played. Vega Spike and Gamma Hedge do nothing through a targetless play (see "Breaks"). Treasury Coupon's Coupon Repo Window and Coupon Treasury Bill gain in the turn what they cost, and its Coupon Assets pay at a later Pre-Market, outside the effect table's window, so the bot values them at a net 0 or 0: a limit of the effect table (a card's value after the turn it is played) that FIN-12's deck work will meet.

## suite_diff

The whole suite on the Linux suite box through `remote_suite.sh` with `SUITE_TOOLS=<scratch>/hd/base6b`, twice: at `6deeb6cd4` (label `after-FIN-9`), and at `22ad6f911`, the last code commit, after step 12's counts moved `CAPS.decisions` (label `after-FIN-9b`; this report is the only later change). A label of its own per run, since the plain `after` label is shared by every unit's runs on the box; the second run's three files are then `after.xml`, `after_direct.txt`, `after.pytest.log` in `<scratch>/hd/w6/FIN-9/`, and `after.head` reads `22ad6f9111fcd0b60eb11031026c10dc39c7ffed`. Both times the local `ssh` hung after the remote run had ended (no output for the run's length); I stopped it by its id and copied the box's files with `rsync`, the script's own last step.

- Pytest's last line at `22ad6f911`: `350 failed, 20291 passed, 223 skipped, 155 xfailed, 50 warnings in 3188.22s (0:53:08)`; at `6deeb6cd4` the same counts in 3:40:11 (the box then ran two other units' jobs and FIN-9's shards); the base `base6b` at `b536b3938`: `350 failed, 20118 passed, 223 skipped, 155 xfailed` in 44:38.
- `python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/w6/FIN-9/after.xml --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/w6/FIN-9/after_direct.txt`: `20846 base ids, 21019 after, 173 differences`, every one `NEW ... passed` (the 173 ids of "Tests added"); no id changed outcome and no direct-run file changed, at both commits. No test deleted (`--deleted` empty). No flaky id to rerun.
- The report commit changes no test outcome: `tests/test_doc_paths.py` passes at the head with it.

## Tests added, changed in body or replaced

- Added: `tests/test_finance_activation_event.py` (3); `tests/ai/finance/test_port.py` (15: the round trip, the lists, every enabled action taken, a refused action, forced answers (2), facts, the view, known lists, the census, chance marks, the engine's whole combat list ×2, one combat list in every world ×2); `test_redeal.py` (6); `test_combat.py` (18); `test_combat_differential.py` (3); `test_hints.py` (15); `test_features.py` (7); `test_bot.py` (4); `test_bot_puzzles.py` (99: 19 positions × 5 seeds, the twin, the decisions posed, the forked block position, Regular).
- Changed: `tests/ai/finance/test_fork.py::step` asks and applies through `R.ENGINE_PORT` (a core `Action` is not a `FinAction`); every test there passes unchanged otherwise. `tests/ai/finance/test_registry.py::test_the_registry_is_finances` lists six rungs; added there `test_each_new_rung_plays_a_pair_against_random`, `test_one_seed_gives_one_result_with_the_new_bot`, `test_a_hard_game_asks_the_legacy_seat_by_legacy_answer`; `test_every_rung_plays_a_pair_against_legacy` now plays the two new rungs too. `tests/ai/finance/puzzle_setup.py` poses the decision (its checks in `test_puzzles.py` pass unchanged). `test_replay.py` unchanged.
- Deleted: none.

## Design calls

- **The leaf at the opponent's block weighs two replies, not the solver's alone** (changes "Decided in this brief"). Evidence: `finance-no-lone-attack-into-four` (a blunder): with the solver's blocks alone, the model's defender at 30 Capital trades a 2/1 for Market Maker, so the attack looked free; a defender racing to a lethal crack-back takes the 2 and kills next turn. The leaf now takes the worse of no blocks and the solver's blocks (five candidates passed too, at 2.5 times the time).
- **One footing for every leaf**: `snap_of` reads both sides as after the turn passes. Evidence: `finance-trader-before-liquidity-provision`: a line that went to combat and attacked was scored mid-turn and beat playing Risk Manager.
- **The threat is priced in the evaluation's own units and nets the Traders traded.** Evidence: `finance-no-alpha-into-a-blocker` (the combat model's Capital prices made a 1-damage crack-back outweigh a bad trade) and the tuning games on run seed 101, where a Derivatives seat held Theta Decay Trader because a blocker that trades raised the threat.
- **Quote Stuffing Burst gets a `hold` hint** (not in the brief's list). §1.8 allows a hint where the search cannot see the value of waiting; `finance.md` §2: "Hold it for lethal, not for value"; the `hold` value is the card's whole measured effect, so the search plays it when the play does more (lethal does).
- **A card's target stays a choice** (kept). Vega Spike and Gamma Hedge never ask; they read the play's target, so through `finance_actions` they do nothing and the bot values them at 0 (reported for their owner).
- **Deck lists are public** (kept): `known_lists` gives the true lists. If FIN-12's picker hides the bot's deck, the redeal needs SCP-7's belief.
- **Hard 88/6/6/4, Regular 32/3/3/2**, both under 96 search nodes so the turn cap holds (CORE-5's branch); Hard has 3 times Regular's copies.

## What this brief asked that I did not do

- **A fit from positions**: not done; hand weights pass the puzzles (§1.5 allows it only if hand weights do not hold). Criteria 1 to 3 on step 12's runs are FIN-10's to read.
- **`legal_now` onto `finance_actions.legal_actions`**: kept the loader's own list ("may"); the prelude's QSB step names a target the engine's play list does not carry.
- **`plans.py`**: no position showed the search missing a line.

## Breaks for other units

- **FIN-10**: a person's activation can write its line from the new `ACTIVATE` event; `modes/finance.py:158-162` says no engine event names an activation, which is no longer true. `_LINES` has no `ACTIVATE` entry, so today the event writes no line and the request line stands.
- **FIN-10**: seat the bot through `src.ai.finance.bot.Bot(seat, tier, rng)` and `PORT`; `PORT.apply` answers the person's forced windows and forced blocks after the bot's action, so a person is not asked a window whose only choice is Pass that follows a bot's Order (the server may want to keep asking: say so if it does, and pass `forced=False`). `wall_ceiling_s` applies only through `PlannerBot`'s `clock`, which FIN-10 wires.
- **FIN-10 / the owner of `src/cards/finance` (FIN-12 for the decks)**: Vega Spike ("Place 2 Leverage counters on target Trader you control") and Gamma Hedge read their target only from the play and never ask it; Gamma Hedge reads `targets[0][0]`, a nested list. Through `finance_actions.legal_actions`, whose plays carry no target (FIN-7's contract), both do nothing, so neither a bot nor random-legal can use them, and they measure 0 in `effects.json`. The Derivatives deck's Leverage pumps are dead for bots until they ask a target choice.
- **The owner of `src/cards/finance`**: the FINM burn and removal Orders ("Deal N damage to a hostile Trader", "Liquidate a small/medium hostile Trader": All-In Proxy Fight, Coupon Reserve Drain, Hedge Stop Loss and seven more) take any Trader sent as their target, the caster's own included: the "hostile" of their text is not checked (`tools/targeted.py`'s output in scratch). With no target they pick the best enemy Trader themselves.
- **Engine (whoever next owns `finance_combat.py`)**: combat damage is not simultaneous. The pipeline liquidates a Trader the moment its damage reaches its toughness, though `resolve_combat_damage`'s docstring says it checks lethality after all damage; so Latency Arbitrageur's "when this attacks alone" extra damage fires when the other attackers died in earlier fights of the same combat (seed 163 of the differential, before the model followed it). The model follows the engine.
- **Engine, note**: Block Trade Sweep's "Defense Rating 3 or less" reads the printed toughness (`characteristics.toughness`), not the effective or the remaining one.
- **PUZ-fin / FIN-10**: `finance-swing-wide-into-one-blocker`'s `why` ("any lone 5/1 is simply blocked and killed") does not count Risk Manager dying in that block (1/4, takes 4 after its guard). The bot trades Flash Crash Bot for it; the position stands, and is Hard's one play_well miss.
- **CORE (bench)**: a seat's whole turn in `bench._timing` sums only its `main` calls, so a Finance turn's `attack` decision counts as an "other" decision even when the plan queued it. A legacy seat's `_Counted` wrapper held the run's `Timings`, which does not unpickle; a fork of such a game failed, which FIN-9 fixed in its own registry (`_Counted.__reduce__`); any registry that wraps a seat for counting and lets a planner fork the game has the same trap.
- **FIN-12**: `known_lists` gives each seat's true list (the Draft door names both decks). If the deck picker hides the bot's deck, the redeal needs a belief over the lists, as SCP-7's.
- **FIN-10 (criteria 3a and 3b)**: on the tuning seeds Hard is 0.890 against random-legal (criterion 3a needs 0.95 on 1,000 held-out pairs) and 0.550 [0.500, 0.600] against Regular (3b needs the lower bound above 0.50). Hard loses long games with Quant to random-legal FINM decks (step 12 lists them); the effect table values a card only by what it does in its own turn, so Coupon Assets and Leverage pumps look worthless to the bot.
