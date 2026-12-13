# YGO-2 report: Yu-Gi-Oh's unplayed spell, chain and attack paths deleted, their tests moved to the played path

Branch `hd-w2/YGO-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Suite run at `f750eb6f0` (the last code commit); this report is the only later commit.

## What changed

- **A player** sees nothing change. The `yugioh` client-state recording still equals the committed fixture (proof 3).
- **A caller** finds one spell and trap path, `YugiohTurnManager._execute_action`, and one attack path, `YugiohCombatManager.resolve_attack`. `yugioh_spells.py`, `yugioh_chain.py`, `_inline_resolve_attack` and nine helpers with no caller are gone: 951 source lines net (969 removed, 18 added) under `src/`.
- The Yu-Gi-Oh and Beyond Kamigawa tests that guard spells, traps and attacks now run the played path.

## Commits

1. `b2ac35525` test(yugioh): run the spell, trap and attack tests on the played path
2. `04e0327cf` refactor(yugioh): delete the unplayed chain and spell managers
3. `8ae250df5` refactor(yugioh): delete the inline attack fallback and helpers no caller uses
4. `f750eb6f0` refactor(yugioh): delete dead card code and unused imports
5. this report

## Files changed (base to code head)

| File | + | − | Source lines deleted |
|---|---|---|---|
| `src/engine/yugioh_chain.py` (deleted) | 0 | 215 | 215 |
| `src/engine/yugioh_spells.py` (deleted) | 0 | 284 | 284 |
| `src/engine/yugioh_turn.py` | 5 | 185 | 180 net (1205 → 1025 lines) |
| `src/engine/yugioh_helpers.py` | 1 | 167 | 166 net (735 → 569) |
| `src/engine/yugioh_combat.py` | 1 | 30 | 29 net (282 → 253) |
| `src/cards/yugioh/ygo_optimized.py` | 7 | 78 | 71 net |
| `src/cards/yugioh/ygo_classic.py` | 1 | 7 | 6 net |
| `src/cards/yugioh/ygo_starter.py` | 3 | 3 | 0 (import lines only) |
| `ARCHITECTURE.md` (line 93) | 1 | 1 | |
| `tests/test_yugioh_chain.py` (deleted) | 0 | 381 | |
| `tests/test_yugioh_spell_trap.py` (new) | 151 | 0 | |
| `tests/test_beyond_kamigawa.py` | 49 | 82 | |
| `tests/test_beyond_kamigawa_depth.py` | 9 | 18 | |
| `tests/test_ygo_recovery_fixes.py` | 6 | 41 | |
| `tests/test_yugioh.py` | 9 | 14 | |
| `tests/test_yugioh_cards.py` | 7 | 12 | |
| `tests/test_yugioh_interceptors.py` | 2 | 3 | |

Total: 17 files, +252 −1521.

## Proofs

Step 0, at the base before any edit: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py` printed `253 passed in 4.25s`. `ruff check --no-cache --select F841 tests/test_beyond_kamigawa.py` found 11 errors, at lines 419, 677, 729, 816, 872, 874, 911, 978, 993, 1028 and 1167. The proof-6 grep hit the 15 files this brief names. `git grep` over the whole tree found the names elsewhere only in `ARCHITECTURE.md` and under `docs/draft-door/`.

1. **Tests first** (at `b2ac35525`, with the copies still present):
   `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_beyond_kamigawa.py tests/test_beyond_kamigawa_depth.py tests/test_yugioh.py tests/test_yugioh_cards.py tests/test_yugioh_interceptors.py tests/test_yugioh_spell_trap.py tests/test_yugioh_chain.py`
   ```
   150 passed in 1.17s
   ```
   Per file (`-rA`): `test_beyond_kamigawa.py` 47, `test_beyond_kamigawa_depth.py` 13, `test_yugioh.py` 37, `test_yugioh_cards.py` 15, `test_yugioh_interceptors.py` 11, `test_yugioh_spell_trap.py` 9, `test_yugioh_chain.py` 18.
