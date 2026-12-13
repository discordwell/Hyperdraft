# FIN-4 report: Finance asks a person, and answers them

Brief: `docs/draft-door/wave-3/FIN-4.md`. Branch `hd-w3/FIN-4`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. The suite ran at `3ff383e199e2ec4088daa15bb9a8f2353930b06f` (`after.head`); the commit after it adds only this report. Scratch files named below are in the run's scratch folder, under `hd/w3/FIN-4/`.

## What a player and a caller see now

- **The bot attacks, and the block panel opens.** While the engine waits on a person's blocks, the client state carries `mode_state.finance_combat = {phase: "declare_blockers", attacking_player, defending_player, attackers: [{attacker_id}]}` (the declared attackers still on the battlefield and attacking). The board reads the prompt from `mode_state` only. Its hand footer reads CHOOSE YOUR BLOCKS while the prompt is open. No `finance_combat` key is sent at any other time.
- **A Dark Pool target is asked before the bot acts.** The person's End Turn returns at once. The person gets a `target` choice, and the bot's Trading Session waits until it is answered.
- **A refused move says why and writes no line.** For example, "Need 3 Liquidity, you have 1", "Market Maker entered this turn", "Sleeper is tapped", "Raider can be blocked by one Trader". The feed writes "played" only for a play the engine took.
- **You choose your discards.** Over 7 cards at Market Close, a `discard` choice of exactly the excess opens over the hand's cards.
- **The board opens where the browser blocks storage.** A refused move's reason clears when the next move is accepted.
- **A staged Dark Pool Order is face down.** The feed reads "<seat> staged a Dark Pool Order." with no card id. `finance_dark_pool` holds the card's id only for the seat that staged it, and `"staged"` for everyone else.
- **Caller.**
  - `FinanceTurnManager.human_action_result` reports each person's move through SRV-2's contract.
  - A targeted Order or Strategy sent with its target in `targets` takes it.
  - An exception raised by `human_action_handler` in a response window reaches the caller of `run_turn`.
  - `human_choice_handler` is the new hook the server wires.
- **Unchanged.** Bot games are the same event for event (proof 3). The request shapes, `FinanceGameBoardProps`, the `/choice` route and `session.handle_choice` are unchanged.

## Commits

1. `447efc5c0d1b1a6d04e3f73c858d59500d6af527` step 1: the engine answers a person's move, and a refused move says why
2. `e13bdc08b71a9155bba158378fe1a7ac33689197` step 2: an error in the human handler at a response window reaches run_turn's caller
3. `4c385c7905768e5ff7c60f3533cdff095bd5c28d` step 3: the block prompt reaches the board
4. `aa3b4a3e508745bec513c390d0428b7c6eb15b79` step 4: a choice a person owes pauses the engine
5. `e2e51068a236a469417a7a836ee4db69892c84dd` step 5: a targeted Order takes the target sent with it
6. `afa922e6da69075bad6a74e4a2781043d7b4f765` step 6: a person chooses the discards at Market Close
7. `bc3289958b92f306d5fb8022d3ed31c514379df1` step 7: a staged Dark Pool Order stays hidden from the other seat
8. `875b494b95d326925db5e822ff103614a2af18ca` step 8: the board opens where the browser blocks storage, and a stale refusal clears
9. `3ff383e199e2ec4088daa15bb9a8f2353930b06f` step 4's edges: the choice wait answers a person who does not answer, and ends with the game (tests only)
10. The commit that adds this report.

## Files changed

