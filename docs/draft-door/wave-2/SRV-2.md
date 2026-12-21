# SRV-2: One server loop, the engine's answer, a structured log, and the server breaks wave 1 found

Wave 2. Depends on SRV-1 (merged in wave 1). Later units that need it: every game's refusal unit (MC-3, PKM-3, FIN-4 in wave 3; HS-6 in wave 4; YGO-5 in wave 5) reports its engine's answer through the channel this unit adds; every game's log unit (SCP-4, CATS-5, PKM-6, FIN-8, DEP-9, MTG-7, HS-10, YGO-12, MC-13) writes `log_line` templates; every board unit that adopts the client kit wires Rematch to `match_config`; MTG-5 (wave 3) deletes `session._serialize_cats_state`. Plan: `docs/draft-door/PLAN.md` §4.6, row SRV-2. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, the badly written code torn out, and what happens in a game made clear. Five server modes carry the same game loop, five times over, and three faults that every game shares live in it. This unit makes one loop and fixes the shared faults once.

What a player or a caller sees when it is done:

- **The action that ends a game returns at once with the final state.** Today the last action hangs: Finance and Yu-Gi-Oh! about 30 s, Pokémon 30 s, Hearthstone and Minecraft about 5 s, and the end shows only after a reload (`finance.play.md` break 3, `yugioh.play.md` break 1, `hearthstone.play.md` break 7, PKM-1 and MC-0 reports). The server waits for a "processed" signal that only the next human prompt sends, and none comes once the game is over. After: game over releases every waiter, and the request returns within 1 s with `is_game_over` set.
- **A refused move can say why.** Today Finance, Hearthstone, Minecraft, Pokémon and Yu-Gi-Oh! answer "Action accepted" to every move they pass on, whatever the engine then does, and write the log line before the engine decides (`tests.md` §3, `minecraft.md` §6 item 2, `hearthstone.md` §6, `pokemon.md` line 457). After: the server returns the answer the engine reports, and writes a move's log line only once the engine accepts it. Each engine starts reporting in its game's refusal unit; until then the server can only report that the engine took the move.
- **One log, on in every game, built from what the engine did.** Each log entry gains a seat, an icon key, the card ids and an amount. The Hearthstone log, empty in every game today (`hearthstone.play.md` break 11), shows both seats' plays, attacks, damage and deaths.
- **Rematch replays the same match.** Today Pokémon, Minecraft and Hearthstone rematch at Medium with default decks and hero class, because the client state carries none (PKM-1, MC-0, HS-2). After: the client state carries `match_config`, the create request the match was made from, and posting it back makes the same match.
- **The Finance board loads with a card on the stack, and a human can answer or pass a response window.** Today `get_client_state` raises `AttributeError` whenever the Finance stack holds a card, and `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` never reach the Finance mode (SRV-1).
- **Board numbers are right.** Every Depths Vessel shows power 0 today (`depths.play.md` break 8); Finance battlefield cards never carry their art (0 of 1,694 in SRV-1's recording); a keyword granted to a Minecraft mob, such as Aerial, never reaches the client's `mc_keywords` (MC-1).
- **A Minecraft human is offered the mulligan.** Today the offer goes only to a human whose socket is connected when the engine asks, and the page connects after `/start` has run, so no player has seen it (`minecraft.play.md` break 12).
- **An SCP Ultra request is refused before any agent starts.** Today it starts an external agent briefed with a retired game (`scp.md` §3.3, §6 item 8).
- **Less code.** Five copies of `run_game_loop` and of `get_human_action` become one each; the server's dead `chain_links` field, `session._serialize_scp_state` and four session shims with no caller go.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.3 rows 2, 3 and 4; §2.6, the last row (`YGO_CHAIN_*`); §3.1, the five shared breaks under the table and the rows naming SRV-2; §3.2 rule 7 (a log line); §3.3 items 2, 3 and 5; §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3, every row naming SRV-2; §4.6 row SRV-2; §4.8, every row naming SRV-2.
- `docs/draft-door/dead-code.md` §G, the first row (the server-mode clones).
- `docs/draft-door/tests.md` §3, the bullet "Refused actions report success" (line 123).
- Play notes: `finance.play.md` break 3 (lines 77-85), `yugioh.play.md` break 1 (lines 52-71), `hearthstone.play.md` breaks 7 and 11 (lines 46-49, 55), `depths.play.md` break 8 (lines 78-81), `minecraft.play.md` break 12 (line 74). Reader's notes: `finance.md` §6 item 3 (line 294), `hearthstone.md` §6 (lines 180-182), `minecraft.md` §6 item 2 (line 166), `pokemon.md` line 457, `scp.md` §3.3 (line 129) and §7 item 2 (line 214).
- Wave-1 reports: `wave-1/reports/SRV-1.md` whole (the `client_fields` hook, the recorder, its "Breaks found" 1, 2 and 5, the two serializer shims); `INTEGRATION.md`, the "SRV-2 (server modes)" list and the closing (every recording was green at `d5079f241`); `PKM-1.md`, "Breaks met" (the 30 s End Turn, measured); `MC-0.md`, "Not done" and "Breaks met" (the 5 s hang, "Action accepted", Rematch); `HS-2.md`, "Not done" (Rematch); `MC-1.md`, line 138 (`mc_keywords`).
- The code: `src/server/modes/base.py` whole; `src/server/modes/{finance,hs,mc,pkm,ygo}.py` whole; `src/server/modes/depths_mode.py:67-147` (a sixth copy of the loop, not yours); `src/server/session.py:51-102`, `:413-433`, `:463-682`, `:784-889`, `:1920-2024`, `:2055-2174`, `:2236-2242`; `src/server/models.py:148-167`, `:504-599`; `src/server/routes/match.py:273-345`, `:796-830`, `:965-1000`, `:1195-1255`; `frontend/src/types/game.ts:389-395`, `:398-485`, `:525-538`; `tests/server/snapshot_recorder.py` (how a recording is made); `tests/test_mode_adapter_dead_llm.py` whole.

## Files you own

- `src/server/modes/base.py`, `src/server/modes/finance.py`, `src/server/modes/hs.py`, `src/server/modes/mc.py`, `src/server/modes/pkm.py`, `src/server/modes/ygo.py`
- `src/server/session.py`, `src/server/models.py`, `src/server/routes/match.py`
- `src/engine/mode_adapter.py`: listed in the plan's row. This brief needs no change there; touch it only if a step below cannot be done without it, and say why in the report.
- `frontend/src/types/game.ts`
- `tests/test_scp_server.py`: only the test at `:291-315` (its call of `_serialize_scp_state` at `:307` and the docstring at `:292` that names the method)
- `tests/test_mode_adapter_dead_llm.py`: only what step 1 needs (the four rows of `ADAPTERS` at `:100-103` for Yu-Gi-Oh!, Hearthstone, Minecraft and Finance, and `_StubSession` at `:66-88` if the shared loop reads a session member the stub lacks). The plan's row does not name this file; no other wave-2 unit owns it. Step 1 needs it because the test reads each mode's private timeout counter by name.
- New: `tests/server/test_mode_loop.py`, `tests/server/test_action_result.py`, `tests/server/test_game_log.py`, `tests/server/test_client_state_fixes.py`, `tests/server/test_match_config.py`. No existing file under `tests/server/`: T2 owns `snapshot_recorder.py` and `test_client_state_snapshots.py` this wave (decided by the brief checker, 2026-12-13; see step 7).

## Do not touch

- `src/server/modes/{cats,clankers,scp,depths_mode,mtg}.py`: CATS-3, CLK-2, SCP-2 and DEP-3 edit the first four this wave (SCP-2's brief takes `scp.py` for the containment threshold); MTG-5 owns `mtg.py` in wave 3. Depths keeps its own copy of the loop (`depths_mode.py:67-97`) and Cats, Clankers and SCP keep their transactional loops. Do not make the base methods abstract in a way that breaks them.
- `src/server/routes/bot_game.py` (CATS-3), `src/server/main.py` (FE-2), `src/server/spectator.py` and `scripts/launch_*_agent.sh` (no unit).
- Every turn manager and engine file: `src/engine/{pokemon,hearthstone,minecraft,finance,yugioh,depths}_turn.py`, `src/engine/{finance,minecraft,clankers,depths}.py`, `src/engine/game.py`, `src/engine/types.py`, `src/engine/mode_metrics.py`. The engines adopt the answer channel in their own units. `HearthstoneModeAdapter.shuffle_turn_order` in `mode_adapter.py` is HS-6's (wave 4).
- `src/server/modes/pkm.py:28-41` (one bot adapter for every seat): PKM-3, wave 3. `ygo.py:39-42`, the same fault: YGO-3, wave 3. Leave both as they are.
- The `YGO_CHAIN_RESPONSE` and `YGO_CHAIN_PASS` action types (`models.py:71-72`, `session.py:66-67`, `game.ts:39-40`) and every `EventType.YGO_CHAIN_*` member: YGO-8 decides the response window.
- `session._serialize_cats_state` (`session.py:2240-2242`): CATS-3 deletes its last callers this wave; MTG-5 deletes it in wave 3.
- The knock-over names CATS-3 leaves in your files: `ActionType.CATS_KNOCK_OVER` (`models.py:111`), its entry in `_CATS_ACTION_TYPES` (`session.py:89-91`) and `'CATS_KNOCK_OVER'` in `game.ts:71`. CATS-3's new test sends that action and expects a refusal, which needs the enum member; a later owner of these files deletes them.
- `tc_max` and `sc_max` in `PlayerData` (`session.py:511-512`, defaulting to 10 for every Depths player): the Depths charge cap is per turn (`depths.py:237-239`), and the fix belongs in Depths' own `client_fields`. List it.
- The `includes_game_log_in_state` hook and its overrides (`mode_adapter.py:319`, `:660`, `:705`, `:846`, `:882`, `clankers.py:2050`, `depths.py:1422`, `finance.py:594`): step 4 stops the server reading it; `mode_metrics.py` and `tests/test_non_mtg_mode_health.py` still read it. List it in the report.
- `tests/server/snapshot_recorder.py` and `tests/server/test_client_state_snapshots.py` (T2 this wave: the renumbering rule and the recorder's answer to a pending mulligan), and `tests/fixtures/client_state/*.json.gz`: never commit a recording ("Recordings" below).
- Every frontend file but `types/game.ts`. The kit (FE-1) and the board units read the new fields.

## Change

Do the steps in this order. Commit each green step on its own, so a recording difference can be traced to one commit.

### Step 0. Reproduce at the base

Before any edit, at your base, reproduce each open item and keep the output in your scratch folder:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/server tests/test_mode_adapter_dead_llm.py tests/test_match_replay.py tests/test_server_hearthstone_match_create.py tests/test_scp_server.py tests/test_minecraft_tcg.py tests/test_server_priority_window.py tests/test_server_pending_choice_flow.py tests/test_non_mtg_mode_health.py`: every test passes.
2. The hang, in each of the five modes: one session where the human's action ends the game. Time `session.handle_action` with `time.monotonic()`. Expect about 30 s for an End Turn and about 5 s for any other action, then `(False, "action timed out (>30s)")` or `(True, "Action accepted")` (the 30 s is `session._action_timeout_seconds()`, `session.py:731-737`). Recipes are under step 2.
3. Finance: a state with a card on `tm.fin_stack` raises `AttributeError: 'Characteristics' object has no attribute 'name'` from `get_client_state` (`modes/finance.py:331-332`); and `session.handle_action(FIN_PASS_RESPONSE)` never calls `FinanceModeAdapter.handle_action` (it falls to the MTG path at `session.py:825-828`).
4. `_serialize_permanent` for a Depths Vessel returns `power=None`; for a Finance battlefield card, `image_url` is the card definition's (`None`) instead of the Finance art URL; for a Minecraft mob granted a keyword by Fog Roll (`tests/test_minecraft_regressions.py:80-112` shows how), `mc_keywords` lacks it.
5. A Minecraft human-against-bot match with no socket connected: the mulligan is kept without asking (`session.py:1936-1941`).
6. `create_match(game_mode="scp", ai_difficulty="ultra")` with `_spawn_ultra_subprocess` patched to a recorder: the recorder is called. The same for `game_mode="cats"`, and the bot seat is named "Claude Ultra".
7. A session whose game is in `Phase.COMBAT` with a combat manager that has no `combat_state` raises `AttributeError` from `get_client_state` (`session.py:568`).

### Step 1. One loop and one human prompt (no behavior change)

1. In `base.py`, replace the `NotImplementedError` bodies of `run_game_loop` (`:45-47`) and `get_human_action` (`:64-71`) with the body the five copies share: `finance.py:76-139`, `hs.py:55-136`, `mc.py:42-99`, `pkm.py:57-164`, `ygo.py:60-148`. They differ only in:
   - the replay frame's `action_type` (`PKM_TURN_COMPLETE`, `HS_`, `MC_`, `FIN_`, `YGO_`): a class attribute such as `action_prefix`;
   - the action returned on a 300 s timeout (`{"action_type": "PKM_END_TURN"}`, `"HS_END_TURN"`, `"MC_END_TURN"`, `"FIN_END_TURN"`, and Yu-Gi-Oh!'s `"end_phase"`): a class attribute such as `timeout_action`;
   - the per-mode timeout counter (`_pkm_consecutive_timeouts` and four others): one session member for every mode that uses the base loop;
   - the "Turn N - X's turn." line Pokémon and Yu-Gi-Oh! write when the human is prompted (`pkm.py:113-122`, `ygo.py:111-118`): one hook the base prompt calls, empty by default, which `pkm.py` and `ygo.py` override with today's code.
2. Add to `base.py` one method for the block every `handle_action` repeats: resolve the pending future with the action dict, record the frame, wait for the processed event (30 s for an end-of-turn action, 5 s otherwise, as today), clear only the context it resolved, and return. Today's copies are `finance.py:211-239`, `hs.py:174-212`, `mc.py:176-204`, `pkm.py:250-284` and `ygo.py:209-239`. Keep the race in `test_server_hearthstone_match_create.py:314-385` passing: a newer future created while the old one is waited on must survive.
3. Delete the five copies. Each mode's `handle_action` keeps its own turn check, action-dict building and log lines, and calls the shared method.
4. Update `tests/test_mode_adapter_dead_llm.py` for the one counter: its four rows for your modes (`:100-103`) read the shared member. The SCP and Depths rows keep theirs. Keep every test id and its outcome. The Pokémon tests in `tests/test_match_replay.py:377-470` assert `is_finished` only and need no change; the counter's old name stays in one assertion message there (`:462`).
5. Delete the session shims that nothing calls: `handle_pkm_action`, `handle_ygo_action`, `_add_pkm_log`, `_add_ygo_log` (`session.py:877-889`). Keep `handle_hs_action`: `tests/test_server_hearthstone_match_create.py:366` calls it.

Proof for this step alone: the step-0 tests pass, and all ten recordings still equal their fixtures (`pytest tests/server/test_client_state_snapshots.py`). If a recording changes here, the refactor changed behavior; find out why before going on.

### Step 2. Game over releases every waiter

1. Add one session method that marks the match finished (`is_finished`, `winner_id`) and releases everything a request handler can wait on: the processed event, a pending action future, a pending choice future and the pending mulligan futures. A released waiter must not raise into the request handler; a released mulligan keeps the hand.
2. Call it where the server first sees the end: the base loop's game-over branch (today `pkm.py:90-97` and its copies) and the sync at the top of `get_client_state` (`session.py:471-473`). Depths' own copy of the loop pushes the final state through `get_client_state` (`depths_mode.py:85-92`), so the second call releases a Depths waiter too. Cats, Clankers and SCP apply a human action inside `handle_action` and leave nothing waiting; MTG's priority loop sets its processed event after every action (`session.py:236-237`).
3. The base loop still pushes the final state to every seat after game over.

Regression tests, one per mode, each showing the request returning within 1 s with the final state, and that `on_state_change` received a state with `is_game_over` true. Build each session with `create_match` as the recorder does (`snapshot_recorder.py:245-275`), start the loop as a task, wait until the server waits on the human, set up the ending, then submit. Positions that end the game at once, with little for the bot to do (find the exact fields in each engine):

- Pokémon, Yu-Gi-Oh!, Minecraft: empty the bot's library, then submit End Turn. The bot's first draw ends the game. This is the shape PKM-1 and `yugioh.play.md` break 1 met.
- Hearthstone: the human has a minion that can attack and the bot's hero has life no greater than its attack; submit `HS_ATTACK` at the hero (`hearthstone.play.md` break 7).
- Finance: the human attacks for lethal and submits `FIN_END_TURN` to close the market (`finance.play.md` break 3).

Show each failing at the base (the step-0 times) and passing at your head. Under load, rerun a test that misses the 1 s bound twice at your head and report the times.

### Step 3. The engine's answer reaches the client

The contract is the one DEP-3 builds for Depths beside you (`wave-2/DEP-3.md`, change item 2), so every engine reports the same way:

- A turn manager that reports its answer defines `self.human_action_result: tuple[bool, str] | None`, set to `None` in its `__init__`. After it applies an action dict it got from `human_action_handler`, and before it asks for the next move, it stores `(ok, reason)` there. Defining the attribute is how an engine adopts the contract; the engines' refusal units (MC-3, PKM-3, FIN-4, HS-6, YGO-5) do it later.

1. The step-1 shared method, before it resolves the pending future, sets `human_action_result` to `None` on a turn manager that defines it. It never creates the attribute on one that does not.
2. After the wait (the next prompt, game over or the timeout), it returns the stored `(ok, reason)`. On a turn manager that defines the attribute but stored nothing, it returns `(False, "The game did not take the move")`, DEP-3's words. On a turn manager that does not define it, it returns `(True, "Action accepted")`, as today: the server cannot know what an engine that does not report did.
3. The wait is unchanged, so an End Turn's response still holds the bot's turn.
4. In the five modes, write each move's log line only when the answer is ok. A line that reads the board (Pokémon's attack name at `pkm.py:300-323`, Yu-Gi-Oh!'s names) is composed before the submit and appended after an ok answer. Pokémon's KO lines (`pkm.py:277-279`) stay after the answer. Today the lines are written first: `finance.py:209`, `mc.py:174`, `pkm.py:247`, `ygo.py:206`.
5. Hearthstone writes no line today; it gets its lines in step 4.

Regression test, with a stub engine: a real Pokémon session whose turn manager is given `human_action_result = None` and whose `run_turn` is replaced by a coroutine that awaits `human_action_handler`, stores `(False, "Needs 2 Energy")`, then awaits `human_action_handler` again. `session.handle_action(PKM_ATTACK)` returns `(False, "Needs 2 Energy")`, the route `submit_action` answers `success=False` with that message, and `session._game_log` holds no attack line. Two more cases: the stub stores `(True, "")` and the line is written; the stub stores nothing and the answer is `(False, "The game did not take the move")`. A turn manager without the attribute still answers `(True, "Action accepted")` (the step-0 tests cover it). Show the first case failing at the base.

No engine of the five reports yet, so this step changes no recording.

### Step 4. One structured log, on in every game

1. `GameLogEntry` (`models.py:504-510`) gains `icon: str = ""`, `card_ids: list[str] = []` and `amount: Optional[int] = None`. `player` stays the seat. Mirror the three fields, optional, in `GameLogEntry` at `game.ts:389-395`. FE-1's `ActionLog` is briefed against these exact names. The icon keys this unit writes come from one short list, which FE-1 maps to icons: `play`, `cast`, `attack`, `block`, `damage`, `heal`, `death`, `draw`, `discard`, `set`, `turn`, `ability`. A game may add its own keys later.
2. Add `log_line(self, session, event) -> Optional[GameLogEntry]` to `ModeAdapter`, returning `None` by default. Add beside it, in `base.py`, a function with templates for the events the shared `Game` engine emits through the pipeline (a card played or cast, an attack, damage to a player or an object, an object that dies, life gained): a mode's override may call it. It is not called by default, so a mode that writes its own lines today is not doubled.
3. The session drains `self.game.state.event_log` (appended by `src/engine/pipeline/core.py:62`, `:71`, `:354`) from a cursor through the active mode's `log_line` into `_game_log`, before every state it builds. Draining twice adds nothing.
4. Send `game_log` for every mode: delete the `includes_game_log_in_state()` gate at `session.py:648-649`. Keep the last 50 entries.
5. Fill `icon`, `card_ids` and `amount` in the lines the five modes write today, where the mode knows them.
6. Hearthstone overrides `log_line` (in `hs.py`) with templates for both seats: a minion played, a spell cast, an attack and its target, damage with its amount, a death, the hero power, a secret played. Read which event types and payload keys the Hearthstone engine really appends: print the `EventType` counts of `state.event_log` after a seeded Hearthstone game. Each line is at most 8 words (§3.2 rule 7).
7. The log is one list for both seats. A line never names a card one seat cannot see: a secret is "set a secret", a draw is "drew 1".

Regression tests: in a seeded Hearthstone game, after one human play and one bot turn, `game_log` holds lines for both seats, each with an `icon` and the acting card's id in `card_ids`; a secret the bot plays is logged without its name; no line has more than 8 words that contain a letter. Show the first failing at the base (the Hearthstone log is empty there).

### Step 5. The client-state breaks

Each fix with its regression test, failing at the base:

1. Finance stack: `modes/finance.py:332` reads `obj.characteristics.name`; read the object's name. Test: a Finance state with a card on the stack serializes, and `finance_stack[0]["name"]` is the card's name.
2. Finance response types: add `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` to `_FIN_ACTION_TYPES` (`session.py:76-79`). Test: in a response window (the engine waits on the non-active human with a card on the stack: the seeded Finance recording game reaches one, or build it by setting `pending_response_player` and a pending future), `FIN_PASS_RESPONSE` returns ok and the engine receives `{"action_type": "FIN_PASS_RESPONSE"}`.
3. Finance art: in `_serialize_permanent`, `session.py:2085-2088` overwrites the Finance URL computed at `:2069-2071`. Use the card definition's `image_url` when it has one, else the Finance URL, as `_serialize_card` does at `:2143-2151`. Test: a Finance battlefield card carries `/api/card-art/finance/...`.
4. Minecraft keywords: send `minecraft.mc_keywords_of(obj)` at both sites, `session.py:2118` and `:2171`. MC-2 keeps that function's name and signature this wave. Test: a mob granted Aerial (or Climb, by Fog Roll) has it in `mc_keywords`, and another copy of the card does not.
5. Board power: `_serialize_permanent` sends power only for creatures, Minecraft structures and blocks, and Finance traders (`session.py:2059-2064`, `:2097`). Send the current power (`get_power`) for every object that has a power, a Depths Vessel among them. Test: a U-Boat Wolf-cub (printed 2/1; `src/cards/depths/decks.py:38` puts three in a deck) on the board serializes `power == 2`.
6. Delete `chain_links` from `GameStateResponse` (`models.py:551`) and from `GameState` (`game.ts:435`). Nothing writes it since SRV-1, and no client file reads it (grep `chain_links` in `frontend/src` and `src/server`).
7. Rewrite the stale comment at `game.ts:476-479`: the Clankers hook has no mock fixture since CLK-1, and the field is filled by `ClankersModeAdapter.client_fields`.
8. The MTG combat read (`session.py:565-578`) reads `combat_state` only from a combat manager that has one. Today a Depths game in ENGAGEMENT (the phase is `COMBAT`) reads it from MTG's `CombatManager`, because `DepthsModeAdapter.create_combat_manager` fails and falls back (DEP-1). DEP-2 deletes that failing override this wave, and DEP-4 (wave 3) wires `DepthsCombatManager`, which has no `combat_state`; with this read unguarded the Depths recorder dies at the game's end (DEP-2's probe). Send `combat = None` when the manager has no `combat_state`. Test: a session whose game is in `Phase.COMBAT` with a combat manager that has no `combat_state` (a stub, or `DepthsCombatManager()`) serializes, with `combat` empty. At the base it raises `AttributeError`.

### Step 6. `match_config` and the SCP Ultra refusal

1. `create_match` (`match.py:273`) keeps the request on the session, and `get_client_state` sends it as `match_config: Optional[CreateMatchRequest]` (a new `GameStateResponse` field; `match_config?: CreateMatchRequest | null` in `game.ts`, whose `CreateMatchRequest` is at `:525-538`). It is the request as received, so the client can post it back to `/api/match/create`, then call `/start`, and get the same game mode, variant, hero class, decks and difficulty. A deck the request left to the server (Pokémon's random fire or water deck, a random Magic deck, Hearthstone Vanilla's random classes) is dealt again at random: the player asked for random. Sessions made elsewhere (`bot_game.py`, tests) send `None`.
2. An SCP request at Ultra is refused before a session is made or an agent spawned: `create_match` raises `HTTPException(400)` with a reason a player can read, for `human_vs_bot` and `bot_vs_bot`. SCP-2 deletes the two SCP Ultra prompts this wave.
3. A Cats request at Ultra starts no agent. CATS-3 maps Cats' Ultra seat to the Hard bot and deletes `prompts/ultra_ai/cats.md` this wave, so the agent `match.py:796-821` starts would only exit ("Ultra AI brief not found"). For `game_mode == "cats"`, `create_match` spawns nothing and names the bot seat "AI Opponent", not "Claude Ultra" (`:319-320`). The request's `ai_difficulty` stays `ultra`; CATS-3's `setup_game` maps it. Added by the brief checker (2026-12-13): CATS-3 found it and cannot edit this file.

Regression tests: `match_config` equals the request (Hard, a Minecraft deck pair; a Hearthstone variant with a hero class); posting `match_config` back makes a session with the same `ai_difficulty`, decks and hero class; an SCP Ultra request answers 400 and the patched `_spawn_ultra_subprocess` records no call; a Cats Ultra `human_vs_bot` request records no call and names the seat "AI Opponent". Patch the spawn in every test that could reach it.

### Step 7. The mulligan offer survives a late socket

Decided by the brief checker (2026-12-13): do this step. The recorder's half belongs to T2, which owns `tests/server/snapshot_recorder.py` this wave.

1. `_get_mulligan_decision` (`session.py:1936-1941`): a human seat is asked whether or not its socket is connected. The prompt is already staged in `_mulligan_state` (`:1993-1997`) and sent in every client state; `join_match` sends the state when a socket connects (`src/server/main.py:119`), so a page that opens after `/start` shows it. The 300 s timeout still keeps the hand. Seats that are not human still keep at once.
2. The recorder needs one more answer: `_waiting_on` must report a pending human mulligan (`session._pending_mulligan_futures`), and `_mc_move` must answer it with `MC_MULLIGAN_DECISION`, `keep=True`. T2 adds both this wave. At your head without T2's lines the Minecraft recording stops at the prompt, `_settle` times out after 180 s (`snapshot_recorder.py:76`, `:512-524`), and `test_client_state_matches_recording[minecraft]` fails after that wait. So record Minecraft to scratch at your step-6 commit, not after step 7, and name step 7's difference as expected, not seen: one more decision point at the mulligan, which shifts the rest of that recording. The wave's integration records it with both units merged.

Regression test: in a Minecraft human-against-bot match with no socket, after `start_game` the human's client state shows `minecraft_mulligan_pending` for the human, and an `MC_MULLIGAN_DECISION` with `keep=False` deals a new hand.

### Step 8. The SCP serializer shim

Delete `session._serialize_scp_state` (`session.py:2236-2238`) and repoint its one caller, `tests/test_scp_server.py:307`, to `get_server_mode_adapter("scp").client_fields(session, session.game.state, None)["scp"]`; fix the docstring at `:292`. Grep first (rule under "Rules"): at `2ecfae5aa` the only hits are those two lines and the method.

## Open items the planner gave this unit

Each is reproduced in step 0 before it is fixed.

| Item (PLAN §4.8) | Found by | Step |
|---|---|---|
| Finance client state raises `AttributeError` with a card on the stack (`modes/finance.py:332`) | SRV-1 | 5.1 |
| `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` missing from `_FIN_ACTION_TYPES` | SRV-1 | 5.2 |
| Finance battlefield cards never carry art | SRV-1 | 5.3 |
| `mc_keywords` read from the card definition only | MC-1 | 5.4 |
| Rematch keeps no difficulty, deck or hero class | PKM-1, MC-0, HS-2 | 6.1 |
| `_serialize_scp_state` lives on for one test call | SRV-1 | 8 |
| Stale comment `types/game.ts:476-479` | CLK-1 | 5.7 |
| Pokémon End Turn waits 30 s after a bot win (`pkm.py:261-268`) | PKM-1 | 2 |
| Minecraft's winning action waits about 5 s (`mc.py:188-193`) | MC-0 | 2 |
| "Action accepted" for refused moves (`mc.py:202` and the other four) | MC-0, CLK-1 | 3 |
| The session's MTG combat read fails on a combat manager with no `combat_state` (needed before DEP-4 wires `DepthsCombatManager`) | DEP-1, DEP-2's brief | 5.8 |
| A Cats Ultra match spawns an agent with no prompt and labels the seat "Claude Ultra" | CATS-3's brief | 6.3 |

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`.

1. **The step-1 refactor changed nothing.** At the step-1 commit: `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py` passes all 11, and the step-0 test list passes.
2. **Each regression test fails at the base and passes at your head.** Use PLAN §4.2's method: `git diff <base>..HEAD -- <the source files of that step> | git apply -R`, run the test, then `git checkout -- <those files>`. Paste both runs for steps 2 to 8.
3. **One loop.** `grep -n "async def run_game_loop\|async def get_human_action" src/server/modes/*.py` shows `base.py` and the files you do not own (`mtg.py`, `cats.py`, `clankers.py`, `scp.py`, `depths_mode.py`), and none of `finance.py`, `hs.py`, `mc.py`, `pkm.py`, `ygo.py`. `grep -n "_action_processed_event" src/server/modes/{finance,hs,mc,pkm,ygo}.py` finds nothing.
4. **Nothing deleted has a caller.** For each of `chain_links`, `_serialize_scp_state`, `handle_pkm_action`, `handle_ygo_action`, `_add_pkm_log`, `_add_ygo_log`, and each per-mode counter name: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` shows only `src/engine/yugioh_chain.py` and its tests for `chain_links` (YGO-2 deletes them) and the assertion message at `tests/test_match_replay.py:462`, and nothing else.
5. **The server imports and the client types check.** `python3 -c "import src.server.main"` exits 0; `cd frontend && npx tsc --noEmit` exits 0 (link `node_modules` to hd-bots' packages; do not commit the link).
6. **suite_diff** (PLAN §2.1) with the base files the coordinator hands you: the only differences are your new test ids (all passed) and the ten `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` ids, failed on purpose ("Recordings"; the `[minecraft]` one fails after `_settle`'s 180 s wait, step 7). Any other changed id is a defect, or flaky by the rerun rule.

## What must not change

- How any game plays: the engines, bots, cards and decks are untouched. The bot's choices in every recording stay the same; only what the server sends changes.
- What a transactional mode does (Cats, Clankers, SCP) and the MTG priority loop, apart from `game_log` and `match_config` appearing in their state.
- The 300 s human timeout, the three-timeout end of a dead match, the per-turn replay frame, and the race `test_server_hearthstone_match_create.py:314-385` guards.
- Every file under "Do not touch".

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state at every decision point of one seeded game with `tests/fixtures/client_state/<mode>.json.gz`. The fixtures equal the base's recordings (the test is green at `2ecfae5aa`). This unit changes what every mode sends, so:

1. After each step, record every mode it can change with `python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.<step>.json`, and compare with the fixture (`load_fixture` and `first_difference` in the recorder, or a whole-recording diff of your own; read every difference, not only the first).
2. Name each difference with its cause and its step. Expected, as a guess to check: step 1 none; step 2 none; step 3 none; step 4 the three new fields on every log entry, and `game_log` now present for MTG, Hearthstone and Cats, with Hearthstone's template lines; step 5 `chain_links` gone from every snapshot, Finance's stack snapshots serialized where SRV-1 recorded an exception, Finance battlefield art, Depths Vessel power; step 6 `match_config` in every snapshot; step 7 one more Minecraft decision point at the mulligan, which shifts the rest of that recording (expected only: see step 7 for why you cannot record it at your head).
3. Do not commit a recording. List the ten recording ids as changed on purpose. The wave's integration re-records each mode once on the merged head (PLAN §4.2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. A test that could start the Ultra launcher patches `_spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Per mode, the measured time of the game-ending action at the base and at your head.
- The answer contract as built: where `human_action_result` is cleared and read, and the three answers (stored, defined but empty, not defined).
- The log: the icon keys used, the Hearthstone templates with one example line each, and the event types the Hearthstone engine appended in the probe game.
- Every recording difference, per mode, with its cause and the step that made it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the Depths copy of the loop (`depths_mode.py:67-97`), now identical to the base's, for DEP-3 or a later Depths unit to drop; the `includes_game_log_in_state` hook, now read only by `mode_metrics.py`; `handle_hs_action`, kept for one test.
