# FIN-7 report: Finance's forward model, its activated abilities, its RNG, the ladder's registry, and the choices a person is owed

Branch `hd-w5/FIN-7`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 5's base: `ce560a848`'s code plus the wave-5 briefs). Every step of the brief is built, in order, one commit each.

## What a player and a caller see now

- **Derivatives and Voltron (served).** Theta Decay Trader, the host of Theta Decay Collar, and The Black-Scholes Model's Trader each shed one Leverage counter where they used to shed two. Basis Trade Analyst moves one counter, not two; Leveraged Buyout places its target's Defense Rating, not twice it; Greeks Dashboard places one (both unserved).
- **A person is asked.** The bot's Information Ratio Enforcer against a person's Order or Strategy with 2 Liquidity asks "Pay 2" or "Don't pay"; unpaid, the card is countered. Dark Pool Architect asks which Dark Pool Order to stage, or "None". Dark Flow Aggregator asks which when the hand holds two different ones, and stages its only one without asking. The Black-Scholes Model asks which leveraged Trader to pay 1 Liquidity for, or "None", at Pre-Market. A bot seat is answered at once with the card's old answer.
- **Activated abilities work.** Capital Skimmer, High-Speed Network, Order Matching Engine, Backtesting Engine and Greeks Dashboard can be used by a person (`FIN_ACTIVATE_ABILITY`) and by a bot, each refusal with its reason. No served deck holds them.
- **Nothing else a player meets changes**: the four recorded bot games after step 1, the Finance recording at every step, the request shapes and every server test are as they were.
- **A caller** has `src/engine/finance_actions.py` (`start`, `decision`, `legal_actions`, `apply`, `state_facts`, `from_request`, `legacy_answer`, `legacy_step`), a turn that is data (`fin_turn_state.step`), `run_turn` driving that model, and Finance on the ladder (`src/ai/finance/registry.py`).

## Commits

| Commit | Step |
|---|---|
| `465f7ce08` fix(finance): a Leverage counter changes only through its event; the Rig's gain is Arbitrage; Liquidity Provision reads the game's RNG | 1 |
| `ae4d53294` refactor(finance): one rules path; the turn is data and run_turn drives it | 2 |
| `701f0977a` feat(finance): legal_actions, with the property and replay tests | 3 |
| `411c1e2fc` fix(finance): a person is asked the choices their cards give them | 4 |
| `01f437e65` feat(finance): activated abilities, one path for a person and a bot | 5 |
| `ebf9f47dc` feat(finance): Finance on the ladder; the fork test | 6 |
| `6ec34749f` test(finance): the 66-game property run checks as the 22-game run does | 7 (the property test's cost) |
| `bb3567a76` test(finance): record the fork's cost without gating it | 6 (after the suite box measured 18 ms) |
| `9a0426d0d` docs(draft-door): FIN-7's report | — |
| `98bee7c16` test(finance): state the fork's turn-8 bound as a strict expected failure | round 2, finding 1 |
| `617de732b` test(finance): the slow property run applies every enabled action to a fork | round 2, finding 2 |
| `c2d9a1f25` docs(draft-door): FIN-7's report, round 2 | — |
| `0b528911a` test(finance): a person who pays at The Black-Scholes Model's question loses one counter from the Trader picked | round 3, note 3 |
| this report's round 3 | — |

## Files changed (`git diff --numstat 876b24019..bb3567a76`)

| File | + | − |
|---|---:|---:|
| `src/engine/finance_turn.py` | 768 | 760 |
| `src/engine/finance_actions.py` (new) | 655 | 0 |
| `src/engine/finance_combat.py` | 1 | 1 |
| `src/ai/finance/__init__.py` (new) | 1 | 0 |
| `src/ai/finance/registry.py` (new) | 291 | 0 |
| `src/cards/finance/fina/derivatives.py` | 51 | 46 |
| `src/cards/finance/fina/quant.py` | 81 | 60 |
| `src/cards/finance/fina/dark_arbitrage.py` | 41 | 8 |
| `src/cards/finance/fina/high_frequency.py` | 3 | 3 |
| `tests/test_finance_actions.py` (new) | 272 | 0 |
| `tests/test_finance_activation.py` (new) | 181 | 0 |
| `tests/test_finance_leverage_counters.py` (new) | 183 | 0 |
| `tests/test_finance_person_choices.py` (new) | 279 | 0 |
| `tests/ai/finance/test_fork.py` (new) | 173 | 0 |
| `tests/ai/finance/test_registry.py` (new) | 66 | 0 |
| `tests/ai/finance/test_replay.py` (new) | 71 | 0 |
| `tests/test_finance_block_regression.py` | 11 | 6 |
| `tests/test_finance_stack.py` | 6 | 0 |
| `docs/draft-door/wave-5/reports/FIN-7.md` (new) | this file | |

`src/ai/finance_adapter.py` is untouched: the registry passes each legacy adapter `rng=bot_rng(seed)`, and no path I built constructs one without it.

## Open items, reproduced at the base and at the head

The probe is `hd/w5/FIN-7/probes.py` in the run's scratch folder (outputs `repro_base.txt`, `repro_base2.txt` and `repro_head.txt` beside it).

| # | Probe | Base | Head |
|---|---|---|---|
| §4.12 72 | Theta Decay Trader with 2 counters, one Pre-Market | 0 left | 1 left |
| §4.12 72 | Theta Decay Collar's host with 2 counters | 0 | 1 |
| §4.12 72 | The Black-Scholes Model, Trader with 2 counters | 0 (1 Liquidity spent) | 1 (1 spent) |
| §4.12 72 | Basis Trade Analyst attacks with 2 counters, other Trader 0 | 0 and 2 | 1 and 1 |
| brief | Leveraged Buyout on a Defense-2 Trader | 4 placed | 2 placed |
| brief | Greeks Dashboard's effect | 2 placed | 1 placed |
| §4.12 73 | Signal Processing Rig's trigger, `fin_arb_triggers_` | 0 → 0 | 0 → 1 (host healed both) |
| §4.10 99 | Liquidity Provision, no `rng_seed`, `random.random` raising | raises "the global random was read" | resolves (3 Liquidity) |
| §4.12 84 | the comment at `finance_combat.py:199` | `_count_attacking_traders()` | `rules.count_attacking_traders` |
| §4.12 75 | the Enforcer's resolve against a person's Order, 3 Liquidity | paid for them: 3 → 1, not asked | asked; countered until paid; 3 Liquidity |
| §4.12 74 | a person plays Dark Pool Architect with two different Orders | Dark Pool Flash Order staged, not asked | asked, nothing staged yet |
| §4.12 74 | the same with Dark Flow Aggregator | staged, not asked | asked |
| brief | a person's Black-Scholes, two leveraged Traders with 2 each, 1 Liquidity | paid for the first, not asked: 0 and 2, 0 Liquidity | asked; 2 and 2, 1 Liquidity |
| §4.11 | a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer | `(False, "Abilities cannot be activated yet")` | `(True, "")`, 1 damage (`test_a_persons_capital_skimmer_hits_the_opponent_once_a_turn`) |
| §4.11 | the five cards' registered costs | Capital Skimmer `{T}` taps; High-Speed Network `{2}, tap` and Greeks Dashboard `{2}, Tap` and Order Matching Engine `tap` do not tap and carry an unreadable cost part; Backtesting Engine registers nothing | all five tap: `{T}`, `{2}, {T}`, `{T}`, `{2}, {T}`, `{1}, {T}` |
| §4.9 109 | two `FinanceAIAdapter("hard")` without `rng` draw alike | no (OS-seeded) | no (unchanged); the registry seeds each with `bot_rng(seed)` |
| §4.9 104 | Information Ratio Enforcer played on your own turn | `(None, "Nothing to counter")` | the same; `legal_actions` lists it disabled with that reason |

The base runs are the reversal of proof 1 (`git diff 876b24019..HEAD -- <source files> | git apply -R`, run, restore). `repro_base.txt` was the first base run; I then gave the person's Black-Scholes probe its 1 Liquidity (the first gave it none, so it showed nothing) and made the Greeks Dashboard probe pass a target id at the head, and ran the probe again at the base (`repro_base2.txt`) and at the head (`repro_head.txt`). The table reads those two.

## As built

### The model (`src/engine/finance_actions.py`)

```python
Kind = Literal["main", "attack", "block", "respond", "choice"]

@dataclass(frozen=True)
class FinDecision: seat: str; kind: Kind; turn: int

@dataclass(frozen=True)
class FinAction:
    kind: str                     # play | activate | declare | end | attack | block | respond | pass | choose
    seat: str
    card: Optional[str] = None    # play, respond: the hand card; activate: the permanent
    index: int = 0                # activate: the ability's index
    targets: tuple = ()           # play, activate, respond (nested lists become tuples; the engine gets lists back)
    attackers: tuple[str, ...] = ()
    blocks: tuple[tuple[str, str], ...] = ()   # (attacker, blocker), in the order given
    picks: tuple = ()             # choose: option ids, or (id, amount) pairs for a divide allocation
    disabled_reason: Optional[str] = None      # not compared
    label: str = ""                            # not compared; set by legal_actions, at most 8 words
    id: str                       # property: JSON of [kind, seat, card, index (activate), targets, attackers, picks, sorted blocks]

@dataclass(frozen=True)
class FinResult: ok: bool; reason: str; events: tuple[Event, ...]   # every event the action and the steps after it logged

def start(game, first=None) -> list[Event]
def decision(game) -> Optional[FinDecision]
def legal_actions(game, seat) -> list[FinAction]
def apply(game, action) -> FinResult
def state_facts(game) -> dict
def from_request(seat, action_dict) -> FinAction
def legacy_answer(game, adapter, d) -> FinAction
def legacy_step(game, adapter, d, *, stop_at_turn_end=False) -> FinResult
def takeable_attackers(game, seat, ids) -> tuple[str, ...]
def takeable_blocks(game, action) -> FinAction
```

- **Decision kinds.** `main` (the active seat's Trading Session main step before combat, or Settlement), `attack` (the active seat, after its Trading Session's main step), `block` (the defender), `respond` (the seat with priority over the stack), `choice` (the player of `state.pending_choice`, a seat outside the turn manager's `ai_players`). `decision` is None when the game is over, before it starts, and at `TURN_OVER` (only `run_turn`'s caller sees that rest).
- **`apply`** checks the action against the open decision (`_check`, read-only) and refuses with a person's reason, changing nothing: "Not your turn" (another seat), "Nothing is attacking you" (a block at a main step), "Nothing to respond to" (a response or pass at a main step), "Abilities are used in your Trading Session or Settlement" (an activation at any other decision), "Declare your attack first", "Choose your blocks first", "Respond with an Order or pass", "Answer the choice first", "You cannot do that now" (anything else); then each kind's own refusal from today's code (`_play_cost`, `_attack_refusal`, `_trader_refusal`, `_block_refusal`, `_response_cost`, `PendingChoice.validate_selection`, `_activation_refusal`), plus "<name> is named twice" (an attack naming one Trader twice) and "<name> can be blocked by one Trader" (the server's text, for blocks naming one attacker twice). An accepted action runs, then `_advance` runs every automatic step to the next decision. It never starts an event loop: the combat manager's async methods run through `finance_turn.run_sync`, which drives a coroutine that never suspends and raises if one does.
- **Where progress lives.** `fin_turn_state.step` (`TurnStep`), with `priority_player`, `dark_pool_at_open`, `stack_player`, `after_stack`, `left_choice`, `discard_choice` and `main_asks`. Resume points, in turn order: `PRE_MARKET` (after TURN_START), `RESEARCH`, `TRADING_SESSION_START` (PHASE_START: the Dark Pool fires), `DARK_POOL_RETIRE` (the fired Order to its owner's graveyard), `MAIN`, `ATTACK`, `BLOCK` (then combat damage), `TRADING_SESSION_END`, `SETTLEMENT_START`, `MAIN`, `SETTLEMENT_END`, `MARKET_CLOSE_START`, `DISCARD_ASK`, `DISCARD`, `MARKET_CLOSE_END` (then TURN_END), `TURN_OVER`; for a stack, `PRIORITY`, `RESOLVE` (one item a step), `PLAY_DONE` (then back to `after_stack`); `GAME_OVER`. `_advance` pauses before any step while a seat outside `ai_players` owes a pending choice (unless the driver left it), so a choice is answered where it arises: after the Pre-Market (Black-Scholes), at the Dark Pool's firing, after a play's entry trigger (Dark Pool Architect), between two stack items (the Enforcer's payment, before its target resolves), and at the Market Close discard. A game that ends at a decision finishes as the old loop did: a Trading Session main step emits its PHASE_END, Settlement closes, a stack resolves, Market Close runs to TURN_END.
- **The turn boundary.** `apply` runs on through a turn's end into the next turn's first decision. `run_turn` keeps today's boundary: it returns at `TURN_OVER` (TURN_END emitted, the pointer advanced) and its next call begins the next turn.

