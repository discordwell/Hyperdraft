# CATS-3: Cats Watch-bot, Ultra, skipped draws and the unplayed engine copy

Wave 2. Depends on CATS-1 (merged in wave 1). Later units that need it: CATS-4 (wave 3, the pure core, starts from this smaller engine) and MTG-5 (wave 3, deletes `session._serialize_cats_state` once this unit has removed its last callers). Plan: `docs/draft-door/PLAN.md` §4.7, row CATS-3. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and the dead code torn out. Cats is the model game, so it goes first. This unit makes Watch bot vs bot and the Ultra difficulty work for Cats, which both fail today, stops the engine from skipping a card draw at random, and deletes the second Cats engine and the pile "knock over" mechanic that no card uses.

What a player or a caller sees when it is done:

- **Watch bot vs bot on Cats plays Cats.** Today the spectate page ends with "Game over · Draw · total turns: 101" while the board still reads "Round 1 of 9" (`cats.play.md` break 6). The bot game runs 101 turns of the Magic turn manager and no Cats round (probe at `2ecfae5aa`: Cats round 1, 1,516 replay frames, 1,414 of them `PASS`). After: nine rounds, a winner or a draw from the final scores, and "total turns" reads 9.
- **A Cats match at Ultra starts.** Today `CatsAIAdapter("ultra")` raises `ValueError: Unknown difficulty: ultra` in `setup_game` and the match never starts (probe at `2ecfae5aa`). After: the bot seat plays the Hard logic. A Cats bot game whose seat has the Claude Code brain starts no external agent and plays Hard too. `prompts/ultra_ai/cats.md` is deleted (PLAN §6 ask 2; its line 129 cites a document CATS-2 deleted).
- **No card draw is skipped.** Today the engine marks a handled draw by the event's memory address for the whole game, and CPython reuses addresses, so a later draw can be dropped with no error. A probe at `2ecfae5aa` played 500 seeded engine games (the six served decks paired, each seat playing its first card, the winner claiming its first pile with room): 23 or 24 of 1,464 calls that returned a DRAW moved fewer cards than asked, on almost the same seeds in each of three runs. After: every DRAW the engine returns has drawn.
- **No knock-over.** The "knock over" button, the `CATS_KNOCK_OVER` action and the engine calls behind them go. No card in the 60 registers a knock-over ability (`cats.md §5`), so a player never saw the button. A `CATS_KNOCK_OVER` request is refused with a reason.
- **Less code.** `src/engine/cats_turn.py` (1,361 lines) and `src/engine/cats_combat.py` (1,129 lines) are deleted, with the two dead deck lists in `decks.py`. A player sees nothing different from these.