2. **The Yu-Gi-Oh tests at head:** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py`
   ```
   242 passed in 3.01s
   ```
   That is 253 − 18 − 2 + 9. Both Beyond Kamigawa chain cases were rewritten, not deleted. `bash scripts/ci_quick.sh yugioh` (the script is unchanged from the base) ends with `135 passed in 1.80s`, `==> Frontend untouched — skipping tsc.`, `ci_quick: yugioh passed.`, exit 0.
3. **The recording is unchanged:** `PYTHONPATH=. python3 -m pytest -q "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]"` printed `1 passed in 1.97s`. Nothing was re-recorded.
4. **Other users of the engine:** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_non_mtg_mode_health.py tests/test_mode_adapter_dead_llm.py tests/test_tool_paths.py` printed `33 passed in 2.02s`.
5. **Imports:** `python3 -c "import src.server.main"` exited 0. `python3 -c "import src.cards.yugioh, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter"` exited 0.
6. **No caller is left:** the brief's `git grep -n -w -E "yugioh_chain|…|test_yugioh_chain" HEAD -- src tests scripts frontend/src .claude .codex prompts Makefile deploy.sh Dockerfile` printed nothing and exited 1. `git grep -n -w -E "yugioh_chain|yugioh_spells" HEAD -- ARCHITECTURE.md` printed nothing and exited 1.
7. **Lint:** `ruff check --no-cache --select F401,F811,F841,F821` on the six engine and card files printed `All checks passed!`. `ruff check --no-cache --select F841 tests/test_beyond_kamigawa.py` printed `All checks passed!`.
8. **suite_diff:** the coordinator's `run_suite.py` at `f750eb6f04c65010024583c40bc6beff45efeef6`, then `suite_diff.py base.xml after.xml --deleted tests/test_yugioh_chain.py --direct base_direct.txt after_direct.txt`:
   ```
   MISSING  tests.test_beyond_kamigawa::test_imperial_edict_mid_chain_does_not_corrupt_stack (was passed)
   MISSING  tests.test_beyond_kamigawa::test_jugan_soulshift_mid_chain_does_not_corrupt_stack (was passed)
   MISSING  tests.test_ygo_recovery_fixes::test_add_from_gy_to_hand_orphan_makes_no_phantom_card (was passed)
   MISSING  tests.test_ygo_recovery_fixes::test_add_from_gy_to_hand_real_recovery_still_works (was passed)
   NEW      tests.test_beyond_kamigawa::test_imperial_edict_ai_activation_on_the_played_path: passed
   NEW      tests.test_beyond_kamigawa::test_jugan_destroyed_by_dark_hole_soulshifts_for_ai: passed
   NEW      tests.test_yugioh_spell_trap::test_continuous_spell_stays: passed
   NEW      tests.test_yugioh_spell_trap::test_continuous_trap_stays: passed
   NEW      tests.test_yugioh_spell_trap::test_counter_trap_goes_to_gy: passed
   NEW      tests.test_yugioh_spell_trap::test_field_spell_replaces: passed
   NEW      tests.test_yugioh_spell_trap::test_normal_spell_activation: passed
   NEW      tests.test_yugioh_spell_trap::test_normal_trap_goes_to_gy: passed
   NEW      tests.test_yugioh_spell_trap::test_quick_play_from_hand_your_turn: passed
   NEW      tests.test_yugioh_spell_trap::test_trap_must_be_set: passed
   NEW      tests.test_yugioh_spell_trap::test_trap_set_timing: passed
   13314 base ids, 13303 after, 15 differences
   ```
   These are exactly the allowed differences: 4 ids missing and 11 new ids, all passing. No id changed outcome. The base had 253 failed and 12707 passed; the head has 253 failed and 12696 passed (12707 − 18 − 4 + 11). The failures are the base's own. The 17 direct runs are identical to the base (`diff base_direct.txt after_direct.txt` is empty), and the four the brief names (`tests/test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py`, `test_ygo_recovery_fixes.py`) exit 0. Reruns: I ran the 4 missing ids twice at the base checkout (`4 passed`, `4 passed`) and the 11 new ids twice at head (`11 passed`, `11 passed`). Nothing is flaky.
9. **No regression test:** this unit fixes no bug.

## Test ids deleted, added or renamed

