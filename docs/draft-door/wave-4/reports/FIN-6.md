# FIN-6 report: Finance cards do what they print

Brief: `docs/draft-door/wave-4/FIN-6.md`. Branch `hd-w4/FIN-6`, base `360f486bf9d7b959676b83b138be66c6ae843623`. The suite ran at `046a9d2e4ff4d8985299facd47610866ed7efcc3` (`after.head`); the commit after it adds only this report. Scratch files named below are in the run's scratch folder, under `hd/w4/FIN-6/`.

## What a player and a caller see now

- **High Frequency.** Front-Running Algo draws on an unblocked hit. Latency Arbitrageur alone and unblocked deals 1 more. Fill-or-Kill Executor alone and unblocked gains 2 Liquidity. A Trader Bandwidth Predator damaged stays tapped through its controller's next Pre-Market. Spoofing Algo attacking alone stops the opponent's Orders until Market Close. Momentum Ignition makes every able Trader attack and gives +2/+0 only to Traders with Alpha Strike. HFT Feed Colocation and Low-Latency Strike reach only Traders with Alpha Strike. Ticker Tape Derivative never doubles a bonus (Flash Crash Bot with it attacks alone for 5, not 8). Direct Market Access's +4 lasts while it is in play. Rebalancing Halt asks which Trader, and reads "Tap target Trader. Draw a card."
- **Quant (the bot).** Sharpe Ratio Monitor, Systematic Alpha Engine and Quant Lab give their Liquidity. Information Ratio Enforcer and Regime Change Detection are cast only against something to counter. A response costs what a play costs, reductions included.
- **Dark Arbitrage.** Crossed Market's target cannot attack or block. Payment for Order Flow gives 3 Liquidity. Lit-Market Decoy lets one Dark Pool Order be staged free. OTC Behemoth attacking alone stops Orders. A Dark Pool Order that fired, or was pushed out of the slot, is in its owner's graveyard.
- **FINM Activist.** All-In N reads "When this enters with no Liquidity remaining, it gets +N/+0 until Market Close and can attack this turn.", and it can.
- **A card that raises is seen.** `run_turn` raises it; no `except Exception: pass` is left in `finance_turn.py` but `_is_game_over`'s.
- **Caller.**
  - `FinanceTurnManager._price(player_id, obj)` is the one cost; `_play_cost` and `_response_cost` both call it.
  - `src/cards/finance/fina/rules.py`: `has_alpha_strike(obj, state)`, `gain_liquidity_this_turn(state, player_id, n)`, `alpha_strike_bonus(obj, state, printed)`, `arbitrage(state, controller, n)`.
  - `get_legal_attackers` / `get_legal_blockers` leave out a Trader under `fin_cant_attack_<id>` / `fin_cant_block_<id>`; `_run_combat` fights only the attackers `declare_attackers` took, each once.
  - `finance.stage_dark_pool_order(state, card_id)` stages from a hand (the play path, Dark Pool Architect, Dark Flow Aggregator); `finance.retire_fired_dark_pool_order` sends a fired Order to its owner's graveyard.

## Commits

1. `3d1cf5f154153b4ae259ad5a1303e2ea0672415e` step 1: a card error reaches the caller; staging no longer re-runs `setup_interceptors`; system interceptors registered once in tests
2. `db2c32272811e75b2d17b719149b381e016f5d53` step 2: `gain_liquidity_this_turn` and `has_alpha_strike`
3. `244bc88e64180dfe181c6e6728b810ae9babd0a8` step 3: one price for a play and a response; the Order timing; the Order lock; Lit-Market Decoy
4. `53f417e558883f9be931d7d7fff7099dd1bd81e1` step 4: cannot attack / cannot block read where legality is decided; combat fights the attackers it took; Rebalancing Halt targets; Momentum Ignition forces its attack
5. `3ef923a5a6559eecccf86825510efacc4eab00af` step 5: one Dark Pool staging function; a fired Order goes to its owner's graveyard; every FINA Liquidity gain is "this turn"
6. `6712b0d0191ff83e6503151d0418be82e6f5cbf6` step 6: "with Alpha Strike" asks `has_alpha_strike`; Ticker Tape Derivative never doubles; Direct Market Access lasts while in play
7. `e18bc03a38cb3e5223a8429cac50d91c986a44a0` step 7: unblocked damage to Capital Reserve triggers; Bandwidth Predator's Trader stays tapped one Pre-Market
8. `c734e152ba287272e93d4698f272bfcdb88718c9` step 8: FINM All-In; an entry trigger that readies a Trader holds
9. `f4aed76487a811806f0fc0c55222f8ec4dd12c3d` step 9: the unserved cards
10. `5eb6bdcfb1544e471f868f101bc4cb11026ad529` step 11: the `turn_data` census (and the three keys it found)
11. `c693f6bf84a3e3bfa0737d905f8c23a81c346cd6` steps 5 and 12: FINM's own gain helper goes onto the one rule; the puzzle loader records the attackers the combat manager took
12. `ac44316098d8ebf7dc90d3cc111269e57bc7f07f` step 12 (tests only): the card-fire tests assert behavior only, so they run at the base; the rules' own tests move to `tests/test_finance_rules.py`
13. `ef965b28cb84c0b37446b0675bd69ea7ace153e8` step 12 (tests only): the All-In test requires the attack to be declared (at the base it passed by open item 13)
14. `046a9d2e4ff4d8985299facd47610866ed7efcc3` step 12: fire tests for three served gains that can now pass the maximum; `finance._to_owners_graveyard` loses a parameter it did not read
15. The commit that adds this report.

Step 10 is FIN-7's (the brief).

## Files changed

