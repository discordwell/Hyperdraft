# FIN-4: Finance: the person blocks, answers, chooses and discards, and a refused move says why

Wave 3. Needs FIN-3 and SRV-2 (both merged on `hd-bots` at `2851400b8`). Later units that need it: FIN-5 and FIN-6 (wave 4) take the same files next; FIN-7 builds `legal_actions` on the refusal checks this unit writes. Plan: `docs/draft-door/PLAN.md` §4.7, Finance row FIN-4; §4.9 items 93, 94, 95, 108, 111 and 113; §5, the row "Finance's open doubts". Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be made clear. In Finance today a person cannot block, cannot pick a target in time on the bot's turn, cannot choose a discard, and never learns why a move did nothing. The engine asks for a block, but the server never shows the board the question. It asks for a Dark Pool target, but does not wait for the answer. It picks a person's discard at random. And it decides every move without saying what it decided. This unit makes each of these a question the person sees and an answer the engine waits for.

**What a player sees when it is done:**

- **The bot attacks, and the block panel opens at once.** It lists each attacker with its current numbers, offers your untapped Traders for each, and has Confirm and Take Hits. Today the engine waits 300 s for a block the board never asks for, the board reads "AWAITING OPPONENT" with CLOSE MARKET disabled, and the attack then lands unblocked (`finance.play.md` break 1, lines 54-61). The board draws its panel only from a `finance_combat` field that the server never sends (`finance.tsx:981-990`).
- **Your Dark Pool Order fires on the bot's turn, and the bot waits for your pick.** The 2 damage of Dark Pool Flash Order lands before the bot plays or attacks. Today the bot's whole Trading Session, combat included, runs first, and the damage lands when you answer, or never (FIN-2's report, lines 212-227).
- **A refused move says why.** Playing a card you cannot afford answers "Need 3 Liquidity, you have 1", and the feed writes no "played" line. Today every Finance move answers "Action accepted", and the feed says "played" for a card that stayed in your hand. The same holds for an attack with a Trader that cannot attack, a block with a Trader that cannot block, and a response that cannot be cast.
- **You choose your discards.** At Market Close with more than 7 cards, a box asks which cards go. Today a random card goes with no prompt (`finance_turn.py:1484-1488`).
- **The board opens where the browser blocks storage.** Today the settings box, the response-window timer and the sound hook read `localStorage` with no try/catch, and the board throws on render (FE-3).
- **The person does not learn which card the bot staged** in the Dark Pool. Today the feed says "Bot played Dark Pool Flash Order." and the state sends that card's id as the staged card (§5 doubt, probed for this brief).

**What a caller sees:**

- `FinanceTurnManager` reports its answer to a person's move through SRV-2's contract, `human_action_result`.
- A targeted Order or Strategy played with its target in `targets` takes that target. No second prompt opens (today Quote Stuffing Burst asks again through a pending choice, PUZ-fin).
- An exception raised by the human handler in a response window reaches the caller of `run_turn`. Today `_poll_response` reads it as a pass (FIN-3).

**Nothing else changes.** Bot-against-bot games play the same, event for event. The request shapes the board sends stay as they are.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §3.1, the Finance row and the shared breaks under the table;
  - §3.3 items 1 to 3;
  - §4.2: "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files";
  - §4.3, the rows for `session.py`, `models.py`/`game.ts`, `base.py`, `routes/match.py`, `pending_choice_helpers.py`, `snapshot_recorder.py` and the fixtures;
  - §4.7, Finance rows FIN-3 to FIN-7;
  - §4.9, items 93 to 113;
  - §5, the row "Finance's open doubts".
- `docs/draft-door/games/finance.md`: §1 items 2, 4 and 5 (lines 14-23); §3 "Order of calls" (lines 98-104); §6 "What happened and whose turn" (lines 278-284) and "Breaks shown from code or probe" items 1, 3 and 7 (lines 287-298); §7 units 3, 9 and 10 (lines 321, 327, 328); "Doubts" (lines 339-348).
- `docs/draft-door/games/finance.play.md`: break 1 (lines 54-61); "What is not clear" (lines 125-158), with "Whose turn it was" (lines 135-138) and "The hand count over its limit" (line 155). Break 9 (line 115) is FIN-5's; read it so you leave it alone.
- `docs/draft-door/wave-2/SRV-2.md`, step 3 (lines 99-113): the answer contract.
- Wave-2 reports:
  - `wave-2/reports/SRV-2.md`: "The answer contract as built" (lines 147-156) and "Breaks met" (lines 202-213);
  - `FIN-3.md` whole: proof 1's event-log recorder, proof 6's server demo, "Breaks met" (lines 245-254);
  - `FIN-2.md`: "The human path at the head" (lines 212-227);
  - `PUZ-fin.md`: the loader (lines 11-23) and "Breaks met" (lines 211-218);
  - `INTEGRATION.md`: the finance row of the recordings table (line 604), the first row of "After the verifier" (line 619), "Still open for wave 3" (lines 635-645).
- The code:
  - `src/engine/finance_turn.py`: lines 1-160, 354-560 and 834-1153; `_choose_discard` (`:1469-1489`);
  - `src/server/modes/finance.py` whole;
  - `src/server/modes/base.py:163-365` (`broadcast_state`, the shared loop, `get_human_action`, `submit_human_action`);
  - `src/server/session.py:447-466` (`finish_match`), `:984-1023` (`_get_human_action`: how the MTG path waits on a person's choice) and `:1047-1081` (`handle_choice`);
  - `src/engine/pending_choice_helpers.py:60-130` and `:225-272`;
  - `src/engine/finance_combat.py:107-152` (legal attackers and blockers);
  - `frontend/src/games/finance.tsx:685-782` (`BlockerPanel`) and `:905-1100`;
  - `frontend/src/games/finance/{SettingsPopover,ResponseWindow}.tsx`, `frontend/src/hooks/{useFinanceGame,useFinanceSounds}.ts`, `frontend/src/pages/FinanceGameView.tsx`;
  - `tests/ai/finance/puzzle_setup.py:360-460`;
  - `tests/server/snapshot_recorder.py:381-385` and `:443-530` (how the recorder answers a Finance game);
  - `tests/test_finance_human_block.py` (the model for a session test).

## Files you own

- `src/engine/finance_turn.py`
- `src/server/modes/finance.py`
- `frontend/src/games/finance.tsx`: the block step (where it reads the combat prompt, and the hand footer's line while the block prompt is open), and nothing else
- `frontend/src/games/finance.test.tsx` (FIN-3's; add your cases)
- `frontend/src/games/finance/SettingsPopover.tsx`, `frontend/src/hooks/useFinanceSounds.ts`: the storage calls
- `frontend/src/hooks/useFinanceGame.ts`: the refusal shown and cleared (step 8)
- `frontend/src/games/finance/ResponseWindow.tsx`: in the plan's file set; no change is expected. Change it only if a step cannot be done without it, and say why.
- `tests/ai/finance/puzzle_setup.py`: the `play_card` branch of `_apply` (`:443-453`) and the module docstring's `play_card` line (`:17-19`) only (step 5; §4.2 "Puzzle files move with the change")
- `prompts/ultra_ai/finance.md`: the "Pending choice flow" block (`:72-80`) only (step 6)
- New: `tests/test_finance_human_prompts.py`, `frontend/src/hooks/useFinanceGame.test.ts`

The planner's file check names `frontend/src/games/finance/*`. The block panel lives in the sibling `frontend/src/games/finance.tsx`, and the loader in `tests/ai/finance/`. No other wave-3 unit names either, checked against the planner's list.

## Do not touch

- `src/server/session.py` (MTG-5), `src/server/models.py` and `frontend/src/types/game.ts` (SCP-4), `src/server/routes/match.py` (YGO-3). New per-game fields go in `mode_state`, which `GameStateResponse` and `GameState` already hold (`models.py:605`, `game.ts:486`). The `/choice` route and `session.handle_choice` are used as they are.
- `src/server/modes/base.py`: no wave-3 unit owns it. Override in `modes/finance.py` what Finance needs.
- `src/engine/pending_choice_helpers.py` (§4.3: the sent target is read in the Finance play path, not there), `src/engine/game.py` (ENG-RNG), `src/engine/finance.py`, `src/engine/finance_combat.py`, `src/engine/finance_stack.py`.
- `src/cards/finance/**`, the card tests, `tests/test_finance_card_bugs.py`, `tests/test_finance_hf_pending_choice.py`: FIN-6 (wave 4).
- The broad `except Exception: pass` blocks in `finance_turn.py` around a card's resolve (`:1109`), `dynamic_cost` (`:592`), the cost query (`:609`), `cast_prerequisite` (`:632`), the `action_log_handler` calls (`:662`, `:812`, `:1027`, `:1075`, `:1130`) and staging's `setup_interceptors` (`:766`): FIN-6. Move them unchanged if you move the code around them; write no new one.
- `frontend/src/components/actions/ChoiceModal.tsx`, `frontend/src/hooks/usePendingChoice.ts`: shared. The board's tiles, faces, the stack's numbers and the target picker's printed numbers are FIN-5's; feed lines and button labels are FIN-8's.
- `tests/server/**`: shared tests and the recorder. A test there that your change flips is reported, not edited (§4.2). Put new tests in `tests/test_finance_human_prompts.py`, which `tests/conftest.py` files under Finance.
- `tests/fixtures/**`: never commit a recording.

## Open items (reproduce each at the base before any edit)

| Item | Found by | How to reproduce | Step |
|---|---|---|---|
| The block prompt never reaches the board | `finance.md` §6 break 1; still true after the wave-2 closing, which fixed only the request shape | A session test in the shape of `tests/test_finance_human_block.py`: when the engine asks the human to block, `get_client_state(human)` holds no `finance_combat`, neither at the top level nor in `mode_state` | 3 |
| 93: the human's Dark Pool choice does not pause the bot's turn | FIN-2 | `human_dp_probe.py <repo> "Dark Pool Flash Order"` (the run's scratch folder, under `hd/w2/FIN-2/`): expect `bot_session_finished=True` and `target_damage_before_answer=0` | 4 |
| 94: a targeted Order ignores the target sent with it | PUZ-fin | `probe_qsb.py <repo>` (the run's scratch folder, under `hd/w3/_plan/fin4/`): `tm._play_card_action(human, qsb, [b])` with two friendly Traders and no AI seat. At `2851400b8` it printed `pending choice left: target`, and neither Trader's power moved | 5 |
| 95: `_poll_response` reads an exception from the human's handler as a pass | FIN-3 | `run_turn` for a bot seat that casts an Order, with a human handler that raises `RuntimeError` in the response window: at the base `run_turn` returns normally | 2 |
| 111: an action after which the engine waits on no human returns after 30 s with "action timed out" | FIN-3 | Run `server_multi_attack_demo.py <repo>` (the run's scratch folder, under `hd/w2/FIN-3/`): its CLOSE MARKET answers `(False, 'action timed out (>30s)')`, because the demo runs only `_run_trading_session`. Then play one full human-against-bot match through `session.handle_action` for 6 turns and time every action. A guess, from reading: in a full match the engine always asks the person again, so nothing waits 30 s; the verifier's HTTP games took 2 to 5 s each. Report the times. Steps 4 and 6 add waits on a person's choice; each must release the request that led to it (their proofs bound it at 1 s) | 4, 6 |
| 113: `SettingsPopover.tsx:30`, `:39`, `:63`, `:70` and `useFinanceSounds.ts:46` use storage with no try/catch | FE-3 | A vitest that renders `FinanceGameBoard` with a `window.localStorage` whose getter throws: it throws at the base (`useResponseTimer` → `readTimer`) | 8 |
| 108: the puzzle loader depends on the combat manager's pipeline | PUZ-fin | This unit does not change how the combat manager gets its pipeline. Step 5 changes what a play with a target leaves, and the loader follows | 5 |
| §5 doubt: does the client learn the staged card? | `finance.md` "Doubts" | `probe_dp_identity.py <repo>` (same folder): the bot stages Dark Pool Flash Order. At `2851400b8` the human's state had `finance_dark_pool` equal to the card's id, and its log read "Bot played Dark Pool Flash Order." with that id | 7 |
| §5 doubt: does a Dark Pool choice pause the engine on the AI's turn? | `finance.md` "Doubts" | Settled by item 93: it does not | 4 |

Also reproduce, for steps 1 and 6: an unaffordable `FIN_PLAY_CARD` answers `(True, "Action accepted")` and the feed gains "played"; a person over 7 cards at Market Close loses a random card with no prompt.

## Change

Do the steps in this order and commit each green step on its own, so each recording difference traces to one commit.

### Step 0. Record the base

- `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/ai/finance tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py tests/server/test_client_state_snapshots.py`. Keep the output.
- Copy FIN-3's `record_fin.py` (the run's scratch folder, under `hd/w2/FIN-3/`) into your scratch folder. Run it twice at the base; the two runs must be byte-identical. It plays four seeded bot-against-bot games and records every event, ids renumbered.
- Record Finance: `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.base.json`.
- Reproduce every open item above and keep the output.

### Step 1. The engine's answer, and a reason for every refusal

SRV-2 built the channel (`base.py:296-365`; contract in `wave-2/SRV-2.md` step 3). Finance adopts it here.

1. `FinanceTurnManager.__init__` (`:114-127`) defines `self.human_action_result: tuple[bool, str] | None = None`.
2. **The rule.** For every action dict that came from `human_action_handler`, the engine stores `(ok, reason)` as soon as it has decided to take or refuse it. It stores before it runs anything that can wait on a person: a priority window, the bot's turn, a choice (step 4). `submit_human_action` reads the answer once the engine asks again or the game ends. So an end action that ends the game in combat still answers ok (`tests/server/test_mode_loop.py::test_the_action_that_ends_the_game_returns_at_once[finance]`).
3. **Plays.** Pull the checks at the top of `_play_card_action` (`:557-633`) into one method that changes nothing and returns the cost or a refusal reason, in today's order: the card exists, it is in the player's hand, Liquidity covers the cost (computed as today, `:578-610`), a Dark Pool consumer finds a staged Order (`:619-627`), and `cast_prerequisite` holds (`:628-633`). `_play_card_action` calls it first and returns `[]` on a refusal, as today, so bots and the puzzle loader see no change. Reasons a person can read, for example "Need 3 Liquidity, you have 1", "Off-Exchange Position needs a staged Dark Pool Order".
4. **The action loop** (`_action_loop`, `:505-551`). For a person:
   - an end action (`:526-527`): store ok, then break;
   - a play (`:529-536`): store the refusal and ask again, or store ok and play. A play with no `card_id` is refused;
   - an attack declaration (`:538-544`): refuse it outside the Trading Session, and refuse it when any named Trader is not in `finance_combat_manager.get_legal_attackers(player_id)` (`finance_combat.py:107-128`). The reason names the Trader and why ("Market Maker entered this turn", "is tapped"). An empty declaration is legal, and a Trader named twice still attacks once (FIN-3's dedupe, `:544`; `tests/test_finance_multi_attack.py` holds it). A refused declaration leaves the last accepted one in place;
   - any other action type (a block, a response, an activation): refuse it with a reason, and ask again. Finance has no activation path until FIN-6.
5. **The block prompt** (`_run_combat`, `:421-427`). A `FIN_DECLARE_BLOCKERS` is checked: each attacker it names is attacking in this combat, each blocker is in `get_legal_blockers` (`finance_combat.py:130-152`), and no blocker is named twice. A refused block stores its reason, and the engine asks the person again. Any other action is "no blocks", as today, and answers ok. Keep this: the recorder answers every off-turn prompt with an empty `FIN_DECLARE_BLOCKERS` (`snapshot_recorder.py:381-385`).
6. **The server's half of the block check** (`modes/finance.py:120-133`). `dict(pairs)` keeps the last of two pairs that name one attacker. Refuse a request that names an attacker twice, with a reason, before it reaches the engine.
7. **Responses** (`_poll_response`, `:875-915`, and `_run_priority_loop`, `:834-873`). A `FIN_PLAY_RESPONSE` whose cast `_cast_response_to_stack` refuses (`:917-968`: not in hand, not an Order, a Dark Pool Order, cost) stores the refusal with its reason and counts as a pass, as today. Do not re-ask: `ResponseWindow.tsx` keeps its `submitted` flag until the top card changes (`:57-72`), so a re-asked window would take no click and no auto-pass. A pass, or any other action, answers ok.

Regression tests in `tests/test_finance_human_prompts.py`, through `session.handle_action` on a match made by `create_match` (see `tests/test_finance_human_block.py`), each failing at the base:

- an unaffordable play answers `(False, <reason naming Liquidity>)`, the card stays in hand, no "played" line is written, and the next move is taken;
- an attack naming a summoning-sick Trader answers `False` with the Trader's name;
- a block naming a tapped blocker answers `False`; the engine asks again, and a legal block then lands as `test_finance_human_block.py` checks;
- `FIN_END_TURN` and `FIN_PASS_RESPONSE` answer `(True, "")`.
- The plan's proof "the response window opens with a non-empty stack" (added by the wave-3 checker, 2026-12-13): a scripted bot casts an Order on its turn; when the engine asks the human to respond, the human's client state shows that card on the stack and names the human as the seat that may respond (the fields `ResponseWindow.tsx` reads), and a `FIN_PASS_RESPONSE` then lets the Order resolve. SRV-2 made the pass reach the mode, so this may pass at the base: if it does, list it as a guard, not a regression test.

### Step 2. An exception in the human's handler surfaces

In `_poll_response` (`:892-899`), remove the `except Exception: return None` and keep the `finally` that clears `pending_response_player`. A game that ends while the window is open cancels the pending future (`session.finish_match`, `session.py:460-462`), which raises `CancelledError`; `except Exception` never caught that, so nothing changes there.

Regression test: `run_turn` for a bot seat whose scripted adapter casts one Order that has a `resolve` and no target, with the other seat's `human_action_handler` raising `RuntimeError("boom")`. The error reaches the caller, and `pending_response_player` is `None` afterwards. Model it on `tests/test_finance_bot_errors_surface.py`.

### Step 3. The block prompt reaches the board

1. `FinanceTurnState` (`:80-89`) gains `awaiting_blocks_from: Optional[str] = None`. `_run_combat` sets it to the defender just before it asks a person to block (`:421-422`) and clears it in a `finally`, as `_poll_response` does with `pending_response_player`.
2. `FinanceModeAdapter.client_fields` (`modes/finance.py:212-253`) sends, while it is set, `mode_state["finance_combat"] = {"phase": "declare_blockers", "attacking_player": <active seat>, "defending_player": <defender>, "attackers": [{"attacker_id": id}, ...]}`. The attackers are the declared ids (`fin_turn_state.attackers_declared`) whose Trader is on the battlefield with `state.attacking` set. With no block prompt open, send no `finance_combat` key. This is the shape the board already expects (`finance.tsx:981-986`).
3. `finance.tsx:981`: read the prompt from `gameState.mode_state?.finance_combat`, not from a top-level field. `BlockerPanel` (`:693-782`) and its wiring (`:1322-1330`) stay as they are.
4. While the block prompt is open, the hand footer (`:1491-1494`) does not read "AWAITING OPPONENT": the game is waiting on you. Use at most 3 words (FIN-8 rewrites the board's lines).

Proofs:
- Session test: a scripted bot attacks with one Trader (the `AttackWith` adapter of `tests/test_finance_human_block.py`). When the engine asks the human to block, `get_client_state(human).mode_state["finance_combat"]` equals the shape above. After the block, the next state has no `finance_combat`. At the base the key is missing.
- Vitest, in `finance.test.tsx`: a state whose `mode_state.finance_combat` names an enemy attacker and you as defender renders the panel with the attacker's name. Choosing your Trader and pressing Confirm calls `onDeclareBlockers([{attacker_id, blocker_id}])`; Take Hits calls it with `[]`. A state that carries the prompt only at the top level renders no panel. At the base the first case renders nothing.

### Step 4. A choice a person owes pauses the engine

1. `FinanceTurnManager` gains `self.human_choice_handler = None`, an async `(player_id, state) -> None` the server wires. Add one method, for example `_await_human_choices()`. While `state.pending_choice` belongs to a seat not in `ai_players` and the handler is set, it awaits the handler. It stops when the game is over, or when the same choice is still pending after the handler returns. Cap it at 16 rounds, as `drain_pending_choices_for_ai` does (`pending_choice_helpers.py:131-163`). With no handler set (bot-against-bot, the puzzle loader, every engine test), it does nothing.
2. Call it:
   - in `_run_trading_session` right after the phase start (`:366`), where the Dark Pool fires (`finance.py:161-200`);
   - in `_resolve_stack` (`:1035-1046`) after each item resolves, where a person's Order or response that asks a target leaves its choice. After each item, not after the whole stack: `state.pending_choice` is one slot, so a second item's choice would overwrite the first's.
3. `FinanceModeAdapter` gains the handler and wires it in `setup_game` under the same condition as `human_action_handler` (`modes/finance.py:66-70`). It waits as the MTG path does (`session.py:984-1023`), with these steps:
   - set `session._action_processed_event` and clear it, as `get_human_action` does (`base.py:266-268`). This releases the request that led here, so the person's End Turn returns at once (item 111);
   - set `session._pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id` exactly as `session.py:995-997` does. Then `session.handle_choice` (`:1047-1081`), the `/choice` route and the recorder (`snapshot_recorder.py:443-447`, `:510-518`) all answer it with no change to their files;
   - broadcast the state, then wait up to `HUMAN_ACTION_TIMEOUT_S`;
   - on a timeout, answer with `callback_data["heuristic_pick"]` when the choice has one, else its first `min_choices` options, through `session.game.submit_choice`;
   - if `finish_match` cancelled the future (the game is over), return quietly. A cancellation of the game loop's own task must still propagate;
   - clear the three session fields if they still name this choice.

Regression test: a session where the human has staged Dark Pool Flash Order and the bot holds one Trader. The scripted bot records each `choose_play_action` and `choose_attackers` call with that Trader's damage at the time. The human ends the turn (Trading Session, then Settlement). Assert:
- that `FIN_END_TURN` returns within 1 s;
- the human's client state holds a `target` choice listing the bot's Trader;
- the bot has made no `choose_play_action` or `choose_attackers` call;
- after `session.handle_choice(choice.id, human, [trader])`, the Trader has 2 damage, and the bot's first call saw it at 2.

At the base, the bot's calls come first and the request returns only when the human is next asked. Under load, rerun a time bound that misses twice and report the times.

### Step 5. A targeted Order takes the target sent with it

1. In `_resolve_stack_item` (`:1048-1153`), right after the `try`/`finally` around `resolve_fn` (`:1083-1113`) and before FIN_CARD_RESOLVED (`:1115`), outside the broad `except`, so its errors surface:
   - if `state.pending_choice` is a `target` choice for the item's controller, from this card (`source_id == card_id`), with `max_choices == 1`;
   - and the item's target (`target_id`, `:1086-1092`) is one of its option ids;
   - then answer it with `self.state._game.submit_choice(choice.id, controller, [target_id])`. `submit_choice` emits the events itself (`game.py:1487-1534`); add them to `events` and do not emit them again.
   A sent target that is not an option leaves the choice for the person, and step 4's wait asks. Report this design call. Refusing the play would need the options before the cost is paid, which is FIN-7's `legal_actions`.
2. The eight cards whose `resolve` asks for one target: Sub-Penny Intercept, Pre-Market Raid, Cancel Order, Quote Stuffing Burst, Circuit Breaker Trip and Pump-and-Dump (their `resolve` at `high_frequency.py:856`, `:931`, `:1108`, `:1180`, `:1257`, `:1603`), and Forced Liquidation and Capital Structure Arb (`dark_arbitrage.py:991`, `:1614`). Dark Pool Orders choose when they fire, not when they are staged, so a target sent at staging is not read.
3. The loader follows the engine (§4.2). In `_apply`, the `submit_choice` branch for a play (`puzzle_setup.py:448-453`) can no longer be reached for a target `legal_now` offered. Replace it with a check that no target choice is left after the play, raising `PuzzleError` if one is. `_plays` (`:384-397`) still plays with no target and reads the options, so it is unchanged. Fix the docstring line (`:17-19`) to match.

Regression tests: Quote Stuffing Burst played through the session with `targets=[[b]]`, where `b` is not the highest-power Trader (its `heuristic_pick`). No choice is left, `b` reads +3 power, and the other Trader is unchanged. And a parametrized test over the eight cards, through `_play_card_action` with no AI seat. Each case builds the board its resolve offers options from, and sends an option that is not the `heuristic_pick` where the board has two. The effect lands on the sent target, and no choice is left. A case you cannot build is named in the report with why. Then run `tests/ai/finance/test_puzzles.py`: all 167 pass.

### Step 6. The person chooses the discards

1. `_run_market_close` (`:469-499`). For a seat in `ai_players`: unchanged (`_choose_discard`, `:1469-1481`). For a person with `human_choice_handler` set: one `PendingChoice` of `choice_type="discard"` with `min_choices = max_choices = len(hand) - 7`. Its options are the hand's cards as `{"id", "label": name, "description": cost and type}`, and its `handler` only records the selection and returns `[]`. Await it with `_await_human_choices()`, then discard each chosen card through `_discard_card` (`:1411-1440`), so a person's discard emits the same events as a bot's. A missing or short selection (a timeout) discards from the end of the hand.
2. For a person with no handler, discard `hand[-1]` as today's no-handler branch does. Delete `random.choice` (`:1488`) and `import random` (`:30`), its only use.
3. `prompts/ultra_ai/finance.md:72-80` sends `"selected":[0]`. Finance options carry an `id` and no `index`, so `validate_selection` refuses that (`types.py:1499-1517`), and a discard can need several picks. Say to send between `min_choices` and `max_choices` option ids from `pending_choice.options`.

Regression test: a session where the human holds 9 cards at Settlement and ends the turn. `FIN_END_TURN` returns within 1 s; the human's state holds a `discard` choice of 2 among those 9; the bot's turn has not started. After `handle_choice` with two ids, those two are in the human's graveyard and the other 7 in hand. At the base a random card goes, with no choice.

### Step 7. The staged card stays hidden (§5 doubt)

Reproduce first with `probe_dp_identity.py` (open items). The cause: `_log_ai_action` writes "<seat> played <name>." with the card's id (`modes/finance.py:154-184`; the engine calls it before staging, `finance_turn.py:659-663`), and `finance_dark_pool` sends that same id to both seats (`:249`). The Draft door's bot plays Quant, which holds no Dark Pool Order, so a player meets this only against Dark Arbitrage or High Frequency; it is still hidden information on screen (PLAN §3.3 item 2). The fix:

- a staged Dark Pool Order is logged as "<seat> staged a Dark Pool Order." with no card id, for either seat: in `_log_ai_action` and in `_move_log` (`:186-210`), by the card definition's `_dark_pool` flag;
- `finance_dark_pool` sends the id only to the seat that controls the staged card, and `"staged"` to anyone else. The board reads it only as true or false (`useFinanceGame.ts:123-127`, `SpectatorGameBody.tsx:290`, `ReplayView.tsx:264`).

Regression test: the probe as a session test. After the bot stages, neither the human's client state nor its `game_log` names the card or carries its id; the bot's own seat still gets the id. It fails at the base.

### Step 8. Storage, and a refusal the board shows

1. One pair of helpers, in `SettingsPopover.tsx`, reads and writes a setting in try/catch and falls back to the default: timer 10 s, sounds on. `readTimer`, `readSounds`, both setters (`:28-72`), `useResponseTimer` (`:168-178`) and `soundsEnabled` in `useFinanceSounds.ts` (`:43-48`) use them.
2. `useFinanceGame.sendFinanceAction` (`:18-47`) already shows a refusal's message (`setError`, shown by `FinanceGameView.tsx:167-171`). Clear it when a later move is accepted, so a stale reason does not stay on screen.

Proofs:
- Vitest in `finance.test.tsx`: with a `window.localStorage` whose getter throws, and again with one whose methods throw, `FinanceGameBoard` (with the real `useFinanceSounds`) and `SettingsPopover` render; the timer and sound controls still change in memory. At the base the render throws. Define each stub with `Object.defineProperty(..., { configurable: true, ... })` and restore it after the test: FE-4's `src/test/setup.ts` reinstalls a working storage before every test this wave, and a stub that cannot be redefined would break the next test on the merged head (added by the wave-3 checker, 2026-12-13).
- Vitest in `useFinanceGame.test.ts`, with `matchAPI.submitAction` mocked: a refusal sets the error, and an accepted move clears it.

### Step 9. Check the recording, then the suite

See "Recordings" below, then run the proofs.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** These are steps 1 to 8's. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step.
2. **The new file**: `python3 -m pytest -q -p no:cacheprovider tests/test_finance_human_prompts.py` passes, twice.
3. **Bot games are unchanged.** `record_fin.py` at your head equals both base runs byte for byte (`cmp`); give the event and turn counts of the four games. A difference means a step touched the bot's path: find it.
4. **The Finance suite and its neighbours**: step 0's pytest command. Everything that passed at the base passes, apart from the ids under "Tests your change flips"; give the counts at both commits.
5. **The puzzle file**: `python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_puzzles.py` passes all 167.
6. **No global random left**: `git grep -n "random" -- src/engine/finance_turn.py` prints nothing.
7. **The board reads the prompt from `mode_state` only**: step 3's vitest includes a state that carries the prompt at the top level and not in `mode_state`, and it renders no panel.
8. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> --plan finance` prints the domain and its pytest arguments; run those, and they pass apart from the ids this brief names. Do not let `ci_quick.sh` run its frontend step at this base: it runs `npm test` with the packages' own Vite cache, which is hd-bots' while `node_modules` is linked (§4.9 item 134; FE-4 fixes it this wave). Proof 9 runs the client checks with your own `cacheDir`.
9. **The client**: from `frontend/`, with `node_modules` linked to hd-bots' packages (not committed) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` (FIN-3's report, proof 9):
   - `npx vitest run --config <scratch config> src/games/finance.test.tsx src/hooks/useFinanceGame.test.ts src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`. If you cap workers, pass `--minWorkers` with `--maxWorkers` (§4.2);
   - `npx tsc --noEmit`;
   - `npm run build`.
   `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
10. **The server imports**: `python3 -c "import src.server.main"` exits 0.
11. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (all passed), or an id under "Tests your change flips", or the recording id. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

You do not own these files. Do not edit them; name each in your report with the commit, the cause and what it should now hold (§4.2).

- `tests/server/test_client_state_fixes.py::test_a_human_can_pass_a_finance_response_window` (`:67-83`). It stands in for the engine with a bare future, so once Finance reports, nothing stores an answer and the pass answers `(False, "The game did not take the move")`. It should hold: the stand-in stores `tm.human_action_result = (True, "")` when it reads the future, as the engine does, or the test asserts only what the engine received. Confirm at your head.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: changed on purpose ("Recordings").
- Any other flip you find, named the same way.

## What must not change, and the recording rule

- How a bot plays and every bot-against-bot event log (proof 3). Every new wait runs only for a seat not in `ai_players` and only when the server wired the handler.
- The request shapes: attackers and blockers as lists of dicts. `FinanceGameBoardProps`. The `/choice` route and `session.handle_choice`.
- What the puzzle loader builds, and its 167 tests.
- Every file under "Do not touch".

**Recordings** (PLAN §4.2). This unit changes how a human-against-bot game plays (the human's Dark Pool choice lands before the bot acts, the discards are chosen) and what the server sends (refusal answers and the log lines they suppress, `mode_state.finance_combat`, the Dark Pool lines and field of step 7). So:

1. After each step, record with `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json` and compare the whole recording with the previous one, every differing path grouped, not only the first.
2. Name each difference with its cause and its step. Expected, as a guess to check:
   - step 1: the "played" lines of the plays the recorder tries and the engine refuses are gone, so `game_log` differs from the first refused try;
   - step 3: `mode_state.finance_combat` at the human's block prompts;
   - step 4: one more decision point, the recorder's answer to the human's Dark Pool choice at the bot's Trading Session; the game diverges from the first fire (the human's High Frequency deck holds 4 Dark Pool Flash Orders, and the recorder tries every hand card);
   - step 6: a discard decision point where the human goes over 7, if the game reaches one;
   - step 7: the human's own staging line ("Human staged a Dark Pool Order."), and the bot viewer's `finance_dark_pool` reading `"staged"` while the human's card waits (the recorder records both viewers, SRV-1).
   If the recorder stops with "game loop neither ended nor waited on the human", step 4's wait does not set the session's choice fields as `session.py:995-997` does.
3. Do not commit a recording. List `test_client_state_matches_recording[finance]` as changed on purpose. The wave's integration re-records it on the merged head.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` and add any directory your files need (`prompts` is on the list).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run. Never stop a process by pattern.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. No tournament, no ladder, no long-lived process. A test that could start the Ultra launcher patches `src.server.routes.match._spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **Scratch and the public repository.** Scratch files, XML, logs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository. Commit no key, no token and no absolute path from this machine.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base, item 111's action times among them.
- The answer contract as built: where each kind of person's action stores its answer, and the reasons a person can meet, one example each.
- The choice wait as built: the hook, its two call sites, the session fields it sets, the timeout answer, and how a game that ends during the wait leaves it.
- The bot-against-bot event logs: per game, the event and turn counts, base and head.
- Every recording difference, with its cause and the step that made it.
- Every test id deleted, and every test id whose outcome changed, with the reason, the flipped ones in files you do not own among them.
- Design calls you made: a sent target that is not an option; a refused response counted as a pass; the footer's words while the block prompt is open; anything else.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the response path's cost skips the QUERY_COST reduction the play path applies (`_cast_response_to_stack` against `_play_card_action`; FIN-7's `legal_actions`); FIN-3's suggestion that the declared attackers go back to the attacker's own board in `mode_state`, which this brief does not take.
