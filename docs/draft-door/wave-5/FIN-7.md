# FIN-7: Finance's forward model (one synchronous `apply`, one legal-actions list), its activated abilities, its RNG, the ladder's registry, and the choices a person is owed

Wave 5. Needs FIN-6 (wave 4, merged on `hd-bots` at `ce560a848` with wave 4's closing). Runs beside FIN-8 (∥, disjoint files: FIN-8 owns `src/server/modes/finance.py`, the Finance client, `tests/test_finance_board_fields.py`, the new `tests/test_finance_log_lines.py` and the walk). No wave-5 unit needs this one, and this one needs none. Later units that build on it: FIN-9 (wave 6: the port and the planner bot, over this unit's `decision`, `legal_actions`, `apply` and `state_facts`, with no engine file of its own), FIN-10 (wave 7: the bar and the swap, on this unit's registry), FIN-11 (the wiki's card behavior tests), FIN-12 (decks). Plan: `docs/draft-door/PLAN.md` §4.7 row FIN-7; §1.2, §1.3, §1.10; §4.9 items 104, 107 and 109; §4.10 item 99; §4.11 (the FIN-6 rows); §4.12 items 72 to 77 and 84; §5 (fork cost, id order, redeal and replay cost). Brief written 2026-12-14. Every line number below was read at `ce560a848`.

## Goal

The owner asked for a good non-LLM bot per game, the badly written code torn out, and the breaks a player meets fixed. A Finance bot that searches needs a forward model: a game it can copy, ask "what can I do now", and step one decision at a time. Finance has none. Its turn is one async coroutine (`FinanceTurnManager.run_turn`, `src/engine/finance_turn.py:225-283`) that pulls actions from bot adapters and a person's handler, so a game cannot be copied mid-turn, legality is spread over five functions, and activated abilities have no path at all (`_NOT_NOW`, `:83-88`). Three served cards also shed two Leverage counters where they print one, and a person is not asked three things the cards say are theirs to choose.

**What a player sees when it is done:**