| File | Added | Removed |
|---|---:|---:|
| `src/cards/finance/fina/dark_arbitrage.py` | 39 | 219 |
| `src/cards/finance/fina/decks.py` | 1 | 1 |
| `src/cards/finance/fina/derivatives.py` | 20 | 74 |
| `src/cards/finance/fina/factories.py` | 31 | 6 |
| `src/cards/finance/fina/high_frequency.py` | 150 | 327 |
| `src/cards/finance/fina/quant.py` | 114 | 101 |
| `src/cards/finance/fina/rules.py` (new) | 122 | 0 |
| `src/cards/finance/finm/cards.py` | 30 | 15 |
| `src/engine/finance.py` | 78 | 2 |
| `src/engine/finance_combat.py` | 8 | 0 |
| `src/engine/finance_turn.py` | 146 | 176 |
| `tests/ai/finance/puzzle_setup.py` | 6 | 3 |
| `tests/test_finance_card_bugs.py` | 50 | 118 |
| `tests/test_finance_card_fires.py` (new) | 755 | 0 |
| `tests/test_finance_dark_pool_orders.py` | 4 | 10 |
| `tests/test_finance_hf_pending_choice.py` | 20 | 16 |
| `tests/test_finance_human_prompts.py` | 4 | 2 |
| `tests/test_finance_interceptors.py` | 22 | 7 |
| `tests/test_finance_order_timing.py` (new) | 301 | 0 |
| `tests/test_finance_play_validation.py` | 2 | 2 |
| `tests/test_finance_rules.py` (new) | 72 | 0 |
| `tests/test_finance_spice_cards.py` | 1 | 4 |
| `tests/test_finance_turn_data_census.py` (new) | 225 | 0 |
| `docs/draft-door/wave-4/reports/FIN-6.md` (new) | this file | 0 |

## Open items reproduced at the base, before any edit