| File | Added | Removed |
|---|---:|---:|
| `src/engine/finance_turn.py` | 367 | 89 |
| `src/server/modes/finance.py` | 110 | 8 |
| `frontend/src/games/finance.tsx` | 3 | 3 |
| `frontend/src/games/finance.test.tsx` | 139 | 5 |
| `frontend/src/games/finance/SettingsPopover.tsx` | 25 | 11 |
| `frontend/src/hooks/useFinanceSounds.ts` | 2 | 8 |
| `frontend/src/hooks/useFinanceGame.ts` | 7 | 2 |
| `frontend/src/hooks/useFinanceGame.test.ts` (new) | 49 | 0 |
| `tests/ai/finance/puzzle_setup.py` | 6 | 7 |
| `prompts/ultra_ai/finance.md` | 5 | 2 |
| `tests/test_finance_human_prompts.py` (new) | 707 | 0 |
| `docs/draft-door/wave-3/reports/FIN-4.md` (new) | this file | 0 |

`ResponseWindow.tsx` is unchanged.

## Open items reproduced at the base, before any edit

- **Block prompt never reaches the board.** `test_the_block_prompt_reaches_the_board_in_mode_state` at the base: `assert None == {'attackers': [...], 'phase': 'declare_blockers', ...}`. `mode_state` was `{}`.
- **Item 93** (`human_dp_probe.py <repo> "Dark Pool Flash Order"`, `repro_base_93_94_dp.txt`): `bot_session_finished=True market_events=1 pending_choice_for=human client_sees_choice=True target_damage_before_answer=0`, and `target_damage_after_answer= 2`.
- **Item 94** (`probe_qsb.py`): `pending choice left: target | power a 2 -> 2 | power b 1 -> 1`, `has human_action_result: False`.
- **Item 95**: `test_an_error_in_the_human_handler_reaches_the_caller_of_run_turn` at the base: `Failed: DID NOT RAISE <class 'RuntimeError'>`.
- **Item 111.**
  - FIN-3's `server_multi_attack_demo.py` at the base: the four declarations answer `(True, 'Action accepted')`, `CLOSE MARKET -> (False, 'action timed out (>30s)')`, `real 31.44`.
  - A full human-against-bot match through `session.handle_action`, 6 human turns (12 turns), every action timed (`probes/full_match_timing.py`, `repro_base_111_match.txt`): `FIN_PLAY_CARD n=41 max=0.06s`, `FIN_END_TURN n=12 max=0.06s`, `FIN_DECLARE_BLOCKERS n=4 max=0.06s`.
  - So the guess holds: in a full match the engine always asks the person again, and nothing waits 30 s. The demo's 30 s comes from running only `_run_trading_session`, after which nothing asks again.
  - At the head the same match gives `FIN_PLAY_CARD max=0.06s`, `FIN_END_TURN max=0.06s`, `FIN_DECLARE_BLOCKERS max=0.05s`, and 2 choices answered (`head_111_match.txt`). The End Turn before each Dark Pool fire is released by the choice wait.
  - The demo still times out at its CLOSE MARKET (`head_111_demo_phase.txt`, `real 31.89`), for the reason above. The demo has to set the phase to TRADING_SESSION first, as `run_turn` does. Without it, the head refuses the four declarations with "Attacks are declared in the Trading Session" (`head_111_demo.txt`).
- **Item 113**: the step-8 vitest with the client source reversed: `SecurityError: The operation is insecure.` for both stubs.
- **Item 108**: the loader follows the engine (step 5). The combat manager's pipeline is unchanged.
- **§5 doubt, the staged card** (`probe_dp_identity.py`): at the base, `human sees finance_dark_pool == staged id: True`, `log: Bot played Dark Pool Flash Order. ['2bb1ced6']`. At the head: `False`, `log: Bot staged a Dark Pool Order. []`.
- **§5 doubt, does a Dark Pool choice pause the engine on the AI's turn**: settled by item 93. It did not; it does now.
- **Steps 1 and 6 at the base.** An unaffordable `FIN_PLAY_CARD` answers `(True, 'Action accepted')`, and the recording's feed holds "Human played X." for 23 refused plays. A person over 7 cards gets no choice (`no discard was asked`), and `_choose_discard` takes `random.choice(hand)`.

## The answer contract as built

