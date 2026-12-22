# FIN-9: Finance's port and its planner bot at Regular and Hard, the combat model, the Dark Pool lines, the card hints and effects, and an engine event for an activation

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4 and CORE-5 have merged there, not from `hd-bots`. It reads CORE-4's fork (`src/ai/core/fork.py`), CORE-4's meter in `src/ai/core/bench.py` and its calibration module under `src/ai/core/`, CORE-4's time bounds (`tests/time_bounds.py`: `fork_cost`, `assert_fork_is_cheap`, `FORK_LIMIT_MS`, `Meter`) and CORE-5's planner (`src/ai/core/planner.py`) as they are at the cut, with no waiver of its own; the report names the cut's commit. Needs FIN-7 (wave 5, merged at `910384974` by the landing: `finance_actions`, the registry, the fork test), CORE-3 (wave 3: the planner, `determinize`, `evaluate`) and PUZ-fin (wave 2: the puzzle file). Builds in the late batch beside the other late units; its files are disjoint from theirs and from every early unit's but CORE-4's, which held the two marks in `tests/ai/finance/test_fork.py` and merged first. Later units that build on it: FIN-10 (wave 7: the bar and the swap, on this unit's bot and registry), FIN-11 (the wiki), FIN-12 (decks to pinnacles, with this bot on both seats). Plan: `docs/draft-door/PLAN.md` §4.7 row FIN-9; §1.2 to §1.10; §4.5 (the late units); §4.6 rows CORE-4 and CORE-5; §4.8, the row "Hard Dark Arbitrage against Quant hits the 60-turn cap"; §4.9 item 108; §4.14 item 38; §5 (fork cost, replay cost, strategy fusion). Brief written 2026-12-15. Every line number below was read at `5da127173` (the plan's commit; its code is `hd-bots` `910384974`). CORE-4 and CORE-5 change `fork.py`, `bench.py` and `planner.py` before your cut: read those at the cut, not here.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Finance's bot today is the legacy adapter (`src/ai/finance_adapter.py`, 2,496 lines of name patches): through the ladder its hard tier loses to random-legal (0.300 [0.125, 0.475] over 20 pairs, FIN-7's step 7), and a first-time player beat it 3 games of 3 without losing more than 2 Capital (`finance.play.md:188-201`): it never blocked, held Liquidity unspent at 6 Capital, and swung one 2-power Trader into four blockers. FIN-7 made Finance a game a bot can copy and step one decision at a time. This unit builds the bot on the shared planner: a port over `finance_actions`, an evaluation from how the game is played well, a pure combat model with a block solver and an attack chooser, the Dark Pool lines, the card hints and effect table, and the Regular and Hard budgets set from the fork's cost. It also gives a person's ability activation its engine event, so the log line FIN-10 writes comes from the engine and not from the request.

What a caller sees when it is done:

- **`src/ai/finance/port.py`: Finance's `GamePort`.** `decision`, `legal`, `apply`, `view`, `outcome`, `known_lists`, `redeal` and `facts` over `finance_actions`, in the core's frozen types (`src/ai/core/port.py`). Its combat decisions list a few attacks and blocks the solver picks, not the up to 2,048 attacks and 4,051 blocks the engine's list holds.
- **`src/ai/finance/bot.py`: `Bot(seat, difficulty, rng)`** for `"regular"` and `"hard"`: CORE-3's `PlannerBot` with Finance's evaluation, threat, prior and solvers. No player meets it yet: FIN-10 seats it.
- **The ladder has `regular` and `hard`** beside `random`, `legacy`, `legacy-medium` and `legacy-easy`; `random` still chooses among the engine's whole list.
- **A Finance activation writes an engine event** for a person and a bot alike. Nothing a player sees changes in this unit: the server's line for a person's activation stays a request line until FIN-10, and no served deck holds a card with an activated ability.

What does not change: how every legacy tier chooses; the server, the client and every request shape; `finance_actions`' functions and what each returns, but for the added event; every recording and corpus (see "Recordings").

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (package layout), §1.3 (the port, `facts`, `redeal`, the fork and redeal tests), §1.4 (the search, the budgets, the time targets), §1.5 (the evaluation, the fit from positions), §1.6 (lethal and combat, the differential test), §1.7 row Finance, §1.8 (hints), §1.10 (the ladder and the bar, all five criteria, the pooled reading of a margin under 0.05);
  - §2.1 (the proof rule);
  - §3.6, the Finance design call (Order timing);
  - §4.2: "Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Late units", "Proof greps";
  - §4.3 rows `src/ai/core/*` and `tests/ai/finance/test_fork.py`;
  - §4.5's late-unit table; §4.6 rows CORE-4 and CORE-5; §4.7 Finance rows FIN-7 to FIN-12;
  - §4.13 rows FIN-7 (the waiver CORE-4 ends) and SCP-7 (a Hard that fits its time but does not beat Regular);
  - §4.14 items 18, 31, 32 and 38; §5 rows "Fork cost", "What redeal and replays cost per game", "Whether one search world picks lines that hold up in the others"; §6 ask 9.
- `docs/draft-door/games/finance.md`: §1 (lines 11-33), §2 "How it is played well" (lines 35-94), §3 (lines 96-155, what the legacy bot gets wrong), §4 "A bot for this game" (lines 157-205), §7 units 13 and 15 (lines 331, 333). Its line numbers into the code are stale, and so is one rule: Monopoly Position's win now ends the game (the wave-5 landing). Blocked damage overflows only with trample, which a FINM card's text can grant (`finm/cards.py:529-530`) and no served card has. Use this brief's lines.
- `docs/draft-door/games/finance.play.md`: "What the bot did that a person would find stupid or unfair" (lines 188-201).
- `docs/draft-door/wave-2/PUZ-schema.md`: "The normalized action" (lines 121-123), "How a bot passes a position" (lines 125-127), "How a consuming bot unit uses the file" (lines 211-215); `docs/draft-door/wave-2/PUZ-fin.md`.
- Reports:
  - `wave-5/FIN-7.md` (the brief: "The contract", "The shape") and `wave-5/reports/FIN-7.md` (the report), whole: "As built", `legal_actions`' list sizes, "Breaks for other units", step 7's costs.
  - `wave-5/reports/FIN-8.md`: "The log" (the activation row, line 200) and "Breaks for other units" (lines 264-277).
  - `wave-5/LANDING.md`: "Time bounds" §2 (the helper) and "FIN-7" (the bot's choices answered, the waiver, the fork readings).
  - `wave-5/reports/INTEGRATION.md`: "Closing", the FIN-7 rows of "The units left out" and "Waits on the coordinator".
  - `wave-5/SCP-7.md` and `wave-5/reports/SCP-7.md`: the shape of a planner bot on a port, how SCP set its budget (about 25 ms a copy on the box under PLAN's presets, so a Hard turn took 15.7 to 27.0 s; its budgets were cut to well under 60 copies a plan), the bar runs and shards.
  - `wave-5/reports/MTG-10.md`: a combat model, its block solver and attack chooser, and its differential test; its `best_attack` reached 43.9 s on a big board (§4.14 item 7), the fault this unit must not repeat.
  - At your cut: `wave-6/reports/CORE-4.md` (the fork, the meter, the calibration module's name, the two marks it deleted) and `wave-6/reports/CORE-5.md` (the merge rule and the re-plan floor).
- The code at `5da127173`:
  - `src/engine/finance_actions.py`, whole (655 lines): the docstring `:1-30` (a played card's target is a later `choice`, `:27-30`), `FinDecision` `:74-78`, `FinAction` `:81-111` (its `blocks` are (attacker, blocker) pairs), `legal_actions` `:173-202`, `_main_actions` `:205-214`, `_activations` `:217-238`, `_attack_actions` `:252-260`, `_block_actions` `:263-274`, `_respond_actions` `:277-289`, `_choice_actions` `:292-326` (`CHOICE_CAP` `:169`), `apply` `:350-365`, `_check` `:368-411`, `_take` `:414-441` (the activation `:423-424`), `from_request` `:448-471`, `legacy_answer` `:474-519`, `legacy_step` `:522-544`, `state_facts` `:572-625`.
  - `src/engine/finance_turn.py` (read only): `_ACTION_LOOP_CAP` `:63`, `_ACTIVATION_TARGETS` `:85-89`, `run_sync` `:99-109`, `TurnStep` `:131`, `_DECISION_STEPS` `:159`, `_emit` `:271-274`, `_owed_choice` `:424-430`, `_answer_bot_choice` `:432-443`, `_advance` `:445-470`, `_begin_turn` `:487`, `_end_main` `:646-653`, `_attack` `:655-668`, `_block` `:670-681`, `_respond` `:683-687`, `_pass` `:689-693`, `_activate` `:695-710`, `_activation_refusal` `:899-930`, `activation_targets` `:936`, `_play_cost` `:996`, `_play_paid` `:1101`, `_cast_to_stack` `:1194-1233` (every Order or Strategy opens the opponent's response window, `:1232-1233`), `_response_cost` `:1239`, `_is_game_over` `:1575`.
  - `src/engine/finance_combat.py` (read only), whole (565 lines): `get_legal_attackers` `:107-132`, `get_legal_blockers` `:134-160`, `declare_attackers` `:166-235`, `_cleanup_stale_alpha_pt_mods` `:241-278`, `declare_blockers` `:280-328`, `resolve_combat_damage` `:334-454` (overflow only with trample, `:406`), `_is_lethal` `:460-468`, `_liquidate_if_lethal` `:507-548`.
  - `src/engine/finance.py` (read only): `get_dark_pool` and `set_dark_pool` `:90-97`, `stage_dark_pool_order` `:116-135` (a staged Order waits in EXILE in no zone's list).
  - `src/cards/finance/fina/rules.py` (read only): `count_attacking_traders` `:54`, `alpha_strike_bonus` `:76`, `arbitrage` `:106`. `src/cards/finance/finm/cards.py` (read only): Hedge `:252`, trample `:530`, the mechanics' texts `:563`, `CardSpec`.
  - `src/server/modes/finance.py` (read only, FIN-10's): the activation's request line `:150-162`, `log_line` `:216-233` (an event with no `_LINES` entry writes no line), `_dark_pool_for` `:564-573`.
  - `src/ai/finance/registry.py`, whole (291 lines): the docstring `:1-32`, `CAPS` `:56`, `_Port` `:59-75`, `PORT` `:78`, `BOTS` `:85-88`, `build_match` `:117-145`, `_drive` `:205-225`.
  - `src/ai/core/port.py` (`Action` `:36-66`: `blocks` are (blocker, attacker) pairs), `budget.py`, `determinize.py`, `evaluate.py`; at your cut, `fork.py` (`fork_for_seat`, `fork_world`, `redeal_pools`, `state_digest`: it walks zone lists only, so a staged Dark Pool Order is not in it), `planner.py` (the beam ends a line where the decision passes to another seat: `own_decision` `:153-155`, `is_open` `:215`; `decide` sends every decision but `main` to `choose`, `:361-363`; an evaluation's own copies are not counted, `:45-46`) and `bench.py` (`RandomLegal` `:135-146`, `play_port` `:153-179`, `bar` `:402-449`).
  - Models to copy: `src/ai/scp/{port,bot,registry}.py` (a port bot on a port, its budgets in its docstring); `src/ai/mtg/port.py` (`CHANCE_CARDS` `:91-101`, found by a census in `tests/ai/mtg/test_port.py`; `redeal` `:1120-1133`); `src/ai/mtg/combat.py` and `tests/ai/mtg/test_combat_differential.py` (a model, its solvers, the pool of served units the model can see).
  - Tests: `tests/ai/finance/` whole; `tests/ai/finance/puzzle_setup.py` (the docstring `:1-26`, "No activation is legal" `:26`, `KINDS` `:59`, `build` `:102-157`, `_set_turn` `:276-292`, `legal_now` `:435`, `_apply` `:439-471`, the deleted `_run_combat` named at `:456`, `matches` `:495`); `tests/ai/finance/puzzles.yaml` (19 positions: 6 `blunder`, 13 `play_well`; the twin group `finance-leverage-clock`, `:300`, `:331`); `tests/test_finance_activation.py` (a person's session, `:36-58`); `tests/test_finance_actions.py`; `tests/ai/scp/test_bot_puzzles.py` (how a bot is asked a position).
- The brief writer's probes, in `<scratch>/hd/w6/_plan/fin/`: `probe_decisions.py` (40 random-legal games) and `probe_digest.py`, with their outputs.

## Files you own

- `src/ai/finance/*`: `registry.py` and `__init__.py` (FIN-7's), new `port.py`, `bot.py`, `features.py`, `combat.py`, `plans.py`, `effects.py`, `weights.json`, `hints.json` (names are suggestions; split a file that would pass about 700 lines).
- `tests/ai/finance/*`: FIN-7's `test_fork.py`, `test_registry.py`, `test_replay.py`, PUZ-fin's `test_puzzles.py` and `puzzle_setup.py` (each test you change named in your report); new test files there. Not `puzzles.yaml`'s positions, `expect`s or `avoid`s.
- `src/engine/finance_actions.py`: the activation's event (step 1); the engine's combat lists only if the planner needs them capped there (it should not: step 2 lists combat in the port).
- New `tests/test_finance_activation_event.py` (step 1).
- Your report: `docs/draft-door/wave-6/reports/FIN-9.md`.

## Scope against the plan's row

- **A new engine test file.** The row names no `tests/test_finance_*.py` file, and the activation's regression test belongs beside the engine's tests. It goes in a new file, `tests/test_finance_activation_event.py`, so no file FIN-7 wrote is edited; no other wave-6 unit holds a Finance test file.
- **The event is emitted in `finance_actions.py`, not where the activation runs.** The activation runs in `FinanceTurnManager._activate` (`finance_turn.py:695-710`), and no wave-6 unit holds `finance_turn.py`. A person's activation (through `run_turn`, `from_request`, `apply`) and a bot's both pass through `finance_actions._take` (`:423-424`), so the event is emitted there, just before `tm._activate`, and the line it carries comes before the tap and the ability's effects.
- **`random` keeps the engine's whole list.** The row has the port list combat the way the solver chooses it. A random-legal rung over that list would choose among the solver's attacks, which is not random-legal play and would move FIN-7's numbers. So the registry keeps a port over `finance_actions.legal_actions` as it is for `random`, in the core's types (step 2.6), and the bot's port lists the solver's combat.
- **Regular and Hard, and their budgets.** The row says "the planner bot"; PLAN §1.3 makes Regular the same bot with a smaller budget, and §4.5 says this unit "sets its budget from the fork's cost". Both tiers are this unit's (step 10).
- **The redeal and its test.** FIN-7's minimal port had no `redeal`, so §1.3's `tests/ai/finance/test_redeal.py` is this unit's (step 3).
- **Measurements for FIN-10, not the bar.** The bar and the swap are FIN-10's (W7). This unit gates on the puzzles (criterion 4), on zero errors and on the time (criterion 5), and reports criteria 1 to 3 measured on tuning seeds only (step 12). It never plays the bar's seeds.
- **Not yours, report only:** a planner change the bot needs (CORE-5 holds `planner.py` this wave; PLAN §4.3); a fork or meter change (CORE-4); any engine change but the event (`finance_turn.py`, `finance_combat.py`, the cards); the server's activation line (FIN-10); the legacy bot (FIN-10 deletes it).
- **Size.** The row is large: a port, a bot with two tiers, a combat model with a differential test, a hint and effect table, a puzzle pass and a budget. The steps are ordered so that each commit is a usable milestone and the long runs come last. If the unit cannot finish, report each step's state and the measured costs; never leave a step half-built at your head, and never shorten a measured run below what a step names to finish.

## Decided in this brief

Each is a design call; change one only on evidence, and name the evidence in the report.

- **The port answers a forced decision of the other seat.** After it applies an action, the bot's port answers, for the seat that does not own the action, a `respond` decision whose only enabled action is `pass`, and a `block` decision whose only enabled action is "No blocks", and goes on until a decision that is not forced. In 40 random-legal games, 404 of 449 response windows offered only Pass (the brief writer's `probe_decisions.out`). Without this, every line that casts an Order or a Strategy ends at the opponent's window with the card still on the stack (`_cast_to_stack` always opens it, `finance_turn.py:1232-1233`; the beam ends a line where the decision passes to the other seat, `planner.py:215`), and the planner never sees what its own Orders do. Magic's driver passes for a seat that has only Pass in the same way (`src/ai/mtg/port.py` docstring). `decision` itself reports the true decision as it is, so a legacy or random seat is still asked whatever it is owed on the true game but for these forced answers after a port action.
- **Combat in the bot's port.** At an `attack` decision the port lists "No attack" and the few attacks the attack chooser ranks best (a named constant, at most about 6), each one declaration; at a `block` decision, "No blocks" and the solver's best assignments (at most about 4). The lists are a function of the public board alone, so a line's attack has the same `Action.id` in every world and replays there (the planner matches by id, `planner.py:221-234`). The engine's list stays uncapped (FIN-7's property test reads it).
- **A card's target stays a `choice`.** `finance_actions` asks a played card's target at resolution, as a `choice` decision of the same seat (its docstring, `:27-30`). Every own-seat decision continues a beam line, and with the forced passes above a cast's target choice comes right after it in the line, so the planner sees it as its next action. The port sends no target with a play.
- **The leaves at the other seat's decision.** A line ends where the decision passes to the other seat. Its score is the seat's evaluation of the position after that seat's best answer in the world: at its `block`, the solver's blocks applied on a copy and combat resolved; at a `respond` with a real response, the worst for the seat of the other seat's enabled answers, one copy each; at its `main` (the turn has ended), the evaluation with the threat of its crack-back. These copies are the evaluation's own (`planner.py:45-46`), so they cost time and no node: step 10 measures them.
- **Deck lists are public.** The Draft door says which deck the bot plays ("You play High Frequency and the bot plays Quant", `frontend/src/draft/finance.ts`), and Finance has no identity that hides a choice between lists. So `known_lists` gives each seat's true list and the redeal pools the opponent's hand and library, as Magic's port does. If FIN-12's deck picker hides the bot's deck, the redeal needs SCP-7's belief instead: say so in the report for FIN-12.
- **Tuning seeds.** Every tuning and measured run of this unit plays run seeds 101 to 110. Run seed 1 and run seeds 111 to 130 are FIN-10's bar seeds (criterion 1 on seed 1; criterion 3a pooled over seeds 1 and 111-130, PLAN §1.10): never play them.

## Do not touch

- `src/ai/core/*` (CORE-4's and CORE-5's this wave) and `tests/ai/core/*`; `scripts/ladder.py`. A core change you need goes in your report.
- `src/engine/finance_turn.py`, `finance_combat.py`, `finance.py`, `finance_stack.py`, `src/engine/types.py` (add no event type), `src/engine/pipeline/**`, `src/cards/finance/**`. A rule the bot needs changed goes in your report.
- `src/ai/finance_adapter.py`, `scripts/play/finance_*.py` (FIN-10 deletes them), `src/server/**`, every frontend file, `prompts/ultra_ai/finance.md`.
- Every `tests/test_finance_*.py` but your new one; `tests/play/**`, `tests/server/**`, `tests/fixtures/**`: never commit a recording or a corpus.
- `tests/ai/finance/puzzles.yaml`'s positions, `expect`s and `avoid`s. A position you believe wrong is changed only with a reason from the notes or the rules, named in your report (PUZ-schema line 215). Your bot may not pass by changing what a position expects.
- `CLAUDE.md`, `ARCHITECTURE.md`.

## The contract FIN-10 and the old callers read (must not change)

- **`finance_actions`**: `start`, `decision`, `legal_actions`, `apply`, `state_facts`, `from_request`, `legacy_answer`, `legacy_step`, `takeable_attackers`, `takeable_blocks`, `FinDecision`, `FinAction`, `FinResult`, `CHOICE_CAP`, with their signatures and results. The one change: an accepted activation's `FinResult.events` and the event log hold the new event.
- **The server's reads** (`modes/finance.py`): the fields of `fin_turn_state` and the cost functions FIN-7's contract lists (`wave-5/FIN-7.md`, "The contract"); none changes.
- **The registry's shape** (`bench.py:1-72`): `GAME`, `CAPS`, `pairings`, `deck_list`, `BOTS`, `build_match`, `play`, `casts`, `in_play`, `digest`; the rungs `random`, `legacy`, `legacy-medium`, `legacy-easy` play as they play today (proof 2).

## The shape

Names are suggestions; the behaviour is the brief. Write the data shapes before the logic.

```python
# src/ai/finance/port.py
class FinancePort:                                   # a GamePort (src/ai/core/port.py)
    def __init__(self, *, combat: Literal["solver", "engine"] = "solver", forced: bool = True): ...
    def decision(game) -> Decision | None             # finance_actions.decision as a core Decision (kinds: main, attack, block, respond, choice)
    def legal(game, d) -> list[Action]                # finance_actions.legal_actions mapped field by field; "solver": combat from combat.py
    def apply(game, a) -> Result                      # Action -> FinAction -> finance_actions.apply; then the forced answers ("forced")
    def view(game, seat) -> View                      # what the server sends that seat, and nothing else
    def outcome(game) -> Outcome | None               # the registry's _cause, moved here
    def known_lists(game) -> dict[str, list[str]]     # each seat's true list, by name, sorted
    def redeal(fork, seat, rng) -> None               # step 3
    def facts(game) -> dict                           # state_facts(game) plus the staged Dark Pool Order's name

PORT = FinancePort()                                 # the bot's
ENGINE_PORT = FinancePort(combat="engine", forced=False)   # random-legal's: the engine's whole list, nothing answered for a seat

# src/ai/finance/combat.py: pure functions over a frozen snapshot
snapshot_of(game, attacking_seat) -> Snapshot        # every Trader of both seats: effective power and toughness, damage, Hedge, trample, ready, can't attack/block
resolve(snapshot, attackers, blocks) -> Outcome      # what resolve_combat_damage does
best_blocks(snapshot, attackers) -> Blocks           # the defender's best (PLAN §1.6)
rank_attacks(snapshot) -> list[(Attack, score)]      # subsets, the defender's best blocks for each, the crack-back

# src/ai/finance/bot.py
class Bot:                                           # Bot(seat, difficulty, rng); decide(game, decision, port) -> Action
BUDGETS = {"regular": Budget(...), "hard": Budget(...)}   # Finance's own, how each was set in the docstring
```

- **The action mapping.** One core `Action` per `FinAction`, field by field: `kind`, `source` (the card or the permanent), `targets`, `attackers`, `blocks` (turned round to the core's (blocker, attacker) pairs), the ability's index and a choice's picks inside the `id`, `disabled_reason`, `label`, and `chance` (step 2.3). `id` is the `FinAction`'s own `id` (built from its fields, stable within a game and its forks), so `apply` decodes it back to the one `FinAction`. A test round-trips every action of FIN-7's property games.
- **`view`.** Both boards with the numbers the server sends (effective power and toughness, damage, counters, attachments, tapped and summoning-sick, the turn's flags), both seats' Capital, Liquidity and maximum, hand and library sizes, graveyards, both Derivatives Desks, the stack, a pending choice the seat owes, the seat's own hand, and whether the Dark Pool is occupied, naming its card only to the seat that staged it (as `_dark_pool_for` sends it, `modes/finance.py:564-573`). No object id: seats by index, cards by name and place.
- **`facts`.** `state_digest` walks zone lists only, and a staged Order waits in no zone's list (`finance.py:116-135`), so the digest cannot tell two worlds apart that differ only in which Order is staged. `facts` is `state_facts(game)` plus `{"dark_pool": <its name or None>}`.

## Change

Do the steps in this order and commit each green step on its own. Steps 1 to 4 build what every later step and FIN-10 read; steps 10 to 12 hold the long runs.

### Step 0. Reproduce at the cut

Before any edit:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/finance tests/test_finance_actions.py tests/test_finance_activation.py tests/test_finance_person_choices.py tests/server/test_client_state_snapshots.py tests/play/test_walk_finance.py tests/ai/core -m "not slow"`. Keep the output. At the cut, `tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8` passes with no mark (CORE-4 deleted it); if it does not, stop and report it: this unit has no waiver of its own.
2. Record Finance to scratch: `python3 -m tests.server.snapshot_recorder finance --out <scratch>/hd/w6/FIN-9/finance.base.json`, and walk the corpus seeds: `python3 -m tests.play.walk finance --seed 0 --seed 12 --out <scratch>/hd/w6/FIN-9/corpus.base`.
3. The legacy games: `bench.run(bench.load("finance"), "legacy", "legacy-medium", 10, run_seed=101)` and `bench.run(..., "random", "legacy", 10, run_seed=101)` as JSON without `timing`, into `ladder.base.json`.
4. `ruff check --select F --output-format concise` on every Python file you will edit; keep the counts.
5. Reproduce each open item (table below), with probes of your own. The brief writer's, at `5da127173` on this Mac at load 34 to 43:

   | Probe | At `5da127173` |
   |---|---|
   | a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer (`tests/test_finance_activation.py:36`'s set-up): the events from the request to the next decision | TAP, the effect's DAMAGE and LIFE_CHANGE; no event names the activation; the server writes its line from the request (`modes/finance.py:158-162`) |
   | `finance_actions.legal_actions` at an attack and a block decision over 40 random-legal games (`probe_decisions.py`) | attack: p50 2, p95 32, max 512 actions; block: p50 3, p95 73, max 1,045. FIN-7's all-forks run met 2,048 and 4,051 |
   | the respond decisions of those games | 449, of which 404 offer only Pass |
   | the next decision after a seat's Settlement `end` | the other seat's `main` 907, the same seat's `choice` 36, the other seat's `choice` 30, game over 11; a Dark Pool Order fired before 42 of the 937 other-seat decisions |
   | `state_digest(g, state_facts(g))` at turns 4, 8, 12 (`probe_digest.py`, CPU ms, median of 15) | 1.77 to 1.89 ms (this Mac at load 34; not a reading on the reference machine) |
   | `puzzle_setup.build(p)` then `finance_actions.decision(built.game)` for each of the 19 positions | expect None: the loader sets no `fin_turn_state.step` (`_set_turn`, `:276-292`) |
   | the registry's `PORT.legal` at a decision: `Action.chance` of what it returns | `FinAction` has no `chance`, so `PlannerBot` cannot plan on `R.PORT` |

### Step 1. An activation's engine event (`finance_actions.py`, new `tests/test_finance_activation_event.py`)

1. In `_take`'s activation branch (`:423-424`), emit through the turn manager's pipeline (`tm._emit`, `finance_turn.py:271-274`), before `tm._activate`, one event that names the activation: `EventType.ACTIVATE` (it exists; Magic's priority system emits it, `src/engine/priority.py:1209`; add no type) with `source=<the permanent>`, `controller=<the seat>` and a payload such as `{"source_id", "ability_index", "controller", "targets", "is_finance": True}`.
2. Check that nothing reacts to it in a Finance game: `git grep -n "EventType.ACTIVATE" -- src/engine/pipeline src/engine/finance*.py src/engine/activated.py src/cards/finance src/server/modes/finance.py` prints nothing but your new line, and `FinanceModeAdapter.log_line` gives it no line (`_LINES` has no `ACTIVATE`, `modes/finance.py:232`), so a person's activation still writes one line until FIN-10 moves it onto the event.
3. **Regression test** (PLAN §4.14 item 38, FIN-8's break): in `tests/test_finance_activation_event.py`, a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer through the session (copy `tests/test_finance_activation.py:36-58`'s set-up) logs one resolved event naming the source, the index and the seat, before the TAP and the damage; a random-legal seat's `activate` through `apply` does the same; a refused activation logs none. It fails at the base.

### Step 2. The port (`src/ai/finance/port.py`)

1. **`decision` and `legal`** to "The shape". Every `main`, `respond` and `choice` action is `finance_actions.legal_actions`' own, mapped. At `attack` and `block`, `combat="engine"` maps the engine's list and `combat="solver"` lists step 4's candidates (until step 4 lands, the engine's list).
2. **`apply`**: decode the action's `id` to the `FinAction` (`from_request` is for request dicts, not for this), `finance_actions.apply`, and then, with `forced`, the forced answers of "Decided in this brief". `Result.events` names the event types of every event, the forced answers' included.
3. **`chance`** (PLAN §1.4 step 5): an action is a chance action when playing it, or activating it, draws, searches, reveals a hidden card, moves a card out of a library or calls the game's RNG (Liquidity Provision's 2 or 3, `fina/quant.py`). Keep the served cards that do so in a constant (`CHANCE_CARDS`, as `src/ai/mtg/port.py:91-101`) and find it by a census in `tests/ai/finance/test_port.py`: each served card played on forks of seeded positions with a spy on the game's RNG and on library zone changes; the test fails when the set differs from the constant. A line ends at the other seat's decision, so an `end`, an `attack` and a `block` are not chance actions of the line.
4. **`outcome`**: the registry's `_cause` (`registry.py:236-242`) moves here.
5. **`view`, `known_lists`, `facts`** to "The shape".
6. **The registry** (`registry.py`): `PORT` is the bot's port; the `random` rung plays over `ENGINE_PORT`; `_drive` asks a port bot through its port and applies with it, and asks a legacy seat through `finance_actions.legacy_step` as today. `_Port` goes.
7. **Tests** (`tests/ai/finance/test_port.py`): every action of FIN-7's 22-game property run round-trips through `id`; at every decision of 20 seeded random-legal games the port's `main`, `respond` and `choice` lists equal the engine's, mapped; every enabled action the port lists is taken by `apply`; a forced pass is answered only where `pass` is the only enabled action; the chance census. `tests/ai/finance/test_fork.py`, `test_registry.py` and `test_replay.py` pass, each changed only where they named `R.PORT` (name each change).
8. **Proof for this step**: `ladder.base.json`'s two runs equal step 0's (the legacy and random rungs unchanged).

### Step 3. The redeal and its tests (`port.py`, new `tests/ai/finance/test_redeal.py`)

PLAN §1.3: `redeal` re-deals in place every zone hidden from `seat`, is canonical (the result depends only on the seat's view and `rng`; pooled cards are sorted by name before the shuffle) and reseeds `state._rng`.

1. Hidden from `seat`: the order of its own library; the opponent's hand and library, pooled; the opponent's staged Dark Pool Order when there is one. `redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{opp}", f"library_{opp}"]], pinned)` deals the zones and reseeds the RNG (Magic's port, `mtg/port.py:1120-1133`, is the model).
2. **The staged Order** waits in EXILE in no zone's list, its id in `turn_data["finance_dark_pool"]` (`finance.py:90-97`, `:116-135`). When it is the opponent's, deal it first: among the opponent's unpinned Dark Pool Orders in its hand, library and the slot, sorted by name then id, `rng` picks the staged one; swap it with the true one (the picked card to EXILE and into the slot, the true one into the picked one's place and zone). Then pool the rest. Only a Dark Pool Order can be staged, so a world never stages another kind of card.
3. **Pinned**: a card the seat has seen where it still is (a choice that showed it a card of a hidden zone). Check each served card the chance census found for what it shows; pin only what the view still knows.
4. **Tests** (`test_redeal.py`, copying `tests/ai/scp/test_redeal.py`'s and `tests/ai/mtg/test_redeal.py`'s):
   - over 50 redeals of a mid-game position, each library's top 5 cards and the next 3 draws of `state._rng` match the true game's no more often than chance;
   - two true states with one view of the seat (the opponent's hand swapped with its library; and the opponent's staged Order swapped for another Dark Pool Order of its list) redeal from one `rng` to one `state_digest(fork, PORT.facts(fork))`;
   - with the opponent's Order staged, every world stages a Dark Pool Order of the opponent's list, and the seat's own staged Order stays as it is;
   - the redeal's cost is recorded at turns 4, 8 and 12.
5. **The fork test** (`tests/ai/finance/test_fork.py`, CORE-4's at your cut): it passes as it stands, with no mark. Its `step` (`:38-40`) asks `A.decision` and applies with `A.apply` an action from `R.PORT`; once `R.PORT` gives core `Action`s, `step` asks and applies through `R.ENGINE_PORT` (`decision`, `apply`), since a core `Action` is not a `FinAction`. Give the fork's reading at turns 4, 8 and 12 through `fork_cost` (on the reference machine) and the deep copy's beside it.

### Step 4. The combat model and its differential test (`src/ai/finance/combat.py`)

PLAN §1.6. The engine stays the authority; the model only ranks choices.

1. **The model.** `resolve` gives what `resolve_combat_damage` gives (`finance_combat.py:334-454`): each blocked pair trades power, damage is marked and persists across turns, a Trader whose damage reaches its toughness is liquidated, an unblocked attacker hits the defender's Capital, a blocked attacker with trample hits for the power above the blocker's toughness (`:406`; no served card has trample, but the model follows the engine), Hedge N prevents N damage to its Trader once a turn (`finm/cards.py:252`), and Alpha Strike's +3 holds only for a lone attacker (`rules.py:76`, revoked on a second attacker, `finance_combat.py:241-278`). One blocker blocks one attacker. Read effective numbers from the engine at the snapshot (`get_power`, `get_toughness`): Leverage counters, Derivatives, lords and pumps are in them.
2. **The block solver** (`best_blocks`): over the defender's ready Traders, with blockers of one profile tried once, ranked as `finance.md` §2 says a strong player blocks: survive first (no lethal through); never chump out of lethal range (the puzzle `finance-no-chump-out-of-lethal-range`); kill an attacker or survive its hit; block the biggest attacker the defender can stop; mind the damage a wall already carries (`finance-no-block-onto-a-hurt-wall`).
3. **The attack chooser** (`rank_attacks`): each subset of the ready attackers, attackers of one profile tried once, against `best_blocks`, scored by what gets through, what each side loses, and the crack-back into the seat's untapped Traders on the defender's next turn (the attackers stay tapped until the seat's own Pre-Market). Bound its work: a board of 11 ready attackers against 11 blockers (FIN-7's largest) answers within §1.4's 1 s for a decision that is not a turn plan, read through `tests/time_bounds.py`'s `Meter` on the reference machine. MTG-10's chooser reached 43.9 s for want of that bound.
4. **The differential test** (`tests/ai/finance/test_combat_differential.py`, MTG-10's as the model): on at least 200 seeded positions built in a real Finance game from served Traders, the engine's combat through `finance_actions.apply` equals `resolve` on the same declarations: who is liquidated, the damage on survivors, each Capital, who lost. Each seed is played three ways: a random attack against random legal blocks, the same attack against `best_blocks`, and the chooser's best attack against its own reply; the engine takes every declaration the solvers make. A served Trader joins the pool only if its combat is one the model sees (its attack into a vanilla Trader and its block of one resolve as `resolve` says); the test lists the served Traders it leaves out, and the report names each with the trigger that keeps it out (Front-Running Algo's draw on an unblocked hit, a death trigger, a pump on attack).
5. **The port's combat lists** (step 2.1's `combat="solver"`): from `rank_attacks` and `best_blocks`, as "Decided in this brief" says. Momentum Ignition's forced attackers join every attack the engine takes (`_attack`, `finance_turn.py:659`): the model counts them.
6. **Tests** (`tests/ai/finance/test_combat.py`): the differential; the hand-built positions of the puzzle file's six block and attack positions, solved by the model alone; a regression test for each fault you find.

### Step 5. The card hints and the effect table (`hints.json`, `effects.py`)

PLAN §1.8 and `finance.md` §7 unit 13. There is no API key (§6 ask 3), so no model drafts anything: measure what can be measured and write the rest by hand, each claim checked by a test.

1. **The effect table**, for the evaluation's terms for a card in hand and a staged Order: per served card, what playing it does, in the evaluation's words (damage to a Trader or to Capital, removal and its condition, draw, Liquidity, power and toughness changes, counters, Portfolio counters). Measure it: `effects.py` holds a generator that plays each served card on fixed probe boards through `finance_actions.apply` on forks and reads the events, and writes `effects.json` (`python3 -m src.ai.finance.effects --write`). FINM cards (107 of the 192 served names) carry their mechanic and its `n` in `CardSpec`; their entries may be derived from it, checked the same way. A conditional effect (Block Trade Sweep's "Defence ≤ 3", Arbitrage's "if you control more Traders") gets a probe board that meets its condition and one that does not.
2. **The hints**: `{"timing": "hold" | "main2" | "opp_end", "bot_can_play": false, "role": ...}` only where the search cannot see the value of waiting (§1.8): the counters (Information Ratio Enforcer, Regime Change Detection, Execution Glitch, held for the opponent's Strategy), Liquidity Provision (never at full Liquidity), and the seven served Dark Pool Orders (Block Trade Sweep, Crossed Market, Dark Pool Flash Order, Hidden Aggression, Iceberg Order, Off-Exchange Position, Payment for Order Flow). A served card with `bot_can_play: false` is listed in the report: a served deck may hold none (§1.8 item 3).
3. Key every entry by the card's name and a sha256 of its rules text and stats.
4. **Tests** (`tests/ai/finance/test_hints.py`): every served card (each card of the 11 `FINANCE_DECKS`) has a current entry; a changed text or stat fails the test until the entry is measured again; the generator re-run equals the committed `effects.json`; each `role` claim matches the events its card emits on its probe board.

### Step 6. The evaluation, the threat and the prior (`features.py`, `weights.json`)

PLAN §1.5 and §1.7 row Finance; `finance.md` §2 and §4.

1. **Features**, each with its weight's reason written in `weights.json`'s `"fit"`, as SCP-6 did: each seat's Capital, weighted more steeply near 0; the race clocks (turns for each side to kill the other, counting both seats' Leverage ticks: a seat's Σ Leverage is lost at each of its Market Closes); each board's effective power and remaining toughness (damage persists, so a hurt Trader is worth less), ready against tapped; Leverage counters on each side; Liquidity and its maximum (income), with unspent Liquidity at the turn's end worth nothing; cards in hand, valued from the effect table; the seat's staged Dark Pool Order, valued by its effect on the opponent's board; Structures and Derivatives Desks; Portfolio counters toward Monopoly Position's 20.
2. **The threat** at a leaf where the turn has ended: the opponent's best attack into the seat's untapped Traders through the combat model, plus the burn the world's hand can pay for. The leaves at the other seat's `block` and `respond` are scored as "Decided in this brief" says. A line that ends at the defender's block (an attack) and one that runs to the turn's end are then scored on one footing: test that a position scored at the block equals, within the model's error, the same position scored after the solver's blocks are applied.
3. **The prior**: a cheap order with no copy, from how a strong player plays (`finance.md` §2): bodies before Arbitrage Traders, blockers first against a wide board, removal on the biggest threat, Orders before the attack only when they make it, ending last.
4. **Weights**: set by hand from the note first. A fit from positions (PLAN §1.5: a logistic regression of each game's result on every position's features in paired self-play) is allowed if hand weights do not hold; it is fitted on tuning seeds only and writes its seed list, the count of positions and the fit beside the weights. One weight set per deck plan only where the note names a plan the default set plays badly (show it on the tuning seeds).
5. **Tests** (`tests/ai/finance/test_features.py`): each feature on a hand-built position; two true states with one view of the seat score alike in one world; the evaluation stays far below the planner's `WIN` (`planner.py:78`).

### Step 7. The bot and the scripted lines (`bot.py`, `plans.py`)

1. **`Bot`** is CORE-5's `PlannerBot` (as merged at your cut) with step 6's evaluation, threat and prior, and solvers for the decisions `choose` would make too dear: `block` (step 4's solver, one dealt world) and a Market Close discard (a ranking from the effect table), if step 10 shows the generic `choose` over the worlds misses §1.4's 1 s. `respond` and the other choices go to `choose`.
2. **Scripted lines** (PLAN §1.7: Dark Pool staging, the Monopoly race, the order of Leverage removers): each first as a feature or a prior; a `plans.py` line only where a position shows the search misses it, with the position named in a test of its own. The search does see a staged Order fire when a line runs to the opponent's first decision (the brief writer's probe: a Dark Pool Order fired before 42 of 937 such decisions), but a line that attacks ends at the block, before the Settlement plays; check whether staging needs a line on that evidence.
3. **Tests** (`tests/ai/finance/test_bot.py`):
   - **the same view, the same choice** (CORE-3's test, `tests/ai/core/test_planner.py`, on Finance): the Hard bot gets one action from one bot seed in two true states with one view (the opponent's hand swapped with its library; the opponent's staged Order swapped). A bot that reads a hidden card through its worlds fails it;
   - a seeded Hard game against `random` and one against `legacy`, through the registry, finish with no error and no `PortError`;
   - **replay**: one seeded `hard` against `random` game run in two subprocesses under different `PYTHONHASHSEED` values gives one digest (FIN-7's `test_replay.py` is the model).

### Step 8. The puzzle loader poses its decision (`tests/ai/finance/puzzle_setup.py`)

1. `_set_turn` (`:276-292`) and `build` (`:102-157`) leave the game at the position's decision for `finance_actions.decision`: `fin_turn_state.step` is `MAIN`, `ATTACK` or `BLOCK`, with the fields a resumed turn reads there (`priority_player`, `dark_pool_at_open`, `main_asks`; read `_begin_turn`, `:487`, and the steps). Step 0's probe then gives each position's seat and kind.
2. The prelude's attack (`_apply`, `:439-471`) declares through `game.combat_manager`, the manager `Game` wires to its pipeline (§4.9 item 108): if your change, or CORE-4's fork, moves how that manager gets its pipeline, `_apply` follows; test that a built block position, forked, takes a block on the fork and leaves the original as it was.
3. The docstring says what is true: activations are legal since FIN-7 and no position holds a card with one (`:26`); `:456` names `FinanceTurnManager._attack`, not the deleted `_run_combat`.
4. `legal_now` may move onto `finance_actions.legal_actions` (the engine's whole list, so every `avoid` stays a real action), mapped to the normalized shape (PUZ-schema line 123). Every check of `test_puzzles.py` passes unchanged.

### Step 9. The positions (new `tests/ai/finance/test_bot_puzzles.py`)

PUZ-schema "How a bot passes a position" (lines 125-127). Copy `tests/ai/scp/test_bot_puzzles.py`.

1. Each of the 19 positions at Hard, asked through `PORT` with bot seed `seed_for(1, <position id, or its twin group's name>, 0)`, its first action normalized (`blocks` back to the loader's blocker-to-attacker map) and checked: it matches one `expect` when there is one and no `avoid`; the twin pair `finance-leverage-clock-hold-the-line` and `finance-leverage-clock-hold-the-line-hidden-save` gets one action.
2. Criterion 4: every `blunder` position (6) and at least 12 of the 13 `play_well` positions, at Hard over bot seeds 0 to 4, and Regular reported on all 19. A position the bot fails is reported with its choice, its best line and that line's score beside the expected line's; then the bot is fixed, not the position.
3. If the file takes over five minutes on the suite box, mark the long part `slow` (§4.2) and say so.

### Step 10. Finance's budgets (`bot.py`)

PLAN §1.4: each port unit sets its budgets from its measured costs and records how. The targets, on the reference machine: a whole Hard turn under 3 s at p95, re-plans included, and any other Hard decision under 1 s at p95; Regular is the same bot with a smaller budget.

1. **Measure**, at turns 4, 8 and 12 of three seeded games of different pairings, through `tests/time_bounds.py` (`fork_cost` for the fork and the deep copy, `Meter` or the calibration for the rest): a fork and `fork_world`, a redeal, `PORT.apply`, `PORT.legal`, `state_digest` with facts, the evaluation, the threat and a leaf's reply per call. Then one Hard plan per phase (a Trading Session with an attack, a Settlement) under `cProfile` for where the time goes; a profiler inflates every call, so take the per-call costs from the plain timers.
2. **Set `BUDGETS`** (`Budget(search_nodes, beam, worlds, replay_lines, wall_ceiling_s)`) so that a Hard turn's p95, read through CORE-4's meter (the bot's calls of one turn summed), fits 3 s on the reference machine. A Finance turn holds at least two plans (before combat, and Settlement: a line through an attack ends at the block) and CORE-5's re-plans share twice a plan's copies, so a plan's share of 3 s is under 1.5 s. Write in the docstring how each number was set: the per-call costs, the copies a plan spends, the estimate, the measured p50 and p95.
3. Hard must beat Regular (criterion 3b): measure it in step 12. If the budget that fits 3 s leaves Hard no stronger than Regular, report both numbers and lower neither (PLAN §4.13, the SCP-7 row): the time target holds, since a person waits on it.
4. `wall_ceiling_s` stays: it applies only in the server, which FIN-10 wires.

### Step 11. The registry's rungs and caps (`registry.py`)

1. `BOTS` gains `regular` and `hard` (the new bot, each seat; the factory gets the deck for a deck plan's weights). `random`, `legacy`, `legacy-medium` and `legacy-easy` stay.
2. **Caps.** `CAPS.decisions` (485) was set from legacy and random games (`registry.py:3-10`); a port bot answers every response and choice itself. Measure the most bot calls in one game over step 12's runs with the new bot, and set the cap to 1.5 times that, written in the docstring with the date. `CAPS.turns` (128) stays unless a new-bot game passes 85 turns; say which.
3. Fix the docstring: the rungs, the two ports, the driver's table.
4. **Tests** (`test_registry.py`): one pair of each new rung against `legacy` and against `random` finishes with no error; a `hard` pair against `legacy` asks the legacy seat by `legacy_answer` (FIN-7's spy); one seed gives one result twice; `tests/ai/core/test_bench.py` passes unchanged.

### Step 12. Measured, not gated (for FIN-10's bar)

On run seeds 101 to 110 only. A run over 10 CPU-minutes goes to the Linux suite box through a copy of `<scratch>/hd/remote_suite.sh` with its run line changed, one run at a time at the box's low priority (SCP-7's shards: at most two shard processes at once there, one at a time on this Mac); time the first 4 pairs of a run before you plan the rest.

| Run | Command (`python3 scripts/ladder.py run --game finance ...`) | Reported |
|---|---|---|
| Hard against legacy | `--a hard --b legacy --pairs 50 --run-seed 101` | share and interval; the per-deck table with Holm's flags; causes; caps |
| Hard against random | `--a hard --b random --pairs 50 --run-seed 102` | share; the games lost, each with its pairing |
| Hard against Regular | `--a hard --b regular --pairs 50 --run-seed 103` | share and interval (3b) |
| Regular against Regular (the floor) | `--a regular --b regular --pairs 200 --run-seed 104` | the interval's width against the binomial 4.9 points (§1.10) |
| Dark Arbitrage against Quant | `hard` on both seats, only the pairing `FINA_dark_arbitrage` against `FINA_quant` (a scratch wrapper over `bench._play_one`), 20 pairs, run seed 105 | each game's turns: the legacy Hard hit a 60-turn cap there (§4.8) |

- Each run: zero errors; the bot's ms per decision and per whole turn at p50 and p95 by tier, read through CORE-4's meter, with the load average; the fire census (`fire`: every served card the new bot never played, by deck), for FIN-10 and FIN-12.
- **For reading the numbers.** FIN-7's step 7 (run seed 1, 20 pairs): legacy against random 0.300 [0.125, 0.475], legacy against legacy-medium 0.263 [0.138, 0.400], High Frequency flagged in both (the legacy bot casts two or three cards a game with it). Legacy's own share is far below 0.70 on every seat, so §1.10's reading on the discordant deals does not apply to Finance: FIN-10 reads criterion 1 as written.
- These runs are not the bar. Nothing here is lowered or extended to meet a number; a weak deck in the table goes to the report with its games, for a plan or a puzzle before FIN-10's bar (criterion 2's rule).

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Found by | Step |
|---|---|---|
| §4.14 item 38: a person's activation has no engine event, so its line is a request line | FIN-8 | 1 |
| §4.14 item 38: `legal_actions` lists every attack subset and block assignment, up to 2,048 and 4,051, uncapped | FIN-7 | 2, 4 (the port lists combat as the solver chooses it; the engine's list stays) |
| §4.14 item 38: `puzzle_setup.py`'s docstring says no activation is legal, and `:456` names the deleted `_run_combat` | FIN-7 | 8 |
| §4.9 item 108, §4.2: the puzzle loader declares attacks through `game.combat_manager` | PUZ-fin | 8 |
| §4.8: Hard Dark Arbitrage against Quant hit the 60-turn cap (the bot's part) | FIN-1 | 12 |
| §4.14 item 18: the fork's first-clause waiver, which CORE-4 ended | FIN-7, the landing | 0, 3 (the fork test passes with no mark) |
| FIN-7's report: FIN-9's port replaces the registry's minimal `_Port` | FIN-7 | 2 |

Also found by the brief writer: the loader poses no decision `finance_actions` can see (step 0's table, step 8); `FinAction` has no `chance`, so the planner cannot run on the minimal port (step 2).

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **The regression test fails at the base and passes at your head.** PLAN §4.2's form: with everything committed, reverse only step 1's source change (`git diff <cut>..HEAD -- src/engine/finance_actions.py | git apply -R`), run `tests/test_finance_activation_event.py`, then `git checkout -- src/engine/finance_actions.py`; `git status --short` empty before and after. Paste both runs.
2. **The legacy and random rungs are unchanged.** Step 0's `ladder.base.json` equals the same runs at your head, without `timing`.
3. **The positions.** `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_bot_puzzles.py tests/ai/finance/test_puzzles.py -rA`: every check passes, each position's action and time printed; step 9's table in the report.
4. **The differential.** `tests/ai/finance/test_combat_differential.py` and `test_combat.py` pass: at least 200 positions, the pool and the Traders left out named, the solvers' worst time on the 11-against-11 board read on the reference machine.
5. **Fork and redeal.** `tests/ai/finance/test_fork.py` (with no mark) and `test_redeal.py` pass; the fork's reading at turns 4, 8 and 12 on the reference machine beside a deep copy's, and the redeal's cost.
6. **The port, the hints, the bot.** `tests/ai/finance/test_port.py`, `test_hints.py`, `test_features.py`, `test_bot.py` and `test_registry.py` pass, the chance census and the same-view test among them; the replay test's two digests.
7. **The time.** Step 10's table: Hard's whole-turn p95 within 3 s and any other Hard decision's p95 within 1 s on the reference machine, read through CORE-4's meter, or the measured times with Finance's budget and the criterion they miss.
8. **The Finance suite and its neighbours**: step 0's command at your head: the same outcomes but your new ids (all passed) and the ids you changed (each named with its reason).
9. **The server imports**: `python3 -c "import src.server.main"` exits 0.
10. **No new lint**: `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0's counts did not.
11. **Deletions have no caller**: `git grep -n "_Port\b" HEAD -- src/ai/finance tests/ai/finance scripts .claude` prints `registry.py:59` and `:78` at `5da127173` (the two lines you remove; Depths' own `_Port` is outside these paths) and nothing at your head.
12. **suite_diff** (PLAN §2.1), against the base files the run's prompt names. The only allowed differences are your new ids, all passed, and the ids you changed or replaced in files you own, named. A differing id that changes between runs of one commit is flaky: rerun it twice at the base and twice at your head.

## What must not change, and the recording rule

- "The contract" above, whole; how every legacy tier chooses; `random`'s games (proof 2).
- The engine's rules, the server, the client, the cards and the decks; the puzzle file's positions, `expect`s and `avoid`s.
- `state_digest(g) == state_digest(g, {})` and the digest's blindness to id values.

**Recordings** (PLAN §4.2). This unit adds one engine event, and only an activation emits it. No served deck holds a card with an activated ability (FIN-7's report), the event writes no line, and no seat of the recorded game or the corpus is the new bot, so the Finance recording and the two corpus seeds should not change. Record Finance and walk seeds 0 and 12 to scratch at your head (step 0.2's commands) and compare them whole with the base's. If anything differs, find the cause before you go on: it is a defect, or a difference to name with its cause in the report and leave to the wave's integration, which re-records; list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]` as changed on purpose only then. Do not commit a recording or a corpus.

## Rules every wave-6 unit follows

- **Base.** A late unit: `hd-w6-all` at the commit the coordinator cuts you from, once CORE-4 and CORE-5 have merged there; the report names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded (load 34 to 43 when this brief was written). While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Start no ladder but step 0's and step 12's, no tournament and no long-lived process; profiles and runs under 10 CPU-minutes run here at `nice -n 19`, one at a time; longer runs go to the suite box (step 12). A live session in a test is closed in the test. Never stop a process by pattern. A time bound is read through `tests/time_bounds.py`; one a game comes near is read on the reference machine (§4.2).
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the base files for your cut (the wave's base run is `<scratch>/hd/base6/base.xml` and `base_direct.txt`, at `910384974` on the Linux suite box, pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`; for a late unit the coordinator names the run of `hd-w6-all` at the cut, or tells you to diff against base6 and name the merged early units' differences from their reports). Make your head's files after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/FIN-9 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, XML, JSON runs, profiles and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The cut's commit; the commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for the regression test.
- Step 0's probe table, filled in again at your head.
- As built:
  - the port: the action mapping and its `id`, the forced answers, the combat lists and their constants, `view`'s keys, `facts`, `CHANCE_CARDS` with the census;
  - the redeal: the pools, the staged Order's deal, what is pinned, its cost;
  - the combat model: what it models, the solvers' ranking rules, the attack chooser's bound, the differential's pool and the Traders left out with the reason for each;
  - the effect table and the hints: how each was measured or written, every `bot_can_play: false` card;
  - the features with their weights and the reason for each, the threat, the leaf replies, the prior, any fit with its seeds and positions;
  - the bot's solvers and any `plans.py` line with its position;
  - `BUDGETS` per tier, with how each number was set: the per-call costs (fork, `fork_world`, redeal, `apply`, `legal`, digest, evaluation, threat, leaf reply) at turns 4, 8 and 12 on the reference machine;
  - the registry's rungs, the driver's table, and `CAPS` with how they were set.
- The positions: per position, Hard's action, pass or fail, and its time; Hard over bot seeds 0 to 4; Regular on all 19; the twin pair's two actions.
- Step 12's table filled in, with the per-deck tables, the causes, the cap counts, the timings and the fire census.
- Every test id added, changed in body or replaced, with the reason.
- Design calls you made, with the reason, and each of "Decided in this brief" you changed, with the evidence.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: for FIN-10, the activation's line can move onto the event (`modes/finance.py:158-162` says no engine event names an activation, which is no longer true); any planner or meter change the bot needed (CORE-4, CORE-5, PLAN §4.3); any engine rule the combat model found the engine applying against the cards' text.