Probes in `probes/` (the brief's four, copied, and `probe_fin6_items.py`); outputs `repro_base_probes.txt`, `repro_base_items.txt`. The regression tests' base run (proof 1) reproduces every item again.

| # | Base output |
|---|---|
| 1 | `item 1: Boom Order's resolve raised; run_turn returned normally; the card is in GRAVEYARD` |
| 2 | `item 2: Flash Order interceptor ids before stage 1 (live 1), after stage 2 (live 1)` |
| 3 | `ruff`: `derivatives.py:1510:5: F841 Local variable discount_key is assigned to but never used` (7 findings in all, `step0_ruff.txt`) |
| 4 | `FIN_SYSTEM interceptors in Game(mode='finance'): 6`; `after _table's extra registration: 12` |
| 5 | `git grep -n _cast_response_to_stack`: `src/engine/finance_turn.py:1153`, `tests/test_finance_play_validation.py:73` (and docs) |
| 6 | proof 1: `test_a_response_costs_what_a_play_costs_with_a_cost_reduction`: `assert 0 == 1` (the response paid 2 under a 1-less reduction) |
| 7 | `Information Ratio Enforcer on own turn, nothing to counter: now in GRAVEYARD` |
| 8 | `git grep` finds only the writes (`high_frequency.py:219`, `dark_arbitrage.py:517`); proof 1: the person's response under Spoofing Algo answers `(True, '')` |
| 9 | `liquidity at each play decision after Lit-Market Decoy: [5, 4, 3, 3] (Decoy 1, then the Flash Order costs 1)` |
| 10 | `test_dark_pool_order_effect_as_printed[Crossed Market]` XFAIL at the base checkout (`proof3_base.txt`) |
| 11 | proof 1: `timed out waiting until the human was asked for Halt's target`; at the base the bot's Halt drew and tapped nothing (`assert (False)`) |
| 12 | `Momentum Ignition: attackers declared 0, opponent lost 0, +2 to Tick Sniper 1 Market Maker 1` |
| 13 | `bot named tapped Order Router (2) and Speed Advantage Desk (3) twice: opponent lost 8`. The probe tapped the Router before the turn, so Pre-Market untapped it and it attacked legally: 8 is the Router's 2 and the Desk's 3 twice (the head: 5, the Desk once). The probe's "(right: 3 ...)" note was my guess, and wrong. The tapped case is the regression test: at the base `assert ['f27c4274', 'f27c4274'] == ['f27c4274']` (the Desk declared twice; proof 1) |
| 14 | `test_fired_dark_pool_order_goes_to_its_owners_graveyard` XFAIL |
| 15 | `Payment for Order Flow: at the owner's next session liquidity 6 max 6` |
| 16 | `Sharpe Ratio Monitor / Systematic Alpha Engine / Quant Lab: at the owner's first play, liquidity=5 max=5`; FINM Covenant `6/5`, `7/5` |
| 17 | `HFT Feed Colocation: Market Maker (no Alpha Strike) printed 2, reads 3` |
| 18 | proof 1: `assert ['ef4d8dc7', '96582696'] == ['ef4d8dc7']` (both sick Traders attacked). The item-18 line of `probe_fin6_items.py` is not a valid probe (its Traders' sickness was cleared by Pre-Market); the test replaces it |
| 19 | `Flash Crash Bot (2/1, Alpha Strike) + Ticker Tape Derivative alone dealt 8 (right: 5)` |
| 20 | `Direct Market Access, next turn: Retail Flow Chaser 1 power alone dealt 4` |
| 21 | `Front-Running Algo ... owner hand 0->1`; `Latency Arbitrageur ... opponent lost 6`; `Fill-or-Kill Executor ... liquidity end 5/5` |
| 22 | `probe_bandwidth.py`: `frozen False`, then `tapped False`. **Why `frozen` was not set:** the pipeline runs a triggered ability's `effect_fn`, not its `handler` (`pipeline/core.py:231`), and the card's `effect_fn` was `lambda ev, st: []`; the `handler` that set `frozen` never ran. Fill-or-Kill Executor had the same empty `effect_fn` |
| 23 | `All-In Associate entered with 0 Liquidity: power 1 printed 1, sick True, can attack this turn False` |
| 24 | Sub-Penny Intercept offered only attacking Traders (none at any castable moment); Pre-Market Raid castable on its owner's own turn (proof 1: `assert (1, None) == (None, 'Pre-M...ding Session')`) |
| 25 | `git grep`: `fin_arb_buff_` written only (`dark_arbitrage.py:1661`), `fin_arb_triggers_` read only (`quant.py:715`), `fin_deriv_host_` read only (`dark_arbitrage.py:1971`, `:1994`); proof 1: Dark Liquidity Surge after the count's turn gives 0 (`assert 3 == ((7 - 4) + 2)`) |

The same probes at the head (`head_probes.txt`, `repro_head_items.txt`):

```
Front-Running Algo: ... opponent lost 5, owner hand 0->2
Latency Arbitrageur: ... opponent lost 7
Fill-or-Kill Executor: ... liquidity end 7/5
HFT Feed Colocation: Market Maker (no Alpha Strike) printed 2, reads 2
Information Ratio Enforcer on own turn, nothing to counter: now in HAND
Payment for Order Flow: at the owner's next session liquidity 9 max 6
Direct Market Access, next turn: Retail Flow Chaser 1 power alone dealt 5
after Risk Manager's controller's Pre-Market: tapped True        (probe_bandwidth.py; frozen True)
Sharpe Ratio Monitor: liquidity=6 max=5 / Systematic Alpha Engine: 7 max=5 / Quant Lab: 7 max=5
item 1: run_turn raised RuntimeError('boom')
item 2: Flash Order interceptor ids before stage 1 (live 1), after stage 1 (live 1)
item 4: FIN_SYSTEM interceptors in Game(mode='finance'): 7; after _table's extra registration: 7   (6 and the new damage prevention)
item 9: liquidity at each play decision after Lit-Market Decoy: [5, 4, 4, 4] (... the Flash Order costs 0)
item 12: Momentum Ignition: attackers declared 2, opponent lost 6, +2 to Tick Sniper 1 Market Maker 0
item 19: Flash Crash Bot (2/1, Alpha Strike) + Ticker Tape Derivative alone dealt 5
item 23: All-In Associate entered with 0 Liquidity: ... sick False, can attack this turn True
```

## Card errors step 1 surfaced

None. With every broad `except Exception: pass` gone, the Finance suite (627 passed, 3 xfailed) and the four bot games ran with no error, and the bot games were byte-identical to the base (`step1.json`).

## As built

- **The one price.** `FinanceTurnManager._price(player_id, obj)`: a Dark Pool Order costs 0 while `fin_free_dark_pool_<player>` is set (Lit-Market Decoy); else the printed cost, or the card's `dynamic_cost`; then the player's `cost_modifiers`; then the QUERY_COST reductions (`cost_query.get_effective_mana_cost`). Callers: `_play_cost` (a play, checked in order: card exists and in hand, `_order_refusal(top=None)`, Liquidity, Dark Pool consumer, `cast_prerequisite`) and `_response_cost` (in hand, an Order, not a Dark Pool Order, `_order_refusal(top=stack top)`, Liquidity). `_cast_response_to_stack` is deleted; `tests/test_finance_play_validation.py:73` reads `_response_cost`.
- **The Order timing** (`_order_refusal`), one example each:
  - a counter (`make_order(counters=...)`: Information Ratio Enforcer {Order, Strategy}, Regime Change Detection {Strategy}, Execution Glitch {Order}) played on your own turn: `"Nothing to counter"`; as a response to the wrong kind: `"Regime Change Detection counters a Strategy"`, `"Execution Glitch counters an Order"`;
  - the Order lock (`fin_orders_locked_<player>`, written by Spoofing Algo and OTC Behemoth with their name, a turn flag): `"Spoofing Algo stops your Orders until Market Close"`, `"OTC Behemoth stops your Orders until Market Close"`;
  - Pre-Market Raid (`make_order(opponents_trading_session_only=True)`) as a play, or a response outside the opponent's Trading Session: `"Pre-Market Raid is cast in the opponent's Trading Session"`.
- **`gain_liquidity_this_turn`** (`fina/rules.py`): adds N to the available Liquidity, no cap. Used by every FINA gain: Sharpe Ratio Monitor, Systematic Alpha Engine, Quant Lab, Payment for Order Flow, Fill-or-Kill Executor, the Arbitrage rule (`rules.arbitrage`), Flash Crash Bot, Tape Painter, Microwave Relay, Market Maker, Institutional Block Trader, Floor Captain Caro, Order Flow Analytics, Liquidity Event, Dark Liquidity Surge, Pairs Trader, Factor Model Analyst, Cross-Sectional Alpha Machine, Signal Processing Rig, Risk-Adjusted Return, Leveraged Buyout Specialist, Exposure Manager, Capital Call, Carry Trade, Covered Call; and by FINM (its own identical `_gain_liquidity` is gone). Liquidity Provision keeps its printed cap, inline.
- **`has_alpha_strike`** (`fina/rules.py`): printed (`make_trader` sets `_alpha_strike` when a sentence of the text is "Alpha Strike." or begins "Alpha Strike bonus is"), or an attached Derivative made with `grants_alpha_strike=True` (Ticker Tape Derivative), or `fin_alpha_strike_granted_<id>` this turn (`alpha_strike_granted_key`; Quote Stuffing Burst, Momentum Igniter, High-Speed Network). Asked by HFT Feed Colocation, Low-Latency Strike, Momentum Ignition's +2, Acceleration Protocol, Low-Latency Exchange, Spoof Bot Flotilla; Ticker Tape Derivative asks the printed half (`prints_alpha_strike`). A test over all FINA Traders checks the printed flag against the bonus each gets attacking alone.
- **One Alpha Strike bonus.** `rules.alpha_strike_bonus(obj, state, printed=3)` replaces `high_frequency._alpha_strike_bonus` and `dark_arbitrage._make_alpha_strike` / `_make_alpha_strike_plus4`: +printed alone; a +3 bonus is +4 while its controller has a Direct Market Access on the battlefield (`_raises_alpha_strike_bonus` on the card), read at the attack.
- **"Cannot attack" / "cannot block".** `get_legal_attackers` / `get_legal_blockers` leave out a Trader under `fin_cant_attack_<id>` / `fin_cant_block_<id>` (turn flags: Crossed Market, Cancel Order). The person's refusal reads "Tick Sniper cannot attack this turn" / "Order Router cannot block this turn".
- **Combat.** `_run_combat` adds Momentum Ignition's `fin_forced_attackers` to the declaration (bot or person), declares each named Trader once, and fights only the attackers whose `ATTACK_DECLARED` events `declare_attackers` returned; that list is `attackers_declared`. A tapped or sick Trader a bot names deals nothing, and one named twice deals once (PLAN §4.9 item 107).
- **The staging function.** `finance.stage_dark_pool_order(state, card_id)`: takes the card from its controller's hand, sets it face-down (EXILE, in no zone's list) in the slot, counts `fin_dp_played_<controller>`, and returns the `ZONE_CHANGE` (reason `dark_pool_pushed_out`) that takes the card it pushed out to its owner's graveyard. The play path emits it and clears Lit-Market Decoy's flag; Dark Pool Architect and Dark Flow Aggregator return it from their entry trigger.
- **A fired Order reaches the graveyard.** `_run_trading_session` notes the staged card before the phase start; after the start (the Dark Pool trigger fires) and the choice wait, `finance.retire_fired_dark_pool_order` emits a `ZONE_CHANGE` (reason `dark_pool_fired`) to its owner's graveyard unless the card staged itself again (Payment for Order Flow and Crossed Market on the opponent's session). The person's target choice is a closure in the choice, so it stays answerable.
- **Bandwidth Predator.** Its freeze is now its `effect_fn`. `_run_pre_market` skips a `frozen` permanent once and clears it.
- **Unblocked hits.** `_unblocked_hit_trigger(obj, effect, alone=...)` (high_frequency) listens for `LIFE_CHANGE` with reason `finance_combat_unblocked` and source this Trader: Front-Running Algo, Latency Arbitrageur (its extra 1 has reason `latency_arbitrageur`, so it does not trigger itself), Fill-or-Kill Executor, Co-Location Master Cycle. Covered Call's own listener reads the same event.
- **Entry sickness.** `_play_paid` no longer marks a played Trader sick after its entry (the zone handler marks it before the entry triggers), so an entry trigger that readies it holds (All-In, Colocation Server).
- **Damage prevention.** A new Finance system interceptor (`finance._register_damage_prevention`, a TRANSFORM on DAMAGE) sets the amount to 0 for a target under `fin_damage_prevented_<id>` (Efficient Frontier). `Game(mode="finance")` now registers 7 `FIN_SYSTEM` interceptors.