- Deleted with `tests/test_yugioh_chain.py`: all 18 ids. Nine of them (`test_normal_spell_activation`, `test_quick_play_from_hand_your_turn`, `test_continuous_spell_stays`, `test_field_spell_replaces`, `test_trap_must_be_set`, `test_trap_set_timing`, `test_normal_trap_goes_to_gy`, `test_continuous_trap_stays`, `test_counter_trap_goes_to_gy`) are ported under the same names to `tests/test_yugioh_spell_trap.py` and run `_execute_action`. Not ported: the seven chain-manager tests (`test_chain_start`, `test_chain_add_link_valid`, `test_chain_ss_too_low`, `test_counter_trap_exclusivity`, `test_chain_lifo_resolution`, `test_chain_resolve_events`, `test_chain_can_respond_check`), plus `test_quick_play_from_hand_opp_turn` and `test_quick_play_set_activation`. They test the deleted chain manager, or Quick-Play timing on the opponent's turn, and the played game has no action on the opponent's turn.
- Deleted from `tests/test_ygo_recovery_fixes.py`: `test_add_from_gy_to_hand_orphan_makes_no_phantom_card` and `test_add_from_gy_to_hand_real_recovery_still_works`. They guarded `add_from_gy_to_hand`, which no card calls and which commit 3 deletes. `test_get_ygo_atk_floors_at_zero` stays.
- Renamed and rewritten in `tests/test_beyond_kamigawa.py` (the old names claimed a chain):
  - `test_imperial_edict_mid_chain_does_not_corrupt_stack` → `test_imperial_edict_ai_activation_on_the_played_path`. **Rewritten.** It passes without touching Beyond Kamigawa card code. The AI seat activates an `IMPERIAL_EDICT` from hand through `_execute_action`. The test asserts that `pending_choice` is `None`, that the Edict is in the graveyard, that the top two library cards left the library while Dark Hole stayed, and that the returned events include `YGO_DRAW` and `YGO_SEND_TO_GY`.
  - `test_jugan_soulshift_mid_chain_does_not_corrupt_stack` → `test_jugan_destroyed_by_dark_hole_soulshifts_for_ai`. **Rewritten.** It passes without touching Beyond Kamigawa card code. The AI seat has Jugan face-up in ATK, Hana Kami and Iname, Life Aspect in its graveyard, and three library cards. It activates Dark Hole through `_execute_action`. The test asserts that Jugan is in the graveyard, that `pending_choice` is `None`, that the hand holds 3 cards, and that at least one Spirit left the graveyard.
- Kept under the same names and assertions, moved to the played path: 7 ids in `test_beyond_kamigawa_depth.py`, 9 in `test_yugioh.py`, 3 in `test_yugioh_cards.py` and 1 in `test_yugioh_interceptors.py`. Two of them changed beyond the call. `test_combat_manager` lost its four `get_attack_targets` lines, as the brief says. `test_monster_reborn_revives` now activates through `_execute_action` and also asserts that Monster Reborn ends in the graveyard.
- Test ids whose outcome changed: none. suite_diff shows no kept id with a changed outcome.

## What this brief asked that I did not do

- `ARCHITECTURE.md:93` now reads "`yugioh_summon.py` holds a summon manager the played game does not use: nothing the server runs imports it, and only tests build it." I left out the brief's "(YGO-3 deletes it)". The file states what is true now, and YGO-3 will delete that line along with the file. Everything else in the brief is done.

## Breaks to report, not fix

- **Confirmed:** the played path activates a Quick-Play Spell the same turn it is set. Probe: after `_do_set_spell_trap` the card is in `SPELL_TRAP_ZONE`, face-down, with `turns_set 0`. `_execute_action(activate_spell)` then returns `['EventType.YGO_ACTIVATE_SPELL']`, and the card is in `GRAVEYARD`. No player reaches this today, because `modes/ygo.py:304-306` refuses `YGO_ACTIVATE` for a card not in hand. It becomes reachable when YGO-5 lets set Quick-Plays activate from the field. Owner: YGO-5.
- **Confirmed:** Giant Germ's printed text says "then Special Summon up to 2 copies from Deck". Its live setup, the only body left after commit 4, deals only the 500 damage. Owner: YGO-9.
- **Confirmed:** Kuriboh has no effect. `KURIBOH.resolve` and `KURIBOH.setup_interceptors` are both `None`. Owner: YGO-9.
- **Added:** `YugiohCombatManager.resolve_attack`, the only attack path now, emits no `YGO_BATTLE_DECLARE`, and its `_destroy_monster` changes zones without a `YGO_DESTROY` event. As a result, attack triggers such as Argentum Armor's and battle-destroy triggers do not fire in a played game. The deleted inline fallback did emit `YGO_BATTLE_DECLARE`, but no game reached it. This is `games/yugioh.md` U4. Owner: YGO-4.
- **Added:** `tests/test_yugioh.py` `test_face_down_monster_cannot_attack` (`:840-842`) checks `turn_mgr._combat_manager`, an attribute that no code sets (the turn manager's attribute is `combat_manager`). Its `can_attack` assertion never runs. It is outside this brief's scope. Owner: a later Yu-Gi-Oh test unit (none is named).