Nothing else about how Cats plays changes: Moods, piles, scoring, card effects and the bots' choices stay as they are (CATS-4 rewrites the engine; CATS-6, CATS-7 and CATS-10 replace the bots).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §4.7 row CATS-3; §2.1 (the proof rule, "identical" means id-free); §2.2 rows 4 and 5; §2.5 (the Cats played path is tested before `cats_turn.py` and `cats_combat.py` go); §3.1, the Cats row; §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3 (this unit owns `src/server/routes/bot_game.py` in wave 2); §4.8, the four Cats rows; §6 ask 2.
- `docs/draft-door/games/cats.md`: §1 item 10 (Watch-bot and Ultra), §3 "LLM-driven parts", §5 "Engine and bot files", "Inside `cats.py`", "In `decks.py`" and "Tests that assert little", §6 "Breaks the code shows", §7 units 2 and 3. Where the note and this brief differ, this brief wins: the note's line numbers in `session.py` moved to `src/server/modes/cats.py` in wave 1.
- `docs/draft-door/games/cats.play.md` break 6 (Watch bot).
- `docs/draft-door/dead-code.md`, the row "A second Cats engine" (line 39), group F (line 87) and step 3 of its order (line 158).
- `docs/draft-door/ai-core.md` line 68 (Cats at Ultra).
- Wave-1 reports: `wave-1/reports/CATS-1.md` ("Breaks for others": the draw key), `CATS-2.md` (the prompt's line 129), `SRV-1.md` (Cats `client_fields`, the recorder, the `_serialize_cats_state` shim, the stale comments), `INTEGRATION.md` (the Cats section of "Breaks for others", and the closing: the `[cats]` recording was re-recorded at `d5079f241`).
- The code: `src/server/modes/cats.py` whole, `src/engine/cats.py` lines 1-35, 433-666 and 846-1000, `src/server/routes/bot_game.py` lines 110-124, 410-436 and 588-677, and `tests/test_cats_softlock.py` (CATS-1's driver, which the new tests reuse).

## Files you own

- `src/server/modes/cats.py`
- `src/server/routes/bot_game.py`
- `src/engine/cats.py`; deleted: `src/engine/cats_turn.py`, `src/engine/cats_combat.py`
- `src/cards/cats/CATS/decks.py`
- `tests/test_cats_*.py`: edits to the existing files, `tests/test_cats_knock_over_server.py` deleted, and new files under the same name pattern (suggested: `tests/test_cats_bot_game.py`, `tests/test_cats_draws.py`)
- `frontend/src/games/cats.tsx`: the knock-over button and its `onKnockOver` wiring only
- `frontend/src/hooks/useCatsGame.ts`: the stale comments, and the knock-over lines (the `is_activatable` field, the `CATS_KNOCK_OVER` action variant and its send branch)
- `frontend/src/components/game/CatsBoard.tsx`: the stale comment only
- Deleted: `prompts/ultra_ai/cats.md`

## Do not touch

- `src/server/session.py`, `src/server/models.py`, `src/server/routes/match.py`, `src/server/modes/base.py`, `src/engine/mode_adapter.py`, `frontend/src/types/game.ts`: SRV-2 owns them in wave 2. They keep `ActionType.CATS_KNOCK_OVER` (`models.py:111`), the `"CATS_KNOCK_OVER"` entry of `_CATS_ACTION_TYPES` (`session.py:89-91`), `'CATS_KNOCK_OVER'` in `ActionType` (`game.ts:71`), `session._serialize_cats_state` (`session.py:2240`) and the Ultra spawn in `match.py:796-821`. List them in your report; do not edit them.
- `src/engine/types.py`: no unit edits it. `EventType.CATS_KNOCK_OVER` and `CATS_PILE_ACTIVATE` stay.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py` and `tests/fixtures/client_state/*.json.gz`: never commit a recording (PLAN §4.2, "Recordings" below).
- `src/ai/cats_adapter.py`, `scripts/play/cats_tournament.py`: CATS-10 deletes them. Their comments that name `CatsTurnManager` (`cats_adapter.py:8`, `:85`) and the empty-hand branches at `cats_tournament.py:148` and `:155`, dead since CATS-1, stay.
- `src/cards/cats/CATS/*.py` other than `decks.py`, the Moods, piles, scoring, Trinkets (`attach_trinket` stays) and Commanders: CATS-4.
- The rest of the Cats board, including the `tapped` styling and the "knocked over" badge (`cats.tsx:1192-1208`, `:1302-1318`), the comment at `CatsGameView.tsx:8`, and the guarded imports inside `CatsModeAdapter.client_fields` (`modes/cats.py:582-596`, `:679-687`): CATS-5 and CATS-8 rewrite them.
- `docs/**` (CATS-9 deletes the Cats docs; `docs/sets/clan_balance_plan.md:858` cites the Cats prompt and is CLK-2's).
- Comments in Clankers files that name the Cats copies (`src/engine/clankers_turn.py:38`, `:137`, `:1390`; `src/engine/clankers_combat.py:241`): CLK-2's files.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base

Before any edit, at your base: run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py` and keep the output. Record the Cats client state to your scratch folder with `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`. Run `ruff check --select F --output-format concise` on each Python file you will edit and keep the counts. At `2ecfae5aa` they are: `decks.py` 2, `src/engine/cats.py` 3, `src/server/modes/cats.py` 8, `bot_game.py` 1, `test_cats_smoke.py` 10, `test_cats_first_set.py` 3, `test_cats_p1_punchlist.py` 3, `test_cats_softlock.py` 0, `test_cats_decks.py` 0.

### Step 1. Tests on the played path first (PLAN §2.5)

The played Cats game is `play_card_to_trick`, `resolve_trick`, `claim_pile` and `end_round` in `src/engine/cats.py`, driven by `src/server/modes/cats.py`. Two test files import the unplayed copy without using it, and their full-game tests accept a game that stops early.

1. `tests/test_cats_smoke.py`: delete the imports of `CatsTrickManager` and `CatsTurnManager` (`:29-30`), the unused `trick_mgr` argument of `_run_one_round_manual` (`:70`) and its construction (`:120`), and `test_cats_trick_manager_constructs` (`:232-236`), which only builds the copy. In `test_cats_smoke_full_game` (`:113-149`), assert that the game reached `check_game_over` with 9 tricks played and 18 cards claimed across both seats' piles. Today it passes on any game of one or more rounds.
2. `tests/test_cats_first_set.py`: delete the import at `:35`. In `test_cats_first_set_full_game` (`:144-203`), assert the same: 9 tricks, `check_game_over`, 18 cards claimed.
3. Run both files at the base. They pass: a probe of both drivers at `2ecfae5aa` reached round 9 with 18 cards claimed. Commit.

### Step 2. Watch-bot runs through `CatsModeAdapter.run_game_loop`

Today `run_game_loop`'s `bot_vs_bot` branch (`modes/cats.py:105-153`) calls `session.game.turn_manager.run_turn()`. `Game(mode="cats")` builds the Magic `TurnManager`, because the engine's `CatsModeAdapter` (`src/engine/cats.py:1265-1303`) has no `create_turn_manager`. `run_bot_game` (`bot_game.py:639-665`) then loops that manager to its 100-turn limit.

1. Rewrite the `bot_vs_bot` branch to play rounds with the helpers the human path uses. Each pass of the loop plays one round: `_maybe_play_ai_pounce(session)`, then `await self._drive_until_human(session, role_just_played="pounce")`. With no human seat, `_drive_until_human` (`:322-393`) plays the Counter, resolves, claims and calls `_advance_to_next_decision` (`:395-426`), which ends the round, finalizes the game after round 9 (setting `session.is_finished` and `session.winner_id`) or opens the next round.
2. After each round, record one replay frame when `session.record_actions_for_replay` is set: `action_type` `CATS_ROUND_END` and `data.round_number` equal to the round just played (1 to 9, read before the helpers advance it). Then broadcast the state and sleep `session.spectator_delay_ms`, as the branch does today.
3. A pass in which neither the round number advanced nor the game ended raises `RuntimeError` with the round, the trick and both hand sizes. Since CATS-1 both seats hold a card at every trick, so this cannot happen; the error keeps the background task from spinning if it ever does.
4. `bot_game.py`: `run_bot_game` (`:620-677`) sends a Cats game to `session.mode_adapter.run_game_loop(session)`, as it does Clankers (`:629-637`), and stores its replay with `total_turns` equal to the rounds played. Drop `"cats"` from the mode tuple at `:646`; that loop no longer sees Cats. `_bot_game_status_from_session` (`:110-124`) reports a Cats game's `turn` as `min(state.cats_round_number, CATS_TOTAL_ROUNDS)`, because the engine leaves the round number at 10 after round 9 and the Magic turn manager no longer counts anything. The spectate page prints that number as "turn" and "total turns" (`SpectatorView.tsx:255`, `:359`).
5. Regression test (new file, for example `tests/test_cats_bot_game.py`). For at least 12 seeds: `random.seed(seed)`, `start_bot_game(StartBotGameRequest(mode="cats", delay_ms=0), BackgroundTasks())`, then `await run_bot_game(session)` directly. Assert:
   - `state.cats_game_over` and `session.is_finished`;
   - the frames whose action is `CATS_ROUND_END` carry round numbers 1 to 9 in order, and with the start frame that `session.start_game` records there are 10 frames in all;
   - 18 cards claimed;
   - `completed_replays[game_id].total_turns == 9`, and the status reads `turn == 9` and `status == "finished"`;
   - `session.winner_id` is the seat with the higher final total in `state.cats_final_scores`, or `None` when both totals and Attention tie;
   - `session.game.turn_manager.turn_number == 0`, so the Magic turn manager never ran a turn.

   `run_bot_game` catches every exception and only prints it (`:675-677`), so assert the outcome, never the absence of an error. Remove each session from `session_manager`, `active_bot_games` and `completed_replays` afterwards. Show the test failing at the base (expect Cats round 1 and `total_turns` 101) and passing at your head. Commit.

### Step 3. Ultra maps to the Hard logic

1. `setup_game` (`modes/cats.py:42-96`) resolves each AI seat's difficulty in two places (`:46-54` and `:65-69`). Replace both with one mapping: `easy`, `medium` and `hard` map to themselves, `ultra` maps to `hard`, and anything else raises `ValueError` naming the value.
2. `bot_game.py:588-606` spawns one external agent per seat with the Claude Code brain. Spawn none for a Cats game: that seat plays Hard through item 1's mapping.
3. Delete `prompts/ultra_ai/cats.md`. First grep for `ultra_ai/cats` with the rule under "Rules". At `2ecfae5aa` the only hits outside `docs/draft-door` are `docs/sets/clan_balance_plan.md:858` (CLK-2's; report it) and the launchers, which build the path from `GAME_MODE` (`launch_ultra_agent.sh:31`, `launch_codex_agent.sh:20`, `launch_ultra_agent_local.sh:20`). `tests/test_tool_paths.py` checks prompts only for the spectator's four modes, which do not include Cats.
4. Regression tests, in the same new file. Patch `src.server.routes.match._spawn_ultra_subprocess` with a recorder in every test here, as `tests/test_cats_server_smoke.py:29-34` does. At the base, a real call starts `scripts/launch_ultra_agent.sh`, which starts an agent while the prompt exists.
   - A human-against-bot match from `create_match(ai_difficulty="ultra")` starts (`session.start_game()`, `session.run_until_human_input()`), the bot seat's adapter has `difficulty == "hard"` (`session._cats_ai_adapters`), and CATS-1's scripted human (`tests/test_cats_softlock.py`, `_play_game` and `_human_action`; import them or add a difficulty argument) plays it to round 9 with 18 cards claimed. Do it for a few seeds and for `hard` as well.
   - A Cats bot game with `bot1_brain="claude_code"` reaches round 9, the patched spawn records no call, and that seat's adapter is Hard.

   Show both failing at the base (the first with `ValueError: Unknown difficulty: ultra`; the second stops at round 1) and passing at your head. Commit.

`match.py` still spawns the external agent for a human-against-bot Cats match at Ultra (`match.py:796-806`) and labels the seat "Claude Ultra" (`:319-320`). After this step that launcher exits 1 at once ("Ultra AI brief not found"). The file is SRV-2's, and SRV-2 stops that spawn and the label this wave (its step 6.3). Do not edit it.

### Step 4. A draw is never skipped

`_process_cats_effect_events` (`src/engine/cats.py:433-464`) keeps `state._cats_processed_effect_ids`, a set of `id(ev)` values that lives for the whole game (`:440-442`, key at `:445`), and skips any DRAW whose address is in it. The engine drops each event list once the call returns, so CPython reuses the address of a freed DRAW event for a later one, and the later draw is skipped. Each call to this function (`:537`, `:836`, `:914`) passes a list the caller builds in that call, and nothing passes a list twice.

1. **Reproduce first.** Write the engine regression test before the fix (new file, for example `tests/test_cats_draws.py`). Play at least 200 seeded engine-only games: two players, the six `CATS_DECKS` paired by seed, `state.rng_seed = seed`, each seat playing its first hand card, the winner claiming its first pile with room, and the returned events dropped after each call, as the server does. Around every `resolve_trick` and `claim_pile` call, compare the cards that left the player's library and discard with the DRAW events the call returned. Each event asks for `payload["amount"]`, or 1 when the key is absent; that is how the engine reads it today, and the "draw 2" cards that write `count` are CATS-4's. Fail on any call that drew fewer. A probe of this design at `2ecfae5aa` failed on seeds 38, 74, 82, 94, 137 and 178 of the first 200, in each of three runs. Show it failing at the base.
2. **Fix.** Delete the game-long set and the `state._cats_processed_effect_ids` attribute. Process each DRAW in the list the call was given. If you keep a guard against one event object appearing twice in the same list, it lives only for the call, while that list holds every event alive, so no address can be reused during its life. Leave the `LOOK_AT_HAND` branch as it is. No other behavior changes.
3. **The plan's replay test**, in the same file. Play CATS-1's 200 seeded human-against-bot games (`tests/test_cats_softlock.py`'s `_play_game`) twice in one process and compare, per seed, a digest of each seat's pile card names in order, hand card names in order, library size and final scores. The test holds no reference to any event. Run it twice in one process: the second run starts from a different heap, which is what exposes a reused address. Separate fresh processes allocate alike and can hide the bug. At the base, CATS-1 saw about 2 of 200 seeds differ per run. Most skips repeat identically from run to run, so this test can pass at the base by chance. The engine test in item 1 is the one that must fail there. Report the base result of both.
4. Update the docstring of `_play_game` in `tests/test_cats_softlock.py` (`:94-96`), which says some games still vary because of this fault. Commit.

### Step 5. Delete the unplayed engine copy and the turn-manager wiring

1. Grep for `cats_turn`, `cats_combat`, `CatsTurnManager` and `CatsTrickManager` with the rule under "Rules". After step 1, the hits outside `docs/` and the two files are comments only: `src/engine/cats.py:16`, `src/server/modes/cats.py:16`, `src/ai/cats_adapter.py:8` and `:85` (CATS-10's), and `src/engine/clankers_turn.py:38`, `:137`, `:1390`, `src/engine/clankers_combat.py:241` (CLK-2's). Nothing imports either file: `src/engine/__init__.py` does not, and no module loads one by name.
2. Delete `src/engine/cats_turn.py` and `src/engine/cats_combat.py`.
3. In `src/server/modes/cats.py`, delete the wiring that only `CatsTurnManager` could use: `tm = session.game.turn_manager` (`:56`) and the `hasattr(tm, "set_ai_handler")` and `hasattr(tm, "set_ai_player")` calls (`:72-75`). Only `cats_turn.py:293` and `:314` define those two methods; the Magic `TurnManager` that Cats builds has neither, so these lines never ran. Delete the `try`/`except` that prints and swallows a `begin_round` failure in `setup_game` (`:88-91`): `begin_round` takes no input that can fail. Delete the `get_human_action` stub (`:164-168`): Cats never registers it, and `git grep -n get_human_action -- src/server` shows the other modes' registrations and none for Cats.
4. Rewrite the module docstring of `modes/cats.py` (`:1-19`) and the "Public API" line of `src/engine/cats.py` (`:16`) to say what is true now: the server drives every round through these helpers, in both human and bot games. Commit.

### Step 6. Delete the knock-over path

No card registers a knock-over ability. Only tests build synthetic cards with `make_pile_activated`.

1. Grep for `make_pile_activated`, `activate_pile_card`, `CATS_KNOCK_OVER`, `is_activatable`, `onKnockOver` and `_untap_all_piles` with the rule under "Rules". At `2ecfae5aa`, the hits in files you do not own are `src/engine/types.py:657`, `src/server/models.py:111`, `src/server/session.py:90` and `frontend/src/types/game.ts:71`. They stay, and you report them. The prompt hits go with step 3.
2. **Engine** (`src/engine/cats.py`): delete `make_pile_activated` (`:467-503`) and `activate_pile_card` (`:506-538`). Delete `_untap_all_piles` (`:591-599`), its call in `begin_round` (`:654`) and the "untap" words in that docstring (`:650`): only `activate_pile_card` tapped a pile card. Delete the two writes that untap a card as it enters a pile (`attach_trinket` `:576`, `claim_pile` `:885`), for the same reason.
3. **Server** (`src/server/modes/cats.py`): delete the `CATS_KNOCK_OVER` branch of `handle_action` (`:254-316`). A `CATS_KNOCK_OVER` request then reaches the closing `return False, f"Unknown Cats action: {atype}"` (`:318`). In `client_fields`, delete `_has_knock_over_handler` (`:534-559`), the `is_activatable` flag (`:624-628`) and the `in_my_pile` and `is_viewer` arguments that only carried it (`_card_dto` `:561`, `_pile_dto` `:631-633`, `_player_state` `:635-651`). Keep the `tapped` field in the card payload; it is now always `false`, and CATS-8 rebuilds the faces.
4. **Client**: in `frontend/src/games/cats.tsx`, delete the `onKnockOver` passed to `PileRow` (`:484-486`), the prop in `PileRow` (`:1003`, `:1008`, `:1020`) and `PileStack` (`:1032`, `:1038`), and the button with its comment and `isActivatable` (`:1117-1121`, `:1125-1158`). In `frontend/src/hooks/useCatsGame.ts`, delete `is_activatable` and its comment (`:47-51`), the `CATS_KNOCK_OVER` variant of `CatsAction` (`:99`) and its send branch (`:157-162`). Change nothing else in either file.
5. **Tests**: delete `tests/test_cats_knock_over_server.py` (6 tests, and the two calls of `session._serialize_cats_state` at `:252` and `:275`, which were that method's last callers). In `tests/test_cats_p1_punchlist.py`, delete `test_pile_activated_ability_fires_on_knock_over` (`:48-83`) and `test_cannot_activate_tapped_card` (`:86-115`), the imports only they used, and the two docstring lines that name them (`:2`, `:4`). The three `attach_trinket` tests stay. Add one test: a `CATS_KNOCK_OVER` request for a card in the human's pile, sent through `session.handle_action` in a live human-against-bot match, returns `ok == False` with a non-empty reason, and the state is unchanged (hands, piles, trick, round). Assert no exact message: SRV-2 may route the action differently once it owns `_CATS_ACTION_TYPES`. Commit.

### Step 7. Delete the two dead deck lists

In `src/cards/cats/CATS/decks.py`:

1. Delete Deck 6, `FLUFFINBOTTOM_ATTENTION` (`:436-505`), which `CATS_DECKS` never registers.
2. Delete Deck 7, the `SNACK_RUSH_V3` literal (`:508-580`). The alias at `:674-677` overwrites it with `SNACK_RUSH`.
3. Delete the alias itself (`:674-677`), the two `__all__` entries (`:686-687`) and the stale sentences in the `CATS_DECKS` comment (`:662-665`). Grep first: at `2ecfae5aa` no file outside `decks.py` names `SNACK_RUSH_V3` or `FLUFFINBOTTOM_ATTENTION`. The docstring of `test_all_decks_legal` in `tests/test_cats_decks.py` (`:35-39`) names both lists; make it say what is registered now.
4. Delete every import the file no longer uses. `LORD_FLUFFINBOTTOM` (`:54`) and `EMPTY_YOGURT_CUP` (`:112`) are unused already. Afterwards `ruff check --select F401 src/cards/cats/CATS/decks.py` prints nothing.
5. `CATS_DECKS` keeps the same six decks with the same cards. Commit.

### Step 8. Stale comments

`frontend/src/components/game/CatsBoard.tsx:16-17` and `frontend/src/hooks/useCatsGame.ts:7` and `:24` name the session serializer that SRV-1 moved. Make them name `CatsModeAdapter.client_fields` in `src/server/modes/cats.py`. Commit, alone or with step 6.

## Open items the planner gave this unit

Reproduce each before you fix it, and report the base result.

- `_process_cats_effect_events` marks handled draws by `id(ev)` for the whole game (CATS-1). Reproduce with step 4's engine test at the base.
- `prompts/ultra_ai/cats.md:129` cites the deleted `docs/games/cats_llm_tournament_results.md` (CATS-2). Confirm with `git grep -n cats_llm_tournament_results -- prompts`; the file goes in step 3.
- `CatsBoard.tsx:17` and `useCatsGame.ts:24` name the moved serializer (SRV-1). `useCatsGame.ts:7` does too (INTEGRATION). Read them before step 8.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** These are step 2's Watch-bot test, step 3's two Ultra tests and step 4's engine draw test. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/cats.py src/server/modes/cats.py src/server/routes/bot_game.py | git apply -R`, run the new test files, then `git checkout -- src/engine/cats.py src/server/modes/cats.py src/server/routes/bot_game.py`. A plain `PYTHONPATH=<hd-bots>` run from your worktree is not a base run: `pytest.ini`'s `pythonpath = .` imports your worktree's code. Also report step 4's replay test at the base, whatever it shows.
2. **The Cats tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py` passes whole. It includes CATS-1's `test_200_human_vs_bot_games_reach_round_9` (every game at round 9, 18 cards claimed).
3. **One Watch-bot game, by hand.** For one seed, print the Cats round, the winner, `total_turns`, the status `turn` and the frame actions of a game from `start_bot_game` and `run_bot_game`. Expect round 10 (round 9 played), 10 frames (one start frame and 9 `CATS_ROUND_END`), `total_turns` 9 and `turn` 9.
4. **No caller is left for anything deleted.** Run each grep from steps 3, 5, 6 and 7 at your head, and paste the output. The only hits allowed are the ones those steps name: comments in other units' files, the four knock-over names in SRV-2's files and `types.py`, `docs/sets/clan_balance_plan.md:858`, and `docs/`. Also run:
   - `git grep -n "_cats_processed_effect_ids\|id(ev)" -- src/engine/cats.py`, which prints nothing;
   - `git grep -n "tapped" -- src/engine/cats.py`, which prints nothing;
   - `git grep -n "_serialize_cats_state" -- src tests`, which prints only the definition in `src/server/session.py` (MTG-5 deletes it).
5. **Lint.** `ruff check --select F --output-format concise` on each Python file you edited reports no more errors than at step 0, and `ruff check --select F401 src/cards/cats/CATS/decks.py` prints nothing.
6. **The server imports.** `python3 -c "import src.server.main"` exits 0.
7. **The client.** From `frontend/`: `npx tsc --noEmit` exits 0; `npx vitest run src/components/game/CatsBoard.test.tsx` passes; `npm run build` exits 0. Use your own Vite `cacheDir` in your scratch folder, or your own `node_modules`, so Vite does not re-optimize into the coordinator's checkout (PLAN §4.2, "Machine").
8. **The recording**, as described under "Recordings" below.
9. **`tests/test_tool_paths.py`** passes.
10. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted tests/test_cats_knock_over_server.py --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you `base.xml` and `base_direct.txt`, made at the wave-2 base; the run's prompt names their paths. Each difference must be one of these:
    - three ids gone: `tests.test_cats_smoke::test_cats_trick_manager_constructs`, `tests.test_cats_p1_punchlist::test_pile_activated_ability_fires_on_knock_over` and `::test_cannot_activate_tapped_card`;
    - your new ids, all passed;
    - `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`, passed to failed, changed on purpose (see "Recordings");
    - any other id whose outcome changed, named with its cause.

    Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How a human-against-bot Cats game plays, apart from draws that were skipped before step 4: same rules, same bot choices, same scoring, same refill.
- The Cats client payload, apart from `is_activatable`.
- `CATS_DECKS`: the six decks and their cards.
- The engine and server functions PUZ-cats's loader calls this wave: `setup_cats_player`, `_make_object_from_def`, `_ensure_zone`, `_run_setup_on_pile_entry`, `_empty_trick`, `install_category_rule`, `play_card_to_trick`, `resolve_trick`, `claim_pile` and `PILE_NAME_TO_ZONE` in `src/engine/cats.py`, and `CatsModeAdapter._available_piles` in `src/server/modes/cats.py`. Keep each name and signature.
- Every file under "Do not touch".

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Cats client state at every decision point of one seeded human-against-bot game with `tests/fixtures/client_state/cats.json.gz`. This unit changes what the server sends: every card in the viewer's own piles loses `is_activatable`. That includes the one constructed snapshot in which a recorder-made handler turned it `true` (`_cats_pile_edges`, `snapshot_recorder.py:836`). If the recorded game hit a skipped draw, step 4 changes later hands and piles too. So:

1. Record at your head with `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.after.json`. Compare it with step 0's base recording, every snapshot and every path, not only the first difference.
2. Name each difference and its cause. Check the cause by putting back only the step that made it (for example, only the `id(ev)` key, or only the `is_activatable` lines) and recording again: the differences that step caused must disappear, and no others.
3. Do not commit a recording. List `test_client_state_matches_recording[cats]` as changed on purpose. The wave's integration re-records Cats once on the merged head (PLAN §4.2).

The Watch-bot, Ultra and deletion steps change no recording: the recorder plays one human-against-bot game at medium.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`; this unit also needs `prompts`, which that list includes.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. A test that could start the Ultra launcher patches `_spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for the path, its basename and the names it defines, in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- For each regression test, its base run (failing) and its head run (passing). The base result of step 4's replay test. At the base, the number of draw calls and the seeds on which step 4's engine test failed.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Each difference in the Cats recording, with its cause and the check that proved the cause.
- Proof 3's numbers for one Watch-bot game.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include the knock-over names left in `models.py:111`, `session.py:90`, `game.ts:71` and `types.py:657`, `session._serialize_cats_state` (now without a caller), the `match.py` Ultra spawn for Cats, and the comments left in `cats_adapter.py` and the Clankers files.