## The cards changed

Fire tests are in `tests/test_finance_card_fires.py` unless named; each test's docstring quotes the sentence it proves.

| Card (served copies) | Old text | New text | What it does now | Fire test |
|---|---|---|---|---|
| Front-Running Algo (HF 3) | unchanged | | draws on an unblocked hit | `test_front_running_algo_draws_on_an_unblocked_hit[unblocked/blocked]` |
| Latency Arbitrageur (HF 2) | unchanged | | alone and unblocked: 1 more | `test_latency_arbitrageur_deals_one_more_attacking_alone[...]` |
| Fill-or-Kill Executor (HF 2) | unchanged | | alone and unblocked: +2 Liquidity, uncapped | `test_fill_or_kill_executor_gains_two_liquidity_alone_and_unblocked[...]` |
| Bandwidth Predator (HF 2) | unchanged | | the Trader it damaged stays tapped one Pre-Market | `test_a_trader_bandwidth_predator_damaged_stays_tapped_through_one_pre_market` |
| Spoofing Algo (HF 3) | unchanged | | alone: the opponent's Orders refused until turn end | `test_finance_order_timing.py::test_spoofing_algo_stops_the_persons_response_until_market_close` (session) |
| Momentum Ignition (HF 2) | unchanged | | every able Trader attacks; +2/+0 only with Alpha Strike | `test_momentum_ignition_makes_every_able_trader_attack_and_pumps_only_alpha_strike` |
| HFT Feed Colocation (HF 2) | unchanged | | +1/+0 only with Alpha Strike | `test_hft_feed_colocation_boosts_only_traders_with_alpha_strike` |
| Low-Latency Strike (HF 2) | unchanged | | readies only Traders with Alpha Strike | `test_low_latency_strike_readies_only_traders_with_alpha_strike` |
| Ticker Tape Derivative (HF 2) | unchanged | | bonus only to a host that does not print Alpha Strike | `test_ticker_tape_derivative_does_not_double_alpha_strike`, `..._gives_a_trader_without_alpha_strike_its_bonus` |
| Direct Market Access (HF 1) | unchanged | | +4 bonus while in play | `test_direct_market_access_lasts_while_it_is_in_play` |
| Quote Stuffing Burst (HF 2) | unchanged | | its grant counts for "with Alpha Strike" | `test_quote_stuffing_burst_grants_alpha_strike_for_the_turn` |
| Rebalancing Halt (HF 2, Quant 2) | Target Trader cannot attack this turn. Draw a card. | Tap target Trader. Draw a card. | asks its target (every Trader); a bot taps the opponent's strongest untapped one | `test_rebalancing_halts_target_cannot_attack_that_turn` (session), `test_a_bots_rebalancing_halt_taps_the_opponents_strongest_untapped_trader` |
| Sharpe Ratio Monitor, Systematic Alpha Engine, Quant Lab (Quant 2 each) | unchanged | | Liquidity above the refilled maximum | `test_a_pre_market_liquidity_asset_gives_its_liquidity_after_the_refill[...]` |
| Information Ratio Enforcer (Quant 2), Regime Change Detection (Quant 1) | unchanged | | cast only against their kind on the stack | `test_finance_order_timing.py`: `test_information_ratio_enforcer_is_not_played_with_nothing_to_counter`, `..._counters_a_strategy_cast_at_it`, `test_regime_change_detection_is_refused_as_a_response_to_an_order`, `test_a_counter_refusal_names_the_kind_it_counters` |
| Liquidity Provision (Quant 2, FINX 2) | unchanged | | unchanged (keeps its cap) | — |
| Crossed Market (DA 2) | unchanged | | its target cannot attack or block | `test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Crossed Market]`, `test_crossed_markets_target_cannot_block_and_the_person_is_told_why` |
| Payment for Order Flow (DA 2) | unchanged | | +3 Liquidity | `test_dark_pool_order_effect_as_printed[Payment for Order Flow]` |
| Lit-Market Decoy (DA 2) | unchanged | | one Dark Pool Order free that turn | `test_finance_order_timing.py::test_lit_market_decoy_makes_one_dark_pool_order_free_that_turn` |
| OTC Behemoth (DA 1) | unchanged | | alone: the opponent's Orders refused this turn | `test_finance_order_timing.py::test_otc_behemoth_attacking_alone_stops_the_opponents_orders_this_turn` |
| Dark Pool Architect (DA 2) | unchanged | | the Order it pushes out goes to the graveyard | `test_dark_pool_architect_sends_the_order_it_pushes_out_to_its_owners_graveyard` |
| Every Dark Pool Order (12) | unchanged | | fired: to its owner's graveyard | `test_fired_dark_pool_order_goes_to_its_owners_graveyard` |
| Hidden Aggression (DA 2) | unchanged | | unchanged: fires on the opponent's session, a blocker's +2 (FIN-2's note) | existing `test_dark_pool_order_effect_as_printed[Hidden Aggression]` |
| All-In Analyst ... Chief (13 served) | All-In N. When this enters with no Liquidity remaining, it gets +N/+0 this turn. | All-In N. When this enters with no Liquidity remaining, it gets +N/+0 until Market Close and can attack this turn. | +N and attacks that turn | `test_all_in_trader_entering_with_no_liquidity_left_attacks_that_turn_with_its_bonus[...]` |
| Pairs Trader (Quant 2), Carry Trade (Der 1), Liquidity Event (DA 1) | unchanged | | their gain can pass the maximum | `test_pairs_trader_...`, `test_carry_trade_...`, `test_liquidity_event_...` |
| Arbitrage Traders (all) | unchanged | | the gain is uncapped and counts for Machine Learning Optimizer | `test_machine_learning_optimizer_draws_for_each_arbitrage_trigger_this_game` |
| Gamma Amplifier (3) | unchanged | | unchanged in play: its once-a-turn check read `current_turn`, which nothing wrote; it reads `state.turn_number` | census |
| Sub-Penny Intercept (none; a candidate list) | Target attacking Trader gets -2/-0 until end of Trading Session. | Target Trader gets -2/-0 until Market Close. | any opposing Trader | `test_sub_penny_intercept_shrinks_an_opposing_trader_until_market_close` |
| Efficient Frontier (none) | Prevent all damage to target Trader you control until end of Trading Session. | Prevent all damage to target Trader you control this turn. | prevents through the system interceptor | `test_efficient_frontier_prevents_all_damage_to_its_trader_this_turn` |
| Cancel Order (none) | unchanged | | `fin_cant_attack_<id>`, not a tap | `test_cancel_order_cast_in_response_keeps_a_trader_from_attacking` |
| Pre-Market Raid (none) | unchanged | | only as a response in the opponent's Trading Session | `test_pre_market_raid_is_cast_only_in_response_in_the_opponents_trading_session` |
| Execution Glitch (none) | unchanged | | counter kind marked | `test_execution_glitch_counters_an_order_cast_at_it` |
| Capital Structure Arb (none) | Place 3 Leverage counters on target Trader you control. It also gets Arbitrage 2 until Market Close. | Place 3 Leverage counters on target Trader you control. | 3 counters | `test_capital_structure_arb_places_three_leverage_counters` |
| Machine Learning Optimizer (none) | unchanged | | counts Arbitrage triggers this game | `test_machine_learning_optimizer_draws_for_each_arbitrage_trigger_this_game` |
| Dark Liquidity Surge (none) | unchanged | | `fin_dp_triggered_` survives turn end | `test_dark_liquidity_surge_counts_dark_pool_triggers_from_earlier_turns` |
| Rho Leverage Amplifier (none) | unchanged | | reads its host from `attached_to` | `test_rho_leverage_amplifier_grows_the_trader_it_is_attached_to` |
| Hedge Scenario Library, Restructure Distress Screen (none) | Draw a card. | When this enters, draw a card. | draws as it enters | `test_a_finm_draw_asset_draws_when_it_enters[...]` |
| Co-Location Master Cycle (none) | unchanged | | draws on an unblocked hit alone | `test_co_location_master_cycle_draws_when_it_hits_alone` |
| Covered Call (none) | unchanged | | gains on its host's unblocked hit | `test_covered_call_gains_one_when_its_trader_hits_unblocked` |
| Colocation Server (none) | unchanged | | attacks the turn it enters | `test_colocation_server_attacks_the_turn_it_enters` |
| Acceleration Protocol, Low-Latency Exchange, Spoof Bot Flotilla, Momentum Igniter (none) | unchanged | | "with Alpha Strike" through `has_alpha_strike` | `test_acceleration_protocol_...`, `test_low_latency_exchange_...`, `test_spoof_bot_flotilla_...`, `test_momentum_igniter_...` |
| Synthetic Long (none) | Leverage 3. At Market Close, you may pay 2 Capital Reserve per counter instead of 1 to keep all Leverage counters; if you do, this gets +1/+0 permanently. | Leverage 3. | Leverage 3 (the choice was never built; its +1/+0 read a key nothing wrote) | census |
| Risk Waterfall (none) | unchanged | | reads `state.turn_number` (was the unwritten `current_turn`) | census |
| Dark Flow Aggregator (none) | unchanged | | stages through the one function | (shared with Dark Pool Architect) |

Not changed, as the brief says: Capital Skimmer, High-Speed Network, Order Matching Engine, Backtesting Engine, Greeks Dashboard (FIN-7). The Draft-door decks: Rebalancing Halt's text changes in both (HF 2, Quant 2); All-In's in FINM Activist.

## The census

`tests/test_finance_turn_data_census.py` found at the head these 24 keys, each written and read: `fin_alpha_strike_granted_`, `fin_alpha_struck_alone_`, `fin_arb_triggers_`, `fin_cant_attack_`, `fin_cant_block_`, `fin_damage_prevented_`, `fin_dp_played_`, `fin_dp_triggered_`, `fin_dp_triggered_this_turn_`, `fin_forced_attackers`, `fin_free_dark_pool_`, `fin_orders_locked_`, `finance_dark_pool`, `finance_deriv_desk_`, `finance_structure_count_`, `finm_buyback_count_`, `finm_hedge_used_`, `gamma_amp_prevent_`, `gamma_scalper_once_`, `protective_put_used_`, `risk_waterfall_turn_`, `short_sell_bonus_counters_`, `short_sell_return_`, `tail_risk_hedger_used_`. Allow-list: empty. At the base it fails, naming `fin_arb_buff_` and the other unread flags. It found three beyond the brief's list: `current_turn` (read by Gamma Amplifier and Risk Waterfall, never written) and `synthetic_long_boost_` (read by Synthetic Long, never written); fixed above. `turn_data.pop(key)` counts as a read (Short Sell's bonus counters). The planted case: a fresh unread write, a counter read only by its own `+ 1`, and an unwritten read, each named (proof 4).

