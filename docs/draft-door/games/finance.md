# Finance — reader's note (2026-12-12)

Read from worktree `hd-bots` (cut from origin/main today). Code read in full: `src/engine/finance*.py`,
`src/ai/finance_adapter.py`, `src/server/modes/finance.py` and the finance block of `src/server/session.py`,
`frontend/src/games/finance*`, `frontend/src/hooks/useFinanceGame.ts`, `frontend/src/pages/FinanceGameView.tsx`,
the deck files, all of `finm/cards.py`, and the FINA card files by search. Probes are in
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/finance/`
(`probe_game.py`, `probe_cards.py`, `probe_human_wait.py`, `cards.json`). In total they played 8 headless
AI-vs-AI games plus 3 human-seat games, all through the real `FinanceTurnManager`, using less than 10 s of CPU.

## 1. The game in ten lines

1. Two firms start at 30 Capital Reserve (life). Each draws 5 cards. There is no mulligan (`finance.py:580-583` returns True, so `Game._resolve_mulligans` never runs).
2. A turn has five phases (`finance_turn.py:200-256`). Pre-Market: Liquidity goes +1 (cap 10) and refills, then untap and clear summoning sickness. Research: draw 1, or take fatigue if the deck is empty. Trading Session: play cards, then attack, the defender blocks, and damage resolves. Settlement: play cards. Market Close: the Leverage tick, discard to 7, end-of-turn cleanup.
3. You win when the opponent's Capital reaches 0. Monopoly Position (Quant, {7}) is an alternate win at 20 Portfolio counters.
4. Combat: one blocker per attacker. Summoning-sick Traders may block. **Damage on Traders persists across turns.** Blocked damage never reaches the player, because overflow needs trample (`finance_combat.py:451`) and none of the 353 cards has trample.
5. Its own mechanics:
   - **Alpha Strike**: +3/+0 when this is your only attacker.
   - **Leverage N**: enters with N counters. Each counter gives +1/+0 and costs 1 Capital at your Market Close (`finance.py:229-289`).
   - **Arbitrage N**: when it enters, gain N Liquidity if you control more Traders than the opponent.
   - **Dark Pool**: one face-down Order slot shared by both players. The Order fires at the start of the next Trading Session.
   - **Derivatives Desk**: Derivatives attach to your highest printed-power Trader, or wait on the Desk (max 3).
   - **Structures**: max 3.
6. Cards: 353 in total. FINA has 173 (HF 45, DV 42, QT 41, DA 45). FINM has 180, generated from specs (`finm/cards.py:604-805`). By type: 129 Traders, 65 Orders, 58 Strategies, 41 Assets, 32 Derivatives, 28 Structures.
7. Decks: 11 registered in `FINANCE_DECKS`: 4 FINA starters, 6 FINM starters ("tournament seed decks, not final solved lists", `finm/decks.py:3-4`) and 1 constructed (`FINX_voltron_premium`). Four more FINA "candidate" decks are reachable only through a tournament flag.
8. Through the Draft door the human always plays FINA_high_frequency against the AI's FINA_quant (`routes/match.py:607-614`; Home skips deck choice at `Home.tsx:150,883`). The default difficulty is medium.
9. State: AI-vs-AI games complete (probe: 9–42 turns, 10–40 ms wall per game). For a human the game is **broken**:
   - every AI attack stalls the server for up to 300 s, because the block step has no UI;
   - the response window cannot open;
   - only one attacker per turn can be declared;
   - activated abilities do nothing;
   - the AI never blocks.
10. Rules text vs code: of the HF deck's own cards, 4× Dark Pool Flash Order do nothing. The text of at least 13 more cards does nothing, or less than it says (end of §5). The tests (`tests/test_finance*.py` plus `test_fina.py`, about 370 test functions) cover single cards and harness behaviour. None covers the live block step, the response DTO, or multi-attack from the client.

## 2. How it is played well

This section uses the rules as they run now. The strategy doc (`docs/strategy/finance.md`) is out of date on the core rules:
- It says overflow is "trample-style by default". It is not; blocks absorb all damage.
- It says to "declare the alpha first in multi-attack". That trick worked only in the old harness. `declare_attackers` now marks every attacker before any trigger runs and revokes alpha when more than one attacks (`finance_combat.py:247-278, 286-323`).
- It describes Arbitrage as "heal on block". Arbitrage is an ETB Liquidity gain.
- It describes Alpha Strike as "opponent can't play Orders". That is Spoofing Algo's text, and nothing enforces it.
- Every pilot lesson about AI blocking was learned against an AI that never blocks (§3).

**Structural facts a bot must know**
- **Blocks are free damage soaks.** With no trample, any untapped Trader, including one cast this turn, cancels one attacker's damage completely. Unblocked damage is the sum of attacker power minus the k largest attackers, where k is the defender's untapped Trader count (the defender blocks the biggest). Aggro wins by having more attackers than the defender has blockers, by removing blockers, or by burn.
- **Alpha Strike is only strong into an empty or tapped board.** A solo 5/1 Flash Crash Bot is stopped by any 1/2. Swing alone on turns 2–4 while the opponent has no untapped Trader. After that, swing wide. Holding a sole attacker back only to keep Alpha Strike is wrong once the defender has a blocker.
- **Damage persists.** A 1/4 Risk Manager that blocks a 2-power attacker twice dies on the second block. Track remaining toughness. Chip damage into walls is real progress, and healers matter: Mean Reversion Bot (heals 1 per Pre-Market), Risk Manager, Drawdown Controller, Delta Neutral, Delta Neutral Wrap. Defence-threshold removal (Block Trade Sweep ≤3, Flash Crash Event ≤2) hits harder after chip damage. Whether those cards read remaining or printed toughness is not checked; see the doubts.
- **Leverage is a two-way clock.** Your Σleverage is lost every Market Close. The opponent's Σleverage is free damage. When the opponent's Capital ≤ their Σlev × 2, stop trading Traders and block. The tick wins. Deploy a Leverage Trader only when you are the beatdown, or when a remover is on board or in hand: Theta Decay Trader, Theta Decay Collar, The Black-Scholes Model, Delta Neutral, or Gamma Scalper's once-per-game save. Volatility Crush ({1}) on an opponent's Leverage Trader strips the counters and deals that much damage to it.
- **Arbitrage only pays when you lead on Trader count at the moment of entry.** Sequence cheap bodies first, then Arbitrage Traders. Quant's Liquidity Assets need that lead too: Sharpe Ratio Monitor, Systematic Alpha Engine, Quant Lab, Live P&L Dashboard. Against HF's wide board they are dead cards; play bodies instead.
- **Orders have no combat window.** You can cast an Order on your own turn, or in response to the opponent casting an Order or Strategy (`finance_turn.py:912-995`). That makes Sub-Penny Intercept (needs an attacking Trader), Efficient Frontier, Cancel Order and Pre-Market Raid weak or dead. A bot should treat them as sorcery-speed or not draft them.
- **The Dark Pool fires on the opponent's next Trading Session**, before they attack. A staged Block Trade Sweep (destroy Defence ≤3) or Off-Exchange Position (−3/−0) is a pre-combat answer on their turn. There is one shared slot. Staging replaces whatever is there, yours or theirs, and the replaced card goes to the graveyard. Payment for Order Flow and Crossed Market re-stage until your own session (`dark_arbitrage.py`, bug #29 fix).

**Matchup the human meets: HF (on the play) vs Quant**
- **HF**:
  - Turns 1–3: Tick Sniper, Flash Crash Bot or Retail Flow Chaser, then Spoofing Algo or Front-Running Algo.
  - Attack alone into an empty board for 4–5.
  - Once Quant has one blocker, attack with everything. Every attacker beyond Quant's blocker count connects.
  - Front-Running Algo draws only on an unblocked hit, so attack it with more bodies than Quant has blockers.
  - Quote Stuffing Burst ({2}, +3/+0 and Alpha Strike) is a finisher on an unblocked or lone attacker. Hold it for lethal, not for value.
  - Direct Market Access works only on the turn it enters (`high_frequency.py:2110-2140`; the flag is wiped at `finance_turn.py:1710`). Play it on the turn of a solo swing.
  - The HF starter has no working removal: Dark Pool Flash Order is dead, and Rebalancing Halt only taps. HF must win on width before Quant's 4-toughness walls stabilise, around turn 8.
- **Quant**:
  - Deploy blockers first: Clerk 1/2, Risk Manager 1/4, Correlation Trader 2/4.
  - Portfolio Construction Desk (+0/+1 to all) is the card to protect and the card to kill.
  - Block every attacker you can kill or survive. Chump only when racing math says so.
  - Win by surviving to a wide board with Portfolio Construction Desk, or with Monopoly Position plus 3 Arbitrage Traders (wins about 5 Pre-Markets after it lands).
  - Information Ratio Enforcer and Regime Change Detection are counters, so hold them for the opponent's Strategies.
  - Liquidity Provision is capped at your maximum. Never cast it at full Liquidity.

**Per archetype, what the deck is for**
- Derivatives (FINA): Leverage bodies above rate (Delta Hedger 3/4 Lev 2 attacks as 5/4; Rho Opportunist 4/3 Lev 1). Play them with counter removal, Short Squeeze to reset damage and gain counters, and Protective Put / Theta Decay Collar. The common loss is dying to your own tick (pilot logs, iter-2).
- Dark Arbitrage (FINA): bodies (Dark Inventory Position tutors a Dark Pool Order; Institutional Block Trader ramps) plus staged removal. The finishers cost 6–7 and carry heavy Leverage (Dark Pool Aggressor Lev 3, OTC Behemoth Lev 3).
- Voltron (FINX): Hedge Fund PM ({7} 2/4) picks up two Desk Derivatives. Answers: Margin Squeeze ({2}, destroy a Trader with a Derivative), Position Audit, Forced Unwinding.
- FINM:
  - Coupon is flat ramp.
  - Covenant is ramp while not ahead on life.
  - Hedge N blocks N damage once a turn. That is strong because damage persists: a Hedge 1 1/2 is never damaged by 1-power attackers.
  - Buyback grows with spells.
  - **All-In is dead**: it pumps a summoning-sick Trader on your own turn, "this turn" (`finm/cards.py:292-315`).
  - Restructure refunds Liquidity on death. The refund is wasted when the Trader dies blocking on the opponent's turn, because Pre-Market resets available Liquidity (`finance.py:109-110`).
- Sweepers decide boards:
  - Flash Crash Event ({3}, Defence ≤2) clears HF's board.
  - Spoofing Campaign ({3}, Aggression ≤2) clears Quant's walls.
  - Factor Neutralization ({4}, Aggression > Defence) clears HF and Leverage bodies.
  - Black Monday ({4}) destroys all Traders.
  - Do not overextend into a known sweeper deck.

**Common mistakes the bot must avoid**
- Casting non-Trader Liquidity ramp in a deck with nothing to ramp into.
- Deploying Leverage without removers.
- Casting combat tricks with no target.
- Swinging alone into an untapped blocker.
- Chumping when not in lethal range.
- Ignoring the opponent's Leverage clock.

## 3. The bot today

**Order of calls** (`finance_turn.py`): `run_turn`, then for each phase:
- Trading Session and Settlement: `_action_loop`, which calls `choose_play_action` until `end_phase`.
- `_run_combat` calls `choose_attackers`, then the opponent's `choose_blockers`.
- `_play_card_action` pushes Orders and Strategies onto the stack, then calls the opponent's `choose_response_action`.
- Market Close calls `choose_discard`.

Nothing calls `mulligan_decision`: Finance has no mulligan. It is called only by test and tournament wrappers.

**Tiers** (`src/ai/finance_adapter.py`, 2,496 lines, no LLM, no search):
- **easy**: random affordable card; attacks with everything (lines 1192-1229).
- **medium** (the default):
  - Plays the highest score. A Trader scores (P+T)/cost; any other card scores its raw cost (1235-1278).
  - Attacks with a Trader only if its printed power beats the smallest opposing remaining toughness, or if all attackers together are lethal (1280-1315).
- **hard**:
  - First the anti-voltron name branch (1520-1653).
  - Then "trailing by 2+ Traders → cheapest Trader".
  - Then `_filter_trap_cards`, a name list (1655-1849).
  - Then an analytical 1-ply delta `0.02·(P+T−cost)` for Traders only, which must beat 0.05 (823-837, 1495).
  - Attacks: about eight name and heuristic shortcuts, then all subsets of ≤6 attackers, scored by the overflow they cause after a simulated medium block (1851-2066).
- **Lookahead**: none beyond one play or one combat. Each play is scored alone.
- **Response**: counters by name from three cards (Information Ratio Enforcer, Regime Change Detection, Execution Glitch), with a random eagerness roll against Orders (1063-1098).

**What it gets wrong (with the code that causes it)**
1. **It never blocks.** `finance_turn.py:471-473` calls `choose_blockers(state, opponent_id, attackers)`. The adapter's signature is `(state, attacker_ids, player_id)` (`finance_adapter.py:1125-1130`).
   - Medium raises TypeError: a list is used as a dict key. `_call_ai` swallows it and returns None.
   - Hard returns `{}`.
   - Probe: called directly, both tiers return a block; through the turn manager, None and `{}`.
   - In 5 AI-vs-AI games: 0 `BLOCK_DECLARED`, 0 Trader damage events, 0 Traders destroyed. Every game was a pure race.
   - The two tournament wrappers and the smoke wrapper pass the same swapped arguments.
2. **Medium never attacks a player with no Traders.** `min_opp_defense = inf` (1292-1296), so `power > inf` is never true. Probe: 15 AI turns, 0 attacks against an empty human board.
3. **Hard hardly plays.** A Trader is cast only if P+T ≥ cost+3. Every non-Trader that is not a burn card scores below zero.
   - The burn credit never clears the threshold: Volatility Bomb scores exactly 0.0, Capital Skim −0.007, Cascading Liquidations −0.02.
   - Probe: hard HF cast 6 cards in 42 turns, all Traders. Hard Dark Arbitrage cast 0 cards in 9 turns.
4. **Combat math reads printed P/T.** `_power`/`_toughness` (250-255) ignore Leverage counters, Derivatives, lords, Alpha Strike and pumps. `_effective_power` exists but only anti-voltron uses it.
5. **It counts overflow from blocked attackers** (`_combat_overflow_to_opp` 840-868). No card has trample, so attack values are inflated whenever blocks exist.
6. **Its name patches are stale.** `_filter_trap_cards` refuses:
   - every Dark Pool Order, Off-Exchange Position, Tick Data Archive and Rebalancing Halt (1770-1812), all for bugs the strategy doc lists as fixed;
   - and it multiplies Leverage by 1.7 for a doubling bug that was fixed (1697).
   - It also reads `player.mana_crystals_max`, which does not exist (1682), so the Liquidity Provision test is always "at max".
7. **Medium is ramp-first.** Non-Traders score by raw cost (1268-1270), so a {4} Systematic Alpha Engine beats any Trader. It also holds every Order once the opponent is ≤10 Capital "for the Dark Pool" (1266-1267). Nothing then stages them, so burn is withheld at exactly the moment it would finish.
8. **Targets.** Easy and medium pass `targets: []`. HF and DA choices fall back to `heuristic_pick = candidates[0]`, the first legal Trader, not the best (for example `high_frequency.py` Dark Pool Flash Order, Cancel Order, Pre-Market Raid).
9. **It never activates an ability** (there is no action for it), never stages a Dark Pool Order on purpose, and discards by printed cost (1150-1186).
10. **Its Direct Market Access branch is dead.** It reads `fin_dma_entered_*` (505), which nothing writes.

**Strength evidence**
- Balance loop, medium AI, 10 games per pair (`docs/games/finance.md:277-285`): HF 40 / DV 27 / QT 73 / DA 60.
- ng-plus tournament, 4 games per matchup (`docs/games/finance_polish_punchlist.md`): DA 83 / DV 67 / QT 33 / HF 17.
- Both were measured with an AI that cannot block, so they measure race speed, not play.
- LLM pilots beat the heuristic in 3 of the 5 valid single-pilot games logged in the strategy doc changelog. Those games were also against a non-blocking AI.
- No test asserts strength. `tests/test_finance_smoke.py` and `tests/test_finance_bot_game.py` assert only that a game finishes.
- Measure tool: `scripts/play/finance_tournament.py` (medium by default, wraps the same swapped blocker call).

**Decision time** (probe, perf_counter):
- medium play: 0.01 ms mean;
- hard play: 0.07 ms mean;
- hard attack: 0.36 ms max.

**LLM-driven today**: only the "ultra" difficulty. An external Claude Code agent per AI turn plays through `/action`, briefed by `prompts/ultra_ai/finance.md`, which points at the stale strategy doc. The ultra-loop pilot harness `scripts/play/finance_wet_test.py` is an offline LLM tuning loop.

## 4. A bot for this game

**Information.**
- Public: both boards (effective P/T, damage, counters, attachments, tapped and sick state), Capital, Liquidity (max and available), hand counts, graveyards, both Derivatives Desks, whether the Dark Pool is occupied.
- Hidden: the opponent's hand (≤7), both library orders, the identity of the opponent's staged Dark Pool card.
- The opponent's 40-card list is one of 11 fixed decks, so the hidden hand has a tight prior (known list minus cards seen).

**Width and depth.**
- A main phase is an ordered play sequence from ≤7 cards under ≤10 Liquidity, usually 1–4 plays. Guess: tens to a few hundred sequences once targets are counted.
- Attacks: 2^n subsets, n ≤ about 8. Blocks: one blocker per attacker, (A+1)^B assignments, prunable by dominance.
- Games run 9–42 turns (probe).
- This resembles Hearthstone's resource model plus MTG blocking. The design that fits is a **turn planner**, in the style of the Silverfish Hearthstone bot:
  - Search all of my own turn: play sequences, then the attack subset.
  - Answer each attack with the opponent's best block, by exhaustive search or greedy dominance.
  - Score the end-of-turn state with an evaluator: life and clock, including both Leverage ticks; effective board, where a Trader is worth its power and remaining toughness because damage persists; cards in hand; the lethal threat from the opponent's crack-back.
  - Add a 2-ply check against the opponent's best attack next turn.
- **Hidden cards: determinize.** Sample 8–16 opponent hands from the known list minus seen cards. Take the plan with the best mean, which guards against sweeper and removal blowouts.
- **Scripted priorities** where search is weak:
  - when to stage a Dark Pool Order, and which one (it fires on the opponent's turn and can be overwritten);
  - Monopoly Position races;
  - Leverage-remover sequencing;
  - mulligan does not exist.

**What the engine gives a bot today**
- No single legal-actions function. Legality is spread out:
  - `_play_card_action`: hand ownership, Liquidity after `dynamic_cost`, `cost_modifiers` and the QUERY_COST reduction, the Dark Pool consumer, `cast_prerequisite` (`finance_turn.py:627-703`);
  - `get_legal_attackers` / `get_legal_blockers` (`finance_combat.py:160-205`);
  - responses in `_cast_response_to_stack`;
  - activated abilities have no path at all.
- The adapter re-implements affordability from printed cost (`_can_afford`, 197-207). It is wrong when a cost reduction applies.
- Steps are async turn-manager methods with server hooks (`action_log_handler`). Playing a Trader costs about 133 µs (probe).
- **Copying is unsound.**
  - `copy.deepcopy(game.state)` takes 2–10 ms (probe).
  - Interceptor closures capture the original `GameObject`, and deepcopy shares function objects. Five HF and two FINM handlers read `obj.state.attached_to` from the captured object. `derivatives.py:1073` writes `obj.state.counters["leverage"] = 0`, and `derivatives.py:2036` and `high_frequency.py:2424` write `obj.state.attached_to = None`, on the captured object.
  - So a step on a copy can read or write the real game.
- A whole AI-vs-AI game takes 10–40 ms of wall time. Guess: cloning by **replay** (deck lists + RNG seed + action log, about 1 ms per turn) is a cheap, sound alternative until the closures look up `state.objects[obj_id]`.

**What it lacks**
- One pure `legal_actions(state, pid, window)` and `apply(game, action)` shared by server, bot and tests.
- A sound clone.
- Activated-ability actions.
- Structured per-card effect data for the evaluator. FINM already has it (`CardSpec.mechanic`, `n`); FINA's 173 cards do not.

**Where a cheap model (Haiku) might beat search**
- **Tagging FINA card effects into evaluator terms** (damage, removal condition, draw, Liquidity, P/T change, timing). Do this **once offline**, cache it in the repo, and check it with an interceptor test per card. Do not do it during play.
- **Deck choice for the bot**: offline, from arena results; no model needed.
- **Mulligan**: not in the rules.
- **Reading an unscripted card mid-game**: unnecessary if all 353 cards are tagged.
- Recommendation: no LLM calls during play. Keep "ultra" only if the owner wants it as a separate opponent.

## 5. Code to tear out

Most certain first. "Proof" means the search that shows nothing depends on it.

1. **`src/ai/finance_adapter.py` dead members.**
   - `_simulate_play_card`, `_simulate_attack_resolution`, `_simulate_blocking` and `_apply_damage_step` (2201-2419, about 220 lines) are referenced only from each other and from docstrings (`grep -rn` over src, tests and scripts).
   - These methods have 0 callers: `_legal_hand`, `_get_card_value`, `_board_value`, `_eval_state`, `_expected_leverage_tax`, `_has_leverage_remover`, `_legal_attackers`, `_is_trader`, `_can_afford`, and the free function `_has_dma_on_board`.
   - `_dma_played_this_turn` and its branch (1980-1993) read a key nothing writes.
   - `mulligan_decision` has no engine caller.
   - The `_HAS_FIN_TYPES` fallback (52-68) is unreachable because the types exist.
   - After the new bot lands, the whole file goes; its callers are the server mode, the tournament script and tests.
2. **`src/engine/finance.py`.**
   - `_HAS_FINANCE_COMBAT` / `_HAS_FINANCE_TURN` (38-51) have no reader.
   - `FinanceModeAdapter.on_game_start` / `on_turn_start` (630-643) have no caller (`grep on_game_start src`).
   - The ImportError fallbacks in `create_combat_manager` / `create_turn_manager` and the "parallel agents are writing" docstring go too.
3. **`src/engine/finance_turn.py`.**
   - The ImportError fallbacks (54-78) include an `ensure_finance_state(state)` with the wrong signature.
   - The legacy `spell_effect/cast_effect/effect` dispatch (1199-1216) and `LOW_LATENCY_STRIKE.cast_effect` (`high_frequency.py:1748`): every finance one-shot defines `resolve`, which wins first.
   - The MTG-compat no-op phase overrides (1784-1794) are never called because `run_turn` is overridden. `ACTION_DISCARD` is unused.
   - `_activate_ability` imports `finance.activate_ability`, which does not exist (probe: `hasattr` is False). Implement it in a unit, or delete it with the cards.
4. **`src/engine/finance_combat.py`.**
   - The `FIN_TRADER` / "Trader"-subtype fallbacks (57-60, 115-119), the queries-import fallback (88-102), and the `_has_trample` exception fallback go.
   - So do the `pipeline is None` / event_log "unit-test mode" branches. Tests should pass a pipeline; `test_finance_smoke` already does.
   - `clear_summoning_sickness` duplicates `finance_turn.py:345-354`.
5. **Four copies of the card factories.** `make_trader`/`make_order`/`make_strategy`/`make_asset`/`make_derivative`/`make_structure` live in `high_frequency.py:66-232`, `derivatives.py`, `quant.py` and `dark_arbitrage.py`. They diverge: HF sets `cd.dark_pool` (line 128), DA sets `cd._dark_pool` (line 105). Merge them into one module. Proof: identical shapes, and every card registers through the dicts at the bottom of each file.
6. **`FINA_CANDIDATE_DECKS` and its 4 builders** (`fina/decks.py:283-532`, about 250 lines). The only caller is `finance_tournament.py:421` behind `--include-candidates`.
7. **The LLM pilot harness**:
   - `scripts/play/finance_wet_test.py` (1,511 lines) is a second turn driver with its own pre-market and combat (`_run_pre_market_and_research`, `_resolve_declared_combat`);
   - `tests/test_finance_two_pilot_block_window.py` (1,184 lines) tests that harness, not the game;
   - `tests/test_finance_constructed_decks.py:81` also calls the harness.
   - Safe once the ultra-loop is retired for Finance and the new arena exists.
8. **Stale documents** (say what is no longer true):
   - `docs/strategy/finance.md` (363 lines, a dated bug log; its "Engine quirks" are false);
   - `docs/decks/FINA_*_plan.md` (478 lines);
   - `docs/games/finance_polish_punchlist.md` (lists bug 15 open; it is fixed for DA);
   - `docs/games/finance.md` §5, §8 and "Outstanding TODOs" (overflow rule, AI model);
   - `docs/sets/finm/balance_report.md` (points to `logs/finance_finm_balance_summary.md`, which is not in the repo);
   - `docs/rulebooks/finance_rulebook.{html,pdf}` and its 3 PNGs (claims overflow damage; FINA only);
   - `frontend/src/data/rulesSheets/finance.md` ("pay interest" does not exist; "bills 1 Capital Reserve" is per counter, not per Trader).
   - Replace them with the wiki (unit 17).
9. **Frontend decoration that is noise**: the fake price ticker (`finance.tsx:83-120`, 47 tokens scrolling), the CRT scanline overlay (1091-1102), and the MTG phase fallbacks in `PHASE_LABELS` (130-135).
10. **Low-value tests.**
    - `tests/test_finance_smoke.py` runs six vanilla placeholder Traders and only asserts that the game ends. `test_finance_bot_game.py` covers the same with real decks.
    - `tests/test_fina.py` re-asserts deck size, which the builders already assert.

These are not deletions. They are text that does nothing, fixed in units 5–6: flags written and never read, and a flag read and never written.
- Written, never read:
  - `fin_orders_suppressed_*` (Spoofing Algo, `high_frequency.py:440`);
  - `fin_order_locked_*` (OTC Behemoth, `dark_arbitrage.py:711`);
  - `fin_free_dark_pool_*` (Lit-Market Decoy, `dark_arbitrage.py:1553`);
  - `fin_forced_attackers` (Momentum Ignition, `high_frequency.py:1768`);
  - `fin_cant_block_*` / `fin_cant_attack_*` (Crossed Market, `dark_arbitrage.py:1451-1452`);
  - `fin_arb_buff_*` (Capital Structure Arb, `dark_arbitrage.py:1847`).
- Read, never written: `fin_arb_triggers_*` (Machine Learning Optimizer's ETB draw, `quant.py:834`).
- Wiped each turn although the card says "this game": `fin_dp_triggered_*`, used by Dark Liquidity Surge and Rho Leverage Amplifier. It is not in the preserve list at `finance_turn.py:1693-1711`.
- Dark Flow Engine and Shadow Protocol Module check `dark_pool` (`dark_arbitrage.py:2008, 2246`), so they discount only HF Orders, which never stage.
- FINM Scenario Library and Distress Screen are Assets whose "Draw a card." is a `resolve`, and Assets never resolve (`finm/cards.py:699, 765, 474-499`).

## 6. What a player meets

**At rest**
- A hand card shows: art strip, name, cost ("2L"), type, P/T for Traders, and rules text clamped to 2 lines (`finance.tsx:653-685`). That is about 15 words per card (estimate).
- Rules text across the pool: FINA averages 12–16 words per card, maximum 48 (Monopoly Position); FINM averages 6.5.
- A board Trader tile shows name, P/T, "TRADER" and FRESH/COMMITTED, about 5 words. No ability text, no keyword icons, no Leverage counter count.
- The board chrome holds 28 fixed strings (66 words), plus the 47-token fake ticker, plus up to 16 feed lines.
- Turn and phase appear twice: in GameViewLayout's header and in the board's centre block.
- Estimate: about 300 words on screen in mid-game.
- Keywords carry no reminder text: "Alpha Strike.", "Leverage 2.", "Arbitrage 1." (only Statistical Arb Clerk explains Arbitrage). No tooltips, no glossary.

**Flavor text**: none. 0 of 353 cards has a flavor field. Full rules text appears in the right-click `CardDetailModal` (`finance.tsx:479-585`) and in the left-click inspector.

**What happened and whose turn**
- The phase label pulses on your turn, with "TURN N" below it.
- The market feed (`modes/finance.py:252-313`) logs only: "X played/cast Y", "Y resolved/was countered", "X declared attackers", "X closed the market / ended the turn", and the generic "X acted".
- It never logs: AI attacks, blocks, damage, Traders liquidated, the Leverage tick, a Dark Pool trigger or its card, or draws. A combat shows only as life bars moving.
- Declared attackers are never highlighted (`isAttacker={false}`, `finance.tsx:874`).
- A refused play gives no reason: the engine returns no events (`finance_turn.py:683, 696, 700`).
- "CLOSE MARKET" must be pressed twice per turn with the same label: once ends the Trading Session and runs combat, once ends Settlement.

**Breaks shown from code or probe**
1. **Block step has no UI.**
   - When the AI attacks, the engine awaits the human's block for 300 s (`finance_turn.py:475-480`, `modes/finance.py:135`).
   - The client renders the BlockerPanel only from `gameState.finance_combat` (`finance.tsx:963-972, 1339`), and the server never sends that field (`session.py:807-847`).
   - The human sees "AWAITING OPPONENT", with CLOSE MARKET disabled.
   - After 300 s the attack resolves unblocked. Three timeouts in a row end the session (`modes/finance.py:139-143`).
   - Probe: 7 block prompts in 11 AI turns (hard).
2. **Block payload dropped** even if the panel appeared. The client sends a list (`useFinanceGame.ts:161`). The server accepts only a dict (`modes/finance.py:184`), but the model types it `list[dict]` (`models.py:180`).
3. **Response window cannot open.** Whenever the stack is non-empty, `session.py:827` reads `obj.characteristics.name`, which raises AttributeError (probe). `get_human_action` calls `get_client_state` at that moment, and `finance_turn.py:976-977` swallows the error as a pass. So the 243-line `ResponseWindow.tsx` never shows, and the human can never counter.
4. **One attacker per turn.** Each attacker click sends one `FIN_DECLARE_ATTACKERS` (`finance.tsx:1017, 1023`), and the engine replaces the list (`finance_turn.py:612-614`). "Click an enemy Trader" implies attacking a Trader; the engine ignores `target_id`.
5. **Activated abilities are dead.** The board never uses `onActivateAbility`, and the engine path imports a missing function. Probe: Capital Skimmer does nothing. Affected: Capital Skimmer, High-Speed Network, Order Matching Engine, Greeks Dashboard, Backtesting Engine.
6. **HF Dark Pool Orders do nothing.** HF factories set `dark_pool`; the engine checks `_dark_pool` (`finance_turn.py:801`). Probe: Dark Pool Flash Order costs 1, goes to the graveyard, deals 0. The human's deck has 4. Spoofed Bid and Regulatory Halt share the flaw.
7. **Hand-limit discard is random for a human** (`finance_turn.py:1644-1649`).
8. **Text that lies**:
   - Direct Market Access "Static" lasts one turn.
   - All-In pumps a Trader that cannot attack.
   - The cards listed at the end of §5.
   - Sub-Penny Intercept needs an attacking Trader, but no combat window exists.
   - Pre-Market Raid's "opponent's Trading Session only" is not enforced.
   - Deck comments disagree with card stats (for example "Hedge Fund PM {5} 4/4" vs the card's {7} 2/4).
9. **Medium AI never attacks an empty board** (probe). A human who plays no Traders is never pressured.
10. **No deck choice and no first-player coin.** The human is always HF, on the play. Guess: the human seat is added first; not verified in session code.
11. **Art**: 150 PNGs for 173 FINA cards and none for 180 FINM cards. The candlestick fallback shows.

**Rules page, wiki, intro**
- The Lab's `?` rules sheet (`RulesSheet.tsx:42`) shows 15 lines of `rulesSheets/finance.md`, with the two errors in §5 item 8.
- A generated PDF and HTML rulebook sits in `docs/rulebooks/`, linked from nowhere in the client and claiming overflow.
- There is no wiki and no introduction screen.

## 7. Units of work (smallest first)

| # | Change | Deletes | Proved by | Depends |
|---|---|---|---|---|
| 1 | Fix the blocker call to `choose_blockers(state, attackers, opponent_id)` at `finance_turn.py:471`, and in the tournament and smoke wrappers. | — | A regression test that drives `_run_combat` with an AI defender holding a wall and asserts `BLOCK_DECLARED` and damage on the blocker. Re-run the probe and expect blocks > 0. | — |
| 2 | Fix `session.py:827` to use `obj.name`. | — | A test that `get_client_state` with a non-empty `fin_stack` and a prompted human returns `finance_pending_response`. | — |
| 3 | Human block step: the engine records `finance_combat` {phase, attackers, defending_player} while awaiting blocks, and the session serializes it. Accept list-of-dict blockers in `modes/finance.py`. | — | A server test: AI attacks, the human's state shows the prompt, a submitted block yields `BLOCK_DECLARED`. A vitest that BlockerPanel renders from that state. | — |
| 4 | Multi-attack UI: toggle several attackers and send them in one action. The engine de-duplicates and appends. Highlight declared attackers. Remove the enemy-Trader "target". | Single-attacker click path | Engine test (3 attackers all deal damage) and a vitest. | — |
| 5 | One FINA card-factory module with a single Dark Pool flag read by the engine, Dark Flow Engine and Shadow Protocol Module. | The 4 factory copies | Per-card test that each of the 12 Dark Pool Orders stages and fires through the real turn loop; Dark Flow Engine discounts DA Orders. | — |
| 6 | Honour or retext each dead flag and wiped counter in §5. Make Direct Market Access a persistent static. Fix FINM All-In (make it an attack or block bonus) and Scenario Library / Distress Screen. | The flag writes that stay unread | A fire test per card through `run_turn` (effect visible in state) and a census that every `turn_data` write has a reader. | 5 |
| 7 | Decide the Order timing rule. Either add a priority window at declare-blockers, or make Orders own-turn-plus-response and retext or cut the combat tricks (Sub-Penny Intercept, Efficient Frontier, Cancel Order, Pre-Market Raid). | Unusable cards, if cut | Tests that each kept trick has a castable moment. | — |
| 8 | Activated abilities: a finance `activate_ability` path, a client button on the tile, and an action for the bot. | The broken import | Capital Skimmer pings, Order Matching Engine pumps, through a turn-manager action. | — |
| 9 | Market feed: log attacks, blocks, damage, Liquidated Traders, Leverage tick, Dark Pool reveal and draws, each as an icon line. Give a reason string for refused plays. | "X acted" | A scripted-turn test asserting the log lines; a vitest. | 3 |
| 10 | Human discard prompt at the hand limit. Deck choice on the Draft door for all 11 decks, and a random first player. | Random human discard | Engine and server tests; vitest on Home. | — |
| 11 | `finance_actions.py`: a pure `legal_actions(state, pid, window)` plus `apply`, used by the server, the bot and tests. Use the real cost query. | `_can_afford` re-implementation | Property test: over random states, every legal play is accepted by the engine and every refused play is absent. | 5, 7, 8 |
| 12 | Sound clone: replace closure-captured `obj` reads and writes with id lookups, or a replay clone (seed + action log). | — | Step a clone 200 random legal actions and assert the original's state hash is unchanged. | 11 |
| 13 | Card-effect table for the evaluator: FINM derived from `CardSpec`; FINA's 173 tagged once offline (Haiku draft, checked by a per-card test). | — | Test: every card in `FINANCE_CARDS` has an entry, and its tagged effect matches the interceptor harness result. | — |
| 14 | Arena: rewrite `finance_tournament.py` as a seeded arena reporting winrate with CI, casts per card, blocks and attacks per game, and ms per decision. | `FINA_CANDIDATE_DECKS` | Runs headless; its output is the measure for 15 and 19. | 1 |
| 15 | New bot: a turn planner over `legal_actions`, combat solved against the opponent's best blocks with effective P/T and remaining toughness, the evaluator from §4, and determinized opponent hands. | `finance_adapter.py` (2,496 lines) | Arena: ≥70% against the old hard and medium on all 11 decks, both seats. Every card in each deck cast in self-play (fire census). p95 decision under 1 s. | 1, 11, 12, 13, 14 |
| 16 | Card faces and screen: keyword icons with tooltips plus a glossary; Leverage counters and remaining toughness as numbers on tiles; hand cards as cost, P/T and icons, with full text in the inspector. Phase-aware button labels ("Attack" / "End turn"). | Ticker, scanlines, duplicate turn/phase block | Vitest plus a screenshot word count under a set target (for example ≤120 words at rest). | 4, 9 |
| 17 | Wiki and two-screen intro: generated from the card registry (cards, keywords, exact rules); 2 intro screens (turn and resources; combat and blocks). | §5 item 8 docs, rules sheet | Test: every keyword in card text has a glossary entry; the wiki rules match engine constants (30 Capital, 10 Liquidity, 7 hand, 3 Structures). | 5–8 |
| 18 | Retire the LLM pilot harness for Finance. | `finance_wet_test.py`, its 1,184-line test, the harness bug log | ci_quick passes without them. | 14 |
| 19 | Deck pass with the working bot: make each archetype a pinnacle. Fix Restructure's wasted refund. | Dead slots | Arena spread within the owner's band, against the strongest bot. | 15 |

## Doubts (not settled by reading)

- Do Block Trade Sweep and Flash Crash Event read printed or remaining toughness?
- When a Dark Arbitrage Dark Pool Order fires on the AI's turn with a human controller, does the pending choice it creates pause the engine?
- Does the client learn the staged card's identity? `finance_dark_pool` sends the object id to both players, and the card sits in EXILE.
- Does a 4th Structure lose its Liquidity? From reading: the cost is paid at `finance_turn.py:706` before the cap prevents the zone change. Not probed.
- Is the human always on the play? The add order in `routes/match.py` was not traced.
- Does Tick Data Archive fire live now that its flag is preserved? The adapter still refuses to cast it.
- Hard vs medium relative strength: no tournament was run.
- Whether the owner wants "ultra" (LLM) kept as a Finance opponent.
