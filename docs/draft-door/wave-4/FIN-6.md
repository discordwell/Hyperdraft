# FIN-6: Finance cards do what they print: unread flags read, the Order timing, one cost rule, and card errors seen

Wave 4. Needs FIN-4 (merged on `hd-bots` at `aeefe21f6`). Runs beside FIN-5 (∥, disjoint files: FIN-5 owns the Finance client, `src/server/modes/finance.py` and `tests/test_finance_board_fields.py`). Later units that build on it: FIN-7 (wave 5: `legal_actions` and `apply` over this unit's cost rule and Order timing, and the activation path moved there), FIN-9 (the bot), FIN-11 (the wiki's card behavior tests), FIN-12 (decks retuned on the cards as they now work). Plan: `docs/draft-door/PLAN.md` §4.7 Finance row FIN-6; §3.6 (the Finance design call); §4.9 items 97 to 106, 110 and 112 (and 107, see "Scope"); §4.10 items 96, 97 and 98; §5, the row "Finance's open doubts". Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`). Checked by the wave-4 checker (2026-12-13), who moved the first draft's step 10 (activated abilities: the engine path and the five cards) to FIN-7 in wave 5 (PLAN §4.7, §4.11): it is kept at the end of this brief for FIN-7's writer. Do not build it.

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. In Finance many cards do other than they print, and the turn manager hides any card that raises behind a broad `except Exception: pass`. The Draft door seats the person with High Frequency against the bot's Quant, and in those two decks alone: Front-Running Algo never draws, Latency Arbitrageur never adds its 1, Fill-or-Kill Executor never gains Liquidity, Spoofing Algo never stops an Order, Momentum Ignition never forces an attack, Bandwidth Predator's victim untaps, Direct Market Access works for one turn, Ticker Tape Derivative doubles the Alpha Strike bonus, HFT Feed Colocation and Low-Latency Strike reach every Trader, Rebalancing Halt asks no target; and on the bot's side Sharpe Ratio Monitor, Systematic Alpha Engine and Quant Lab add no Liquidity, its counters can be spent with nothing to counter, and a response skips the cost reductions a play gets. This unit makes those cards, and the rest the plan names, do what they print, through one cost rule, one Order timing and one legality rule for "cannot attack or block", and lets every card error be seen.

**What a player sees when it is done** (each line a card in a served deck; the decks are in "The cards in scope"):

- High Frequency: Front-Running Algo draws on an unblocked hit; Latency Arbitrageur alone and unblocked deals 1 more; Fill-or-Kill Executor alone and unblocked gains 2 Liquidity; a Trader Bandwidth Predator damaged stays tapped through its next Pre-Market; Spoofing Algo attacking alone stops the opponent's Orders until Market Close; Momentum Ignition makes every able Trader attack and gives +2/+0 only to Traders with Alpha Strike; HFT Feed Colocation and Low-Latency Strike reach only Traders with Alpha Strike; Ticker Tape Derivative never doubles a bonus (Flash Crash Bot with it attacks alone as 5/1, not 8/1); Direct Market Access's +4 lasts while it is in play; Rebalancing Halt asks which Trader.
- Quant (the bot): Sharpe Ratio Monitor, Systematic Alpha Engine and Quant Lab give their Liquidity; Information Ratio Enforcer and Regime Change Detection are cast only against something to counter; a response costs what a play costs, reductions included.
- Dark Arbitrage: Crossed Market's target cannot attack or block; Payment for Order Flow gives 3 Liquidity; Lit-Market Decoy lets one Dark Pool Order be staged free; OTC Behemoth attacking alone stops Orders; a Dark Pool Order that fired, or was pushed out of the slot, is in its owner's graveyard.
- FINM Activist: an All-In Trader's bonus can be used (today it pumps a Trader that cannot attack, "this turn").
- A card that raises an error is seen at once, in a test or a game, instead of resolving as if it did nothing.

**What a caller sees:**

- One function prices a card for a play and for a response (`_play_cost` and `_response_cost` share it).
- `has_alpha_strike(obj, state)` answers "with Alpha Strike" for every card that asks it.
- `get_legal_attackers` and `get_legal_blockers` read "cannot attack" and "cannot block" this turn, so the person's refusal, the bot's declaration, the puzzle loader and FIN-7's legal actions all follow one rule; `_run_combat` fights only the attackers the combat manager took.
- One function stages a Dark Pool Order (the play path and Dark Pool Architect).

**Nothing else changes.** The request shapes, the server, the client, `run_turn` and FIN-4's answer contract and choice wait.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §2.1 (the proof rule) and §2.2 row 6 (a card whose effect is empty is fixed or cut);
  - §3.1, the Finance row; §3.6, the Finance design call (the Order timing);
  - §4.2: "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files";
  - §4.3, the rows for `interceptor_helpers.py` (MTG-18), `pipeline/**` (MTG-19 owns `handlers/zone.py`), `activated.py` (no owner this wave: read it, do not edit it), `pending_choice_helpers.py`, `game.py` (HS-6), `types.py` (no unit);
  - §4.7, Finance rows FIN-4 to FIN-12;
  - §4.9 items 97 to 112; §4.10 items 94 to 100;
  - §5, "Finance's open doubts".
- `docs/draft-door/games/finance.md`: §1 items 2, 4 and 5 (lines 13-23); §2 "Structural facts" (lines 44-51, the Order timing at line 50) and FINM (lines 74-80, All-In at line 79); §5 item 3 (lines 222-226) and the closing list of unread flags (lines 252-263); §6 breaks 5, 6 and 8 (lines 296-305); §7 units 5 to 8 (lines 323-326); "Doubts" (lines 339-348).
- `docs/draft-door/games/finance.play.md`: break 7 (lines 102-110); "Where a card went or why nothing happened" (lines 146-149).
- Reports:
  - `wave-3/reports/FIN-4.md` whole: `_play_cost` and `_response_cost`, the answer contract (lines 70-79), the choice wait (lines 81-94), `_answer_sent_target`, "Breaks met" (lines 261-270);
  - `wave-2/reports/FIN-2.md`: "Each Dark Pool Order at the head" (lines 191-210), "Breaks for other units" (lines 245-257);
  - `wave-2/reports/FIN-3.md`: "Breaks met" (lines 245-254) and proof 1's event-log recorder;
  - `wave-2/reports/PUZ-fin.md`: "Positions the brief proposed" (lines 191-209) and "Breaks met" (lines 211-218);
  - `wave-2/reports/ENG-ZONE.md` line 228;
  - `wave-3/reports/INTEGRATION.md`: "FIN-6" and "FIN-7" (lines 250-258) and the finance row of the recordings table (line 563).
- The code:
  - `src/engine/finance_turn.py` whole (1,890 lines);
  - `src/engine/finance.py:41-200` and `:499-633`;
  - `src/engine/finance_combat.py:107-227` and `:326-448`;
  - `src/engine/activated.py:57-170` (`ActivatedAbility`) and `:369-472` (`register_activated_ability`; read only);
  - `src/engine/pending_choice_helpers.py:221-272` (`create_choice_and_resolve`; read only);
  - the four FINA card files and `src/cards/finance/fina/factories.py`; `src/cards/finance/finm/cards.py:90-130`, `:285-330`, `:420-560`;
  - `tests/test_finance_dark_pool_orders.py` (its `_table` is the model for a fire test through `run_turn`), `tests/test_finance_human_prompts.py` (the model for a person's session test), `tests/ai/finance/puzzle_setup.py:380-470`.

## Files you own

- `src/engine/finance_turn.py`
- `src/engine/finance.py`
- `src/engine/finance_combat.py`: `get_legal_attackers` and `get_legal_blockers` only (step 4)
- `src/cards/finance/**`
- `tests/test_finance_*.py`, every one but `tests/test_finance_board_fields.py`, which is FIN-5's new file: do not create a file of that name. New test files are named `tests/test_finance_*.py` so `tests/conftest.py` gives them to Finance (suggested: `tests/test_finance_card_fires.py`, `tests/test_finance_order_timing.py`, `tests/test_finance_turn_data_census.py`).
- `tests/ai/finance/puzzles.yaml` and `tests/ai/finance/puzzle_setup.py`: only where a step moves a position's answer or what the loader builds (PLAN §4.2, "Puzzle files move with the change")
- Your report: `docs/draft-door/wave-4/reports/FIN-6.md`

## Scope against the plan's row

- **`src/engine/finance_combat.py` is not in the row.** "Cannot attack" (Crossed Market, Cancel Order) and "cannot block" (Crossed Market) must be read where legality is decided, and `get_legal_attackers` and `get_legal_blockers` decide it for the person (`finance_turn.py:673-700`), the bot (`finance_combat.py:188`), the puzzle loader (`puzzle_setup.py:404`, `:413`) and FIN-7's legal actions. No other wave-4 unit names the file. Only the two methods change.
- **`tests/ai/finance/{puzzles.yaml,puzzle_setup.py}`** are the Finance track's files (§4.2) and change only if a position moves.
- **§4.9 item 107 (a bot attacker named twice deals its damage twice) is FIN-7's in the plan.** Step 4 needs `_run_combat` to fight only the attackers `declare_attackers` took, or a Trader that cannot attack this turn still deals damage when a bot names it (`_run_combat` hands the bot's list to `resolve_combat_damage`, `finance_turn.py:489-492`, which checks only that the attacker is on the battlefield, `finance_combat.py:366-369`). Taking the accepted ids once each also settles item 107. Report it so FIN-7's row loses it.
- **Cards found while writing this brief.** The row names the cards wave 2 and 3 found. Reading the two Draft-door decks for this brief found three more classes with the same causes, in served cards: player-damage triggers listening for an event combat never sends (Fill-or-Kill Executor beside the named Front-Running Algo; Latency Arbitrageur is in the play note), "gain N Liquidity this turn" capped at the maximum just refilled (Sharpe Ratio Monitor, Systematic Alpha Engine and Quant Lab beside the named Payment for Order Flow), and Bandwidth Predator's `frozen` that no Finance untap reads. Each is fixed by the same change as the named card, so it is in scope. Each was probed at the base (open items).
- **Cards no served deck holds.** No served deck holds the five activated-ability cards, the four tricks of §3.6, or the cards of the unread flags `fin_arb_buff_`, `fin_arb_triggers_`, `fin_deriv_host_` and the wiped `fin_dp_triggered_` (checked against all 11 `FINANCE_DECKS`; the full list is in "The cards in scope"). The row still names them (§7.6, §7.8, §3.6). They come last (step 9), under one rule: fix one when its fix is a rule or reader a served card also needs, or one line; otherwise retext it to what its code does; cut only when neither works, and never cut a card a deck list names (Sub-Penny Intercept is in the candidate list `build_hybrid_aggro_deck`, `fina/decks.py:322`).
- **Activated abilities move to FIN-7 (wave 5).** The brief writer asked whether to split this unit (about twice FIN-4's size) and whether the five activated-ability cards, which no served deck holds and no route plays, get the engine path or are cut. The wave-4 checker decided: they get the engine path, built by FIN-7, which writes `apply` and the legal actions that list activations. This unit leaves `FIN_ACTIVATE_ABILITY` in `_NOT_NOW`, and leaves the five cards' code as it is. The person's button stays FIN-8's (wave 5); FIN-9's bot uses the actions.
- **Rebalancing Halt** (decided by the wave-4 checker): the default stands. It keeps the tap its code does and both decks were tuned with, retexted "Tap target Trader. Draw a card." The text change in both Draft-door decks goes in the report.

## Do not touch

- `src/server/**` (FIN-5 owns `modes/finance.py` this wave; MTG-7 owns `session.py`), every `frontend/**` file (FIN-5), `tests/test_finance_board_fields.py` (FIN-5).
- `src/ai/finance_adapter.py` (FIN-7 edits its `rng` line in wave 5; FIN-10 deletes it). A bot's play changes only through the cards and the engine rules.
- `src/cards/interceptor_helpers.py` (MTG-18), `src/engine/activated.py`, `src/engine/pending_choice_helpers.py`, `src/engine/pipeline/**` (MTG-19 owns `handlers/zone.py`, whose `_handle_untap` does not read `frozen`: Bandwidth Predator is fixed in Finance's own untap), `src/engine/types.py` (add no event type), `src/engine/game.py` (HS-6), `src/engine/queries.py`, `src/engine/cost_query.py`, `src/engine/finance_stack.py`.
- `scripts/play/finance_*.py`, `prompts/ultra_ai/finance.md`, `tests/test_fina.py`.
- `tests/server/**`, `tests/fixtures/**`, `tests/server/snapshot_recorder.py` (T4): never commit a recording.

## The cards in scope

Served copies over the 11 `FINANCE_DECKS`, counted at `aeefe21f6` (`fin6_cards.txt` in the run's scratch folder, under `hd/w4/_plan/fin/`, holds the full rows):

| Card | Deck (copies) | Printed | Code at `aeefe21f6` |
|---|---|---|---|
| Front-Running Algo | HF (3) | "When this deals unblocked damage to Capital Reserve, draw a card." | `high_frequency.py:239-282`: listens for `DAMAGE` with `target_player` (`:244-250`) |
| Latency Arbitrageur | HF (2) | "When this attacks alone and deals unblocked damage, it deals 1 additional damage." | `:350-390`, same listener (`:355-358`) |
| Fill-or-Kill Executor | HF (2) | "When this attacks alone and is not blocked, gain 2 Liquidity this turn." | `:495-525`, same listener (`:499-502`), "alone" unchecked, the gain capped |
| Bandwidth Predator | HF (2) | "When this deals damage to a Trader, that Trader does not untap next Pre-Market." | `:564-597` sets `state.frozen`; `finance_turn.py:342-357` untaps every tapped permanent |
| Spoofing Algo | HF (3) | "When this attacks alone, opponent cannot play Orders until Market Close." | `:211-222` writes `fin_orders_suppressed_<pid>`; nothing reads it |
| Momentum Ignition | HF (2) | "Each of your Traders attacks this turn if able. Traders with Alpha Strike get +2/+0 until Market Close." | `:1529-1557` writes `fin_forced_attackers` (unread) and pumps every untapped Trader |
| HFT Feed Colocation | HF (2) | "Static: your Traders with Alpha Strike get +1/+0." | `:1787-1820`, filter checks no Alpha Strike (`:1789-1796`) |
| Low-Latency Strike | HF (2) | "Each of your Traders with Alpha Strike may attack this turn even if they have summoning sickness." | `:1503-1514` readies every Trader |
| Ticker Tape Derivative | HF (2) | "Attach to a Trader: it gains Alpha Strike." | `:2051-2093`; its no-double guard reads `characteristics.text`, which does not exist (`:2069-2077`) |
| Direct Market Access | HF (1) | "Static: your Alpha Strike bonus is +4/+0 instead of +3/+0." | `:1888-1916` sets `fin_alpha_strike_upgrade_<pid>` at entry; `_emit_turn_end` wipes it (`finance_turn.py:1811-1828`) |
| Quote Stuffing Burst | HF (2) | "Target Trader you control gets +3/+0 and Alpha Strike until Market Close." | `:1179-1240`; the grant writes `fin_alpha_strike_granted_<id>` (`:1217`), read only by Acceleration Protocol |
| Rebalancing Halt | HF (2), Quant (2) | "Target Trader cannot attack this turn. Draw a card." | `quant.py:837-899`: reads a sent target only, asks none, taps the target and scrubs the turn manager's declared attackers |
| Sharpe Ratio Monitor, Systematic Alpha Engine, Quant Lab | Quant (2 each) | "At the start of your Pre-Market, if you control more Traders than your opponent, gain N Liquidity this turn." | `quant.py:91-99` caps the gain at the maximum, which the refill reached just before (`finance_turn.py:291-295`) |
| Information Ratio Enforcer, Regime Change Detection | Quant (2, 1) | "Counter target Order or Strategy unless its controller pays {2}." / "Counter target Strategy." | `quant.py:807-831`, `:993-...`; castable on your own turn with an empty stack |
| Liquidity Provision | Quant (2), FINX (2) | "Gain 2 or 3 Liquidity this turn (50/50). (Cannot exceed your Liquidity maximum.)" | capped, as printed: keeps its cap |
| Crossed Market | DA (2) | "Dark Pool. When this triggers, target Trader cannot attack or block this turn." | `dark_arbitrage.py:1211-1285` writes `fin_cant_block_<id>`, `fin_cant_attack_<id>` (`:1261-1262`); unread |
| Payment for Order Flow | DA (2) | "Dark Pool. When this triggers, gain 3 Liquidity this turn." | `:1475-1502` gives `+1` capped at the maximum (`:1487-1490`) |
| Lit-Market Decoy | DA (2) | "Draw a card. You may play a Dark Pool Order from your hand this turn without paying its cost." | `:1360-1377` writes `fin_free_dark_pool_<pid>`; unread |
| OTC Behemoth | DA (1) | "When this attacks alone, opponent cannot play Orders this turn." | `:502-527` writes `fin_order_locked_<pid>` (`:517`); unread |
| Dark Pool Architect | DA (2) | "When this enters, you may play a Dark Pool Order from your hand at no cost." | `:440-472` stages the first one in hand itself and overwrites the slot without moving the card it pushes out |
| Hidden Aggression | DA (2) | "Dark Pool. When this triggers, target Trader you control gets +2/+0 until Market Close." | fires on the opponent's Trading Session (FIN-2's note): it does what it prints, a blocker's +2; keep it and say so |
| All-In Analyst, Associate, Specialist, Director, Partner, Architect | FINM Activist (13 in all) | "All-In N. When this enters with no Liquidity remaining, it gets +N/+0 this turn." | `finm/cards.py:292-315`, text template `:549`: the pump lands on a Trader that cannot attack this turn |
| Capital Skimmer, High-Speed Network, Order Matching Engine, Backtesting Engine, Greeks Dashboard (FIN-7's, wave 5: not this unit's) | none | activated abilities | `high_frequency.py:693-754`, `:1931-1955`, `:1965-1999`; `quant.py:1244-1294` (an `ACTIVATE` interceptor, not a registered ability); `derivatives.py:1414-1452`; refused by `_NOT_NOW` (`finance_turn.py:75-80`) |
| Sub-Penny Intercept, Efficient Frontier, Cancel Order, Pre-Market Raid | none (Sub-Penny in a candidate list) | §3.6's four tricks | `high_frequency.py:856`, `quant.py:903-925`, `high_frequency.py:1108`, `:931` |
| Execution Glitch | none | "Counter target Order." | `high_frequency.py:996`; the same counter rule as the two Quant counters |
| Capital Structure Arb; Machine Learning Optimizer; Dark Liquidity Surge and Rho Leverage Amplifier; Momentum Igniter; Acceleration Protocol; Co-Location Master Cycle; Hedge Scenario Library and Restructure Distress Screen | none | see `finance.md` lines 252-263 | `fin_arb_buff_` unread (`dark_arbitrage.py:1661`); `fin_arb_triggers_` read, never written (`quant.py:715`); `fin_dp_triggered_` counts "this game" but is wiped each turn (not in the preserve list, `finance_turn.py:1811-1826`); `fin_deriv_host_` read, never written (`dark_arbitrage.py:1969-1995`); the grant flag (`high_frequency.py:421`, `:1708`); the player-damage listener (`:2455`); an Asset's `resolve` never runs (`finm/cards.py:699`, `:765`, `:496-500`, `:531-532`) |

## Open items (reproduce each at the base before any edit)

The probes named below are in the run's scratch folder, under `hd/w4/_plan/fin/` (written for this brief) and `hd/w2/FIN-2/`, `hd/w3/FIN-4/`. Copy each into your scratch folder and run it from your worktree with `PYTHONPATH=.`; the base output given is from `aeefe21f6`.

| # | Item | Found by | How to reproduce, and the base output | Step |
|---|---|---|---|---|
| 1 | §4.9 110: broad `except Exception: pass` around a card's resolve (`finance_turn.py:1318-1319`), `dynamic_cost` (`:784`, `:1137`), the cost query (`:801`), `cast_prerequisite` (`:823`), every `action_log_handler` call (`:861`, `:1011`, `:1202`, `:1233`, `:1284`, `:1340`) and staging's `setup_interceptors` (`:965`) | FIN-3 | A test: a scripted bot casts an Order whose `resolve` raises `RuntimeError`: at the base `run_turn` returns normally and the card is in the graveyard | 1 |
| 2 | §4.9 105: staging re-runs `setup_interceptors` (`finance_turn.py:947-966`), registers nothing and leaves dangling ids in `obj.interceptor_ids` | FIN-2 | `staging_registration_probe.py` (under `hd/w2/FIN-2/`): one live trigger, two ids on the object | 1 |
| 3 | §4.9 106: `derivatives.py:1510` assigns `discount_key` unread | FIN-2 | `ruff check --select F --output-format concise src/cards/finance/fina/derivatives.py`: F841 at `:1510` | 1 |
| 4 | §4.9 112: stale test text, and the system interceptors registered twice | FIN-2, FIN-3 | `tests/test_finance_hf_pending_choice.py:125` names the deleted `_make_dark_pool_setup`; `tests/test_finance_card_bugs.py:2593-2603` names the deleted `on_game_start`. `Game(mode="finance")` registers the system interceptors (`game.py:117`, `:870`), and the tests register them again at `test_finance_card_bugs.py:2602`, `:3087`, `:3172`, `:3239`, `:3397` and `test_finance_dark_pool_orders.py:136`. Count the interceptors whose `source` is `"FIN_SYSTEM"` in `game.state.interceptors`: 6 in a game from `_make_finance_game` (`test_finance_card_bugs.py:58-69`), 12 after one of those calls (checked at `aeefe21f6`), so the Leverage tick, the Dark Pool trigger and the rest each run twice there | 1 |
| 5 | §4.10 96: `_cast_response_to_stack` (`finance_turn.py:1153-1165`) has one caller, `tests/test_finance_play_validation.py:73` | FIN-4 | `git grep -n _cast_response_to_stack` | 3 |
| 6 | §4.10 98: a response's cost skips the QUERY_COST reduction a play takes (`_response_cost`, `:1107-1151`, against `_play_cost`, `:792-802`) | FIN-4 | A test: with Dark Flow Engine in play, a Dark Pool Order's play costs 1 less; a response Order under a QUERY_COST reduction for Orders pays full. Build the reduction as a test interceptor if no served card reduces a non-Dark-Pool Order | 3 |
| 7 | §4.9 104: Information Ratio Enforcer and Regime Change Detection cast with nothing to counter | PUZ-fin | `probe_fin6_base.py`: "Information Ratio Enforcer on own turn, nothing to counter: now in GRAVEYARD" | 3 |
| 8 | Spoofing Algo's and OTC Behemoth's Order locks are unread | `finance.md` §5 | `git grep -n "fin_orders_suppressed_\|fin_order_locked_" -- src` finds the writes only; a test: Spoofing Algo attacks alone, the bot then casts an Order in Settlement, and the person's response Order is accepted | 3 |
| 9 | Lit-Market Decoy's free Dark Pool Order is unread | `finance.md` §5 | After Lit-Market Decoy resolves, staging Dark Pool Flash Order costs 1 | 3 |
| 10 | §4.9 100: Crossed Market's flags are never read | FIN-2 | `tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Crossed Market]` is a strict xfail (`:301-305`) | 4 |
| 11 | §4.10 97: Rebalancing Halt asks no target | FIN-4 | FIN-4's `full_match_timing.py` (under `hd/w3/FIN-4/probes/`) or a session test: the person plays Halt with no target: no choice opens, a card is drawn, no Trader is affected | 4 |
| 12 | Momentum Ignition forces no attack, and pumps Traders without Alpha Strike | play note break 7 (line 104) | A test through `run_turn`: the bot casts it with two able Traders, one without Alpha Strike, and declares no attack: no Trader attacks, and both read +2 | 4, 6 |
| 13 | A Trader that cannot attack still deals damage when a bot names it (and one named twice, twice: §4.9 107) | this brief, FIN-3 | A test: a bot's `choose_attackers` names a tapped Trader of its own: `declare_attackers` skips it (`finance_combat.py:195-198`), and `resolve_combat_damage` still deals its damage | 4 |
| 14 | §4.9 99: a fired Dark Pool Order is in no zone; a pushed-out one by Dark Pool Architect too | FIN-2, PUZ-fin | `test_fired_dark_pool_order_goes_to_its_owners_graveyard` is a strict xfail (`test_finance_dark_pool_orders.py:351-...`) | 5 |
| 15 | §4.9 101: Payment for Order Flow gives 1, capped at 0 | FIN-2 | `probe_fin6_base.py`: "Payment for Order Flow: at the owner's next session liquidity 6 max 6"; strict xfail at `test_finance_dark_pool_orders.py:307-311` | 5 |
| 16 | Sharpe Ratio Monitor, Systematic Alpha Engine and Quant Lab add no Liquidity | this brief | `probe_premarket_liquidity.py`: each prints "liquidity=5 max=5" at the owner's first play while it leads in Traders. FINM's Covenant, by its own uncapped helper (`finm/cards.py:102-106`), prints 6/5 and 7/5 (`probe_premarket_liquidity_finm.py`) | 5 |
| 17 | §4.9 97: HFT Feed Colocation boosts every Trader | ENG-ZONE | `probe_fin6_base.py`: "Market Maker (no Alpha Strike) printed 2, reads 3" | 6 |
| 18 | §4.9 98: Low-Latency Strike readies every Trader | FIN-2 | A test: it resolves with a sick Trader with Alpha Strike and a sick Market Maker: both can attack | 6 |
| 19 | §4.9 102: Ticker Tape Derivative doubles Alpha Strike | PUZ-fin | A test: Flash Crash Bot (2/1, Alpha Strike) with the Derivative attached attacks alone: 8 damage (2 + 3 + 3) | 6 |
| 20 | §4.9 103: Direct Market Access works only on its first turn | PUZ-fin | `probe_fin6_base.py`: the turn after it entered, Retail Flow Chaser alone deals 4, not 5 | 6 |
| 21 | Front-Running Algo, Latency Arbitrageur, Fill-or-Kill Executor: the unblocked-damage clause does nothing | play note break 7 (lines 105-107); this brief | `probe_fin6_base.py`: Front-Running Algo hits for 5 and the hand gains only the Research draw; Latency Arbitrageur deals 6, not 7; Fill-or-Kill Executor ends at 5/5 Liquidity. Unblocked combat damage is a `LIFE_CHANGE` with `reason: "finance_combat_unblocked"` and `source` (`finance_combat.py:416-431`), never a `DAMAGE` with `target_player` | 7 |
| 22 | Bandwidth Predator's victim untaps | this brief | `probe_bandwidth.py`: "frozen False", then "tapped False" after the victim's controller's Pre-Market. Find why `frozen` is not set when the card says it is (`high_frequency.py:582-586`) before you fix the untap | 7 |
| 23 | All-In pumps a Trader that cannot attack | `finance.md` §2 line 79 | A test: an All-In 2 Trader entering with 0 Liquidity left reads +2 this turn, cannot attack, and reads its printed power next turn | 8 |
| 24 | §3.6: the four tricks have no castable moment | `finance.md` §2 line 50 | Sub-Penny Intercept needs an attacking Trader, and no window opens in combat; Pre-Market Raid's "opponent's Trading Session only" is not checked (`finance.md` §6, line 304) | 9 |
| 25 | The unread and wiped flags of unserved cards | `finance.md` §5 | `git grep` each key in the last table row; for `fin_dp_triggered_`, the counter is 0 at the start of each turn | 9 |
| 26 | Activated abilities are refused ("Abilities cannot be activated yet") | `finance.md` §6 break 5; FIN-3, FIN-4 | Moved to FIN-7 (wave 5) by the wave-4 checker; not this unit's | — |

## Change

Do the steps in this order and commit each green step on its own, so each change to a bot game or the recording traces to one commit.

### Step 0. Record the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/ai/finance tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py`. Keep the output.
2. Copy `record_fin.py` (under `hd/w3/FIN-4/`; FIN-3 wrote it) into your scratch folder. Run it twice at the base; the two runs must be byte-identical. It plays four seeded bot-against-bot games (HF against Quant at medium and hard, Derivatives against Dark Arbitrage, FINM Risk Hedge against FINX Voltron) and records every event, ids renumbered.
3. Record Finance: `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.base.json`.
4. `ruff check --select F --output-format concise` on `src/engine/finance.py`, `src/engine/finance_turn.py`, `src/engine/finance_combat.py` and `src/cards/finance/`: at `aeefe21f6` seven findings (four F401 in `fina/__init__.py:9-12`, F841 at `derivatives.py:1510`, F401 at `finance.py:16`).
5. Reproduce every open item and keep the output.

### Step 1. Subtract: let errors surface, delete what does nothing

1. Delete each `except Exception: pass` of item 1 and let the error reach the caller (FIN-3 did the same for the bot calls). Keep `_is_game_over`'s fallback (`:1564-1573`): the row does not name it, and it guards a game object a test may not have.
2. Run the Finance tests and `record_fin.py`. Each error that now surfaces is a card or handler bug: fix it in the card, name it in the report with its card and a regression test, and do not put a guard back. If none surfaces, the bot games are byte-identical to the base.
3. Delete staging's re-run of `setup_interceptors` (`:947-966`): the trigger that fires is the one `create_object` registered (FIN-2's probe). Step 5 replaces the staging code around it.
4. Delete the unread `discount_key` (`derivatives.py:1510`) and the unused `GameObject` import (`finance.py:16`).
5. Tests: `tests/test_finance_hf_pending_choice.py:125` names the card shape it means, not `_make_dark_pool_setup`; delete both `_wire_system_interceptors` helpers (`test_finance_card_bugs.py:2593-2603`, `:3395-3397`) and the five direct registrations (item 4), since `Game(mode="finance")` registers them; check every test that called them still passes, and name any whose outcome moves (a doubled Leverage tick or Dark Pool trigger was hiding in it).

Regression test (`tests/test_finance_card_fires.py` or a file of its own): item 1's bot casts an Order whose `resolve` raises; the error reaches the caller of `run_turn`. It fails at the base.

### Step 2. One Liquidity gain, one Alpha Strike question: the helpers

Two small helpers the later steps use. Put them in one FINA module (for example `src/cards/finance/fina/rules.py`, or `factories.py`), not in the engine: they answer card questions.

1. `gain_liquidity_this_turn(state, player_id, n)`: adds `n` to the available Liquidity with no cap; the next Pre-Market refill takes it away. This is the rule FINM already runs (`finm/cards.py:102-106`). The design call: "this turn" Liquidity may exceed the maximum. Today's cap makes every start-of-Pre-Market gain worth 0, against the comment that put the refill first so such gains count (`finance_turn.py:291-292`). Step 5 moves the FINA callers onto it.
2. `has_alpha_strike(obj, state)`: true when the card has Alpha Strike as printed, or a Ticker Tape Derivative is attached to it, or a grant this turn (`fin_alpha_strike_granted_<id>`) names it. Decide the printed half once, from the card definition: for example a flag `make_trader` sets when one sentence of the text is exactly "Alpha Strike." (it is not always the first: Dark Pool Aggressor's comes after "Leverage 3. Arbitrage 2."), never from `characteristics.text`, which does not exist. A test over every FINA Trader checks the printed half against behavior: the Trader, alone on the battlefield and declared attacking alone through the combat manager, gets a `PT_MODIFICATION` tagged `alpha_strike` exactly when the flag says so (Off-Exchange Finisher's "Alpha Strike bonus is +4/+0 for this Trader." is the case to look at).

This step adds the two helpers and moves no caller (steps 5 to 7 do), so the bot games stay byte-identical. Commit.

### Step 3. One cost rule, and the Order timing

1. **One price.** One method gives a card's cost for a play and for a response: printed cost, `dynamic_cost`, `cost_modifiers`, the QUERY_COST reduction (`finance_turn.py:770-802` today) and the free Dark Pool Order of item 9. `_play_cost` (`:752-826`) and `_response_cost` (`:1107-1151`) both call it and keep their own checks and reasons. Item 6 is then fixed at its root.
2. **The Order timing** (PLAN §3.6). An Order is played in your own Trading Session or Settlement, or cast in response to an Order or Strategy. Today both hold, except:
   - a counter needs something of its kind on the stack: Information Ratio Enforcer (Order or Strategy), Regime Change Detection (Strategy), Execution Glitch (Order). Mark each card with what it counters (a keyword on `make_order`, set in its card file). `_play_cost` refuses a counter on your own turn with "Nothing to counter", and `_response_cost` refuses one whose kind does not match the top of the stack (`self.fin_stack.peek()`), for example "Regime Change Detection counters a Strategy";
   - Pre-Market Raid: step 9.
3. **The Order lock.** One flag for "opponent cannot play Orders" (Spoofing Algo, OTC Behemoth: rename one so both write the same key), read by the one price's caller for an Order, as a play or a response: "Spoofing Algo stops your Orders until Market Close". It is a turn flag, so `_emit_turn_end` clears it.
4. **Lit-Market Decoy.** While its flag is set, a Dark Pool Order costs 0; staging one clears the flag.
5. `tests/test_finance_play_validation.py:73` calls `_response_cost` and asserts the refusal and that nothing changed; then delete `_cast_response_to_stack` (`:1153-1165`).

Regression tests (each fails at the base):
- **the plan's proof:** a response's cost reads a cost reduction (item 6);
- Information Ratio Enforcer cannot be played on your own turn with an empty stack (refused with its reason, still in hand); as a response to a Strategy it counters it; Regime Change Detection as a response to an Order is refused;
- Spoofing Algo attacks alone; the bot then casts an Order; the person's response Order is refused with the reason (a session test, as FIN-4's `tests/test_finance_human_prompts.py`); the next turn the person may respond again; OTC Behemoth the same in a bot game;
- after Lit-Market Decoy, staging Dark Pool Flash Order costs 0, and a second one that turn costs 1.

### Step 4. "Cannot attack" and "cannot block", and combat on the accepted attackers

1. `get_legal_attackers` and `get_legal_blockers` (`finance_combat.py:107-152`) leave out a Trader that a card has said cannot attack, or cannot block, this turn (`fin_cant_attack_<id>`, `fin_cant_block_<id>`, turn flags `_emit_turn_end` clears). The person's refusal then names it through `_trader_refusal` (`finance_turn.py:711-727`); make its last line read "cannot attack this turn" or "cannot block this turn".
2. `_run_combat` (`:439-497`) fights only the attackers `declare_attackers` took: their ids from the `ATTACK_DECLARED` events it returns, each once, in order. Use that list for the blocks and for `resolve_combat_damage`, and store it as `attackers_declared`. Item 13 and §4.9 item 107 are then fixed.
3. **Crossed Market** (writes both flags) needs no change beyond the readers. Its strict xfail (`test_finance_dark_pool_orders.py:301-305`) passes: remove its `unapplied`.
4. **Rebalancing Halt** asks its target through `create_choice_and_resolve`, as Quote Stuffing Burst does (`high_frequency.py:1179-1240`): every Trader on the battlefield is an option, the bot's `heuristic_pick` is the opponent's untapped Trader with the highest power, FIN-4's `_answer_sent_target` takes a target sent with the play, and FIN-4's choice wait asks a person. Then it draws. **The design call, default:** it keeps the tap its code does and its decks were tuned with (`fina/decks.py:49`, `:174`, both commented "tap"), and its text becomes "Tap target Trader. Draw a card." (a tapped Trader cannot attack, and the text then says what it does). Delete the code that clears `attacking` and reaches into the turn manager to scrub declared attackers (`quant.py:849-877`): step 4.2 makes a tapped attacker drop out. If you choose the printed text instead (the flag, no tap), say why. Either way the plan's proof holds.
5. **Momentum Ignition**: each of its controller's Traders that can attack this turn joins the attack. `_run_combat` adds the forced Traders (still able) to the bot's declaration and to the person's (`fin_forced_attackers`, cleared at turn end). Its +2/+0 goes only to Traders `has_alpha_strike` names (step 6 uses the same helper).

Regression tests (each fails at the base):
- **the plan's proof:** Rebalancing Halt's target cannot attack that turn. A session test: the bot casts an Order on its turn; the person responds with Halt; the choice lists the bot's Traders; the person picks one; the bot's attack declaration naming it deals no damage from it; the person drew 1. And a bot game: the bot's Halt asks no person and hits its `heuristic_pick`;
- Crossed Market's strict xfail passes;
- item 13: a bot naming a tapped Trader, and a Trader twice, deals that Trader's damage zero times and once;
- Momentum Ignition: both able Traders attack though the bot declared none, and only the one with Alpha Strike reads +2.

### Step 5. Dark Pool zones and the Liquidity it gives

1. **One staging function** (in `finance.py` beside `set_dark_pool`, `:96-98`): stage a card from a hand into the slot; a card it pushes out goes to its owner's graveyard through a `ZONE_CHANGE`; count `fin_dp_played_<pid>`. The play path (`finance_turn.py:917-946`) and Dark Pool Architect (`dark_arbitrage.py:440-472`) use it. Architect still stages the first Dark Pool Order in hand itself ("you may" is not asked of a person; name it in the report for FIN-7, whose legal actions can offer it).
2. **A fired Order goes to its owner's graveyard.** After the Trading Session's start and FIN-4's choice wait (`_run_trading_session`, `:420-424`), a card that was in the slot before the phase began and is no longer in it (it fired and did not stage itself again, as Payment for Order Flow and Crossed Market do until their owner's session) moves to its owner's graveyard through a `ZONE_CHANGE`. A different design is fine if it keeps the re-staging cards working and the person's choice answerable; say which. The strict xfail `test_fired_dark_pool_order_goes_to_its_owners_graveyard` (`test_finance_dark_pool_orders.py:351`) passes: remove its mark.
3. **Payment for Order Flow** gives 3 through `gain_liquidity_this_turn` (`dark_arbitrage.py:1487-1490`; the "cyc3" comment there cut it to 1 while the text says 3: the text wins, and FIN-12 retunes on evidence). Its strict xfail (`:307-311`) passes: remove `unapplied`.
4. **Every FINA "gain N Liquidity this turn"** moves to `gain_liquidity_this_turn` (step 2.1): `quant.py:91-99` (Sharpe Ratio Monitor, Systematic Alpha Engine, Quant Lab and the Arbitrage gain) and the inline sites (`git grep -n "mana_crystals_available = min" -- src/cards/finance`). A card whose text caps it ("Cannot exceed your Liquidity maximum": Liquidity Provision) keeps its cap.

Regression tests: the three strict xfails pass (each failed at the base as an xfail; show the base run's `XFAIL` and the head's `PASSED`); `probe_premarket_liquidity.py`'s three cards as tests through `run_turn`: the owner leading in Traders has 6 of 5 Liquidity (Sharpe), 7 of 5 (the other two) at its first play; Dark Pool Architect pushing out a staged Order sends it to its owner's graveyard.

### Step 6. Alpha Strike

1. **HFT Feed Colocation** (`high_frequency.py:1789-1796`), **Low-Latency Strike** (`:1503-1514`) and **Momentum Ignition's** +2 (`:1535-1556`) ask `has_alpha_strike`.
2. **Ticker Tape Derivative** gives its attack bonus only to a host with no printed Alpha Strike (`:2069-2077` asks the printed half of `has_alpha_strike`). In the High Frequency deck every Trader prints Alpha Strike, so there it now does nothing at all; name that as tuning data for FIN-12.
3. **Direct Market Access**: `_alpha_strike_bonus` (`:65-102`) reads whether its Trader's controller has a Direct Market Access on the battlefield, at the time of the attack, instead of a flag. Delete the flag, its entry trigger and its leave interceptor (`:1888-1916`). The bonus is +4 with one or more in play (the text says "instead of", not "+1 each"). `tests/test_finance_card_bugs.py:250-300` test the flag; rewrite them to assert the bonus.
4. **Granted Alpha Strike** (Quote Stuffing Burst, and the unserved High-Speed Network and Momentum Igniter) counts for `has_alpha_strike`, so Colocation and the rest see it. No served deck holds a Trader without printed Alpha Strike that could receive a grant (every High Frequency Trader prints it), so the attack-alone bonus for a granted Trader is not built here; name it in the report.

Regression tests (each fails at the base): Colocation gives Market Maker nothing and Retail Flow Chaser +1; Low-Latency Strike readies a sick Retail Flow Chaser and not a sick Market Maker; Flash Crash Bot with Ticker Tape Derivative alone deals 5; Retail Flow Chaser alone deals 5 the turn after Direct Market Access entered, and 4 after it left.

### Step 7. Damage to a player, and the frozen Trader

1. **Front-Running Algo, Latency Arbitrageur, Fill-or-Kill Executor** (and the unserved Co-Location Master Cycle, `:2455`) listen for what combat sends: a `LIFE_CHANGE` whose `reason` is `"finance_combat_unblocked"` and whose `source` is this Trader. Latency Arbitrageur and Fill-or-Kill Executor also check they attacked alone; Fill-or-Kill gains through `gain_liquidity_this_turn`. One helper builds this trigger for all four.
2. **Bandwidth Predator.** First find why `frozen` is not set (item 22). Then Finance's Pre-Market untap (`finance_turn.py:342-357`) skips a frozen permanent and clears its `frozen`, so it stays tapped through exactly one Pre-Market. `handlers/zone.py` is MTG-19's; do not edit it.

Regression tests (each fails at the base): Front-Running Algo unblocked alone draws 1, blocked draws 0; Latency Arbitrageur alone unblocked deals 7, with another attacker deals its own power only; Fill-or-Kill Executor alone unblocked gains 2; a Trader Bandwidth Predator damaged is tapped after its controller's next Pre-Market and untaps at the one after.

### Step 8. FINM All-In

**The design call, default:** All-In N reads "When this enters with no Liquidity remaining, it gets +N/+0 until Market Close and can attack this turn." The bonus is then usable at once, which is what the mechanic's name promises; the alternative, the bonus lasting to your next turn, is fine if you say why. Change the one template (`finm/cards.py:549`) and `_all_in_setup` (`:292-315`), so all 13 served All-In Traders follow.

Regression test: an All-In 2 Trader entering with 0 Liquidity left attacks that turn as +2; one entering with Liquidity left cannot attack and gets nothing.

### Step 9. The unserved cards (the rule in "Scope")

Defaults; change one on evidence and say why:
- **Sub-Penny Intercept**: retext to "Target Trader gets -2/-0 until Market Close." (no Trader is attacking at any moment an Order can be cast) and make its code match.
- **Efficient Frontier**: find whether anything reads its `TEMPORARY_EFFECT` `damage_prevention` (`quant.py:903-925`) in a Finance game (`git grep -n damage_prevention -- src/engine` finds nothing at `aeefe21f6`). If nothing does, the default is a turn flag on the target read by one `TRANSFORM` on `DAMAGE` that sets the amount to 0, the way FINM's Hedge reduces it (`finm/cards.py:258-288`), registered with the Finance system interceptors (`finance.py:600-609`); or cut it if you judge that not worth an unserved card, and say why.
- **Cancel Order**: writes `fin_cant_attack_<id>` (step 4's reader); keeps its text. Castable as a response on the opponent's turn.
- **Pre-Market Raid**: refused unless cast as a response during the opponent's Trading Session (the one price's caller, step 3), with its reason.
- **Capital Structure Arb**: retext without the Arbitrage clause (Arbitrage only acts as a Trader enters) and delete the `fin_arb_buff_` write.
- **Machine Learning Optimizer**: the shared Arbitrage trigger (`quant.py:106-...`) counts `fin_arb_triggers_<pid>` when it pays, and the key joins the preserve list.
- **`fin_dp_triggered_`**: joins the preserve list (`finance_turn.py:1811-1826`): "this game" counts.
- **Rho Leverage Amplifier**: reads its host from `state.attached_to`, not `fin_deriv_host_`.
- **Hedge Scenario Library, Restructure Distress Screen**: an Asset whose spec says "draw" draws when it enters, with the text "When this enters, draw a card." from the spec (`finm/cards.py:496-500`, `:531-532`, `:699`, `:765`).

One test per card you keep, through `run_turn` where its effect lands in a turn.

### Step 10. Moved to FIN-7

Activated abilities are FIN-7's (wave 5). Build nothing here; the first draft's text is at the end of this brief.

### Step 11. The census

`tests/test_finance_turn_data_census.py`: one test reads the source of `src/engine/finance*.py` and `src/cards/finance/**/*.py` with `ast` and finds every `turn_data` key (a string, or an f-string's literal prefix up to its first field). A key is written by an assignment to `turn_data[...]`, `setdefault`, or an augmented assignment, and read by `turn_data.get`, a load of `turn_data[...]`, or a `startswith` outside `_emit_turn_end`'s preserve list. It fails on a key written and never read, or read and never written. An allow-list in the test holds any exception, each with its reason; expect it empty. A second test plants an unread write in a source string and shows the census fails. (The legacy bot reads `fin_dma_entered_`, which nothing writes, `src/ai/finance_adapter.py:505`; the census does not scan the bot, and FIN-10 deletes it. Name it in the report.)

### Step 12. Check the bot games, the puzzles and the recording, then the suite

See "What must not change, and the recording rule", then run the proofs.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** Reverse only your source change (PLAN §4.2): `git diff <base>..HEAD -- src/engine src/cards/finance | git apply -R`, run the tests, then `git checkout -- src/engine src/cards/finance`. One base run can cover every step, since the steps share files. Paste both runs. A run with `PYTHONPATH=<hd-bots>` is not a base run.
2. **A fire test per card this unit changed,** through `run_turn` (two bot seats, as `tests/test_finance_dark_pool_orders.py`'s `_table`) or through the session where a person's choice is the point. Each names the card and the sentence of its text it proves. List them by card.
3. **FIN-2's three strict xfails pass and lose their marks:** `python3 -m pytest -q -p no:cacheprovider tests/test_finance_dark_pool_orders.py -rxX` shows no `XFAIL` and no `XPASS`.
4. **The census:** `python3 -m pytest -q -p no:cacheprovider tests/test_finance_turn_data_census.py` passes, and its planted case fails as designed.
5. **The bot games.** `record_fin.py` at the base twice: byte-identical. After step 1 and step 2: byte-identical to the base, or each difference is a surfaced error you fixed, named. After each later step: every difference is named with the card or rule that made it, by the first event that differs. Give each game's event and turn counts at the base and at your head, and the winner.
6. **The Finance suite and its neighbours:** step 0's command passes apart from the ids under "Tests your change flips" and the ids you list as changed on purpose; give the counts at both commits.
7. **The puzzles:** `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_puzzles.py` passes all 167. A position whose answer or build a step moved is fixed in the file (§4.2) and named with the step. Expected: none moves (the glass cannon stays 11/1; the Ticker Tape position's `why` names no number, PUZ-fin's report line 206); Information Ratio Enforcer leaves `legal_now`'s main plays.
8. **Deletions have no caller:** each prints nothing: `git grep -n "_cast_response_to_stack\|_wire_system_interceptors\|fin_alpha_strike_upgrade_\|discount_key" HEAD -- .claude .codex scripts prompts src frontend/src tests`; and `git grep -n -A1 "except Exception:" -- src/engine/finance_turn.py` shows only `_is_game_over`'s.
9. **Lint:** step 0's `ruff` command reports no finding step 0 did not, and F841 at `derivatives.py` is gone.
10. **`ci_quick`:** `scripts/ci_quick.sh --base <wave base> finance` passes apart from the ids this brief names.
11. **The server imports:** `python3 -c "import src.server.main"` exits 0.
12. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (all passed), an id under "Tests your change flips", an id you changed on purpose in a file you own (named), or the recording id. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count. A full `ci_quick.sh` run is not a proof while the base fails (§4.2).

## Tests your change flips

You do not own these; do not edit them. Name each in your report with the commit, the cause and what it should now hold (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: changed on purpose (below).
- Any other in a file you do not own. None is expected: `tests/test_fina.py` checks deck sizes, and no server or client test reads a card's effect.

In the files you own, a test that pinned a break (the Direct Market Access flag tests, a test that expected a doubled tick, a test of the Halt scrub) is rewritten to the printed behavior; list each id with the reason.

## What must not change, and the recording rule

- The request shapes and every server and client file; `run_turn`, `_play_card_action(player_id, card_id, targets)` (the puzzle loader and the bots call it) and `human_action_result`'s contract (FIN-4).
- FIN-4's choice wait, block prompt, refusal reasons and hidden staging.
- The cards' names, costs, stats and decks. A text changes only where a step says so, each listed in the report with old and new text.
- The legacy bot's code. Its play changes only through the cards and rules above.

**Bot games and recordings** (PLAN §4.2). This unit changes how Finance plays, for both seats. So:

1. Bot games: proof 5.
2. The client-state recording: after each step from 3 on, record with `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json` and compare the whole recording with the previous one, every differing path grouped. Name each difference with its cause and step. Expected, as a guess to check: step 5, the bot (Quant) has more Liquidity from its first Pre-Market with a lead in Traders, so the game diverges from there; step 7, the person's Front-Running Algo draws; step 3, the bot no longer spends a counter on its own turn.
3. Do not commit a recording. List `test_client_state_matches_recording[finance]` as changed on purpose. The wave's integration re-records it once on the merged head, after FIN-5 and T4 also change it.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. `record_fin.py` plays four games in well under a second each; that is not a tournament.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **A tool names no generated path** (§4.2).
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, XML, logs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base.
- Every card error step 1 surfaced: the card, the error, the fix, its test.
- As built: the one price and its callers; `gain_liquidity_this_turn` and `has_alpha_strike`, with where each is used; the Order timing's refusals, one example each; the staging function and how a fired Order reaches the graveyard.
- A table of every card you changed: old text, new text (if changed), what it does now, its fire test.
- The census: the keys it found, and its allow-list (expected empty).
- The bot games: per game, events, turns and winner at the base and at your head, and each step's first difference with its cause.
- Every recording difference, with its cause and step.
- Every test id added, deleted or changed in outcome, with the reason, the flipped ones in files you do not own among them.
- Design calls you made, with the reason: uncapped "this turn" Liquidity; Rebalancing Halt's text; All-In's; each unserved card fixed, retexted or cut.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: §4.9 item 107 is settled here (FIN-7's row loses it); the person's ability button and the server field it needs (FIN-8; the board sends `ability_id`, the server reads `ability_index`); Dark Pool Architect's "you may" is not asked of a person (FIN-7's legal actions); Information Ratio Enforcer's "unless its controller pays {2}" pays for the person without asking (`quant.py:819-822`; FIN-7); the attack bonus for a granted Alpha Strike is not built (FIN-12, if a deck ever gives one); Ticker Tape Derivative does nothing in the High Frequency deck (FIN-12, tuning data; so is Rebalancing Halt on your own turn, if you chose its printed text over the tap); the legacy bot reads `fin_dma_entered_`, which nothing writes (FIN-10).

## Moved to FIN-7 (wave 5): not this unit's

The wave-4 checker moved the first draft's step 10 to FIN-7, which builds `apply` and the legal actions that list activations. Kept, as written at `aeefe21f6`, for FIN-7's brief writer; FIN-7 starts from FIN-6's merged head (its cost rule, Order timing and surfaced card errors). Open item 26 goes with it.

### (First draft) Step 10. Activated abilities (the engine path)

1. In `_take_person_action` (`:640-671`) and the bot branch of `_action_loop` (`:600-631`), `FIN_ACTIVATE_ABILITY` (a person) and `activate_ability` (a bot) go to one method. It reads `source_id`, `ability_index` (the server sends `request.ability_index`, `None` from today's board: read `None` as 0) and `targets`, and refuses with a reason when: it is not your Trading Session or Settlement; the source is not your permanent on the battlefield; it has no such ability in `obj.state.activated_abilities`; it needs to tap and is tapped; Liquidity does not cover the generic cost (`ability.mana_cost`); a target is required and none of the right kind (`target_kind`) was sent. Otherwise it taps if needed, pays, applies `ability.effect_fn(obj, state, targets)`'s events through the pipeline and logs through `action_log_handler` (`"activate_ability"`). It resolves at once: no stack and no response window (the design call; say so). Remove `FIN_ACTIVATE_ABILITY` from `_NOT_NOW`.
2. The five cards register their ability with `make_activated_ability` and a cost the parser reads (`{T}`, `{2}, {T}`): normalise "tap" and "Tap" in their cost strings (`high_frequency.py:1941`, `:1983`; `derivatives.py:1439`), not their printed text. Backtesting Engine (`quant.py:1244-1294`) moves from its `ACTIVATE` interceptor to a registered ability; its "look at the top 5, put one into your hand" is a choice for a person and a `heuristic_pick` for a bot, or, if that costs more than the rest of this step, retext it to what it does and say so.

Regression tests (each fails at the base): a person's `FIN_ACTIVATE_ABILITY` on Capital Skimmer with the opponent as target answers `(True, "")`, taps it and takes 1 Capital; a second one that turn is refused "Capital Skimmer is tapped"; Order Matching Engine gives a Trader +2/+0 and its tap; Greeks Dashboard without 2 Liquidity is refused with the Liquidity reason; a bot's `activate_ability` action works the same through `run_turn`.