## The bot games (proof 5)

`record_fin.py` was not in the scratch folder (`hd/w3/FIN-4/` holds only notes), so I rebuilt it from FIN-3's description: each game in its own interpreter, `PYTHONHASHSEED=0`, `random.seed(seed)` and a seeded `uuid.uuid4` before `src` is imported, `state.rng_seed = seed`, every event, ids renumbered. Its event and turn counts differ from FIN-3's and FIN-4's because the seeding differs; base run 1 and base run 2 were byte-identical. From step 5 on it also records card names (`step5n.json` on), which the comparisons below do not read.

| Game | Seed | Events base / head | Turns base / head | Winner base / head |
|---|---:|---:|---:|---|
| FINA_high_frequency vs FINA_quant, medium | 20261213 | 549 / 472 | 25 / 21 | seat 1 / seat 1 |
| FINA_high_frequency vs FINA_quant, hard | 20261214 | 1149 / 409 | 71 / 22 | seat 2 / seat 2 |
| FINA_derivatives vs FINA_dark_arbitrage, medium | 20261215 | 445 / 474 | 19 / 19 | seat 1 / seat 1 |
| FINM_risk_hedge vs FINX_voltron_premium, medium | 20261216 | 498 / 498 | 21 / 21 | identical |

Each step's first difference (`game_diff.py`, each step's file against the previous step's):