| A person's action | Where the answer is stored | Answers |
|---|---|---|
| End (`FIN_END_TURN`, `FIN_END_PHASE`) in their own loop | `_action_loop`, before the loop breaks (so before combat, the bot's turn and a choice) | `(True, "")` |
| Play | `_take_person_action`: `_play_cost` refuses, or the answer is stored and then `_play_paid` runs (priority window, stack, choice) | "Need 3 Liquidity, you have 1"; "Dear Desk is not in your hand"; "Choose a card to play" (no or unknown `card_id`); "Off-Exchange Position needs a staged Dark Pool Order"; "<name> cannot be played now" (`cast_prerequisite`) |
| Attack declaration | `_take_person_action` via `_attack_refusal`; a refused one leaves the last accepted one | "Attacks are declared in the Trading Session"; "Market Maker entered this turn"; "Sleeper is tapped"; "Rival Desk is not your Trader" |
| Anything else in their own loop | `_take_person_action` | "Nothing is attacking you" (a block); "Nothing to respond to" (a response or pass); "Abilities cannot be activated yet"; "You cannot do that now" |
| Block | `_person_blocks` via `_block_refusal`; a refused block is asked again; any non-block action is no blocks | "Sleeper is tapped"; "Wall is not your Trader"; "Raider is not attacking"; "Wall can block one attacker". The server refuses "Raider can be blocked by one Trader" before the engine sees it |
| Response window | `_run_priority_loop`; a refused cast is a pass and is not asked again | `(True, "")` for a pass or any other action; "Need 2 Liquidity, you have 0"; "<name> is not in your hand"; "<name> is not an Order"; "<name> is a Dark Pool Order and cannot respond" |

## The choice wait as built

- **Hook.** `FinanceTurnManager.human_choice_handler`, an async `(player_id, state) -> None`. `_await_human_choices()` awaits it while `state.pending_choice` belongs to a seat not in `ai_players`. It stops when the game is over, or when the same choice is still pending after the handler returns. It is capped at 16 rounds, and does nothing while no handler is set.
- **Call sites.**
  - `_run_trading_session`, right after the phase start, where the Dark Pool fires.
  - `_resolve_stack`, after each item.
  - Also `_run_market_close`, for the discard choice (step 6).
- **The server's handler** (`FinanceModeAdapter.get_human_choice`, wired in `setup_game` beside `human_action_handler`):
  1. It sets and clears `session._action_processed_event`, which releases the request that led there.
  2. It sets `session._pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id` as `session.py:995-997` does, so `handle_choice`, `/choice` and the recorder answer it.
  3. It broadcasts the state and waits with `asyncio.wait` up to `HUMAN_ACTION_TIMEOUT_S`.
  4. In a `finally`, it clears the three fields if they still name this future.
- **Timeout.** It answers through `session.game.submit_choice` with `callback_data["heuristic_pick"]`, else the first `min_choices` option ids. The discard choice's `heuristic_pick` is the last N cards in hand, so a timeout discards from the end of the hand. `test_an_unanswered_choice_gets_its_heuristic_pick` shows the bot then acts with the Trader at 2 damage.
- **A game that ends during the wait.** `finish_match` cancels the future. `asyncio.wait` returns it as done, and the handler returns quietly. `_await_human_choices` sees the game over, `run_turn` returns, and the loop ends. `test_a_game_that_ends_during_the_choice_wait_ends_the_loop` shows the loop task ends within 1 s, the winner is the human, and the choice fields are cleared. A cancellation of the loop's own task raises `CancelledError` out of `asyncio.wait`.

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

**1. Regression tests fail at the base and pass at the head.**

- **Python.** Everything committed, then `git diff 7851c1f6f..HEAD -- src/engine/finance_turn.py src/server/modes/finance.py | git apply -R`, the tests, `git checkout --` of the two files. `git status` was clean before and after. One base run covers every step, because the steps share these two files (`proof1_base_py.txt`).

  | Step | Test | Base run | Head |
  |---|---|---|---|
  | 1 | `test_an_unaffordable_play_is_refused_with_its_reason_and_writes_no_line` | `assert (True, 'Action accepted') == (False, 'Need..., you have 1')` | passed |
  | 1 | `test_an_attack_with_a_trader_that_cannot_attack_is_refused_by_name` | `assert (True, 'Action accepted') == (True, '')` | passed |
  | 1 | `test_a_block_with_a_tapped_blocker_is_refused_and_asked_again` | `assert (True, 'Action accepted') == (False, 'Sleeper is tapped')` | passed |
  | 1 | `test_a_block_naming_one_attacker_twice_is_refused_by_the_server` | `assert (True, 'Action accepted') == (False, 'Raid...y one Trader')` | passed |
  | 1 | `test_end_turn_and_a_pass_answer_ok` | `assert (True, 'Action accepted') == (True, '')` | passed |
  | 1 | `test_the_response_window_opens_with_the_bots_order_on_the_stack` | passed (a guard, as the brief expected) | passed |
  | 2 | `test_an_error_in_the_human_handler_reaches_the_caller_of_run_turn` | `Failed: DID NOT RAISE <class 'RuntimeError'>` | passed |
  | 3 | `test_the_block_prompt_reaches_the_board_in_mode_state` | `assert None == {'attackers': [...], 'phase': 'declare_blockers', ...}` | passed |
  | 4 | `test_the_bots_turn_waits_on_the_humans_dark_pool_target` | `the bot acted before the human chose`, `[('choose_play_action', 0)] == []` | passed |
  | 4 | `test_an_unanswered_choice_gets_its_heuristic_pick` | `AttributeError: ... has no attribute 'HUMAN_ACTION_TIMEOUT_S'` (`proof1_base_py_wait_edges.txt`) | passed |
  | 4 | `test_a_game_that_ends_during_the_choice_wait_ends_the_loop` | `timed out waiting until the human was asked to choose` | passed |
  | 5 | `test_quote_stuffing_burst_takes_the_target_sent_with_it` | `assert PendingChoice(choice_type='target', ... 'Choose one of your Traders to give +3/+0 ...') is None` | passed |
  | 5 | `test_a_targeted_card_takes_the_target_sent_with_it[<8 cards>]` | each: `assert PendingChoice(choice_type='target', ...) is None` | 8 passed |
  | 6 | `test_the_human_chooses_the_discards_at_market_close` | `no discard was asked` | passed |
  | 7 | `test_the_card_the_bot_stages_is_hidden_from_the_human` | `assert '928969d3' == 'staged'` | passed |
  | 7 | `test_the_card_the_human_stages_is_hidden_from_the_bot_seat` | `('Human played Dark Pool Flash Order.', ['43a61a5f']) == ('Human staged a Dark Pool Order.', [])` | passed |

  Base: `20 failed, 1 passed in 5.14s`, plus the two edge tests, `2 failed, 21 deselected in 62.59s`. Head: `23 passed`.
- **Client.** `git diff 7851c1f6f..HEAD -- frontend/src/games/finance.tsx frontend/src/games/finance/SettingsPopover.tsx frontend/src/hooks/useFinanceSounds.ts frontend/src/hooks/useFinanceGame.ts | git apply -R`, vitest, `git checkout --` (`proof1_base_vitest.txt`, `proof1_head_vitest.txt`):
  ```
  base: × useFinanceGame > shows a refusal and clears it once a move is accepted   (expected 'Need 3 Liquidity, you have 1' to be null)
        × FinanceGameBoard block prompt > opens from mode_state, and Confirm sends the chosen block   (Unable to find an element with the text: DECLARE BLOCKERS)
        × FinanceGameBoard block prompt > sends no blocks on Take Hits
        × FinanceGameBoard block prompt > reads the prompt only from mode_state   (expected <div …(1)></div> to be null)
        × Finance board where the browser blocks storage > ... with a getter that throws   (SecurityError: The operation is insecure.)
        × Finance board where the browser blocks storage > ... with methods that throw   (SecurityError: The operation is insecure.)
        Tests  6 failed | 2 passed (8)
  head: ✓ src/hooks/useFinanceGame.test.ts (1 test)  ✓ src/games/finance.test.tsx (7 tests)  Tests 8 passed (8)
  ```
  The 2 that pass at the base are FIN-3's attack-selection cases.

**2. The new file, twice.**
```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance_human_prompts.py
23 passed in 4.38s
23 passed in 4.65s
```

**3. Bot games unchanged.** See "Bot-against-bot event logs" below. `cmp base_run1.json head_final.json` and `cmp base_run2.json head_final.json` print nothing.

**4. The Finance suite and its neighbours** (the step-0 command):
```
base (7851c1f6f): 608 passed, 3 xfailed in 57.56s
head (3ff383e19): 2 failed, 629 passed, 3 xfailed in 55.00s
FAILED tests/server/test_client_state_fixes.py::test_a_human_can_pass_a_finance_response_window
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]
```
629 = 608 − 2 + 23 new. The two failures are the flips the brief names (see "Outcomes changed").

**5. The puzzle file.**
```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_puzzles.py
167 passed in 27.44s
```

**6. No global random.** `git grep -n "random" -- src/engine/finance_turn.py` prints nothing (exit 1).

**7. The board reads the prompt from `mode_state` only.** The vitest case `reads the prompt only from mode_state` gives a state with `finance_combat` at the top level and none in `mode_state`. No panel renders, and the footer reads AWAITING OPPONENT. It fails at the base (proof 1).

**8. `ci_quick`.**
```
$ scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 --plan finance
domain: finance
pytest: -q tests/ai/finance/test_puzzles.py tests/test_fina.py ... tests/test_finance_human_prompts.py ... tests/test_finance_two_pilot_block_window.py
frontend: vitest and build
$ python3 -m pytest -p no:cacheprovider <those arguments>
597 passed, 3 xfailed in 47.70s
```
The frontend step was not run through `ci_quick.sh` (brief); proof 9 runs it with its own `cacheDir`.

**9. The client** (from `frontend/`, `node_modules` linked to hd-bots', not committed; the vitest config in the scratch folder spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir`):
```
$ npx vitest run --config <scratch>/vitest.fin4.config.mts src/games/finance.test.tsx src/hooks/useFinanceGame.test.ts src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx
 ✓ src/hooks/useFinanceGame.test.ts (1 test)
 ✓ src/pages/ReplayView.test.tsx (6 tests)
 ✓ src/pages/SpectatorView.test.tsx (5 tests)
 ✓ src/games/finance.test.tsx (7 tests)
      Tests  19 passed (19)
$ npx tsc --noEmit; echo tsc_exit=$?
tsc_exit=0
$ npm run build; echo build_exit=$?
✓ built in 2.48s
build_exit=0
```
`stat` of `hd-bots/frontend/node_modules/.vite`, `.vite/deps` and `.vite/vitest` gave the same mtimes before and after (`vite_mtimes_before.txt`, `vite_mtimes_after.txt`).

**10. The server imports.** `python3 -c "import src.server.main"` exits 0.

**11. suite_diff**, at `3ff383e19`, with the run's `run_suite.py` and `suite_diff.py`:
```
$ python3 .../base3/suite_diff.py .../base3/base.xml .../FIN-4/after.xml --deleted --direct .../base3/base_direct.txt .../FIN-4/after_direct.txt
CHANGED  tests.server.test_client_state_fixes::test_a_human_can_pass_a_finance_response_window: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
NEW      tests.test_finance_human_prompts::... (23 ids, all passed)
15074 base ids, 15097 after, 25 differences
```
- pytest: head `251 failed, 14478 passed, 205 skipped, 163 xfailed in 857.12s`; base `249 failed, 14457 passed, 205 skipped, 163 xfailed`.
- The 17 direct-run files exit as at the base.
- Every difference is a new id of mine (all passed), or one of the two ids under "Tests your change flips".
- Each CHANGED id rerun twice at hd-bots (`7851c1f6f`): `2 passed`, `2 passed`. Twice at the head: `2 failed`, `2 failed` (`reruns.txt`). Neither is flaky.

## Bot-against-bot event logs (proof 3)

`record_fin.py` (FIN-3's, copied), each game in its own interpreter. Base run 1 and base run 2 were byte-identical. Every step's head that touched the engine (steps 1, 4, 5, 6) and the final head are byte-identical to both (`cmp`).

| Game | Seed | Events base / head | Turns base / head |
|---|---:|---:|---:|
| FINA_high_frequency vs FINA_quant, medium | 20261213 | 814 / 814 | 38 / 38 |
| FINA_high_frequency vs FINA_quant, hard | 20261214 | 1343 / 1343 | 80 / 80 |
| FINA_derivatives vs FINA_dark_arbitrage, medium | 20261215 | 304 / 304 | 15 / 15 |
| FINM_risk_hedge vs FINX_voltron_premium, medium | 20261216 | 724 / 724 | 37 / 37 |

## Recording differences

After each step: `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.<step>.json`. `rec_diff.py` compares two recordings snapshot by snapshot, and their feeds as lines. There are 150 snapshots at the base and at every step. No snapshot is gained or lost, and no field other than `game_log` and `mode_state` differs.

| Step | Difference | Cause |
|---|---|---|
| 1 | `game_log`: 23 lines "Human played X." are gone (4 Front-Running Algo, 4 Bandwidth Predator, 4 Retail Flow Chaser, 4 Ticker Tape Derivative, 3 Spoofing Algo, 2 Latency Arbitrageur, 2 Fill-or-Kill Executor). The recorder prints `refused: ('Need 3 Liquidity, you have 1',)` and the like for each | the recorder tries every hand card; the engine refuses the unaffordable ones, and a refused move writes no line |
| 1 | `game_log`: the end snapshot (point 73) lacks the last "Human declared blockers." | that block is the game's last move. With a reporting engine the line is written after the engine's answer (SRV-2). The game ends in that combat, and the recorder cancels a submission still pending when the loop ends (`_submit`), before the line goes in. The block itself is taken |
| 3 | `mode_state.finance_combat` at the 7 block prompts (points 40, 49, 55, 60, 64, 68, 72), both viewers: 14 snapshots | the block prompt is sent |
| 4, 5, 6, 7 | none | the recorded human never holds a Dark Pool Order or a targeted Order (every card seen in its hand, counted over the recording: Front-Running Algo, Retail Flow Chaser, Ticker Tape Derivative, Bandwidth Predator, Spoofing Algo, Fill-or-Kill Executor, Latency Arbitrageur, Flash Crash Bot, Momentum Ignition). Its hand is never over 6 at a decision point, and the bot (Quant) holds no Dark Pool Order. The brief's guesses for steps 4, 6 and 7 assumed such cards would come up |

`test_client_state_matches_recording[finance]` is changed on purpose. I did not run `--write`: the brief says never to commit a recording, and the wave's integration re-records on the merged head (brief, "Recordings" 3).

## Tests deleted

None.

## Outcomes changed

- `tests/server/test_client_state_fixes.py::test_a_human_can_pass_a_finance_response_window`: passed → failed, at `447efc5c0` (step 1), as the brief foresaw.
  - Cause: Finance now reports through `human_action_result`. The test stands in for the engine with a bare future that stores nothing, so the pass answers `(False, "The game did not take the move")`.
  - It should hold: the stand-in stores `tm.human_action_result = (True, "")` when it reads the future, as the engine does. Checked with a scratch copy of the test (`probes/flip_fix_check.py`): `answer: (True, '') received: {'action_type': 'FIN_PASS_RESPONSE'}`. Alternatively the test asserts only what the engine received.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: passed → failed, at `447efc5c0` (feed lines) and `4c385c790` (block prompt). Changed on purpose, with the differences above. The integration re-records it.
- 23 new ids in `tests/test_finance_human_prompts.py`, all passed.

## Design calls

- **A sent target that is not an option** leaves the choice for the person, and the choice wait asks. Refusing the play would need the options before the cost is paid, which is FIN-7's `legal_actions`.
- **A refused response is a pass.** It answers with its reason and is not asked again, because `ResponseWindow.tsx` keeps its `submitted` flag until the top card changes.
- **The footer while the block prompt is open** reads CHOOSE YOUR BLOCKS (3 words).
- **`attacking_now`** is a public method of the turn manager, so the server's block prompt and the engine's block check use one rule.
- **`_cast_response_to_stack`** is kept as a thin wrapper over `_response_cost` and `_cast_response_paid`. Its one caller is `tests/test_finance_play_validation.py:73`, a file I do not own; the engine no longer calls it.
- **The discard choice** has `source_id` = the seat's id, since `PendingChoice.source_id` is a required string and no card is the source. Its prompt is "Discard 2 down to 7", and its options are `{id, label: name, description: "3 Liquidity · Trader"}`.
- **The play checks.** `_play_cost` keeps today's checks in today's order, with the broad `except Exception: pass` blocks moved unchanged. Bots and the puzzle loader still call `_play_card_action`, which calls `_play_cost` once, so the cost query runs as often as before.
- **The choice wait's timeouts** do not count toward `_consecutive_timeouts`, as on the MTG path.
- **Two tests beyond the brief** cover the choice wait's timeout and a game that ends during the wait. Both fail at the base (proof 1).
- **The prompt file** says to send between `min_choices` and `max_choices` option ids.

## Not done, and why

- **The recording was not re-recorded with `--write`.** The run's prompt says to re-record, but the brief forbids committing a recording and leaves it to the wave's integration. A written but uncommitted fixture would also make the suite run on a file that is not at the head.
- Everything else in the brief is done. No time bound missed, so no rerun under load was needed.

## Breaks met that belong to another unit

- **FIN-7** (`legal_actions`): the response path's cost (`_response_cost`) skips the QUERY_COST reduction the play path applies (`_play_cost`), as at the base.
- **FIN-5 / FIN-8:** FIN-3 suggested sending the declared attackers back to the attacker's own board in `mode_state`. This brief does not take it: `finance_combat` is sent only while a block is asked.
- **SRV-3** (the shared loop in `base.py`, which no wave-3 unit owns): a reporting engine's move line is written after the engine's answer. When that move ends the game, `run_game_loop`'s final `broadcast_state` runs before the line is inserted, so the final pushed state lacks the last move's line. This is the same for Depths. Seen in the recording (step 1, point 73).
- **FIN-6** (`tests/test_finance_*.py`): `tests/test_finance_play_validation.py:73` is the last caller of `_cast_response_to_stack`. Once it calls `_response_cost`, the wrapper can go.
- **FIN-6** (cards): in the full-match probe, Rebalancing Halt ("Target Trader cannot attack this turn") resolves with no target asked, as `finance.play.md` says.
- **FIN-5** (board): `FinanceGameView.tsx` renders `ChoiceModal` with `hand={[]}`, so the discard choice shows each option's name and "cost · type" line, not the card face.
- **The recorder's owner / PLAY-1:** the seeded Finance recording never reaches a person's Dark Pool, targeted Order or discard, so it cannot show those paths. A seed or deck that holds them would.
- **CORE-3:** `tests/test_finance_human_prompts.py` plays a card on `src.ai.core.fork.fork(game)` to read the options its resolve offers, as the puzzle loader does. A change to `fork`'s signature reaches both.