- **Derivatives and Voltron (served decks).** Theta Decay Trader sheds one Leverage counter at its Pre-Market, not two. So does the host of Theta Decay Collar. The Black-Scholes Model removes one counter for its 1 Liquidity, not two.
- **Quant against a person (the Draft door's matchup).** When the bot's Information Ratio Enforcer counters a person's Order or Strategy and the person has 2 Liquidity, the person is asked whether to pay. Today the engine pays for them (`quant.py:797-804`).
- **Dark Arbitrage, Derivatives, Voltron, played by a person** (bot-against-bot today; the Draft door offers them from FIN-12). Dark Pool Architect asks which Dark Pool Order to stage, or none. Dark Flow Aggregator asks which one when the hand holds two different ones. The Black-Scholes Model asks which Trader to unwind, or none.
- **Activated abilities work.** Capital Skimmer, High-Speed Network, Order Matching Engine, Backtesting Engine and Greeks Dashboard can be activated by a person (`FIN_ACTIVATE_ABILITY`) and by a bot, with a reason for each refusal. No served deck holds them yet.
- **Nothing else a player meets changes.** The request shapes, the server's answers, the block prompt, the response window, the discard choice and every legacy bot's choices stay as they are.

**What a caller sees:**

- **`src/engine/finance_actions.py`**: `decision(game)`, `legal_actions(game, seat)` (enabled and disabled, each with its reason), `apply(game, action)` (synchronous; the only rules path), `start(game)` and `state_facts(game)`. Between two decisions the whole game is data on the `Game`, so `src.ai.core.fork.fork(game)` copies a game mid-turn and `apply` on the copy plays on.
- **`run_turn` drives that model.** It asks each decision's seat (a legacy adapter, or a person through the server's handlers) and calls `apply`. The server, the legacy bots, the ladder and the tests reach the rules through one function.
- **The ladder has Finance** (`src/ai/finance/registry.py`): `random`, `legacy` (today's hard tier), `legacy-medium` and `legacy-easy`, each seeded, so a ladder run replays.
- **No Finance rule draws from the global `random`.** Liquidity Provision reads the game's RNG.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (package layout), §1.3 (the port, `facts`, `redeal`, and the fork test every port adds), §1.10 (the ladder, its rungs and its first tests);
  - §2.1 (the proof rule);
  - §3.1, the Finance row; §3.6, the Finance design call (Order timing);
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "A tool names no generated path";
  - §4.3, the rows for `mode_adapter.py` and the `includes_game_log_in_state` overrides (SRV-3 holds `src/engine/finance.py` this wave), `src/ai/core/*` (SCP-7 holds `fork.py`), `tests/server/snapshot_recorder.py` (SRV-3), `src/cards/interceptor_helpers.py` (MTG-20), `src/engine/pipeline/**` (HS-7, MTG-20), `src/engine/game.py` (MTG-9);
  - §4.7, Finance rows FIN-6 to FIN-12;
  - §4.9 items 104, 107, 109, 110; §4.10 item 99; §4.11 the FIN-6 rows; §4.12 items 72 to 77 and 84;
  - §5, the rows on fork cost, id order and replay cost.
- `docs/draft-door/games/finance.md`: §1 items 2 and 5 (lines 13-23); §2 (lines 35-94); §3 "Order of calls" (lines 98-104); §4 (lines 157-198); §6 break 5 (line 296); §7 units 8, 11 and 12 (lines 326, 329-330). Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/wave-4/FIN-6.md`: "Moved to FIN-7 (wave 5)" (lines 338-348), the first draft of the activation path. It was written at `aeefe21f6`; re-read every line it names.
- Reports:
  - `wave-4/reports/FIN-6.md`, whole: "As built" (the one price `_price`, the Order timing, `stage_dark_pool_order`, `retire_fired_dark_pool_order`, `rules.arbitrage`, `gain_liquidity_this_turn`), "The bot games (proof 5)" and "Breaks for other units". Its `record_fin.py` is in the run's scratch folder at `hd/w4/FIN-6/record_fin.py`, with `game_diff.py`, `rec_diff.py` and `rec_group.py` beside it.
  - `wave-4/reports/INTEGRATION.md`: "Finance" (lines 243-249); in "Closing", the table "What was fixed" (the Rebalancing Halt row) and "Still open for wave 5" (the Theta Decay and Signal Processing Rig items).
  - `wave-4/reports/SCP-6.md`: the registry's mixed driver ("The registry", its answer table) and the fork test. `wave-4/reports/CATS-6.md`: a registry on a port, the fork test's CPU bound.
  - `wave-3/reports/FIN-4.md`: the answer contract (`human_action_result`) and the choice wait (`human_choice_handler`).
  - `wave-3/reports/CORE-3.md`: "The shapes as built".
- The code at `ce560a848`:
  - `src/engine/finance_turn.py`, whole (1,860 lines). Above all: `_NOT_NOW` `:83-88`; `FinanceTurnState` `:133-145`; `run_turn` `:225-283`; `_run_pre_market` `:287-388`; `_run_research` `:393-417`; `_run_trading_session` `:422-456`; `_run_combat` `:458-523`; `_person_blocks` `:525-549`; `_run_settlement` `:551-569`; `_run_market_close` `:571-612`; `_action_loop` `:616-664`; `_take_person_action` `:666-697`; `_attack_refusal` `:699-707`; `_block_refusal` `:709-726`; `attacking_now` `:728-735`; `_trader_refusal` `:737-753`; `_play_card_action` `:763-776`; `_play_cost` `:778-818`; `_price` `:820-845`; `_order_refusal` `:847-881`; `_play_paid` `:883-1038`; `_run_priority_loop` `:1040-1078`; `_poll_response` `:1080-1112`; `_response_cost` `:1114-1144`; `_cast_response_paid` `:1146-1212`; `_resolve_stack` `:1214-1228`; `_resolve_stack_item` `:1230-1328`; `_answer_sent_target` `:1330-1352`; `_await_human_choices` `:1354-1371`; `_is_game_over` `:1530-1539`; `_check_game_over` `:1541-1566`; `_choose_discard` `:1686-1697`; `_person_discards` `:1699-1738`; `_emit_turn_end` `:1752-1803`; `_maybe_await` `:1819-1824`.
  - `src/engine/finance_combat.py`: `get_legal_attackers` `:107-132`, `get_legal_blockers` `:134-164`, `declare_attackers` `:166-239` (the stale comment at `:199`), `declare_blockers` `:280-332`, `resolve_combat_damage` `:334-460`. Every async method here awaits nothing but `_emit` (`:577-579`), which is synchronous.
  - `src/engine/finance.py` (read only): `stage_dark_pool_order` `:116-136`, `retire_fired_dark_pool_order` `:138-152`, `FinanceModeAdapter.register_ai_player` `:671-673`.
  - `src/engine/finance_stack.py` (read only), `src/engine/pending_choice_helpers.py` (read only): `create_choice_and_resolve` and `resolve_pending_choice_inline` (a seat in the turn manager's `ai_players` has its choice answered at once, by its adapter's `make_choice` or the choice's `heuristic_pick`; `FinanceAIAdapter` has no `make_choice`).
  - `src/engine/activated.py` (read only): `ActivatedAbility` `:57-166`, `parse_activation_cost` `:242`, `register_activated_ability` `:370-472`; `src/cards/interceptor_helpers.py:7120` (`make_activated_ability`, read only).
  - `src/engine/turn_state.py:125-138` (`_get_rng`, read only).
  - The card files: `src/cards/finance/fina/derivatives.py` (Theta Decay Trader `:286-341`, Basis Trade Analyst `:728-795`, Leveraged Buyout `:975-1025`, The Black-Scholes Model `:1256-1320`, Greeks Dashboard `:1368-1412`, Theta Decay Collar `:1536-1625`); `quant.py` (Information Ratio Enforcer `:787-814`, Liquidity Provision `:1038-1068`, Backtesting Engine `:1260-1312`, Signal Processing Rig `:1464-1544`); `dark_arbitrage.py` (`_stage_first_dark_pool_order_in_hand` `:240-249`, Dark Flow Aggregator `:251-262`, Dark Pool Architect `:310-330`); `high_frequency.py` (Capital Skimmer `:592-661`, High-Speed Network `:1801-1830`, Order Matching Engine `:1835-1871`); `rules.py` (read only: `arbitrage` `:106-122`, `count_attacking_traders` `:54`).
  - `src/engine/pipeline/handlers/counters.py:35-55` (read only: COUNTER_REMOVED lowers the count itself).
  - `src/ai/finance_adapter.py`: the constructor `:924-935`, `choose_play_action` `:981`, `choose_response_action` `:1005`, `choose_attackers` `:1102`, `choose_blockers` `:1125`, `choose_discard` `:1150`.
  - `src/server/modes/finance.py` (read only, FIN-8's): `setup_game` `:30-80`, `get_human_choice` `:82-114`, `handle_action` `:116-197`, `client_fields` `:264-316`, `_block_prompt` `:369-382`. `src/server/modes/base.py:205-366` (read only: `run_game_loop`, `get_human_action`, `submit_human_action`).
  - `src/ai/core/bench.py` (read only): the registry contract (docstring `:1-72`), `RandomLegal` `:135-146`, `play_port` `:153-179`. `src/ai/core/fork.py` (read only: `fork`, `closure_census`, `state_digest`, `renumber`, `game_ids`). `src/ai/scp/registry.py` and `src/ai/cats/registry.py`, whole, as models.
  - `tests/test_finance_dark_pool_orders.py:126-167` (`_table`, a seeded two-bot game), `tests/test_finance_human_prompts.py` (a person's session test), `tests/ai/scp/test_fork.py` (the fork test to copy, its live-session case included), `tests/test_scp_actions.py:603-623` (`fork_cost`, `assert_fork_is_cheap`), `tests/ai/finance/puzzle_setup.py:356-480`.
  - Callers of turn-manager internals outside the engine, which must keep working (see "The contract"): `tests/server/snapshot_recorder.py:734-784` (`_person_discards`), `scripts/play/finance_wet_test.py:240-356` (`_emit_turn_start`, `_run_pre_market`, `_run_research`, `_emit_phase`, `_check_game_over`, `_is_game_over`, `_emit_turn_end`, `_advance_turn`, `_get_hand`, `_discard_card`, `_sweep_eot_modifiers`, `_get_opponent`), `tests/test_finance_block_regression.py:78` (`_run_combat`), `tests/test_finance_finm.py:119` (`_run_pre_market`).

## Files you own

- New `src/engine/finance_actions.py`.
- `src/engine/finance_turn.py`.
- `src/engine/finance_combat.py`.
- New `src/ai/finance/__init__.py` and `src/ai/finance/registry.py`.
- `src/ai/finance_adapter.py`: the constructor's `rng` line (`:935`) only, and only if step 6 needs it.
- `src/cards/finance/fina/high_frequency.py`, `quant.py`, `derivatives.py`, `dark_arbitrage.py`.
- New `tests/test_finance_actions.py`, and other new `tests/test_finance_*.py` files you need (suggested: `tests/test_finance_leverage_counters.py`, `tests/test_finance_activation.py`, `tests/test_finance_person_choices.py`).
- Every existing `tests/test_finance_*.py` except `tests/test_finance_board_fields.py` (FIN-8's). Do not create `tests/test_finance_log_lines.py` (FIN-8's).
- New `tests/ai/finance/test_fork.py`, `test_registry.py` and `test_replay.py` (or names of your choice under `tests/ai/finance/`, which has an `__init__.py`).
- `tests/ai/finance/puzzle_setup.py` and `puzzles.yaml`: only where a step moves a position's answer or what the loader builds (PLAN §4.2).
- Your report: `docs/draft-door/wave-5/reports/FIN-7.md`.

## Scope against the plan's row

- **`run_turn` becomes the driver of the model.** The row asks for `apply` and for one activation path for a person and a bot. PLAN §1.3 makes `apply` "THE function the server's action path calls". `src/server/modes/finance.py` is FIN-8's this wave, so the server cannot call `apply` itself. It reaches it through `run_turn`, which keeps the handlers the server wires (`human_action_handler`, `human_choice_handler`, `human_action_result`). A second sequencer beside `run_turn` would keep two turn structures, the fault the plan deletes.
- **Test files the row does not name.** The row names `tests/test_finance_actions.py`. The regression tests, the fork, replay and registry tests, and the existing Finance tests your rebuild touches are Finance track files (§4.2). FIN-8 holds `tests/test_finance_board_fields.py` and the new `tests/test_finance_log_lines.py`; every other `tests/test_finance_*.py` is yours this wave.
- **`src/ai/finance/__init__.py`.** The registry is loaded as `src.ai.finance.registry` (`bench.load`, `bench.py:182-183`); the folder does not exist yet.
- **The registry's `random` rung needs a port.** `RandomLegal` (`bench.py:135-146`) calls `port.legal` and the driver calls `port.decision`, `port.apply` and `port.outcome`. The port is FIN-9's (`src/ai/finance/port.py`, wave 6). Write a minimal port class inside `registry.py` over `finance_actions` (those four methods, no `view`, `redeal` or `facts`) and say in its docstring that FIN-9's port replaces it.
- **Two more cards with the double count, found while writing this brief.** Leveraged Buyout adds its counters directly and emits a COUNTER_ADDED for each (`derivatives.py:998-1014`), so it places twice its Defense Rating. Greeks Dashboard does the same with one (`:1378-1390`). Neither is served. They are the same fault as the row's four and are fixed by the same rule (step 1).
- **The Black-Scholes Model's "you may", found while writing this brief.** Its text is "At the start of your Pre-Market, you may pay 1 Liquidity to remove 1 Leverage counter from any Trader you control." Its code pays for the controller and picks the first leveraged Trader (`derivatives.py:1264-1297`). It is the same class as the row's Dark Pool Architect and Information Ratio Enforcer items, in a card the row already names, served in two decks. Step 4 asks it of a person.
- **Dark Flow Aggregator prints no "you may".** Its text: "When this enters, place a Dark Pool Order from your hand into the Dark Pool zone (bypassing cost)." Which Order is the controller's choice; whether to stage one is not. Step 4 asks which, when there is more than one to choose from, and offers no "none".
- **`finance_adapter.py`'s `rng` line.** The registry passes each legacy adapter `rng=bot_rng(<bot seed>)` through the constructor (`:928`), which is enough for a ladder run to replay. Change `:935` only if a path you build constructs an adapter without that argument; no other line of the adapter is yours (FIN-10 deletes it).
- **The size.** This unit is larger than most. Do the steps in order and commit each green step: steps 1 and 4 hold the breaks a player meets, step 2 is what FIN-9 needs. If you cannot finish, report how far you got and why; never leave a step half-built at your head.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **No split.** The unit stays whole, its steps in order. If it stops at a step boundary, your report names the steps left; they go to a FIN-7b in wave 6 that holds `finance_turn.py`, `finance_actions.py` and the four card files.
- **The recorder and the new pay choice.** If Information Ratio Enforcer's choice (or Black-Scholes's) stalls the Finance recording, write the recorder patch against `ce560a848`'s `tests/server/snapshot_recorder.py` in your report and prove it on a scratch copy, as CATS-5 and SCP-5 do. The wave's integration applies it over SRV-3's recorder. Do not edit the recorder.
- **Both activation calls are accepted**, as design calls your report names: a Trader's tap ability waits until it has been under its controller's control since the turn began, and an ability resolves at once, with no stack and no response window.
- **A refused response stays a pass** this wave (the contract below; PLAN §7).
- **`action_log_handler`.** FIN-8 stops wiring it this wave, so call it only when it is set, as every call in `finance_turn.py` does today (`:913`, `:1018`).

## Do not touch

- `src/engine/finance.py` (SRV-3 holds it this wave for `includes_game_log_in_state`). Call `stage_dark_pool_order`, `retire_fired_dark_pool_order` and the rest; edit nothing. A change you need there goes to your report.
- `src/engine/finance_stack.py`, `src/engine/pending_choice_helpers.py`, `src/engine/activated.py`, `src/engine/cost_query.py`, `src/engine/queries.py`, `src/engine/types.py` (add no event type), `src/engine/game.py` (MTG-9), `src/engine/pipeline/**` (HS-7, MTG-20), `src/cards/interceptor_helpers.py` (MTG-20).
- `src/cards/finance/fina/{rules,factories,decks,style,__init__}.py` and `src/cards/finance/finm/**`: no wave-5 row names them. If you need one, stop that part and report it.
- `src/server/**`, every `frontend/**` file, `tests/test_finance_board_fields.py`, `tests/play/**` (FIN-8, SRV-3).
- `src/ai/core/*` (SCP-7 holds `fork.py`; the rest is read by ports, never edited). A core change you need goes to your report.
- `scripts/play/finance_*.py` (FIN-10 deletes them in wave 7) and `prompts/ultra_ai/finance.md`. They must keep working (see "The contract").
- `tests/server/**`, `tests/fixtures/**`: never commit a recording.
- `CLAUDE.md`, `ARCHITECTURE.md`.

## The contract FIN-8 and the old callers read (must not change)

FIN-8 builds on `ce560a848` in the same wave, and its server code meets yours only on the merged head. Keep each of these working, with its name, signature and meaning:

- **The handlers the server wires** (`modes/finance.py:43-80`): `set_ai_handler(pid, adapter)`, `ai_players`, `human_action_handler(pid, state)` (awaited for a main, response or block decision of a person), `human_choice_handler(pid, state)` (awaited while a person owes `state.pending_choice`), `human_action_result` (stored as `(ok, reason)` before anything that can wait on a person runs, FIN-4's contract), `action_log_handler(pid, action_type, obj)` (called where it is called today, with today's action types; FIN-8 stops wiring it, and its deletion waits for a later owner of this file), `finance_combat_manager`.
- **The action dicts a person sends** (`modes/finance.py:132-192`): `FIN_PLAY_CARD_ACTION` with `card_id` and `targets`; `FIN_ACTIVATE_ABILITY` with `source_id`, `ability_index` (an int, or None: read None as 0) and `targets`; `FIN_DECLARE_ATTACKERS` with `attackers` (ids or `{"attacker_id"}` dicts), stored during the Trading Session's main step and fought when the step ends; `FIN_DECLARE_BLOCKERS` with `blocks` (attacker id to blocker id); `FIN_PLAY_RESPONSE` with `card_id`; `FIN_PASS_RESPONSE`; `FIN_END_PHASE` and `FIN_END_TURN`, both ending the current main step (the Trading Session goes to combat, then Settlement; Settlement goes to Market Close). At a response window anything but a response is a pass, and a refused response is a pass that answers `(False, reason)` (the recorder's Finance mover relies on it, `tests/server/snapshot_recorder.py:414-418`). A refused block is answered with its reason and asked again; any other action at a block prompt is no blocks.
- **What the server reads to draw prompts**: `fin_turn_state.phase`, `active_player_id`, `attackers_declared` (a person's stored declaration during the Trading Session's main step; after combat, the attackers the combat manager took, until the next turn begins), `combat_blocks`, `pending_response_player` (set while a person's response decision is open), `awaiting_blocks_from` (set while a person's block decision is open); `attacking_now(attackers)`; `fin_stack.items`.
- **The engine reads FIN-8's server calls** (it sends each hand card's real cost): `_play_cost(player_id, card_id) -> (cost, None) | (None, reason)`, `_response_cost(player_id, card_id)` the same, `_price(player_id, obj) -> int`, `_trader_refusal(object_id, player_id, attacking=...)`, and `finance_combat_manager.get_legal_attackers(player_id)` / `get_legal_blockers(player_id, attacker_ids)`. All read-only: none may change state, emit an event or draw from an RNG.
- **Old callers outside your files**: `_person_discards(player_id, hand)` stays an awaitable that sets the discard choice and awaits `human_choice_handler` (the recorder, `snapshot_recorder.py:774`); `_emit_turn_start`, `_run_pre_market`, `_run_research`, `_emit_turn_end` stay awaitable, and `_emit_phase`, `_check_game_over`, `_is_game_over`, `_advance_turn`, `_get_hand`, `_get_opponent`, `_sweep_eot_modifiers` callable, with today's effects (`scripts/play/finance_wet_test.py`, whose test `tests/test_finance_two_pilot_block_window.py` must keep passing); `_discard_card` and `_draw_card` stay awaitable; `_play_card_action(player_id, card_id, targets)` stays awaitable and returns `[]` for a refused play (tests and the puzzle loader); `run_turn(player_id=None)` stays awaitable and plays one whole turn. They may become thin wrappers over the model's synchronous steps.
- **`FinanceCombatManager`'s methods keep their async signatures** (tests and the puzzle loader await them). Call them from synchronous code through one helper that runs a coroutine that never suspends and raises if it does (`coro.send(None)` until `StopIteration`). `apply` must run inside the server's running event loop and in plain code alike, so it never starts an event loop (`asyncio.run` fails inside a running loop).

## The shape

Names are suggestions; the behavior is the brief. Write the data shape before the logic (step 2).

```python
# src/engine/finance_actions.py: the one rules path of a Finance game (PLAN §1.3).

Kind = Literal["main", "attack", "block", "respond", "choice"]

@dataclass(frozen=True)
class FinDecision:
    seat: str            # the player id that owes it
    kind: Kind           # main: the active seat's Trading Session (before combat) or Settlement
    turn: int            # attack: the active seat's attack, after its Trading Session's main step
                         # block: the defender's blocks; respond: the seat with priority over the stack
                         # choice: the player of state.pending_choice (a target, a discard, a "you may", a payment)

@dataclass(frozen=True)
class FinAction:
    kind: str                                  # play | activate | declare | end | attack | block | respond | pass | choose
    seat: str
    card: Optional[str] = None                 # play, respond: the hand card; activate: the permanent
    index: int = 0                             # activate: the ability's index in obj.state.activated_abilities
    targets: tuple[str, ...] = ()              # play (a target sent with it), activate, respond
    attackers: tuple[str, ...] = ()            # declare (a person's stored declaration), attack
    blocks: tuple[tuple[str, str], ...] = ()   # block: (attacker, blocker) pairs, sorted
    picks: tuple[Any, ...] = ()                # choose: the option ids, as Game.submit_choice takes them
    disabled_reason: Optional[str] = None      # set on a listed action that is refused now
    # plus `id` (stable and JSON-able, built from the fields) and `label` (a player's words, at most 8)

@dataclass(frozen=True)
class FinResult:
    ok: bool
    reason: str                                # "" when ok; the engine's refusal otherwise
    events: tuple[Event, ...]

def start(game) -> list[Event]                         # a dealt game (5 cards each) to its first decision
def decision(game) -> Optional[FinDecision]            # None once the game is over; pure
def legal_actions(game, seat) -> list[FinAction]       # [] when the seat owes nothing; pure
def apply(game, action) -> FinResult                   # refuse and change nothing, or act and run every
                                                       # automatic step to the next decision; never an event loop
def state_facts(game) -> dict                          # JSON values state_digest cannot read (step 2.5)
def from_request(seat, action_dict) -> FinAction       # today's action dicts (the contract above) as actions
def legacy_answer(game, adapter, d) -> FinAction       # a FinanceAIAdapter's answer, by the calls run_turn makes today
```

- **Where progress lives.** Between two decisions every fact the game needs is on the `Game`: `fin_turn_state` gains the step the turn is at (an enum of the points where an automatic continuation resumes: the Trading Session's start after its Dark Pool choice, a main step, attack, block, the priority seat over the stack, the stack's resolution after a choice, Market Close's discard) and the seat with priority. No coroutine holds progress, so a fork between decisions is a whole game.
- **The turn boundary.** `apply` called by a bot, a test or the ladder runs on through the turn's end into the next turn's first decision, so `decision(game)` is None only when the game is over. `run_turn` keeps today's boundary: it returns after the turn's end and before the next turn's start, so the server's per-turn frame and broadcast (`modes/base.py:205-235`) show what they show today, and the next `run_turn` begins the next turn. One internal step function with a stop-at-turn-end flag, or a `begin_turn` that both call, does it. Only `run_turn`'s own caller ever sees a game between those two calls.
- **Who answers a choice.** A choice for a seat in `ai_players` is answered at once by `create_choice_and_resolve`, as today (the legacy bots). Any other seat's pending choice is a `choice` decision: a person's through `human_choice_handler`, a port bot's through `apply`. The Market Close discard is a `choice` for every seat; `legacy_answer` answers it for a legacy seat by `choose_discard`, one card at a time over the cards left, as `_choose_discard` does today.
- **A person's attack.** The person declares during the Trading Session's main step (a `declare` action: `_attack_refusal`, then stored in `attackers_declared`), and the main step's `end` moves to the `attack` decision. `run_turn` answers a person's `attack` decision with the stored declaration, without asking. A port bot answers `attack` itself; `legal_actions` lists no `declare` (a person's convenience, so the main list stays short) and lists the attack subsets at the `attack` decision.
- **The legacy answer table** (`legacy_answer`, used by `run_turn` and by the registry's mixed driver):

  | Decision | Today's call | Action |
  |---|---|---|
  | main | `choose_play_action(state, pid)` | `play` with its `targets`, or `end` for `end_phase`/`None` |
  | attack | `choose_attackers(state, pid)` | `attack` with those ids (the engine drops what it cannot take, each once, FIN-6) |
  | block | `choose_blockers(state, attackers, pid)` | `block` |
  | respond | `choose_response_action(state, pid, top)` | `respond` or `pass` |
  | choice (discard) | `choose_discard(state, pid, hand)` per card | `choose` |

  A refused legacy action is today's no-op: the main loop asks again until the cap of 200 (`_ACTION_LOOP_CAP`, `:67`). Keep that, so the legacy games stay byte-identical (step 2's proof). Name it in the report: a bot that repeats a refused play spends up to 200 calls.
- **Momentum Ignition** (`fin_forced_attackers`) joins every attack declaration, the bot's and the person's, as `_run_combat` does today (`:478-479`).

## Change

Do the steps in this order. Commit each green step on its own, so each change to a bot game or the recording traces to one commit.

### Step 0. Reproduce at the base

Before any edit:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/ai/finance tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py`. Keep the output.
2. Copy `hd/w4/FIN-6/record_fin.py` (and `game_diff.py`) from the run's scratch folder into yours. Run it twice at the base; the two runs must be byte-identical (FIN-6 rebuilt it: each game in its own interpreter with `PYTHONHASHSEED=0`, the global `random` and `uuid4` seeded, `state.rng_seed` set, every event recorded with ids renumbered). Its four games: HF against Quant at medium and hard, Derivatives against Dark Arbitrage, FINM Risk Hedge against FINX Voltron.
3. `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.base.json`. The fixture holds 196 snapshots and ends at game over (wave 4's closing).
4. `ruff check --select F --output-format concise` on each Python file you will edit. At `ce560a848` (the brief writer's run) `finance_turn.py`, `finance_combat.py` and the four card files have none, and `finance_adapter.py` has two F401 (`:33`, `:39`), which are not yours to fix. Keep your counts.
5. Reproduce each open item (table below) and keep the output. The brief writer did not run these probes; write your own.

### Step 1. A counter changes only through its event; the Rig's gain is Arbitrage; Liquidity Provision reads the game's RNG

1. **The double count** (§4.12 item 72). `COUNTER_REMOVED` lowers the count in its handler (`pipeline/handlers/counters.py:35-55`); COUNTER_ADDED raises it. A card that also writes `state.counters` changes the count twice. Each site below emits the event and no longer writes the count:
   - Theta Decay Trader `derivatives.py:302` (served: Derivatives 2, Voltron 2);
   - The Black-Scholes Model `:1283` (served: Derivatives 2, Voltron 2; it still pays its 1 Liquidity);
   - Theta Decay Collar `:1580` (served: Derivatives 2, Voltron 2);
   - Basis Trade Analyst `:757` and `:760` (unserved: it removes 2 and adds 2 today);
   - Leveraged Buyout `:1012-1014` (unserved: twice its Defense Rating today);
   - Greeks Dashboard `:1390` (unserved; its test goes through step 5's path).

   A site that sets a count to 0 and then emits a COUNTER_REMOVED of the whole count (`:373`, `:881`, `:1089`, `:1176`) changes it once, because the handler stops at 0; leave them and say so. Then `git grep -n 'counters\["leverage"\]' -- src/cards/finance/fina` and read every hit: each remaining write is a single path (no event for the same change), named in the report.
2. **Signal Processing Rig** (§4.12 item 73, `quant.py:1497-1510`). Its Pre-Market gain calls `rules.arbitrage(state, obj.controller, 1)` and heals its host by 1 only when that returns True, so the trigger counts in `fin_arb_triggers_<controller>` (Machine Learning Optimizer reads it; FIN-6's `rules.arbitrage`). Wave 4's closing gave it a fire test through the turn loop (6 of 5 Liquidity, the host healed); it must still pass.
3. **Liquidity Provision** (§4.10 item 99, `quant.py:1046-1056`). `amount = 3 if _get_rng(state).random() < 0.5 else 2`; the module-level fallback to `random` goes. Its cap stays (its text says so).
4. **The comment** (§4.12 item 84): `finance_combat.py:199` names `_count_attacking_traders()`; it is `rules.count_attacking_traders` (`rules.py:54`).

Regression tests (each fails at the base; show both runs):
- through `run_turn` with two bot seats (the `_table` model): Theta Decay Trader entering with 2 counters has 1 after its controller's next Pre-Market; a Trader carrying Theta Decay Collar with 2 counters has 1; The Black-Scholes Model with a 2-counter Trader and 1 Liquidity spent leaves 1 counter (the plan's proof);
- Basis Trade Analyst's move leaves it and its target one counter apart from where they started; Leveraged Buyout on a Defense-4 Trader places 4;
- Signal Processing Rig's trigger raises `fin_arb_triggers_<controller>` by 1;
- Liquidity Provision: two games with one `rng_seed` and different global `random` seeds give the same amount; with `random.random` patched to raise, it still resolves.

Run `record_fin.py`: the Derivatives game changes (Theta Decay, Black-Scholes); name its first differing event and its cause. The HF-Quant games stay byte-identical unless one of them meets a changed card; name any that does.

### Step 2. The model: `decision`, `apply`, `start`, `state_facts`; `run_turn` drives it

This is a rebuild with no change in play. Its proof is that every legacy game, every server test and the recording are as they were after step 1.

1. **Make the steps synchronous.** Every turn-manager method that awaits nothing but a bot adapter, a person's handler or the combat manager becomes a synchronous step, or keeps an async wrapper where "The contract" names it. The automatic parts of a turn (turn start, Pre-Market, Research, the Trading Session's start with the Dark Pool firing and the fired Order's retirement, combat damage, Market Close's tick and cleanup, turn end, the next turn's start) run inside `apply` and `start`, in today's order.
2. **Write `finance_actions.py`** to the shape above. `apply` checks the action against the decision now open (`decision(game)`): an action for a seat that owes nothing, or of another kind, is refused with a reason a person says ("Not your turn", "Choose your blocks first"), and changes nothing. Otherwise it calls today's code for that action: `_play_cost` then the paid play; `_attack_refusal` and the stored declaration; the combat manager; `_block_refusal`; `_response_cost` then the paid response; `Game.submit_choice`. Then it runs the automatic steps to the next decision. Every refusal reason is the one today's code gives.
3. **`run_turn` is the driver.** If the game has not started, it calls `start` (with `player_id` as the first active seat when given); otherwise it begins the next turn, for `player_id` when given, as today (`:229-235`; tests and the tournament pass the seat). It then loops over `decision(game)` and returns at game over or at the turn's end (the boundary above). A legacy seat (in `ai_players` with an adapter) is answered by `legacy_answer`. A person is answered through `human_action_handler` for main, respond and block (setting `pending_response_player` or `awaiting_blocks_from` while it waits, as today) and through `human_choice_handler` for a choice; `from_request` turns the person's dict into an action, and `human_action_result` holds `apply`'s `(ok, reason)`. A seat with neither ends its main step, passes, blocks nothing and takes a choice's `heuristic_pick`, as today. Today's rules for a person's refused response (a pass), refused block (asked again) and unanswered choice stay.
4. **The old internals** named in "The contract" keep their names and effects; `_action_loop`, `_run_priority_loop`, `_poll_response`, `_person_blocks` and `_resolve_stack` may go if nothing outside the engine calls them (`git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests`; at `ce560a848` none is called outside `finance_turn.py`).
5. **`state_facts(game)`**: JSON values only, ids as they are (`state_digest` renumbers them): each seat's Liquidity (available and maximum), fatigue and `has_lost`; the Dark Pool slot; each Derivatives Desk and Structure count; the `turn_data` entries whose values are JSON; the turn number, phase, step, active seat, priority seat, stored and accepted attackers and blocks; the stack (card, controller, targets, countered, is_response, in order); and the pending choice (type, player, options' ids, min and max). A test: two positions that differ only in one of these give different `state_digest(game, state_facts(game))`.

Proof for this step:
- `record_fin.py`'s four games are byte-identical to step 1's. If one cannot be, name the first differing event, why, and whether a player could meet it.
- The step 0 command passes as it did after step 1: the person's session tests (`tests/test_finance_human_prompts.py`, `test_finance_human_block.py`, `test_finance_order_timing.py`), `tests/server/test_mode_loop.py`, `test_client_state_fixes.py`, `test_action_result.py`, the puzzles and `tests/test_finance_two_pilot_block_window.py`.
- `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.step2.json` equals step 1's recording, compared whole (ids renumbered; the recorder does that).
- `apply` runs inside a running event loop: a test calls it from an `async def` under `asyncio.run`.

### Step 3. `legal_actions`, the property test and the replay test

1. **`legal_actions(game, seat)`**, per decision:
   - `main`: one `play` per hand card, enabled when `_play_cost` accepts it, else disabled with its reason; one `activate` per (permanent, ability, target) the seat controls, from step 5 on; `end`.
   - `attack`: every subset of `get_legal_attackers(seat)`, the empty one first, in a stable order (sorted by the cards' printed names, then by their position on the battlefield; never by raw id, §5). If a board ever gives more than 512 subsets, say so in the report with the position; do not cap silently.
   - `block`: no blocks, and every assignment of one blocker from `get_legal_blockers` to one attacker in `attacking_now`, each blocker once.
   - `respond`: one `respond` per Order in hand, enabled when `_response_cost` accepts it, else disabled with its reason; `pass`.
   - `choice`: one `choose` per allowed selection of the pending choice's options (for min = max = 1, one per option; for a discard of k from n, the selections in a stable order, capped at 64 with the heuristic pick first and the cap named in the docstring).
   - Every action has a stable `id` and a `label` in a player's words.
   Targets of a played card are not fields of the play: the card's resolve asks them, as a `choice` decision of the same seat. The engine already takes a target sent with the play (`_answer_sent_target`), so a sent target stays valid. Say this in the module docstring; FIN-9 decides whether its port folds them in.
2. **The property test** (the row's proof; `tests/test_finance_actions.py`). Over at least 60 seeded games, each of the 11 served decks in each seat at least twice over the run, played by two random-legal seats through `decision`/`legal_actions`/`apply` to the end or the registry's caps:
   - at every decision, every enabled action, applied to a `fork`, is accepted;
   - every disabled action is refused with exactly its listed reason, and `state_digest(fork, state_facts(fork))` is unchanged;
   - an action absent from the list (another seat's card, a card not in hand, a Trader that cannot attack, a blocker named twice) is refused and changes nothing;
   - no game raises, every game ends or reaches a cap, and `decision` is None exactly when the game is over.
   Give its time; keep it under 60 s here (fewer games and a slow mark for a longer run, if needed).
3. **The replay test** (PLAN §1.10's first tests, §5's id row; `tests/ai/finance/test_replay.py`). One seeded random-legal game and one seeded legacy-against-legacy game, each run in two subprocesses with different `PYTHONHASHSEED` values and `uuid4` left as shipped, give the same id-free digest of every event (`renumber` with `game_ids`, as `src/ai/scp/registry.py:296-301` does). A failure means a line orders by raw id or by a set's order: find it, give it a stable order, name it in the report.

### Step 4. The choices a person is owed

Each is a pending choice made with `create_choice_and_resolve`, with dict options (`{"id", "label"}`, a label of a few words) and a `heuristic_pick` equal to what the code does today, so a legacy seat (answered at once, `ai_players`) plays exactly as before. A person meets it as a `choice` decision through `human_choice_handler`. No chooser with one choice: where only one answer is possible, the card acts without asking.

1. **Information Ratio Enforcer** (§4.12 item 75, `quant.py:787-804`): "Counter target Order or Strategy unless its controller pays {2}." When it resolves and the target's controller has at least 2 Liquidity, that controller chooses "Pay 2" or "Don't pay". Paying spends 2 and keeps the target; not paying, or having less than 2, counters it (`mark_countered`). The answer is recorded before the target resolves: it sits under the Enforcer on the stack.
2. **Dark Pool Architect** (§4.12 item 74, `dark_arbitrage.py:310-330`): "you may play a Dark Pool Order from your hand at no cost." One option per distinct Dark Pool Order name in hand, and "None". With none in hand, nothing is asked.
3. **Dark Flow Aggregator** (`:251-262`): one option per distinct Dark Pool Order name in hand, no "None"; with one name, it stages that one without asking.
4. **The Black-Scholes Model** (`derivatives.py:1256-1320`): with at least 1 Liquidity and at least one Trader with a Leverage counter, one option per such Trader and "None". Paying removes one counter through the event (step 1).
5. Both stagers keep `stage_dark_pool_order` (a pushed-out Order goes to its owner's graveyard, FIN-6).

Regression tests (each fails at the base; session tests in the model of `tests/test_finance_human_prompts.py`, with the person's choice answered through `/choice` or `session.handle_choice`):
- the bot's Information Ratio Enforcer against the person's Order with 3 Liquidity: the person is asked; "Pay 2" leaves 1 Liquidity and the Order resolves; "Don't pay" counters it. With 1 Liquidity: no question, countered (a guard that passes at the base too). Through `run_turn` with two bot seats the Enforcer's target's controller pays as today (bot games unchanged);
- the person plays Dark Pool Architect with two different Dark Pool Orders in hand: asked; "None" stages nothing; a pick stages that card;
- Dark Flow Aggregator with one Dark Pool Order in hand: staged, nothing asked; with two different ones: asked;
- the person's Black-Scholes at Pre-Market with two leveraged Traders: asked; "None" spends nothing.

Run `record_fin.py`: byte-identical to step 3 (the legacy seats keep today's picks). Record Finance to scratch and name every difference: the recorded person (HF) is asked a payment when the bot's Enforcer meets one of their Orders with 2 Liquidity available. If the recorder cannot answer the new choice and the recording stalls, report it as a need of the recorder's owner this wave (SRV-3) with the first stalled point; do not edit the recorder.

### Step 5. Activated abilities: one path (moved from FIN-6, §4.11)

Start from `docs/draft-door/wave-4/FIN-6.md:338-348`, re-read at `ce560a848`.

1. **One path.** `apply` takes `activate` at the seat's own `main` decision. It refuses, each with a reason a person says:
   - it is not your Trading Session or Settlement main step ("Abilities are used in your Trading Session or Settlement");
   - the source is not your permanent on the battlefield ("<name> is not yours");
   - it has no ability at that index ("<name> has no such ability");
   - the cost taps it and it is tapped ("<name> is tapped");
   - a Trader whose cost taps it entered this turn ("<name> entered this turn"). This is a design call: a Trader that cannot attack the turn it enters cannot tap for an ability either, the rule a card player expects (PLAN §3.6, "normal mechanics"); an Asset or Structure may. Capital Skimmer's comment says only that its tap keeps it from attacking and pinging in one turn (`high_frequency.py:595-596`). Change the call on evidence and say why;
   - Liquidity does not cover the ability's generic cost ("Need N Liquidity, you have M");
   - a target is required and the one sent is not of its kind ("Choose a Trader you control").

   Otherwise it taps if the cost says so, pays, emits the events of `ability.effect_fn(obj, state, targets)` through the pipeline, records the activation, and calls `action_log_handler(pid, "activate_ability", obj)`. It resolves at once: no stack and no response window (the design call FIN-6's draft made; say so). `FIN_ACTIVATE_ABILITY` leaves `_NOT_NOW`; `from_request` reads `source_id`, `ability_index` (None is 0) and `targets`.
2. **The five cards** register with a cost `parse_activation_cost` reads (at `ce560a848`, `"tap"` and `"Tap"` parse as an unreadable cost step and `"{T}"` as a tap; the brief writer's probe, each card created on the battlefield: Capital Skimmer registers `{T}` with `requires_tap` True, High-Speed Network, Order Matching Engine and Greeks Dashboard register with `requires_tap` False, Backtesting Engine registers nothing): Capital Skimmer `{T}` (`:642`, reads already); High-Speed Network `{2}, {T}` (`:1813`); Order Matching Engine `{T}` (`:1855`); Greeks Dashboard `{2}, {T}` (`derivatives.py:1395`); Backtesting Engine moves from its `ACTIVATE` interceptor (`quant.py:1262-1301`) to a registered `{1}, {T}` ability, as its text prints. Its "look at the top 5, put one into your hand and the rest on the bottom" is a choice for its controller (the heuristic for a legacy seat: the first card); if that costs more than the rest of this step, retext it to what it does and say so. The printed texts do not change, except Backtesting Engine's if retexted.
3. Each ability's legal targets (`target_kind`: `"trader_or_player"`, `"trader"`, `"fin_trader"`) are listed by `legal_actions`, one `activate` per target.

Regression tests (each fails at the base): a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer naming the opponent answers `(True, "")`, taps it and takes 1 Capital Reserve; a second that turn is refused "Capital Skimmer is tapped"; Order Matching Engine gives a Trader +2/+0 until Market Close and taps; Greeks Dashboard without 2 Liquidity is refused with the Liquidity reason, and with 2 places exactly one counter; a random-legal seat's `activate` through `apply` does the same; `legal_actions` lists Capital Skimmer's ability with one action per target.

### Step 6. The registry, the fork test and the same-seed digest

1. **`src/ai/finance/registry.py`**, to the contract in `bench.py:1-72`, modelled on `src/ai/scp/registry.py`:
   - `GAME = "finance"`; `pairings()`: the 121 ordered pairings of the 11 `FINANCE_DECKS`, mirrors included; `deck_list(deck)`.
   - `BOTS`: `random` (`RandomLegal(seat, bot_rng(seed))` over the minimal port), `legacy` (`FinanceAIAdapter("hard", rng=bot_rng(seed))`), `legacy-medium`, `legacy-easy`.
   - `build_match(seed, deck_a, deck_b, bot_a, bot_b)`: a `Game(mode="finance")` dealt as the server deals it (`routes/match.py:559-586`: players added in seat order, `setup_finance_player`, each deck into its library), `state.rng_seed` set from `seed` before any shuffle, the libraries shuffled by the game's RNG, 5 cards each (`FinanceModeAdapter.setup_starting_hands`), the turn manager and combat manager wired as `modes/finance.py:57-61` does, each legacy seat registered with `set_ai_handler`, then `start`. Bots kept off the game in a `Match`, so no fork copies a bot.
   - `play`: all legacy: `run_turn` until game over or a cap; any port bot: the decision loop, each decision answered by its seat (port bot: `decide` then `apply`; legacy: `legacy_answer` then `apply`). Meter every bot call.
   - `casts`, `in_play`, `digest` (renumbered event log, as SCP's).
   - `CAPS`: `turns` is 1.5 times the longest of 100 legacy-against-legacy games over the pairings (run seed 1), `decisions` 1.5 times the most bot calls in those games and in 50 random-against-random games. Write how in the docstring, with the numbers and the date.
2. **The fork test** (PLAN §1.3; `tests/ai/finance/test_fork.py`, copying `tests/ai/scp/test_fork.py`). On a seeded random-legal game: after 8 turns `closure_census(fork, game)` gives 0 cells into the original; stepping a fork 2 turns through `apply` leaves the original's `state_digest(game, state_facts(game))` unchanged; a fork of a live Finance server session at the person's pending main decision holds no `GameSession`, future or event; the fork's cost is recorded at turns 4, 8 and 12 with `fork_cost`, and `assert_fork_is_cheap` holds at turn 8 (15 ms of CPU time, PLAN §5). Also fork mid-turn: at a `respond`, `block` and `choice` decision, and check that `apply` on the fork plays on.
3. **The same seed gives one digest** (the row's proof; `tests/ai/finance/test_registry.py`): `bench.run(bench.load("finance"), "random", "legacy", 2)` twice gives the same JSON but `timing`; one pair of each rung against `legacy` finishes with no error; a mixed game asks the legacy seat through `legacy_answer` (a spy); `tests/ai/core/test_bench.py` passes unchanged.
4. **`src/ai/finance/__init__.py`**: a docstring only.

### Step 7. Measured costs (reported, not gated)

FIN-9 budgets its planner on these. Run each under `nice -n 19`, one at a time:

1. The fork's round trip and CPU time at turns 4, 8 and 12 (step 6.2), and the same for `fork_world`-sized games late in a long game (turn 20 or later).
2. `apply` per action and `legal_actions` per decision, p50 and p95, over 20 random-legal games; the share of `apply` time spent in automatic steps (a whole turn's Pre-Market to Trading Session start).
3. A whole random-legal game: decisions, turns, wall time.
4. `python3 scripts/ladder.py run --game finance --a legacy --b random --pairs 20 --out <scratch>/legacy_vs_random.json` and `--a legacy --b legacy-medium --pairs 20`: the shares with intervals, the per-deck table, errors (must be 0). Report the machine's load average. A run over 10 CPU-minutes goes to the Linux suite box through a copy of the coordinator's `hd/remote_suite.sh` with its last command changed, one run at a time; write no host name into the repository.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| # | Item | Found by | Step |
|---|---|---|---|
| §4.12 72 | Theta Decay Trader, The Black-Scholes Model and Theta Decay Collar shed two Leverage counters a turn (and Basis Trade Analyst at `:757`) | wave-4 closing | 1 |
| §4.12 73 | Signal Processing Rig's Arbitrage gain bypasses `rules.arbitrage` | wave-4 closing | 1 |
| §4.10 99 | `fina/quant.py` draws from the global `random` (now `:1046-1056`) | ENG-RNG | 1 |
| §4.12 84 | `finance_combat.declare_attackers`' comment names a renamed function (`:199`) | FIN-6 | 1 |
| §4.12 75 | Information Ratio Enforcer pays {2} for the person without asking | FIN-6 | 4 |
| §4.12 74 | Dark Pool Architect's and Dark Flow Aggregator's "you may" is not asked of a person | FIN-6 | 4 |
| this brief | The Black-Scholes Model's "you may" is not asked; Leveraged Buyout and Greeks Dashboard double their counters | brief writer | 4, 1 |
| §4.11 FIN-6 | Activated abilities are refused ("Abilities cannot be activated yet", `_NOT_NOW`) | FIN-6, `finance.md` §6 break 5 | 5 |
| §4.9 109 | `FinanceAIAdapter.rng` is seeded from the OS (`:935`) | FIN-3 | 6 (the registry seeds it) |
| §4.9 104 | The counter Orders' timing (FIN-6); "FIN-7's legal actions follow" | PUZ-fin | 3 (`legal_actions` reads `_order_refusal` through `_play_cost`) |
| §4.12 76, §4.9 107 | A bot attacker named twice deals damage twice: settled by FIN-6; this unit only keeps it (`attack` actions name each attacker once) | FIN-6 | — |

Also placed here: §4.12 item 77's engine half (the ability request's `ability_index`, read as the server sends it; FIN-8 owns the client and server halves).

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: with everything committed, `git diff ce560a848..HEAD -- src/engine/finance_turn.py src/engine/finance_combat.py src/engine/finance_actions.py src/ai/finance src/cards/finance | git apply -R`, run the tests, then restore (`git checkout -- <those files>`, and `git checkout HEAD -- <the new files>`, which the reversal deleted); `git status --short` empty before and after. A test of a new module fails at the base on its import, which counts as failing (FIN-6's `tests/test_finance_rules.py` did the same); say which tests fail that way. Paste both runs.
2. **Legacy games.** `record_fin.py` at the base twice: byte-identical. After step 2, after step 3 and after step 4: byte-identical to step 1's output. Steps 1 and 5: every difference named by its first differing event and cause. Give each game's events, turns and winner at the base and at your head.
3. **The Finance suite and its neighbours:** step 0's command passes apart from the ids you list as changed on purpose (each with its reason) and the recording; give the counts at the base and at your head.
4. **The property test, the replay test, the fork test, the registry test** pass; give their times.
5. **The puzzles:** `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_puzzles.py` passes; a position step 5 moved (an activation becomes legal) is named, with the file fixed as §4.2 says.
6. **The ladder replays:** `python3 scripts/ladder.py run --game finance --a random --b legacy --pairs 2 --out <scratch>/a.json` run twice, and once more under another `PYTHONHASHSEED`, give the same JSON but `timing`.
7. **Deletions have no caller:** for each method step 2 removes, `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` finds nothing outside your files. `git grep -n "Abilities cannot be activated yet" -- src` finds nothing.
8. **No new lint:** `ruff check --select F --output-format concise` on each file you edited or created shows no finding step 0 did not.
9. **`ci_quick`:** `scripts/ci_quick.sh --base ce560a848 finance` passes apart from the ids you name. It escalates if you touch a shared path; you should not.
10. **The server imports:** `python3 -c "import src.server.main"` exits 0.
11. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. Every difference is a new id of yours (all passed), an id you changed or removed on purpose in a file you own (named), or the Finance recording. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change, and the recording rule

- "The contract" above, whole.
- How every legacy tier chooses; `finance_adapter.py` but for the `rng` line if step 6 needs it.
- The request shapes, every server and client file, FIN-4's answer contract and choice wait, FIN-6's Order timing, price and staging.
- The cards' names, costs, stats, texts and decks, except Backtesting Engine's text if step 5 retexts it (old and new in the report).
- The puzzle file's positions, `expect`s and `avoid`s, except where §4.2 says a step moves one.

**Recordings** (PLAN §4.2). Step 1 changes how the Derivatives and Voltron decks play, and step 4 asks a person what the engine answered for them. After steps 1, 2, 4 and 5 record Finance to scratch (`python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json`) and compare the whole recording with the previous one, every differing path grouped (FIN-6's `rec_diff.py` and `rec_group.py`). Step 2's must equal step 1's. Name each other difference with its cause and step. Do not commit a recording; list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]` as changed on purpose if it changes. FIN-8 changes the same recording and commits Finance's first walk corpus this wave; the wave's integration re-records both on the merged head.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no ladder but step 7's, no tournament and no long-lived process; run step 7's one at a time under `nice -n 19`. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree (proof 7's command). A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, XML, JSON runs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base, and the same probe at your head.
- As built:
  - `FinDecision`, `FinAction`, `FinResult` and the five functions' signatures; the decision kinds; how an action's `id` and `label` are built; the steps `fin_turn_state` records and where each automatic continuation resumes;
  - how `run_turn` answers each decision for a legacy seat, a person and a seat with neither; the internals deleted and the ones kept as wrappers;
  - `state_facts`' keys;
  - `legal_actions` per decision, its order rule, and any cap;
  - the activation path's refusals, one example each, and the design calls (no stack; a Trader's tap ability the turn it enters);
  - each person's choice: its prompt, options and heuristic pick;
  - the registry's rungs, its driver's answer table, the minimal port, and `CAPS` with how they were set.
- The bot games: per game and step, events, turns and winner, and each step's first difference with its cause.
- Every recording difference, with its cause and step.
- Step 7's numbers: fork, `apply`, `legal_actions` and game costs with the load average, the ladder shares with intervals, the per-deck tables.
- Every test id added, deleted or changed in outcome, with the reason.
- Design calls you made, with the reason.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: the engine's `action_log_handler` and its calls, once FIN-8 stops wiring it (for the next owner of `finance_turn.py`); a legacy bot that repeats a refused play spends up to 200 calls (FIN-10, if it matters to the bar's time); any line that ordered by raw id (§5); Basis Trade Analyst's own "you may move" is still not asked (unserved); anything the recorder needs to answer step 4's choices (SRV-3 or the wave's integration).