| Step | Game | First different event | Cause |
|---|---|---|---|
| 1, 2, 3 | all | none | byte-identical to the base |
| 4 | HF v Quant medium | event 183, turn 11: `TAP` before the `DRAW` | the HF bot's Rebalancing Halt now taps its pick (Quant's Statistical Arb Clerk) |
| 5 | Der v DA medium | event 66, turn 5: `ZONE_CHANGE ... reason dark_pool_fired` | the fired Block Trade Sweep goes to its owner's graveyard; from event 261 (turn 12) Payment for Order Flow's 3 Liquidity lets the DA bot play Dark Flow Engine, then OTC Behemoth |
| 6 | HF v Quant medium | event 74, turn 5: Direct Market Access has no entry trigger | its flag and entry trigger are gone; on turn 11 Latency Arbitrageur alone gets +4, not +3 (DMA still in play) |
| 7 | HF v Quant medium | event 192, turn 11: a triggered ability after Latency Arbitrageur's hit | its 1 more damage |
| 7 | HF v Quant hard | event 273, turn 16: `UNTAP` of another Trader first | a Correlation Trader Bandwidth Predator damaged stays tapped at Quant's Pre-Market; the game ends turn 22, not 71 |
| 8, 9, 11, 12 | all | none | |

## The recording (Finance, 162 snapshots at the base and the head)

`python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json` after each step from 3; `rec_group.py` groups every differing path, `rec_diff.py` finds the first.