### `run_turn` and its seats

`run_turn(player_id=None)` begins the game or the next turn (for `player_id` when given) or continues the turn in progress, then answers each decision (`_answer`):

| Seat | main | attack | block | respond | choice |
|---|---|---|---|---|---|
| legacy (in `ai_players` with an adapter) | `legacy_step` (below) | `legacy_step` | `legacy_step` | `legacy_step` (no `choose_response_action`: pass) | never owed (answered as made) |
| person (`human_action_handler` set) | the handler; `from_request`; `human_action_result = (ok, reason)`; a refused move is asked again | the declaration stored in the main step, cut to the Traders that can attack | the handler with `awaiting_blocks_from` set; a refused block answered with its reason and asked again (up to 200); anything but a block is no blocks | the handler with `pending_response_player` set; a pass or anything else passes `(True, "")`; a refused response is a pass that answers `(False, reason)` | `human_choice_handler`; a choice the handler leaves unanswered is left, and the turn goes on |
| neither | end | the stored declaration | no blocks | pass | left unanswered (as before) |

`legacy_step` asks `legacy_answer` and applies it by the rules the old loop kept: a refused play changes nothing and the seat is asked again, up to `_ACTION_LOOP_CAP` (200) asks a main step, then the step ends; a refused response is a pass; refused blocks are cut to the ones the engine takes. `legacy_answer` follows the brief's table (main `choose_play_action`; attack `choose_attackers`, cut by `takeable_attackers`; block `choose_blockers`; respond `choose_response_action`; a discard `choose_discard` per card). Momentum Ignition's `fin_forced_attackers` join every attack in `_attack`. A choice chain of more than 16 in a row is left (the old `_CHOICE_ROUNDS_CAP`).

Deleted: `_action_loop`, `_run_priority_loop`, `_poll_response`, `_person_blocks`, `_resolve_stack`, `_take_person_action`, `_run_trading_session`, `_run_combat`, `_run_settlement`, `_run_market_close`, `_await_human_choices`, `_maybe_await`, `_emit_fatigue` (now `_fatigue`), `_NOT_NOW` and the action-type tuples (now in `finance_actions`), and `dark_arbitrage._stage_first_dark_pool_order_in_hand`. Kept as thin awaitable wrappers over the synchronous steps: `_emit_turn_start`, `_run_pre_market`, `_run_research`, `_emit_turn_end`, `_draw_card`, `_discard_card`, `_person_discards` (sets the discard choice and awaits `human_choice_handler`), `_play_card_action` (plays at whatever step the turn is at, drives the response window and resolution through `_answer`, then the turn stands where it stood; a refused play returns `[]`). Kept unchanged: `_emit_phase`, `_check_game_over`, `_is_game_over`, `_advance_turn`, `_get_hand`, `_get_opponent`, `_sweep_eot_modifiers`, `_play_cost`, `_response_cost`, `_price`, `_trader_refusal`, `attacking_now`, and the handlers and fields the server wires and reads.

### `state_facts`

