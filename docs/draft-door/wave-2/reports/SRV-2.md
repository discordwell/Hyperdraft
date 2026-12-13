# SRV-2 report: one server loop, the engine's answer, a structured log, and the server breaks wave 1 found

Branch `hd-w2/SRV-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Every command below ran from the worktree root with `PYTHONPATH=.`. Scratch output named here sits in the unit's scratch folder, outside the repository.

## What a player or caller sees now

- The action that ends a game returns in about 0.05 s with `is_game_over` set, in all five modes. At the base it hung 30 s (End Turn, then "action timed out") or 5 s (any other action).
- A refused move can carry the engine's reason. A turn manager that defines `human_action_result` gets its answer passed through, and the move's log line is written only when the answer is ok. No engine reports yet, so every move still answers "Action accepted" until each game's refusal unit lands.
- Each log entry has `icon`, `card_ids` and `amount`. Every mode sends `game_log`. The Hearthstone log shows both seats' plays, attacks, damage, deaths, hero powers and secrets.
- The client state carries `match_config`, the create request the match was made from. Posting it back makes the same match.
- The Finance board loads with a card on the stack. `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` reach the Finance mode. Finance battlefield cards carry their art, a Depths Vessel shows its power, and a granted Minecraft keyword reaches `mc_keywords`.
- A Minecraft human is offered the mulligan even when no socket is connected.
- An SCP Ultra request answers 400 before any session or agent exists. A Cats Ultra request starts no agent, and its bot seat is named "AI Opponent".
- Five copies of `run_game_loop`, `get_human_action` and the submit block are now one each. `_serialize_scp_state`, `handle_pkm_action`, `handle_ygo_action`, `_add_pkm_log`, `_add_ygo_log` and the five per-mode timeout counters are gone.

## Commits (in order)

| Commit | Step | Subject |
|---|---|---|
| `1d53de7ebbe7c177245efacccda4d59747fe8a8d` | 1 | refactor(server): one game loop and one human prompt on ModeAdapter |
| `513b823c00576bf6e5c4eb17f127298b93d57697` | 2 | fix(server): game over releases every waiter, so the last action returns at once |
| `d415a4cc274cf8e0a4bdeb325960dc516ea2fd47` | 3 | feat(server): a move's answer is the engine's, and its log line waits for it |
| `b47331639480f825c37148c57797c4376da06619` | 4 | feat(server): one structured game log, on in every game |
| `ca9e74201d9c87af19388c467277c94fa3cd83f5` | 4 | test(server): count log words in the test, not with the code under test |
| `35b8b63c8f83db9ed22fa97b6755b908289ba1fa` | 5 | fix(server): the client-state breaks wave 1 found |
| `934bffe1b9130a41fde9a8a9f0eb580b11d04e91` | 6 | feat(server): match_config for Rematch; refuse SCP Ultra; no agent for Cats Ultra |
| `00dfbd7c84099a0f4ef6de2f30324b62a05b2467` | 7 | fix(server): offer the Minecraft mulligan to a human whose page is not yet open |
| `807d5d0841d055a8845f610f0d0010eb91575fca` | 8 | refactor(server): delete the _serialize_scp_state shim |
| `b444f8f79ecb412d5be1292dea05b77b98e3f21d` | - | docs(server): base.py's docstring names the shared loop it now holds |
| `829b17b53752dd29abfea08931eeedfe950ade53` | 1 | test(server): keep the dead-LLM test ids after the counter rename (found by the first suite_diff) |
| (this report) | - | docs(draft-door): SRV-2 report |

## Files changed (added / removed lines, base to the code head `829b17b53`)

| File | + | - |
|---|---|---|
| `frontend/src/types/game.ts` | 13 | 5 |
| `src/server/models.py` | 13 | 1 |
| `src/server/modes/base.py` | 313 | 8 |
| `src/server/modes/finance.py` | 29 | 140 |
| `src/server/modes/hs.py` | 45 | 132 |
| `src/server/modes/mc.py` | 20 | 107 |
| `src/server/modes/pkm.py` | 75 | 196 |
| `src/server/modes/ygo.py` | 58 | 163 |
| `src/server/routes/match.py` | 16 | 7 |
| `src/server/session.py` | 86 | 68 |
| `tests/server/test_action_result.py` (new) | 91 | 0 |
| `tests/server/test_client_state_fixes.py` (new) | 169 | 0 |
| `tests/server/test_game_log.py` (new) | 150 | 0 |
| `tests/server/test_match_config.py` (new) | 112 | 0 |
| `tests/server/test_mode_loop.py` (new) | 189 | 0 |
| `tests/test_mode_adapter_dead_llm.py` | 15 | 4 |
| `tests/test_scp_server.py` (only the test at `:291-315`) | 4 | 2 |

`src/engine/mode_adapter.py` is untouched. No recording was committed.

## Proofs

### 0. Step 0, reproduced at the base before any edit

- Test list (the brief's step-0 command): `144 passed in 37.82s`.
- The hang, timed with `probe_end.py` (seed 20261213, human_vs_bot, medium):
  - hearthstone: `5.05s (True, 'Action accepted')`
  - pokemon: `30.00s (False, 'action timed out (>30s)')`
  - yugioh: `30.00s (False, 'action timed out (>30s)')`
  - minecraft: `30.00s (False, 'action timed out (>30s)')`
  - finance: `30.00s (False, 'action timed out (>30s)')`
- Items 3 to 7 (`probe_items.py`):
  ```
  3a finance get_client_state with a card on the stack -> raised AttributeError 'Characteristics' object has no attribute 'name'
  3b FIN_PASS_RESPONSE -> (False, 'Not your turn to act') FinanceModeAdapter.handle_action calls: []
  4a depths Wolf-cub power -> None
  4b finance battlefield image_url -> None
  4c minecraft mc_keywords granted / other copy -> ([], [], ['climb'])
  5 minecraft no socket: start_game done: True pending mulligan: [] client mulligan state: {}
  6 scp ultra: created, spawn calls ['scp'], bot seat 'Claude Ultra'
  6 cats ultra: created, spawn calls ['cats'], bot seat 'Claude Ultra'
  7 COMBAT + DepthsCombatManager get_client_state combat -> raised AttributeError 'DepthsCombatManager' object has no attribute 'combat_state'
  ```

### 1. The step-1 refactor changed nothing

At the step-1 edit, `python3 -m pytest -q -p no:cacheprovider tests/server tests/test_mode_adapter_dead_llm.py tests/test_match_replay.py tests/test_server_hearthstone_match_create.py tests/test_scp_server.py tests/test_minecraft_tcg.py tests/test_server_priority_window.py tests/test_server_pending_choice_flow.py tests/test_non_mtg_mode_health.py` printed `144 passed in 33.36s`. That run includes all 11 tests of `tests/server/test_client_state_snapshots.py`. The same list also passed after step 2 (`150 passed`) and after step 3 (`155 passed`), so steps 2 and 3 changed no recording either.

### 2. Each regression test fails at the base and passes at the head

Method: with the tree committed, `git diff 8ced7db79..HEAD -- src | git apply -R`, run the tests, `git checkout -- src`, then confirm `git status --short` prints nothing. Every reversal below ended clean.

| Step | Test file | Base (source reversed) | Head |
|---|---|---|---|
| 2 | `tests/server/test_mode_loop.py` | `6 failed in 126.32s`: `FIN_END_TURN took 30.00s: (False, 'action timed out (>30s)')`, `HS_ATTACK took 5.05s: (True, 'Action accepted')`, `MC_END_TURN took 30.00s`, `PKM_END_TURN took 30.00s`, `YGO_END_TURN took 30.00s`, `AttributeError: 'GameSession' object has no attribute 'finish_match'` | `6 passed in 1.53s` |
| 3 | `tests/server/test_action_result.py` | `4 failed, 1 passed`: `assert (True, 'Action accepted') == (False, 'Needs 2 Energy')`, `... == (True, '')`, `... == (False, 'The ...ake the move')`, and the route answered `success=True`. The passing case is `not-reporting`, which pins today's answer. | `5 passed in 1.74s` |
| 4 | `tests/server/test_game_log.py` | `4 failed in 3.20s`: the HS log is `[]` (`assert {...} <= set()`), no secret line, no played line, and the Magic mode's line is left out | `4 passed in 2.90s` |
| 5 | `tests/server/test_client_state_fixes.py` (the first six tests) | `6 failed in 3.03s`: `'Characteristics' object has no attribute 'name'`; `InvalidStateError: Result is not set` (the pass never reached the engine's future); `image_url` None; `assert 'climb' in []`; `assert None == 2`; `'DepthsCombatManager' object has no attribute 'combat_state'` | `6 passed in 2.17s` |
| 6 | `tests/server/test_match_config.py` | `8 failed in 2.67s`: no `match_config` attribute or key; `an Ultra agent was started: {... 'game_mode': 'scp' ...}` (twice); `... 'game_mode': 'cats' ...` | `8 passed in 2.33s` |
| 7 | `test_client_state_fixes.py::test_a_minecraft_human_with_no_socket_is_offered_the_mulligan` | `1 failed`: `minecraft_mulligan_pending` is `{}` | `passed` (`2 passed` together with the SCP test) |
| 8 | `tests/test_scp_server.py::test_spectator_view_populates_both_seats` | passes (a deletion, no bug) | passes |

Game-ending action at the head (`probe_end.py`, same seed as step 0):

| Mode | Base | Head |
|---|---|---|
| Hearthstone (lethal `HS_ATTACK`) | 5.05 s, `(True, 'Action accepted')` | 0.06 s, `(True, 'Action accepted')` |
| Pokémon (End Turn, bot decks out) | 30.00 s, `(False, 'action timed out (>30s)')` | 0.05 s, `(True, 'Action accepted')` |
| Yu-Gi-Oh! (End Turn, bot decks out) | 30.00 s, timed out | 0.05 s, accepted |
| Minecraft (End Turn, bot decks out) | 30.00 s, timed out | 0.06 s, accepted |
| Finance (lethal attack, then `FIN_END_TURN`) | 30.00 s, timed out | 0.05 s, accepted |

In every head run the final state was pushed (`pushed_over=True`) and `get_client_state` showed `is_game_over`. No run missed the 1 s bound, so none needed a rerun.

### 3. One loop

```
$ grep -n "async def run_game_loop\|async def get_human_action" src/server/modes/*.py
src/server/modes/base.py:204, :250
src/server/modes/depths_mode.py:67, :99
src/server/modes/clankers.py:151, :228
src/server/modes/cats.py:98, :164
src/server/modes/mtg.py:41, :63
src/server/modes/scp.py:100, :129
$ grep -n "_action_processed_event" src/server/modes/{finance,hs,mc,pkm,ygo}.py
(nothing; exit 1)
```

### 4. Nothing deleted has a caller

`git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`:

- `handle_pkm_action`, `handle_ygo_action`, `_add_pkm_log`, `_add_ygo_log`: no hit (exit 1).
- `_pkm_consecutive_timeouts`: only the assertion message at `tests/test_match_replay.py:462`, which the brief allows.
- `_ygo_consecutive_timeouts`, `_hs_consecutive_timeouts`, `_mc_consecutive_timeouts`, `_fin_consecutive_timeouts`: no code reads them. One hit each remains, in the explicit test id strings at `tests/test_mode_adapter_dead_llm.py:108,110,112,114`. The parametrize ids embed the counter's attribute name. Renaming the counter renamed 16 test ids, and the first suite_diff showed them as 16 missing plus 16 new. Step 1.4 says to keep every test id, so each of the four rows sets its old id as a label. The brief expected no hit here; the labels are the price of keeping the ids.
- `_serialize_scp_state`: the method and its test call are gone. Three comments still name it: `frontend/src/components/game/SCPBoard.tsx:6`, `frontend/src/hooks/useSCPGame.ts:5` and `:26`. The brief said there were none. SCP-2 rewrites these exact comments this wave (its brief, change item 2 and proof 4), so after the merge nothing names the method. They are comments, not callers, so the deletion stands.
- `chain_links`: **not deleted.** See "Not done".

### 5. The server imports and the client types check

`python3 -c "import src.server.main"` exited 0. `cd frontend && npx tsc --noEmit` exited 0, with `node_modules` linked to hd-bots' packages. The link was not committed (`git status` stays clean; it is ignored).

### 6. suite_diff

See "Suite" at the end.

## Tests deleted

None.

## The answer contract as built

- **Cleared.** `ModeAdapter.submit_human_action` (`src/server/modes/base.py:329-331`) checks `hasattr(turn_manager, "human_action_result")`. If the attribute exists, it sets it to `None` before it resolves the pending future. It never creates the attribute.
- **Read.** After the wait (the engine's next prompt, game over through `finish_match`, or the 30 s / 5 s timeout) and the 0.05 s yield, `base.py:362` reads it.
- **The three answers:**
  - Stored: the engine's `(ok, reason)`, returned as is. The move's composed lines go in only when `ok` is true, at the log index the log had at the submit.
  - Defined but empty: `(False, "The game did not take the move")`, DEP-3's words.
  - Not defined: `(True, "Action accepted")`, as before. For such an engine the lines are written as soon as the future is resolved, because the answer can only be ok. This keeps every recording the same in step 3. It also means the final pushed state and a state that fails to serialize mid-move still show the line, as at the base.
- **Lines that read the board** (Pokémon's attack name and damage, Yu-Gi-Oh!'s card names, Finance's "closed the market") are composed by each mode's `_move_log` before the submit. Pokémon's KO lines are still checked after the answer, and only on an ok one.
- The route `submit_action` passes the answer through: `success=False` with the engine's message (`test_the_route_reports_a_refusal`).

## The log

- **Icon keys used:** `play`, `cast`, `attack`, `block`, `damage`, `heal`, `death`, `set`, `turn`, `ability`. `draw` and `discard` are in the list but no line writes them yet. Pokémon's retreat and Yu-Gi-Oh!'s position change get no icon, because no key fits.
- **Fields:** `player` is the acting seat. `card_ids` lists the acting card first. A Yu-Gi-Oh! Set card and a Hearthstone secret carry no name and no id.
- **Hearthstone templates** (`HearthstoneModeAdapter.log_line`, falling back to `pipeline_log_line` in `base.py`). Example lines come from the probe game (`probe_hs_events.py zones`, the recorder's seeded game):

  | Event | Template | Example |
  |---|---|---|
  | minion played (`ZONE_CHANGE` hand to battlefield) | `{seat} played {card}.` | "AI Opponent played SI:7 Agent." |
  | spell cast (`SPELL_CAST`) | `{seat} cast {card}.` | "AI Opponent cast Backstab." |
  | attack (`ATTACK_DECLARED`) | `{attacker} attacked {target}.` (a hero is its seat; falls back to `{attacker} attacked.` past 8 words) | "Defias Ringleader attacked Human." |
  | damage (`DAMAGE`, resolved, amount > 0) | `{target} took {n} damage.` | "Flame Imp took 2 damage." |
  | death (`OBJECT_DESTROYED`, or `ZONE_CHANGE` battlefield to graveyard, of a minion or creature) | `{card} died.` | "Flame Imp died." |
  | hero power (`HERO_POWER_ACTIVATE`) | `{seat} used {hero power}.` | "Human used Life Tap." |
  | secret (`ZONE_CHANGE` hand to battlefield of a `SECRET`) | `{seat} set a secret.` | "AI Opponent set a secret." (from the test, since the probe game played none) |
  | weapon (`ZONE_CHANGE` hand to battlefield of a `WEAPON`) | `{seat} equipped {card}.` | none in the probe |
  | life gained (`LIFE_CHANGE`, amount > 0) | `{seat} gained {n} life.` | "AI Opponent gained 3 life." |

- **Event types the Hearthstone engine appended in the probe game** (148 events, game over): DAMAGE 23, ZONE_CHANGE 19, DRAW 16, ATTACK_DECLARED 15, TURN_START 12, PHASE_START 12, PHASE_END 11, TURN_END 11, TRIGGERED_ABILITY_PUT_ON_STACK 8, SPELL_CAST 7, OBJECT_DESTROYED 3, HERO_POWER_ACTIVATE 2, VOID_ACTIVATED 2, PT_MODIFICATION 2, GAME_START 1, DISCARD 1, LIFE_CHANGE 1, CREATE_TOKEN 1, PLAYER_LOSES 1. Hearthstone deaths come only as `OBJECT_DESTROYED`: the shared handler moves the card with no `ZONE_CHANGE`. That is why the death template reads both.
- **Session.** `GameSession._drain_event_log` (`session.py:717`) passes `state.event_log` through `mode_adapter.log_line` from a cursor, `_event_log_cursor`, before every client state, so reading the state twice adds nothing. The `includes_game_log_in_state` gate is gone from the server. `game_log` holds the last 50 entries.

## Recording differences, per mode, with cause and step

Each mode was recorded to scratch after each step (`snapshot_recorder <mode> --out`) and compared whole with the fixture or the previous step (`recdiff.py`, every differing path grouped, not just the first). Steps 1, 2 and 3 changed none (proof 1). Steps 7 and 8 changed none of the nine non-Minecraft recordings: each head recording equals its step-6 recording. Minecraft was recorded at the step-6 commit, as the brief asks. All ten `test_client_state_matches_recording[<mode>]` ids are changed on purpose. The wave's integration re-records them.

| Mode | Difference (fixture to head) | Cause, step |
|---|---|---|
| all ten | `match_config` added to every snapshot (MTG 160, Hearthstone 50, Pokémon 96, Yu-Gi-Oh! 42, Minecraft 134, Finance 150, Depths 118, Cats 32, Clankers 166, SCP 32) | step 6 |
| Pokémon, Yu-Gi-Oh!, Minecraft, Finance, Depths, Clankers, SCP | `icon`, `card_ids` and `amount` added to every log entry (3,550 / 1,278 / 4,150 / 4,836 / 3,350 / 5,382 / 184) | step 4 (the new fields; icons and ids filled for Pokémon, Yu-Gi-Oh!, Minecraft and Finance) |
| Hearthstone | `game_log` length differs in 48 of 50 snapshots: the log is now the template lines for both seats; it was empty | step 4 |
| Cats | `game_log` length differs in all 32 snapshots: Cats' own lines are now sent; the gate kept them out | step 4 |
| MTG | only `match_config`: the seeded Magic game writes no log line, and its engine events are not templated (Magic keeps the default `log_line`) | step 6 |
| Finance | 10 snapshots that recorded `raised` (the stack `AttributeError`) are now whole states. Battlefield `image_url` is filled in 1,694 cards. Ids renumbered in 180 battlefield, 96 graveyard and 26 hand positions: the newly serialized snapshots bring ids earlier, and the renumbering rule numbers by first appearance. Names at those positions are unchanged. | step 5 |
| Depths | battlefield `power` set in 836 cards (Vessels read `None` before) | step 5 |
| Minecraft | `hand[*].mc_keywords` gains `haste` in 67 snapshots: Alex's Scout carries Haste in its characteristics, not its printed `mc_keywords`, and `mc_keywords_of` reports both | step 5 |
| Minecraft | expected only, not seen: one more decision point at the mulligan, which shifts the rest of the recording. At this head without T2's recorder answer, the recording stops at the prompt and the test fails after `_settle`'s 180 s wait. | step 7 |

The brief guessed that step 5 would remove `chain_links` from every snapshot. It did not; see "Not done".

## Not done, and why

- **`chain_links` (step 5.6) is not deleted.** The rule "a hit in a file you do not own stops that deletion" applies. `git grep -n chain_links HEAD -- ... prompts ...` hits `prompts/ultra_ai/yugioh.md:49` ("`chain_links` — current chain stack."), the Yu-Gi-Oh! Ultra brief that the spectator keeps (ask 2). This unit does not own it, and the brief does not name it as allowed. Deleting the field is safe at runtime, since nothing writes it and it is always `[]`. Once that prompt line is gone, a later owner of `models.py` and `game.ts` deletes `GameStateResponse.chain_links` and `GameState.chain_links`.
- Nothing else is left out. Step 7's recorder half is T2's, as briefed.

## Breaks met that belong to another unit

- `depths_mode.py:67-97`: Depths' copy of the loop is now the base loop with the frame prefix `DEPTHS`. Only its prompt differs (the `_depths_ending_turn` auto-forward and its own `_depths_consecutive_timeouts`). For DEP-3 or a later Depths unit: set `action_prefix`, `timeout_action` and `end_turn_actions`, move the auto-forward into `on_human_prompt` or a prompt override, and drop the copy.
- The `includes_game_log_in_state` hook is no longer read by the server. Only `src/engine/mode_metrics.py:27,59,87,146` and `tests/test_non_mtg_mode_health.py:47` read it, and the overrides in `mode_adapter.py`, `clankers.py`, `depths.py` and `finance.py` remain. For a later owner of `mode_metrics.py`.
- `GameSession.handle_hs_action` is kept for one caller, `tests/test_server_hearthstone_match_create.py:366`. It goes when that test calls `handle_action`.
- `prompts/ultra_ai/yugioh.md:49` names `chain_links` (see "Not done"). This is the YGO track's file.
- `frontend/src/components/game/SCPBoard.tsx:6` and `frontend/src/hooks/useSCPGame.ts:5,26` name the deleted `_serialize_scp_state` (SCP-2 rewrites them this wave).
- Pokémon and Yu-Gi-Oh! write "Turn N - X's turn." again after every human move. `on_human_prompt` checks only the last log entry, which is the move's own line at the base. This is today's code, kept as briefed. It goes away for a reporting engine, whose move line is written after the next prompt (PKM-3 / YGO-5), or with a check by turn and seat (PKM-6 / YGO-12).
- `_serialize_permanent` sends printed toughness for any object that is not a creature, structure, block or trader. A modified Depths Vessel toughness would show printed. The brief scoped power only. For DEP-3 or a later Depths unit, through Depths' `client_fields` or the shared rule.
- `tc_max` and `sc_max` in `PlayerData` (`session.py`) still default to 10 for every Depths player, but the Depths cap is per turn. Not touched, as briefed. It belongs in Depths' own `client_fields`.
- `POST /api/match/{id}/concede` sets `is_finished` without `finish_match`. The game loop stays waiting on the human prompt until it times out. For whichever unit takes concede (the kit's Concede, FE-1 or a board unit), call `session.finish_match()` after setting the winner. Note that `finish_match` takes the engine's winner, which is None for a concede, so the order matters.
- Minecraft Ultra seats are still never asked for a mulligan; they keep at once, as briefed. `prompts/ultra_ai/minecraft.md:44-80` tells the Ultra agent to answer one, which it never gets. For MC-3 or the Ultra owner.

## Suite

Run exactly as the kickoff says, at the code head `829b17b53752dd29abfea08931eeedfe950ade53` (`after.head`). The only commit after it is this report. The first run, at `b444f8f79`, found the 16 renamed dead-LLM ids, which `829b17b53` fixed. The run below is the second.

```
$ python3 .../base2/run_suite.py <worktree> .../w2/SRV-2 after
pytest exit 1
direct files 17
263 failed, 12727 passed, 205 skipped, 149 xfailed, 53 warnings in 371.22s (0:06:11)
$ python3 .../base2/suite_diff.py .../base2/base.xml .../w2/SRV-2/after.xml --deleted --direct .../base2/base_direct.txt .../w2/SRV-2/after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
CHANGED  ...[clankers], [depths], [finance], [hearthstone], [minecraft], [mtg], [pokemon], [scp], [yugioh]: passed -> failure
NEW      (30 ids, every one passed: test_mode_loop 6, test_action_result 5, test_game_log 4, test_client_state_fixes 7, test_match_config 8)
13314 base ids, 13344 after, 40 differences
```

- The direct-run files are the same at the base and the head (`diff base_direct.txt after_direct.txt` prints nothing).
- The 263 failures are the base's 253 plus the 10 recording ids. No other id changed outcome.
- **Outcomes changed:** the ten `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` ids, passed to failed, on purpose. Nine fail at their first difference: `match_config` (MTG, Hearthstone, Finance, Clankers, SCP), the log `icon` (Pokémon, Yu-Gi-Oh!), Depths `battlefield[0].power` (`NoneType != int`) and the Cats `game_log` length. `[minecraft]` fails with `TimeoutError: game loop neither ended nor waited on the human` after `_settle`'s 180 s, the mulligan prompt of step 7 with no recorder answer yet (T2).
- **Flaky check:** the ten ids, run twice at hd-bots (`-k matches_recording`), gave `10 passed, 1 deselected in 33.86s` and `10 passed, 1 deselected in 33.30s`. Run twice at the head, they gave `10 failed, 1 deselected in 210.34s` and `10 failed, 1 deselected in 224.39s`. None is flaky. The 30 new ids, with the dead-LLM file, ran twice at the head: `54 passed in 2.43s` and `54 passed in 2.45s`. They do not exist at the base.
- **Test ids deleted:** none. The 24 `tests/test_mode_adapter_dead_llm.py` ids equal the base's (checked by collection against `base.xml`), and all pass.