| Step | Difference | Cause |
|---|---|---|
| 3 | none | the recorded game casts no counter, lock or Decoy |
| 4 | from snapshot 71, the bot's hand text of Rebalancing Halt | its new text |
| 4 | from snapshot 108 (point 54), the game: the bot's Capital 30 → 18, two of the person's Traders tapped | the recorded person's Momentum Ignition now makes its Traders attack |
| 5 | from snapshot 54 (point 27): the person's graveyard holds the fired Dark Pool Flash Order | a fired Order goes to its owner's graveyard |
| 5 | from snapshot 70 (point 35): the bot's (Quant's) Liquidity 1 → 3 at its turn, and the game from there | Quant Lab / Systematic Alpha Engine give their Liquidity after the refill (the brief's guess) |
| 6 | none | |
| 7 | from snapshot 108: the person's hand 0 → 2, library 28 → 26 | its two Front-Running Algos draw on their unblocked hits |
| 8, 9, 11, 12 | none | |

Base to head: 162 / 162 snapshots, 297 grouped path kinds differ, first at snapshot 54. `test_client_state_matches_recording[finance]` is changed on purpose; I did not run `--write` (the brief).

## Proofs

Run from the worktree root with `PYTHONPATH=.`; outputs in the scratch folder.

**1. Each regression test fails at the base and passes at the head.** Everything committed; `git diff 360f486bf..HEAD -- src/engine src/cards/finance | git apply -R`; the tests; `git checkout -- src/engine src/cards/finance`; `git status --short` empty before and after. The ids are in `proof1_ids.txt`: the four new files but `test_finance_rules.py`, and every rewritten id.

```
base: 59 failed, 40 passed in 62.56s        (proof1_base.txt; the 3 gain tests, added later: 3 failed, proof1_base_gains.txt)
head: 102 passed in 2.15s                   (proof1_head.txt)
tests/test_finance_rules.py at the base: ModuleNotFoundError: No module named 'src.cards.finance.fina.rules' (it tests the new helpers)
```

The first failure line of each regression test at the base (`proof1_base_reasons.txt`, 62 lines), for example:

```
test_an_order_whose_resolve_raises_reaches_the_caller_of_run_turn :: Failed: DID NOT RAISE <class 'RuntimeError'>
test_a_bot_attacker_that_cannot_attack_or_is_named_twice_deals_its_damage_at_most_once :: assert ['f27c4274', 'f27c4274'] == ['f27c4274']
test_rebalancing_halts_target_cannot_attack_that_turn :: timed out waiting until the human was asked for Halt's target
test_a_response_costs_what_a_play_costs_with_a_cost_reduction :: assert 0 == 1
test_ticker_tape_derivative_does_not_double_alpha_strike :: assert (30 - 22) == 5
test_direct_market_access_lasts_while_it_is_in_play :: assert (30 - 26) == 5
test_front_running_algo_draws_on_an_unblocked_hit[unblocked] :: assert 1 == ((0 + 1) + 1)
test_a_trader_bandwidth_predator_damaged_stays_tapped_through_one_pre_market :: assert False
test_spoofing_algo_stops_the_persons_response_until_market_close :: assert (True, '') == (False, 'Spoo...Market Close')
test_dark_pool_order_effect_as_printed[Payment for Order Flow] :: assert 6 == (6 + 3)
test_fired_dark_pool_order_goes_to_its_owners_graveyard :: assert 'e9e35975' in []
test_every_finance_turn_data_key_written_is_read_and_read_is_written :: assert ['fin_arb_buf...ency.py:220)'] == []
```

The 40 that pass at the base are guards: the blocked / "with another" cases of the unblocked-hit tests, Ticker Tape on a Trader without Alpha Strike, Spoof Bot Flotilla, Execution Glitch, Information Ratio Enforcer against a Strategy, the Sub-Penny no-target case, the spice AI paths, and the unchanged Dark Pool and targeted-card cases (`proof1_base_passed.txt`).

**2. A fire test per card changed.** The table "The cards changed" names one for each; all pass at the head (`proof6_head.txt`).

**3. FIN-2's three strict xfails pass and lose their marks.**
```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance_dark_pool_orders.py -rxX
head:  28 passed in 0.33s
base (hd-bots, 360f486bf): 25 passed, 3 xfailed  — XFAIL [Crossed Market], [Payment for Order Flow], test_fired_dark_pool_order_goes_to_its_owners_graveyard
```

**4. The census.** `tests/test_finance_turn_data_census.py`: `2 passed` (with the puzzles: `169 passed in 4.29s`); its planted case asserts the census names the planted keys. At the base both fail (proof 1).

**5. The bot games.** Above: base runs 1 and 2 byte-identical; steps 1 to 3 byte-identical; each later difference named.

**6. The Finance suite and its neighbours** (step 0's command):
```
base (360f486bf): 626 passed, 3 xfailed in 44.95s     (step0_base_pytest.txt)
head (046a9d2e4): 1 failed, 755 passed in 42.50s      (proof6_head.txt)
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]
```
756 = 629 + 128 new ids + 4 replacements − 5 removed. The one failure is the recording, changed on purpose. Run here on this machine, `tests/server/test_client_state_snapshots.py`: base checkout `14 passed in 29.01s`; head `1 failed, 13 passed` (the finance recording only). `tests/test_build_yard.py` was not run: nothing it reads changed.

**7. The puzzles.** `tests/ai/finance/test_puzzles.py`: `167 passed`. No position moved. Information Ratio Enforcer leaves `legal_now`'s main plays in `finance-deploy-blockers-at-six` (`proof7_ire_head.txt`: `IRE among plays: False`; at the base, `True`). The loader's `declare_attackers` now records the attackers the combat manager took (as `_run_combat`); no position's answer moved.

**8. Deletions have no caller** (`proof8.txt`):
```
$ git grep -n "_cast_response_to_stack\|_wire_system_interceptors\|fin_alpha_strike_upgrade_\|discount_key" HEAD -- .claude .codex scripts prompts src frontend/src tests
exit=1
$ git grep -n -A1 "except Exception:" -- src/engine/finance_turn.py
src/engine/finance_turn.py:1536:            except Exception:
src/engine/finance_turn.py-1537-                pass
```
The second is `_is_game_over`'s. The renamed and removed keys and helpers (`fin_orders_suppressed_`, `fin_order_locked_`, `fin_arb_buff_`, `fin_deriv_host_`, `synthetic_long_boost_`, `_make_alpha_strike_plus4`) are also gone from those folders (`git grep` exit 1).

**9. Lint.** Step 0's `ruff check --select F`: base `Found 7 errors` (five F401 in `fina/__init__.py`, F841 at `derivatives.py:1510`, F401 at `finance.py:16`); head `Found 5 errors`, the five F401 in `fina/__init__.py` only. No new finding; F841 is gone.

**10. `ci_quick`.** `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 finance`: `729 passed in 14.03s`, `ci_quick: finance passed.`, exit 0 (`proof10_ci_quick.txt`). Its Finance set does not include the recording test.

**11. The server imports.** `python3 -c "import src.server.main"`: exit 0.

**12. suite_diff.**

At `046a9d2e4ff4d8985299facd47610866ed7efcc3`, made by `hd/remote_suite.sh` on the suite box (`after.xml`, `after_direct.txt`, `after.pytest.log`), against the coordinator's `hd/base4` files:

```
$ python3 .../base4/suite_diff.py .../base4/base.xml .../FIN-6/after.xml --deleted --direct .../base4/base_direct.txt .../FIN-6/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
MISSING  tests.test_finance_card_bugs::test_bug17_rebalancing_halt_undeclares_attacker (was passed)
MISSING  tests.test_finance_card_bugs::test_bug4_dma_etb_sets_upgrade_flag (was passed)
CHANGED  tests.test_finance_dark_pool_orders::test_dark_pool_order_effect_as_printed[Crossed Market]: skipped -> passed
CHANGED  tests.test_finance_dark_pool_orders::test_dark_pool_order_effect_as_printed[Payment for Order Flow]: skipped -> passed
CHANGED  tests.test_finance_dark_pool_orders::test_fired_dark_pool_order_goes_to_its_owners_graveyard: skipped -> passed
MISSING  tests.test_finance_hf_pending_choice::test_sub_penny_intercept_no_attackers_short_circuits (was passed)
MISSING  tests.test_finance_human_prompts::test_a_targeted_card_takes_the_target_sent_with_it[Pre-Market Raid] (was passed)
MISSING  tests.test_finance_interceptors::test_direct_market_access_registers_alpha_query_static (was passed)
CHANGED  tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure
16243 base ids, 16370 after, 142 differences
NEW ... (132 ids, 132 passed)
```

- pytest at the head: `255 failed, 15740 passed, 216 skipped, 159 xfailed, 50 warnings in 901.42s (0:15:01)`; at the base: `253 failed, 15612 passed, 216 skipped, 162 xfailed`.
- The 17 direct-run files exit as at the base.
- `tests.test_scp_actions::test_fork_is_independent_and_cheap` (passed -> failure) is a timing bound on the box (`assert times[8] <= 15`: 16.99 ms in my first run at `ef965b28c`, 17.07 ms at the head). It passes twice at the base and twice at the head here (below), this unit touches no SCP code, and the same assertion failed on the box in eight other wave-4 units' after-runs (DEP-6, FIN-5, MC-4, MTG-18, MTG-6b, PKM-4, PLAY-1, YGO-4: their `after.pytest.log`). It is listed as a box-load timing difference and does not count.
- Every other difference: a new id of mine (132, all passed); an id I removed or replaced (the five MISSING, named under "Tests added, deleted"); FIN-2's three strict xfails, now passing (`skipped -> passed`: the suite's XML records an xfail as skipped); the recording, changed on purpose.
- Reruns, twice at the base checkout and twice at the head, here:

```
tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]
  base run 1: 1 passed in 5.53s
  base run 2: 1 passed in 5.51s
  head run 1: 1 failed in 5.49s
  head run 2: 1 failed in 5.42s
tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Crossed Market]
  base run 1: 1 xfailed in 0.39s
  base run 2: 1 xfailed in 0.37s
  head run 1: 1 passed in 0.28s
  head run 2: 1 passed in 0.27s
tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Payment for Order Flow]
  base run 1: 1 xfailed in 0.36s
  base run 2: 1 xfailed in 0.35s
  head run 1: 1 passed in 0.28s
  head run 2: 1 passed in 0.29s
tests/test_finance_dark_pool_orders.py::test_fired_dark_pool_order_goes_to_its_owners_graveyard
  base run 1: 1 xfailed in 0.39s
  base run 2: 1 xfailed in 0.40s
  head run 1: 1 passed in 0.30s
  head run 2: 1 passed in 0.29s
tests/test_scp_actions.py::test_fork_is_independent_and_cheap
  base run 1: 1 passed in 0.60s
  base run 2: 1 passed in 0.60s
  head run 1: 1 passed in 0.62s
  head run 2: 1 passed in 0.61s
```

## Tests added, deleted, changed in outcome

- **Added:** `tests/test_finance_card_fires.py` (46 ids), `tests/test_finance_order_timing.py` (8), `tests/test_finance_rules.py` (72: 69 FINA Traders and 3), `tests/test_finance_turn_data_census.py` (2); in `test_finance_card_bugs.py` `test_bug4_dma_bonus_is_four_with_two_in_play_and_none_for_the_opponent` and `test_bug17_rebalancing_halt_taps_its_target_and_draws`; `test_finance_interceptors.py::test_direct_market_access_makes_a_lone_attackers_bonus_four`; `test_finance_hf_pending_choice.py::test_sub_penny_intercept_no_opposing_traders_short_circuits`.
- **Deleted or replaced** (each pinned a break or a deleted name): `test_finance_card_bugs.py::test_bug4_dma_etb_sets_upgrade_flag` (the deleted flag), `::test_bug17_rebalancing_halt_undeclares_attacker` (the deleted scrub), `test_finance_interceptors.py::test_direct_market_access_registers_alpha_query_static` (DMA has no interceptor now), `test_finance_hf_pending_choice.py::test_sub_penny_intercept_no_attackers_short_circuits` (attacking is no longer the filter), `test_finance_human_prompts.py::test_a_targeted_card_takes_the_target_sent_with_it[Pre-Market Raid]` (it cannot be played that way now; its own test covers it). No test file was deleted.
- **Rewritten to the printed behavior, same id:** `test_finance_card_bugs.py::test_bug4_dma_upgrades_alpha_bonus_to_plus4`, `::test_bug29_pfof_fires_on_controller_ts` and `::TestDPTimingAndCardBugs::test_bug29_pfof_fires_on_controller_ts` (+3, not +1), `::test_bug18_alpha_plus4_no_solo_buff_in_multi_attack` (places Off-Exchange Finisher); `test_finance_interceptors.py::test_spoofing_algo_alpha_strike_solo`, `::test_otc_behemoth_attack_alone_locks_opponents_orders` (assert the refusal, not a key); `test_finance_hf_pending_choice.py::test_sub_penny_intercept_human_path_emits_target_choice`, `::test_cancel_order_ai_resolves_inline`; `test_finance_human_prompts.py::test_a_targeted_card_takes_the_target_sent_with_it[Cancel Order]`; `test_finance_spice_cards.py::test_phase4_migration_ai_paths_resolve_inline` (no `fin_arb_buff_`); `test_finance_play_validation.py::test_finance_response_play_requires_actor_hand_card` (reads `_response_cost`).
- **Outcome changed:** `test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Crossed Market]`, `[Payment for Order Flow]` and `::test_fired_dark_pool_order_goes_to_its_owners_graveyard`: xfailed → passed (marks removed). `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: passed → failed, changed on purpose (above); the wave's integration re-records it.
- No test in a file I do not own flips other than the recording.

## Design calls

- **"This turn" Liquidity may pass the maximum.** Every FINA gain and FINM's go through `gain_liquidity_this_turn`; the next refill ends it. Only Liquidity Provision, whose text says "(Cannot exceed your Liquidity maximum.)", keeps a cap. A gain that never exceeded what the card cost (Flash Crash Bot's 1 at {1}) plays the same.
- **Rebalancing Halt** keeps its tap and reads "Tap target Trader. Draw a card." (the default; both decks were tuned with the tap).
- **All-In** reads "... it gets +N/+0 until Market Close and can attack this turn." (the default).
- **Direct Market Access** turns a +3 bonus into +4 ("instead of"); a Trader whose own bonus is +4 (Nanosecond Assassin, Off-Exchange Finisher) stays +4 with it, where the flag made it 5. No served deck holds DMA beside either.
- **Off-Exchange Finisher has Alpha Strike** by its sentence "Alpha Strike bonus is +4/+0 for this Trader." (it attacks with the bonus; the behavior test agrees).
- **Unserved cards:** Sub-Penny Intercept retexted; Efficient Frontier fixed with a system interceptor and retexted "this turn" (a turn flag; "until end of Trading Session" had no reader); Cancel Order fixed (`fin_cant_attack_`); Pre-Market Raid fixed (its timing); Capital Structure Arb retexted; Machine Learning Optimizer, `fin_dp_triggered_`, Rho Leverage Amplifier, the two FINM draw Assets, Co-Location Master Cycle, Covered Call, Colocation Server, Acceleration Protocol, Low-Latency Exchange, Spoof Bot Flotilla, Momentum Igniter fixed by a rule a served card needs, or one line; Synthetic Long retexted "Leverage 3." (found by the census). None cut.
- **Hidden Aggression** kept as it is (FIN-2's note).
- **The census follows a key** through a local name and a one-line key function (`alpha_strike_granted_key`); a `startswith` counts only on a loop variable over `turn_data`.
- **The fired Order's move** happens after the choice wait at the Trading Session's start, as the brief proposes; a re-staging Order is recognised by being in the slot again.

## Not done, and why

- Step 10 (activated abilities) is FIN-7's, as the brief says.
- The attack-alone bonus for a Trader with only granted Alpha Strike is not built (the brief).
- `record_fin.py` is rebuilt, not FIN-3's original (missing from the scratch folder); its numbers are its own.
- `tests/test_build_yard.py`: not run; this unit touches no file it reads.

## Breaks for other units

- **FIN-7:** §4.9 item 107 is settled here (`_run_combat` fights each accepted attacker once); its row loses it.
- **FIN-8:** the person's ability button and the server field it needs (the board sends `ability_id`, the server reads `ability_index`).
- **FIN-7:** Dark Pool Architect's (and Dark Flow Aggregator's) "you may" is not asked of a person; legal actions can offer it.
- **FIN-7:** Information Ratio Enforcer's "unless its controller pays {2}" pays for the person without asking (`quant.py`, `_information_ratio_enforcer_resolve`).
- **FIN-12:** the attack bonus for a granted Alpha Strike is not built (no served deck gives one to a Trader that lacks it).
- **FIN-12 (tuning data):** Ticker Tape Derivative does nothing in the High Frequency deck, where every Trader prints Alpha Strike. Payment for Order Flow gives 3 (the "cyc3" cut to 1 is gone); start-of-Pre-Market gains now count.
- **FIN-10:** the legacy bot reads `fin_dma_entered_`, which nothing writes (`src/ai/finance_adapter.py:505`); the census does not scan the bot.
- **Whoever next edits `finance_combat.declare_attackers`:** its comment names `_count_attacking_traders()`, now `rules.count_attacking_traders` (not in my two methods).
- **Wave integration:** re-record `test_client_state_matches_recording[finance]` (differences above).
- **T4 (one suite verdict) / the SCP track:** `tests/test_scp_actions.py::test_fork_is_independent_and_cheap`'s 15 ms bound fails on the loaded suite box (about 17 ms) in nine units' after-runs, this one included; it passes here.