`players` (per seat: `liquidity`, `liquidity_max`, `fatigue`, `has_lost`, `played`), `turn_data` (every entry whose value is JSON: the Dark Pool slot, each Derivatives Desk and Structure count, the turn flags), `battlefield` (per permanent: `sick`, `attacking`, `blocking`, `frozen`, `attached_to`, `pt` as [power, toughness, duration]), `turn` (`number`, `phase`, `step`, `active`, `priority`, `attackers`, `blocks`, `dark_pool_at_open`, `stack_player`, `after_stack`), `stack` (each item's `card`, `controller`, `targets`, `countered`, `is_response`, in order), `choice` (`type`, `player`, `options` ids, `min`, `max`). `test_two_positions_that_differ_in_one_fact_digest_apart` changes each of 18 facts on a fork and gets a different `state_digest`.

### `legal_actions`

- main: one `play` per hand card (hand order), enabled when `_play_cost` accepts it; one `activate` per (permanent, ability, target) of the seat's (sources by printed name, then battlefield position; targets: the opponent first, then Traders by name and position), or one disabled `activate` with the reason when the ability is refused whatever its target; then `end` ("Go to combat" / "End the turn").
- attack: every subset of `get_legal_attackers`, the empty one first, then by size, Traders by printed name then battlefield position. No cap. The most met: 512 (9 ready Traders) in round 1's property runs, and 2,048 (11 ready Traders) in round 2's all-forks run (game 35 of `tests/test_finance_actions.py`'s pairings, `FINA_quant` against `FINM_risk_hedge`, turn 30, Risk Hedge attacking; `r2/big_lists.txt`).
- block: no blocks, then every assignment of one blocker to one attacker in `attacking_now`, each blocker once, by size. No cap; the most met: 1,045 actions (round 1's 66-game run), and 4,051 in round 2's all-forks run (game 46, `FINA_quant` against `FINM_risk_hedge`, turn 20, Quant blocking).
- respond: one `respond` per Order in hand, enabled when `_response_cost` accepts it (a counter names the stack's top as its target, as the legacy bot sends it); then `pass`.
- choice: the heuristic pick first, then every selection by size in option order (a divide allocation: every split of its total over the options, each at least 1), at most `CHOICE_CAP` = 64. The 66-game run met the cap once.
- Never ordered by raw id. A played card's target is not a field of its play: its resolution asks it as a `choice` of the same seat, and a target sent with the play is still taken (`_answer_sent_target`); the module docstring says so for FIN-9.

### Activation (step 5)

One path: `apply` takes `activate` at its seat's own main step, through `_activation_refusal`, then `_activate`: a TAP event if the cost taps, the generic Liquidity paid, `effect_fn(obj, state, [target ids])`'s events through the pipeline, `record_activation`, `action_log_handler(pid, "activate_ability", obj)` for a bot seat only (a person's line comes from the server's own `_move_log`), and the game-over check. Refusals, one example each (all in `test_each_refusal_has_its_reason_and_changes_nothing` and `test_greeks_dashboard_needs_two_liquidity_and_places_one_counter`):

- "Abilities are used in your Trading Session or Settlement" (an activation at the attack decision);
- "Capital Skimmer is not yours";
- "Capital Skimmer has no such ability" (index 1);
- "Capital Skimmer is tapped";
- "Capital Skimmer entered this turn";
- "Need 2 Liquidity, you have 1" (Greeks Dashboard);
- "Choose a Trader you control" (Order Matching Engine on the opponent's Trader, or with no target); the other kinds read "Choose a Trader or an opponent" and "Choose a Trader".

The five cards: Capital Skimmer `{T}` (unchanged); High-Speed Network `{2}, {T}`; Order Matching Engine `{T}`, target kind `fin_trader` (a Trader you control, as it prints; it was `trader`); Greeks Dashboard `{2}, {T}`, its effect takes the target's id (it read `.object_id`, which no caller sent); Backtesting Engine moved from an `ACTIVATE` interceptor (no code emitted that event, and its `LOOK_AT_TOP` event has no handler) to a registered `{1}, {T}` ability: its controller keeps one of the top five (a choice; a bot keeps the top card; one card left in the library is kept without asking) and the rest go to the bottom in order. No printed text changed.

### The person's choices (step 4)

| Card | Prompt | Options | Heuristic pick (a bot's answer) |
|---|---|---|---|
| Information Ratio Enforcer | "Pay 2 Liquidity, or <card> is countered" (to the target's controller, only with ≥ 2 Liquidity) | "Pay 2", "Don't pay" | "Pay 2" (as before). The target is marked countered when the Enforcer resolves and un-marked when paid, so a payment left unanswered counters it |
| Dark Pool Architect | "Dark Pool Architect: stage a Dark Pool Order from your hand at no cost" | one per Dark Pool Order name in hand (its first card), "None"; no Order in hand: nothing asked | the first Dark Pool Order in hand (as before) |
| Dark Flow Aggregator | "Dark Flow Aggregator: stage …" | one per name; one name: staged without asking | the first in hand (as before) |
| The Black-Scholes Model | "The Black-Scholes Model: pay 1 Liquidity to remove 1 Leverage counter" (≥ 1 Liquidity and a leveraged Trader) | one per leveraged Trader, "None" | the first leveraged Trader on the battlefield (as before) |

All are `modal` choices made with `create_choice_and_resolve`, so a seat in `ai_players` is answered at once; both stagers still call `stage_dark_pool_order`.

### The registry (`src/ai/finance/registry.py`)

- `GAME = "finance"`; `pairings()`: the 121 ordered pairings of the 11 `FINANCE_DECKS`; `deck_list(deck)`.
- `BOTS`: `random` (`RandomLegal(seat, bot_rng(seed))` over `PORT`), `legacy` (`FinanceAIAdapter("hard", rng=bot_rng(seed))`), `legacy-medium`, `legacy-easy`.
- `PORT`: the minimal port (`decision`, `legal`, `apply`, `outcome` over `finance_actions`; no `view`, `redeal` or `facts`); its docstring says FIN-9's port replaces it.
- `build_match`: `Game(mode="finance")`, `state.rng_seed = seed`, both seats set up, each deck into its library with the server's foil roll per card (so the shuffle draws where the server's does), each library shuffled by the game's RNG, the combat manager wired, each legacy seat `set_ai_handler`-ed, `Game.start_game()` (5 cards each, GAME_START) and `finance_actions.start`. Port bots stay in `Match.bots`, off the game.
- `play`: all legacy, `run_turn` until game over or a cap; any port bot, the decision loop (port bot: `decide` then `apply`; legacy: `legacy_step`). Both wrap each legacy adapter so every call is counted and metered; the loop plays an all-legacy game exactly as `run_turn` does (same digest and calls, `test_the_decision_loop_plays_a_legacy_game_as_run_turn_does`).
- `casts` (`FIN_PLAY_CARD` of a play or a response, by owner), `in_play` (owned cards on the battlefield), `digest` (the renumbered event log, as SCP's).
- `CAPS = Caps(turns=128, decisions=485)`: measured 2026-12-14 through the registry, uncapped, run seed 1: 100 legacy games (`legacy` against `legacy`, 50 pairs) and 50 random games (25 pairs), all ended by bankruptcy; the longest was 85 turns (random: 41) and the most calls 323 (random: 226); 1.5 times each, rounded up. The docstring says so.

## The bot games (`record_fin.py`, FIN-6's, copied)

Events / turns / winner per step. Base run 1 and run 2 were byte-identical (`cmp`).

| Game | Base | Step 1 | Steps 2, 3, 4, 5, 6 |
|---|---|---|---|
| HF v Quant medium, 20261213 | 472 / 21 / #P0 | 472 / 21 / #P0 | identical to step 1 |
| HF v Quant hard, 20261214 | 409 / 22 / #P1 | 409 / 22 / #P1 | identical |
| Derivatives v Dark Arbitrage medium, 20261215 | 474 / 19 / #P0 | 469 / 19 / #P0 | identical |
| FINM Risk Hedge v FINX Voltron medium, 20261216 | 498 / 21 / #P0 | 502 / 21 / #P0 | identical |

Each step's output against the previous one (`cmp`, then `game_diff.py`): step 1 differs in two games, steps 2 to 6 are byte-identical to step 1.

| Step | Game | First differing event | Cause |
|---|---|---|---|
| 1 | Der v DA | event 136, turn 9: a `COUNTER_REMOVED` (reason `theta_decay_collar`) on Underlying Asset Runner where the base went to `PHASE_END` | The Black-Scholes Model now removes one counter, so Theta Decay Collar finds one left to remove |
| 1 | FINM v Voltron | event 395, turn 18: Structured Product Builder's unblocked hit is −5, not −4 | The Black-Scholes Model at event 379 removed one counter, not two, and each Leverage counter adds 1 power |
| 1 | HF v Quant, both | none | neither deck holds a changed card |

## The recording

`python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json` after steps 1, 2, 4, 5 and 6, each compared whole with the previous one by `rec_group.py`: 196 snapshots each time and no differing snapshot, base to head. The recorded game holds none of the step-1 cards, and its bot (Quant) holds Information Ratio Enforcer (snapshots 131 on) but never casts it, so the new payment choice never reaches the recorded person. `test_client_state_matches_recording[finance]` is unchanged; I did not re-record, and no recorder patch is needed (nothing stalled).

## Proofs

These are round 1's runs. Round 2 reran every proof at its own head; the results are under "Round 2". All commands from the worktree root with `PYTHONPATH=.`; outputs are in the run's scratch folder, `hd/w5/FIN-7/`.

**1. Each regression test fails at the base and passes at the head.** With everything committed (`git status --short` empty), `git diff 876b2401914e0e6478f44cd9dac55ba9a194e253..HEAD -- src/engine/finance_turn.py src/engine/finance_combat.py src/engine/finance_actions.py src/ai/finance src/cards/finance | git apply -R`, then `python3 -m pytest -p no:cacheprovider -q -rfE --continue-on-collection-errors -m "not slow" tests/test_finance_leverage_counters.py tests/test_finance_person_choices.py tests/test_finance_activation.py tests/test_finance_actions.py tests/ai/finance/test_replay.py tests/ai/finance/test_fork.py tests/ai/finance/test_registry.py tests/test_finance_block_regression.py tests/test_finance_stack.py`, then `git checkout -- src/engine/finance_turn.py src/engine/finance_combat.py src/cards/finance && git checkout HEAD -- src/engine/finance_actions.py src/ai/finance`; `git status --short` empty before and after.

Base (`proof1_base.txt`), at `6ec34749f` reversed:
```
FAILED tests/test_finance_leverage_counters.py::test_theta_decay_trader_sheds_one_counter_at_its_pre_market
FAILED tests/test_finance_leverage_counters.py::test_theta_decay_collar_sheds_one_counter_from_its_host
FAILED tests/test_finance_leverage_counters.py::test_the_black_scholes_model_removes_one_counter_for_one_liquidity
FAILED tests/test_finance_leverage_counters.py::test_basis_trade_analyst_moves_one_counter
FAILED tests/test_finance_leverage_counters.py::test_leveraged_buyout_places_counters_equal_to_defense_rating
FAILED tests/test_finance_leverage_counters.py::test_signal_processing_rigs_gain_is_arbitrage
FAILED tests/test_finance_leverage_counters.py::test_liquidity_provision_never_draws_from_the_global_random
FAILED tests/test_finance_person_choices.py::test_the_person_pays_two_for_the_enforcer_and_the_order_resolves
FAILED tests/test_finance_person_choices.py::test_the_person_declines_and_the_order_is_countered
FAILED tests/test_finance_person_choices.py::test_an_unpaid_enforcer_counters_its_target
FAILED tests/test_finance_person_choices.py::test_dark_pool_architect_asks_which_order_or_none
FAILED tests/test_finance_person_choices.py::test_dark_pool_architect_stages_the_order_picked
FAILED tests/test_finance_person_choices.py::test_dark_flow_aggregator_asks_which_of_two_orders
FAILED tests/test_finance_person_choices.py::test_the_black_scholes_model_asks_at_pre_market_and_none_spends_nothing
FAILED tests/ai/finance/test_replay.py::test_a_random_legal_game_replays_under_two_hash_seeds
FAILED tests/ai/finance/test_replay.py::test_a_legacy_game_replays_under_two_hash_seeds
ERROR tests/test_finance_activation.py
ERROR tests/test_finance_actions.py
ERROR tests/ai/finance/test_fork.py
ERROR tests/ai/finance/test_registry.py
16 failed, 12 passed, 4 errors in 34.54s
```
Head (`proof1_head.txt`): `52 passed, 1 deselected in 58.98s` (the deselected one is the slow 66-game property run).

The four ERROR files and the two replay tests (whose child interpreter imports it) fail at the base on `import src.engine.finance_actions`, a module this unit adds; that counts as failing. The 12 that pass at the base are the guards named below and the five `test_finance_stack.py` and three `test_finance_block_regression.py` tests this unit changed. `tests/ai/finance/test_fork.py`'s cost test was changed after this run (`bb3567a76`) and cannot fail at the base either way (its file does not import there).

**2. Legacy games** (`record_fin.py`): base run 1 and run 2 byte-identical (`cmp`, `base_run1.json`, `base_run2.json`); steps 2, 3, 4, 5 and 6 byte-identical to step 1 (`cmp step1.json stepN.json`); step 1's two differences named under "The bot games".

**3. The Finance suite and its neighbours**, step 0's command (`python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/ai/finance tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py`): base `769 passed in 52.53s` (`step0_base_pytest.txt`); head (`6ec34749f`) `814 passed in 321.72s` (`head_step0_pytest.txt`): the 45 new ids, none changed in outcome; the recording test passes unchanged.

**4. The property, replay, fork and registry tests pass**, with times on this machine (load average 15 to 42): property, 22 games (the fast test) 47 s at step 3, and with the 66-game slow run together 194 s (`property_times.txt`: "22 games, 22 ended, 2994 decisions, 2110 forked applies; most actions listed: main 10, attack 512, respond 4, choice 36, block 209"; "66 games, 66 ended, 8576 decisions, 6076 forked applies; most actions listed: main 11, attack 512, respond 6, choice 64, block 1045"); replay 2.5 s (2 tests); fork 2.2 to 4.9 s (5 tests); registry 41 s with `tests/ai/core/test_bench.py` (27 passed, the bench test unchanged).

**5. The puzzles:** `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_puzzles.py`: `167 passed in 9.09s`. No position holds one of the five activated cards, so no position moved and `puzzles.yaml` and `puzzle_setup.py` are unchanged.

**6. The ladder replays:** `python3 scripts/ladder.py run --game finance --a random --b legacy --pairs 2 --out <scratch>/a1.json`, again to `a2.json`, and with `PYTHONHASHSEED=4242` to `a3.json`; without `timing`: `run1==run2 True run1==run3(PYTHONHASHSEED=4242) True` (`proof6.txt`).

**7. Deletions have no caller:** for each deleted name, `git grep -nw "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` (`proof7.txt`) finds only prose and other games' same-named functions: `_poll_response` in a comment of `tests/server/test_client_state_fixes.py:74` and a historical docstring of `tests/test_finance_bot_errors_surface.py:7`; `_run_combat` in a comment of `tests/ai/finance/puzzle_setup.py:456` and a historical docstring of `tests/test_finance_block_regression.py:3`; `_await_human_choices` in the recorder's docstring (`tests/server/snapshot_recorder.py:741`); `_resolve_stack` and `_declared_attackers` are Magic's and Clankers' own test helpers. `git grep -n "Abilities cannot be activated yet" HEAD -- src`: nothing.

**8. No new lint:** `ruff check --select F --output-format concise` on every file edited or created (`proof8.txt`): "All checks passed!" for each, but `tests/test_finance_stack.py`'s three F401 (unused `CardType`, `EventType`, `REGIME_CHANGE_DETECTION` imports), the same three it has at the base. Step 0's counts: none in the engine and card files; `finance_adapter.py`'s two F401 (untouched).

**9. `ci_quick`:** `scripts/ci_quick.sh --base ce560a848 finance` (`proof9_ci_quick.txt`, at `6ec34749f`): `781 passed in 200.86s`, "Frontend unchanged — skipping vitest and the build.", "ci_quick: finance passed.", exit 0. It did not escalate.

**10. The server imports:** `python3 -c "import src.server.main"`: exit 0.

**11. suite_diff** (the run's `remote_suite.sh` on the Linux suite box, then `suite_diff.py` against `hd/base5/base.xml`):

`SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w5/FIN-7 after` at `bb3567a769a0f346c83f48cb32a757bac47a3258` (`after.head`), then `python3 <scratch>/hd/base5/suite_diff.py <scratch>/hd/base5/base.xml <scratch>/hd/w5/FIN-7/after.xml --deleted --direct <scratch>/hd/base5/base_direct.txt <scratch>/hd/w5/FIN-7/after_direct.txt` (`suite_diff.txt`):

```
pytest, base:  249 failed, 16693 passed, 216 skipped, 158 xfailed
pytest, head:  249 failed, 16738 passed, 216 skipped, 158 xfailed, 50 warnings in 1118.57s
NEW      tests.ai.finance.test_fork::test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session: passed
...      (the 45 ids listed under "Tests added", each "NEW ...: passed")
17316 base ids, 17361 after, 45 differences
```

Every difference is one of this unit's 45 new ids, all passed; no existing id changed outcome, so there was nothing to rerun at the base; the 17 direct-run files gave the same exit codes. The first run of the box, at `6ec34749f` (kept in `first_after/`), had the same 45 new ids with one failure, `test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` (18.0 ms of CPU against 15), which led to `bb3567a76` (design calls, not done). The Finance recording (`test_client_state_matches_recording[finance]`) passes on the box, unchanged.

## Step 7: measured costs (not gated)

Load average on this Mac while measuring: 18 to 42 (one-minute), on a machine other runs share; every timing below is best-of-n or a percentile, under `nice -n 19`. Raw output: `step7_costs.txt`, `step7_ladder.txt`.

- **Fork** (`fork_cost`, best of 9), round trip / deep copy / fork CPU, ms, on `FINA_derivatives` against `FINA_dark_arbitrage`, random-legal play:
  - seed 8: turn 4 9.61 / 6.97 / 9.60; turn 8 9.56 / 7.86 / 9.49; turn 12 10.27 / 7.97 / 10.14;
  - seed 9: turn 4 9.54 / 7.22 / 9.48; turn 8 10.09 / 7.53 / 10.03; turn 12 10.58 / 9.11 / 10.39; turn 20 9.92 / 9.74 / 9.80;
  - seed 10: turn 4 10.70 / 7.24 / 10.53; turn 8 10.00 / 8.32 / 9.96; turn 12 9.97 / 8.51 / 9.92;
  - late in a long game (`FINM_treasury_coupon` mirror, 54 turns): turn 20 7.38 / 8.68 / 7.38; turn 30 8.39 / 10.92 / 8.23; turn 40 8.55 / 13.08 / 8.53; turn 50 8.81 / 15.18 / 8.75.
  - The fork test's runs here (best of 15): turn 4 12.11 / 8.16 / 11.36, turn 8 11.03 / 8.77 / 10.72, turn 12 10.45 / 8.78 / 10.25; and, on a quieter minute, turn 4 7.85 / 6.03 / 7.76, turn 8 8.38 / 6.49 / 8.32, turn 12 8.33 / 6.73 / 8.19.
  - **On the Linux suite box** (the first `after` run, at `6ec34749f`): turn 4 fork 17.52 ms, deep copy 12.20 ms; turn 8 17.98 / 12.78 / **17.97 ms of CPU, over PLAN §5's 15 ms** (the test then asserted the bound and failed there).
  - So the fork's CPU at turn 8 is 8.3 to 11.8 ms on this Mac and 18.0 ms on the suite box, and early in a game it is 1.2 to 1.5 times a deep copy on both. The cause: every card's interceptors are registered in every zone (`game.create_object`), so a turn-8 game holds about 166 interceptors (about 120 of library and hand cards), whose closures the fork pickles by value while a deep copy shares them; 256 of the game's 267 KB pickle is interceptors. Late in a long game the event log makes the deep copy dearer and the fork wins.
- **`apply` and `legal_actions`** over 20 random-legal games (2,980 decisions): `apply` p50 0.099 ms, p95 0.794 ms; `legal_actions` p50 0.036 ms, p95 0.191 ms. The share of `apply`'s time spent in the automatic steps (`_advance`) per game: median 0.57 (0.18 to 0.68).
- **A whole random-legal game**: median 126.5 decisions, 22 turns, 0.044 s wall (range 60 to 285 decisions, 12 to 54 turns, 0.025 to 0.42 s).
- **The ladder** (run seed 1, 20 pairs, the first 20 of the 121 pairings, so 12 of 20 pairs hold High Frequency):
  - `legacy` against `random`: share 0.300, 95% interval [0.125, 0.475]; 12 won, 28 lost, 0 drawn, 0 errors; 37.7 ms CPU per game; legacy p50 0.029 ms, p95 0.134 ms per call. Per deck (score, pairs): High Frequency 0.042 (12, flagged, p 0.0005), Derivatives 0.55 (10), Quant 0.5 (2), Dark Arbitrage 0.75 (2), Credit Covenant 0.25 (2), Treasury Coupon 0.25 (2), Risk Hedge 0.5 (2), Activist All-In 0.25 (2), Distressed Restructure 0.0 (2), M&A Buyback 0.0 (1), Voltron 0.0 (1).
  - `legacy` against `legacy-medium`: share 0.263 [0.138, 0.400]; 10 won, 29 lost, 1 drawn (at the decision cap), 0 errors; 38.9 ms CPU per game. Per deck: High Frequency 0.104 (12, flagged, p 0.001), Derivatives 0.4 (10), Quant 0.25, Dark Arbitrage 0.375, Credit Covenant 0.0, Treasury Coupon 0.25, Risk Hedge 0.25, Activist All-In 0.5, Distressed Restructure 0.5 (2 each), M&A Buyback 0.0, Voltron 0.0 (1 each).
  - The legacy hard tier loses to random-legal and to medium here; its High Frequency play casts two or three cards a game. This is the frozen legacy bot as it plays through `run_turn` (the recorded hard game is byte-identical to the base), data for FIN-9 and FIN-10, not a change of this unit.
  - The drawn game: `FINA_high_frequency` against `FINA_dark_arbitrage`, medium on the Dark Arbitrage seat, 823 medium calls in 14 turns: medium repeats a play the engine refuses (a Dark Pool consumer with nothing staged) up to 200 times a main step.

## Tests added, deleted, changed

Added (45 ids, all passing at the head):

- `tests/test_finance_leverage_counters.py` (8): `test_theta_decay_trader_sheds_one_counter_at_its_pre_market`, `test_theta_decay_collar_sheds_one_counter_from_its_host`, `test_the_black_scholes_model_removes_one_counter_for_one_liquidity`, `test_basis_trade_analyst_moves_one_counter`, `test_leveraged_buyout_places_counters_equal_to_defense_rating`, `test_signal_processing_rigs_gain_is_arbitrage`, `test_liquidity_provision_reads_the_games_rng` (a guard: it passes at the base too, where a set `rng_seed` was already read), `test_liquidity_provision_never_draws_from_the_global_random`.
- `tests/test_finance_actions.py` (7): `test_a_started_game_waits_on_the_first_seats_main_step`, `test_an_action_for_a_seat_that_owes_nothing_changes_nothing`, `test_ending_the_steps_runs_the_turn_into_the_next_seats_main_step`, `test_apply_runs_inside_a_running_event_loop`, `test_two_positions_that_differ_in_one_fact_digest_apart`, `test_legal_actions_and_apply_agree_over_22_random_games`, `test_legal_actions_and_apply_agree_over_66_random_games` (slow).
- `tests/test_finance_person_choices.py` (10): `test_the_person_pays_two_for_the_enforcer_and_the_order_resolves`, `test_the_person_declines_and_the_order_is_countered`, `test_a_bot_pays_two_for_the_enforcer_as_it_always_has` (guard), `test_a_person_with_less_than_two_liquidity_is_not_asked` (guard), `test_an_unpaid_enforcer_counters_its_target`, `test_dark_pool_architect_asks_which_order_or_none`, `test_dark_pool_architect_stages_the_order_picked`, `test_dark_flow_aggregator_stages_its_only_order_without_asking` (guard), `test_dark_flow_aggregator_asks_which_of_two_orders`, `test_the_black_scholes_model_asks_at_pre_market_and_none_spends_nothing`; round 3: `test_the_black_scholes_model_pays_one_and_removes_one_counter_from_the_trader_picked`.
- `tests/test_finance_activation.py` (8): `test_a_persons_capital_skimmer_hits_the_opponent_once_a_turn`, `test_order_matching_engine_gives_a_trader_two_until_market_close`, `test_greeks_dashboard_needs_two_liquidity_and_places_one_counter`, `test_high_speed_network_grants_alpha_strike_this_turn`, `test_backtesting_engine_keeps_one_of_five_and_bottoms_the_rest`, `test_each_refusal_has_its_reason_and_changes_nothing`, `test_legal_actions_list_capital_skimmers_ability_once_per_target`, `test_a_random_legal_seats_activation_goes_through_apply`.
- `tests/ai/finance/test_fork.py` (5, and a sixth in round 2): `test_closures_point_only_into_the_fork`, `test_stepping_a_fork_two_turns_leaves_the_original`, `test_the_round_trip_is_recorded_at_turns_4_8_12`, `test_a_fork_taken_mid_turn_plays_on`, `test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session`; round 2: `test_the_fork_is_cheap_at_turn_8` (xfailed, strict).
- `tests/ai/finance/test_registry.py` (5): `test_the_registry_is_finances`, `test_one_seed_gives_one_result`, `test_every_rung_plays_a_pair_against_legacy`, `test_a_mixed_game_asks_the_legacy_seat_by_legacy_answer`, `test_the_decision_loop_plays_a_legacy_game_as_run_turn_does`.
- `tests/ai/finance/test_replay.py` (2): `test_a_random_legal_game_replays_under_two_hash_seeds`, `test_a_legacy_game_replays_under_two_hash_seeds`.

Deleted: none. Changed, still passing: `tests/test_finance_block_regression.py::test_ai_defender_blocks_with_its_wall[easy|medium|hard]` (the attack is now a person's declaration played through `run_turn`; `_run_combat` is gone) and `tests/test_finance_stack.py::test_pay_to_save_consumes_liquidity` (the payer is asked; it answers "Pay 2" through a `human_choice_handler`). Outcome changes in the suite: none (suite_diff lists only the 45 new ids, all passed). Round 2 added `tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8`, a strict xfail, and changed what `test_legal_actions_and_apply_agree_over_66_random_games` checks (every enabled action of every decision on a fork; still passing).

## Design calls

- **The turn is data, `run_turn` drives it** (the brief's scope note): no second sequencer. `_play_card_action` keeps working at any step by driving the stack window it opened through the same `_answer`.
- **An unanswered choice is left, not answered with its heuristic pick.** The brief's line says a seat with neither handler "takes a choice's heuristic_pick, as today"; today it leaves the choice pending and goes on, and the puzzle loader reads a left target choice (`tests/ai/finance/puzzle_setup.py:_plays`). I kept today's behaviour. The server never leaves one (its timeout answers the heuristic pick).
- **Choices are asked where they arise.** The old loop waited on a person's choice only at the Trading Session's start, between stack items and at the discard; a choice from a Pre-Market trigger or an entry trigger waited unasked. `_advance` now pauses before any step while a person owes one. Nothing recorded changed (the recording meets choices only at the Dark Pool's firing).
- **The Enforcer's target is countered until paid**, so a payment left unanswered counters it, as the text reads.
- **A bot's refused blocks are cut to the ones the engine takes** (`takeable_blocks`). The old loop passed the bot's whole map to damage, where a blocker `declare_blockers` had dropped still fought. No recorded game met it.
- **Both activation calls the checker accepted**: a Trader's tap ability waits until it has been under its controller's control since the turn began ("Capital Skimmer entered this turn"); an Asset or Structure may tap at once; an ability resolves at once, with no stack and no response window.
- **`action_log_handler` for an activation is called for a bot only**, as for a play: a person's activation already gets the server's "activated an ability" line, and the handler's line for it would read "<name> acted."
- **Order Matching Engine's target kind is `fin_trader`**: it prints "target Trader you control".
- **`FinAction.blocks` and `.attackers` keep the order given** (the brief suggested sorted blocks): `declare_blockers` and `declare_attackers` emit in that order, and a legacy game is byte-identical only so. The `id` sorts the blocks, so the same blocks give one id.
- **The fork test records the fork's cost, and asserts the brief's bound as a strict expected failure** (round 2, `98bee7c16`; `bb3567a76` had dropped the assertion): `assert_fork_is_cheap` at turn 8 fails on both machines today (the deep-copy half on this Mac, the 15 ms CPU half on the suite box), so `test_the_fork_is_cheap_at_turn_8` is an `xfail(strict=True)` that names the cause. When the fork is cheap the test passes, the strict mark makes that a failure, and removing the mark restores the gate. See "Round 2".
- **The property test checks every enabled action through `apply`'s own check at every decision.** The fast 22-game test applies a sample to forks (every 4th decision, up to 6 actions). The slow 66-game test applies every enabled action of every decision to a fork (round 2; it had sampled as the fast test does). See "Round 2" for its time.

## Not done

- **Step 6.2's `assert_fork_is_cheap` at turn 8 does not hold, so proof 4's fork test is not passed as the brief wrote it.** Its deep-copy half fails on this Mac (9.63 ms against a 7.69 ms deep copy at round 2), and PLAN §5's 15 ms of CPU fails on the Linux suite box (17.97 ms). The cause is outside this unit's files: `Game.create_object` registers every card's interceptors in every zone (166 at turn 8, 126 of them of library and hand cards), and `fork.py`'s pickler copies their closures by value. Without those 126 the fork holds (3.32 ms against 6.41 ms). The test asserts the bound under a strict `xfail` (round 2). Which of the verifier's two routes to take is the coordinator's call: a core unit for the pickler (PLAN §4.13 leaves it out of wave 5), or an exception recorded for this proof. See "Round 2". Round 3 measured that a rewrite of this unit's own card files cannot make Finance's fork cheap, and asks the coordinator for the waiver under PLAN §1.3 (see "Round 3").
- **"A seat with neither takes a choice's heuristic pick, as today"**: today it leaves the choice and goes on; I kept that (design calls).
- **`FinAction.blocks` "sorted"**: kept in the order given, the id sorted (design calls).
- **Step 7's late-game fork of a `fork_world`-sized game**: measured as plain forks of a long game at turns 20 to 50; `fork_world` needs `fork_for_seat`, which needs a port's `redeal`, which the minimal port does not have (FIN-9's).
- **Step 4's expected recording difference** did not occur: the recorded bot never casts the Enforcer, so the recording is unchanged and no recorder patch was needed.

## Breaks for other units

- **SRV-3 / the next owner of `src/engine/finance.py` or `src/server/modes/finance.py` (FIN-8):** the engine calls `action_log_handler` where it did (plays, casts, resolutions, counters) plus a bot's activation; once FIN-8 stops wiring it, its calls in `finance_turn.py` (`_play_paid`, `_cast_to_stack`, `_cast_response_paid`, `_resolve_stack_item`, `_activate`) can go with the next owner of `finance_turn.py`.
- **FIN-10 (if it matters to the bar's time):** a legacy bot that repeats a refused play spends up to 200 calls a main step; medium does it with a Dark Pool consumer and nothing staged (823 calls in one 14-turn game of the step-7 ladder run, which hit the decision cap).
- **FIN-9 (and the owner of `game.py` / `src/ai/core/fork.py`):** Finance's fork at turn 8 costs 18.0 ms of CPU on the suite box (8.3 to 11.8 ms here), over PLAN §5's 15 ms, and 1.2 to 1.5 times a deep copy early in a game, because every card's interceptors are registered in every zone (`game.create_object`, MTG-9's file this wave) and the fork pickles their closures by value (`fork.py`, SCP-7's). By PLAN §1.3 Finance gets its own fork (or the core shares card closures) before FIN-9's bot. **Whoever makes it cheap** will see `tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8` fail as a strict XPASS; deleting its `xfail` mark is the whole change there. `legal_actions` lists up to 2,048 attacks and 4,051 blocks on big boards (round 2's all-forks run, positions under "Round 2"), uncapped; a search wants a generator. FIN-9's port replaces the registry's minimal `_Port`.
- **Everyone who runs the whole suite or `ci_quick finance`:** neither skips the `slow` mark, and the 66-game property test now forks every enabled action (round 2). It takes 538 s on this Mac and 937 s on the suite box; before round 2 it took 145 s and 188 s. The box's whole suite went from 18 min 39 s to 31 min 31 s. `ci_quick finance` went from 180 to 200 s to 591 s here. If that is too dear, the remedy is a `-m "not slow"` in the suite or in `ci_quick`, not a smaller property. Round 3 measured it again: 879 s and 1030 s on the suite box, with the box's whole suite at 32 min 22 s, and `ci_quick finance` at 1195 s here.
- **SCP-7 / the core's fork owner:** `tests/ai/scp/test_fork.py::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` sits at its CPU bound on the suite box. One of round 3's two box runs at one commit measured 15.38 ms against 15, and the other passed. It never fails on this Mac (round 3, proof 11).
- **FIN-9 / PUZ-fin (`tests/ai/finance/puzzle_setup.py`):** its docstring says "No activation is legal: the activation path has never activated anything"; activations now work, but no position holds an activated card, so no position moved and the loader still offers none. Its comment at `:456` names the deleted `_run_combat`.
- **SRV-3 (the recorder) and the owner of `tests/server/test_client_state_fixes.py`:** prose names deleted methods: `snapshot_recorder.py:741` (`_await_human_choices`) and `test_client_state_fixes.py:74` (`_poll_response`). No code calls them.
- **No line ordered by a raw id** (§5): the replay test gives one digest for a random-legal and a legacy game under PYTHONHASHSEED 1, 2 and 3 with `uuid4` as shipped, and the ladder run gives the same JSON under PYTHONHASHSEED 4242.
- **Basis Trade Analyst's "you may move" is still not asked** (unserved): it moves a counter to the first other Trader you control.
- **The recorder** needs nothing for step 4's choices: they did not reach the recorded game, and its choice answer (the first `min_choices` options) answers them if they do ("Pay 2", the first Order, the first Trader).
- **FIN-11 (the wiki's card behaviour tests):** Backtesting Engine now does what it prints; High-Speed Network, Order Matching Engine and Greeks Dashboard tap as they print.
- **§4.12 item 76 / §4.9 item 107:** kept: `takeable_attackers` and `declare_attackers` take each named Trader once.

## Round 2

The round-1 verifier (`hd/w5/FIN-7/verify-r1.md` in the run's scratch folder) found one blocking fault, one should-fix and three notes. Round 2's scripts and outputs are in `hd/w5/FIN-7/r2/`.

### Finding 1 (blocks): `assert_fork_is_cheap` at turn 8 does not hold

- **Reproduced.** `r2/counterfactual.py` plays the fork test's game (seed 8) to turn 8 and times it with `fork_cost` (best of 15): fork 9.63 ms, deep copy 7.69 ms, fork CPU 9.63 ms. `assert_fork_is_cheap` fails on its deep-copy half, as the verifier found (8.96 / 7.53). The suite box measured 17.97 ms of CPU in round 1, over the 15 ms limit.
- **The cause, measured.** The same script deletes, on a fork of that position, the 126 interceptors whose cards are in a library or a hand. 40 are left: 3 of battlefield cards and 37 of the engine's `SYSTEM`. That fork takes 3.32 ms against a 6.41 ms deep copy, and the assertion holds. `r2/prof_fork.py`: a fork pickles 415 functions by value, and 256 KB of the 267 KB pickle is `state.interceptors`. `r2/census.py` lists the interceptors by zone, card and handler.
- **Not fixed in this unit, because no file of the unit holds the cause.**
  - `Game.create_object` registers every card's interceptors in every zone on purpose: `queries.interceptor_is_live` gates them when read, so a card's rules about itself hold in a hand. `src/engine/game.py` is MTG-9's this wave.
  - The fork's pickler (`src/ai/core/fork.py`) is out of wave 5 by the checker's decision. SCP-7's brief: "The fork's pickler is not in this wave. Measure it and report it; the coordinator assigns a core unit with every wave-5 port's fork costs" (PLAN §4.13, SCP-7's row).
  - A Finance deal that skipped those interceptors would build a different game from the one the server deals.
- **Changed.** `tests/ai/finance/test_fork.py` asserts the brief's bound again, in `test_the_fork_is_cheap_at_turn_8`, under `pytest.mark.xfail(strict=True)`, with the cause in its reason (`98bee7c16`). It fails as expected on both machines today. When the fork becomes cheap, it passes, the strict mark turns the pass into a failure, and deleting the mark restores the brief's gate. The round-trip test still prints the costs at turns 4, 8 and 12.
- **Left for the coordinator.** Choose between the verifier's two routes: a core unit for the pickler, which then deletes the `xfail` mark, or an exception recorded for this proof in PLAN §4.13. Until then, proof 4's fork half stays not done.

### Finding 2 (should-fix): the slow property test applied a sample to forks

- **Reproduced.** At `9a0426d0d`, both property tests forked `rng.sample(enabled, ≤6)` at every 4th decision. `r2/fault_probe.py` injects a fault into `finance_actions._take` that fires on forks only, so the played game never meets it: a block of two or more pairs raises. Over games 0 to 7, the sampled setting caught it in 4 of 8 games, and every-action caught it in 8 of 8 (`r2/fault_probe.txt`).
- **Fixed** (`617de732b`). `test_legal_actions_and_apply_agree_over_66_random_games` (slow) applies every enabled action of every decision to a fork (`fork_every=1, fork_cap=None`). A fork is one dump and one load. Their costs are about equal: over games 0 to 3, 4.4 s of dumps once per decision and 22.4 s of loads, one per action (`r2/allforks_split.py`). So the test dumps each decision's game once and loads it once per action (`_forks`), and each copy is what `fork` would return. The fast 22-game test still samples, and it plays the same games as before: 2,994 decisions and 2,110 forked applies, as in round 1.
- **Its time.** "66 games, 64 ended, 9531 decisions, 59465 forked applies; most actions listed: main 12, attack 2048, respond 5, block 4051, choice 36", `1 passed in 538.52s` (`r2/slow66.txt`, this Mac, one-minute load average 33 at the start and 11 at the end). Two games stopped at a cap (60 turns or 2,000 decisions), as the property allows. Lists over 512: 2 attack and 4 block decisions, in games 35, 46, 57 and 59 (`r2/big_lists.py` replays the run's games without forks: the played game's path depends only on `rng.choice`). On the suite box: 936.9 s (`after.xml`), where it took 187.7 s in round 1. The whole suite there took 1890.74 s against round 1's 1118.57 s. This cost goes to everyone who runs the whole suite or `ci_quick finance`, because neither skips `slow` (see "Breaks for other units").

### Findings 3 to 5 (notes)

The verifier asked for no change, and none was made:
- A person's activation calls no `action_log_handler`, because the server writes its own line.
- `FinAction.blocks` keeps the given order, and the action's id sorts the blocks.
- The activation tests fail at the base only on the import of `finance_actions`. `repro_base2.txt` shows the base's refusal "Abilities cannot be activated yet".

### Proofs, rerun at the round-2 head

These were run at `617de732b`, with this report the only uncommitted file. The outputs are in `r2/`.

1. **Regression tests at the base and at the head.** `r2/proof1_2.sh` runs round 1's reversal and test command (`-rfEx`). At the base: `16 failed, 12 passed, 4 errors in 32.84s`. These are the same failing ids as round 1, and the 4 ERROR files fail on the import of `finance_actions` (`r2/proof1_base.txt`). At the head: `52 passed, 1 deselected, 1 xfailed in 33.83s` (`r2/proof1_head.txt`). The xfail is `test_the_fork_is_cheap_at_turn_8`. `git status --short` showed only this report before and after.
2. **Legacy games.** In the same script, `record_fin.py` at the base twice. Run 1 equals run 2 and equals round 1's `base_run1.json` (`cmp`). At the head, it equals `step1.json` (`cmp`).
3. **Step 0's command** at the head, with the slow test deselected because it ran on its own (finding 2): `813 passed, 1 deselected, 1 xfailed in 82.60s` (`r2/proof3.txt`). The Finance recording passes unchanged. The slow test: `1 passed in 538.52s` (`r2/slow66.txt`).
4. **Property, replay, fork and registry** (`r2/proof4_5.txt`):
   - fast property: `1 passed in 26.53s`;
   - slow property: as in 3;
   - replay: `2 passed in 1.91s`;
   - fork: `5 passed, 1 xfailed in 2.29s`;
   - `tests/ai/core/test_bench.py` and the registry: `27 passed in 20.16s`.
5. **Puzzles:** `167 passed in 4.98s`.
6. **Ladder replays** (`r2/proof6.txt`): `run1==run2 True run1==run3(PYTHONHASHSEED=4242) True`. Run 1 also equals round 1's `a1.json` without `timing`.
7. **Deletions** (`r2/proof7.txt`): the same hits as round 1. The grep now also lists the Pokémon and Depths turn managers' own `_await_human_choices` and `_maybe_await`, which are other engines' methods. `Abilities cannot be activated yet`: nothing.
8. **Lint** (`r2/proof8.txt`): "All checks passed!" on 17 of the 18 edited or created .py files. The 18th, `tests/test_finance_stack.py`, has 3 F401, and its base copy has the same 3.
9. **`ci_quick`** (`r2/proof9_ci_quick.txt`): `781 passed, 1 xfailed in 591.25s`, "ci_quick: finance passed.", exit 0. The slow test takes most of the time.
10. **Server import:** exit 0 (`r2/proof10.txt`).
11. **suite_diff.** The run's command (`remote_suite.sh` on the Linux suite box) ran at `617de732bb63cf0ddd82ef0da9f0e3be89ee63eb` (`after.head`). Round 1's files are kept in `r1_after/`. Output (`suite_diff.txt`):
    ```
    pytest, head:  249 failed, 16738 passed, 216 skipped, 159 xfailed, 50 warnings in 1890.74s (0:31:30)
    NEW      tests.ai.finance.test_fork::test_the_fork_is_cheap_at_turn_8: skipped
    ...      (round 1's 45 new ids, each "NEW ...: passed")
    17316 base ids, 17362 after, 46 differences
    ```
    - The 46 differences are round 1's 45 new ids, all passed, and round 2's `test_the_fork_is_cheap_at_turn_8`. junit writes that one as `skipped` with `type="pytest.xfail"`, and it is pytest's 159th xfail. `suite_diff.py` exits 1 because it counts every new id as a difference, and round 1's 45 counted too.
    - No existing id changed outcome, so nothing needed a rerun at the base.
    - The 17 direct-run files gave the base's exit codes.
    - The Finance recording passes on the box, unchanged.

## Round 3

The round-2 verifier (`hd/w5/FIN-7/verify-r2.md` in the run's scratch folder) found one blocking fault and two notes. Round 3's scripts and outputs are in `hd/w5/FIN-7/r3/`.

### Finding 1 (blocks): `assert_fork_is_cheap` at turn 8 still fails

- **Reproduced.** The verifier's `v2/fork_cost.py` at `0b528911a` (load average 26), fork / deep copy / fork CPU in ms, best of 15: turn 4 10.96 / 7.63 / 10.70, turn 8 11.64 / 8.65 / 10.61, turn 12 12.23 / 9.28 / 11.52, "NOT cheap" at each (`r3/fork_cost_repro.txt`). In proof 4's run the fork test printed 9.24 / 7.01 / 9.11 at turn 8.
- **This unit's files cannot fix it. Measured:**
  - `r3/fn_census.py`: a turn-8 fork pickles 415 functions by value (113 distinct code objects). 197 are defined in this unit's files: 113 in `derivatives.py` and 84 in `dark_arbitrage.py`. The other 218 are defined elsewhere: 159 in `interceptor_helpers.py` (MTG-20's), 20 in `fina/factories.py` (which the brief forbids), 18 in `game.py`, 14 in `finance.py` and 7 in two other engine files. By their card's zone, the interceptors are 94 in a library, 32 in a hand, 3 on the battlefield and 37 the engine's own.
  - `r3/owned_bound.py` times two more forks of the same position. The first pickles every function of this unit's files for nothing. That is more than any rewrite of those files could save, for example by turning them into module functions bound with `functools.partial`. The second pickles every card function for nothing, which is what the core would do if it shared card closures. It measured turn 8 of three matchups, fork ms against deep-copy ms, best of 15, load average 21 (`r3/owned_bound.txt`). Each fork's CPU time is within 0.01 ms of its fork time.

    | Matchup | As is | This unit's functions free | Every card function free |
    |---|---|---|---|
    | Derivatives v Dark Arbitrage (the test's game) | 9.53 v 7.64 | 6.11 v 7.61 | 3.75 v 7.61 |
    | Treasury Coupon v Credit Covenant | 7.18 v 6.96 | 7.48 v 6.81 | 3.35 v 6.89 |
    | Risk Hedge v Quant | 7.48 v 7.44 | 6.04 v 7.44 | 3.67 v 7.27 |

  - Even at that bound, a rewrite of the four card files helps only the matchups that hold their cards. The FINM pairing stays slower than a deep copy, and its cards (`src/cards/finance/finm/**`) are outside the brief's files. Such a rewrite would make the test's chosen game pass while Finance as served still fails PLAN §5. It would also rewrite about 200 card closures to suit the pickler, card by card, when the cause sits in one place: the core pickler copies every card closure by value (`src/ai/core/fork.py`, which the checker kept out of wave 5), and every card registers its interceptors in every zone (`Game.create_object`, MTG-9's this wave). With every card function shared, all three matchups fork in about half the time of a deep copy.
- **Kept.** `test_the_fork_is_cheap_at_turn_8` stays an `xfail(strict=True)`. The verifier's fix keeps the mark until a Finance fork exists.
- **Asked of the coordinator.** Record in PLAN §4.13 that FIN-7's turn-8 fork bound is waived under PLAN §1.3's rule: a game whose fork costs more than 15 ms at turn 8 gets a game-specific `fork` before its bot unit. Give that fork to FIN-9, or to a core unit with the shared-closure change. Either one deletes the `xfail` mark.

### Note 2: the slow property test's cost

No change, as the verifier asked. Whether the whole suite and `ci_quick` skip `slow` is the coordinator's call. It stays under "Breaks for other units". On this Mac at one-minute load averages of 14 to 21, `ci_quick finance` took 1195 s in round 3, most of it the slow test, against 591 s in round 2.

### Note 3: no test covered a person paying at The Black-Scholes Model's question

Fixed in `0b528911a`. `tests/test_finance_person_choices.py` gains `test_the_black_scholes_model_pays_one_and_removes_one_counter_from_the_trader_picked`, and both Black-Scholes tests share one helper, `_black_scholes(answer)`. At the person's Pre-Market the person picks the second Trader ("Short Desk"). 1 Liquidity is spent (1 to 0), and the counters read `[2, 1]`: the one counter comes off the Trader picked, not the first leveraged Trader the card took before step 4. At the base it fails with "the human was never asked" (proof 1).

### Proofs, rerun at the round-3 head (`0b528911a`)

The outputs are in `r3/`. `git status --short` was empty before each run.

1. **Regression tests at the base and at the head** (`r3/proof1_2.sh`, round 2's script). At the base: `17 failed, 12 passed, 4 errors in 45.50s`. These are round 2's 16 failing ids plus the new Black-Scholes test, and the 4 ERROR files fail on the import of `finance_actions` (`r3/proof1_base.txt`). At the head: `53 passed, 1 deselected, 1 xfailed in 50.43s` (`r3/proof1_head.txt`). `git status --short` was empty after the restore.
2. **Legacy games** (same script): base run 1 equals run 2 and round 1's `base_run1.json`; the head equals `step1.json` (`cmp`).
3. **Step 0's command**, slow test deselected (`r3/proof3.txt`): `814 passed, 1 deselected, 1 xfailed in 98.23s`. The Finance recording passes unchanged.
4. **Property, replay, fork and registry** (`r3/proof4_5.txt`): fast property `1 passed in 32.46s` ("22 games, 22 ended, 2994 decisions, 2110 forked applies", as before); replay `2 passed in 2.31s`; fork `5 passed, 1 xfailed in 2.65s`; `tests/ai/core/test_bench.py` and the registry `27 passed in 24.19s`. The slow property test ran inside proof 9 and the suite.
5. **Puzzles:** `167 passed in 5.44s`.
6. **Ladder replays** (`r3/proof6.txt`): all three runs exit 0; `run1==run2 True run1==run3(PYTHONHASHSEED=4242) True run1 == round 1's a1.json True`.
7. **Deletions** (`r3/proof7.txt`): the same hits as round 2, line for line (`diff` empty). `Abilities cannot be activated yet` in `src`: nothing.
8. **Lint** (`r3/proof8.txt`): "All checks passed!" on 17 of the 18 edited or created .py files. `tests/test_finance_stack.py` has the 3 F401 its base copy has.
9. **`ci_quick`** (`scripts/ci_quick.sh --base ce560a848 finance`, `r3/proof9_ci_quick.txt`): `782 passed, 1 xfailed in 1195.43s`, "ci_quick: finance passed.", exit 0. The first run of it was cut off when the run's session ended at about 23:13Z: its output stops at one `F` at test 192, which is the slow property test, then nothing more, and the job exited with code 144. A guess: the session's end interrupted that test mid-run, which pytest reported as a failure just before the process died. The rerun at the same commit passed it, as did the suite box's run of that commit (below).
10. **Server import:** exit 0 (`r3/proof10.txt`).
11. **suite_diff.** The run's command (`remote_suite.sh` on the Linux suite box) ran at `0b528911ac003ac90997e38763fa8795653095b5` (`after.head`). Round 2's files are kept in `r2_after/`. Output (`suite_diff.txt`):
    ```
    pytest, head:  249 failed, 16739 passed, 216 skipped, 159 xfailed, 50 warnings in 1941.98s (0:32:21)
    NEW      tests.ai.finance.test_fork::test_the_fork_is_cheap_at_turn_8: skipped
    NEW      tests.test_finance_person_choices::test_the_black_scholes_model_pays_one_and_removes_one_counter_from_the_trader_picked: passed
    ...      (round 1's 45 new ids, each "NEW ...: passed")
    17316 base ids, 17363 after, 47 differences
    ```
    - The 47 differences are the 46 new ids, all passed, and the strict xfail, which junit writes as `skipped`. No existing id changed outcome, and the 17 direct-run files gave the base's exit codes. The Finance recording passes on the box, unchanged. The slow property test took 1030.1 s on the box.
    - An earlier box run of the same commit (`r3/box_cutoff/`) finished on the box after the session ended, and I fetched its files by hand. It had 250 failures, because `tests.ai.scp.test_fork::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` went from passed to failure on its CPU bound: `fork_cpu_ms=15.38` against 15, with a deep copy of 21.0 ms. Run twice at the base checkout and twice at this head on this Mac, it passed all four times (`r3/scp_fork_reruns.txt`), and it passed in the box run above, at the same commit. It is a timing flake on an SCP game, and this unit changes no SCP or core file. The slow property test passed in that run too (879.2 s).
