# YGO-2: Delete Yu-Gi-Oh's unplayed spell, chain and attack paths, after moving their tests to the played path

Wave 2. Depends on T1c (merged in wave 1). Later units that need it: YGO-3, then every later Yu-Gi-Oh unit. Plan: `docs/draft-door/PLAN.md` §4.7 (row YGO-2), §2.2 row 4, §2.5, §2.6. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (hd-bots with wave 1 merged).

## Goal

The owner asked for badly written code to be torn out and dead code deleted. The Yu-Gi-Oh engine has three copies of some rules: the played path (`YugiohTurnManager._execute_action` for spells and traps, `YugiohCombatManager.resolve_attack` for attacks) and two managers and a fallback that no player ever reaches (`yugioh_spells.py`, `yugioh_chain.py`, `_inline_resolve_attack`). 41 tests in six files build or call the copies, so they guard code nobody plays. This unit first moves those tests onto the played path, then deletes the copies and the helpers no caller uses.

- **A player** sees nothing change. The board, the bot and what the server sends stay the same, and the Yu-Gi-Oh client-state recording proves it.
- **A caller** (YGO-3 to YGO-8, and the new bot) finds one spell and trap path and one attack path. The Yu-Gi-Oh and Beyond Kamigawa tests that guard spells, traps and attacks now run the code players run. About 900 source lines are gone, counted from the line ranges below.

## Read first

- PLAN §2.1 (the proof rule), §2.2 row 4, §2.5 (the Yu-Gi-Oh line: tests first), §2.6 (the last two rows: the Beyond Kamigawa tests, and the `YGO_CHAIN_*` event types that stay), §4.2 (how units run, "Recordings"), §4.7 row YGO-2, §4.8 (the row "`tests/test_beyond_kamigawa.py` keeps 11 unused locals"), §6 ask 5.
- `games/yugioh.md` §1 point 4 (nothing can act on the opponent's turn), §4 "What the engine gives a bot today" (the "Apply" item names the played path), §5 rows 1 to 9 (what goes and why), §7 U2. The note's line numbers are from `c86569bdf`. This brief's line numbers win.
- `dead-code.md`: table B rows "Unplayed Yu-Gi-Oh managers" and "Yu-Gi-Oh inline attack fallback", table F row "Tests of the unplayed copies", and "Order of deletion" item 3.
- `tests.md` §3, the Yu-Gi-Oh row.
- Wave-1 reports: `wave-1/reports/T1c.md` (the six gate files it brought under pytest, Beyond Kamigawa's 47 tests among them), `wave-1/reports/INTEGRATION.md` (the item under "Yu-Gi-Oh (YGO-2)", and "Closing"), `wave-1/reports/SRV-1.md` "The recorder" (the `yugioh` recording this unit must leave unchanged).
- Code: `src/engine/yugioh_turn.py` (`_execute_action` `:371-405`, `_do_activate_spell` `:653-707`, `_do_activate_trap` `:711-755`, `_resolve_attack` `:884-893`); `src/engine/yugioh_combat.py`; `src/engine/yugioh_spells.py`; `src/engine/yugioh_chain.py`; `src/engine/yugioh_helpers.py`; `src/engine/mode_adapter.py:672-709` and `src/engine/game.py` `_connect_subsystems` (the combat manager is always wired).

## Files you own

- Deleted: `src/engine/yugioh_chain.py`, `src/engine/yugioh_spells.py`, `tests/test_yugioh_chain.py`.
- Edited: `src/engine/yugioh_turn.py`, `src/engine/yugioh_combat.py`, `src/engine/yugioh_helpers.py`.
- Edited, dead parts, one docstring and imports only: `src/cards/yugioh/ygo_classic.py`, `src/cards/yugioh/ygo_optimized.py`.
- Edited, its import lines only (`:15-26`): `src/cards/yugioh/ygo_starter.py`.
- Edited tests: `tests/test_yugioh.py`, `tests/test_yugioh_cards.py`, `tests/test_yugioh_interceptors.py`, `tests/test_beyond_kamigawa.py`, `tests/test_beyond_kamigawa_depth.py`, `tests/test_ygo_recovery_fixes.py` (the two `add_from_gy_to_hand` tests only).
- New: `tests/test_yugioh_spell_trap.py`.
- Edited, line 93 only: `ARCHITECTURE.md`. It names `yugioh_chain.py` and `yugioh_spells.py`. Say instead that `yugioh_summon.py` holds a summon manager the played game does not use (YGO-3 deletes it), and drop the two deleted files. No other wave-2 unit edits `ARCHITECTURE.md` (decided by the brief checker, 2026-12-13: the unit that deletes a file fixes the line that names it, PLAN §2.1).

Three of these files are not in the plan's row: `ygo_starter.py`, `test_ygo_recovery_fixes.py` and `ARCHITECTURE.md`. A deletion the row names cannot be done without the first two (step 3), and the third names the deleted files. The first two belong to the Yu-Gi-Oh track, and the track has only this unit in wave 2.

## Do not touch

- `src/cards/yugioh/beyond/**`: the Beyond Kamigawa card code stays as it is (ask 5).
- `src/engine/yugioh_summon.py`, `tests/test_yugioh_summons.py`, and the `YugiohSummonManager` import and `test_fusion_blue_eyes_ultimate` in `tests/test_yugioh_cards.py`: YGO-3 deletes them in wave 3.
- `src/engine/yugioh_legal_actions.py` (YGO-7) and `src/ai/yugioh_adapter.py` (YGO-11).
- `src/server/**`. SRV-2 owns `session.py`, `models.py` and `modes/ygo.py` this wave, and with them `YGO_CHAIN_RESPONSE`, `YGO_CHAIN_PASS` and `chain_links`.
- `src/engine/types.py`. No unit edits it. The `EventType.YGO_CHAIN_*` members stay until YGO-8, because served and Beyond Kamigawa cards emit `YGO_CHAIN_LINK`.
- `scripts/**`, `scripts/ci_quick.sh`, `pytest.ini` and `tests/conftest.py` (T2 owns the last three this wave).
- `ARCHITECTURE.md` beyond line 93.
- Duplicate card definitions (YGO-3), `_battle_destroyed_filter` (YGO-4), the strategy dicts' `priorities` prose, `deck_quality.py`, and lint in test files beyond what this brief names.
- No behavior change. If the played path lacks a rule that a copy had, list it and do not add it (one is known; see "Breaks to report").

## Change

One commit per family (PLAN §2.1). Do them in this order: the tests move onto the played path while the copies still exist, and only then do the copies go.

### 0. Reproduce, at your base, before any edit

- `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py` must print `253 passed` (measured at `2ecfae5aa`).
- `ruff check --no-cache --select F841 tests/test_beyond_kamigawa.py` must report 11 unused locals: lines 419, 677, 729, 816, 872, 874, 911, 978, 993, 1028 and 1167. This is the open item from wave 1 (T1c).
- Run the grep of proof 6 at the base. Every hit must be in a file this brief names (`ARCHITECTURE.md:93` among them), or in `docs/draft-door/`.

### 1. Commit 1: the tests run on the played path, with the copies still in place

The played path for spells and traps is `game.turn_manager._execute_action(pid, {'action_type': 'activate_spell' | 'activate_trap', 'card_id': ..., 'targets': [...]})`. It calls `_do_activate_spell` or `_do_activate_trap` and sends every event through the pipeline. For attacks the played path is `game.combat_manager.resolve_attack(attacker_pid, attacker_id, target_id, opponent_id)` (`yugioh_combat.py:91`). Keep every test's name and assertions unless this step says otherwise, so that suite_diff shows each kept id unchanged.

a. **`tests/test_beyond_kamigawa_depth.py`.** Do this first: the module imports `YugiohSpellTrapManager` at `:36`, so deleting `yugioh_spells.py` would remove all 13 tests. Delete that import. In the seven tests that build the manager, replace `spell_mgr.activate_spell(x.id, p.id)` and `spell_mgr.activate_trap(x.id, p.id)` with `game.turn_manager._execute_action(p.id, {...})`. The seven are `test_eiganjo_castle_boosts_and_prevents_first_battle_destroy` `:249`, `test_spell_pierce_taxes_when_possible_and_negates_when_not` `:274`, `test_honden_field_spell_repeats_on_controller_standby` `:317`, `test_attribute_field_spell_boosts_matching_attributes_only` `:339`, `test_path_of_bravery_tracks_samurai_normal_summons` `:359`, `test_path_of_the_shadow_grants_pierce_to_ninjas` `:374` and `test_pass3_level_seals_mark_large_opposing_monsters` `:450` (two games). The other six tests stay as they are. Measured: with this change at `2ecfae5aa`, all 13 pass. The module also imports `scripts.play.custom_set_depth_report`, so a sparse worktree must include `scripts/`.

b. **`tests/test_beyond_kamigawa.py`.** Rewrite the two `YugiohChainManager` cases on the played path, under new names, because the old names claim a chain:
   - `test_imperial_edict_mid_chain_does_not_corrupt_stack` (`:741`, import `:748`) becomes `test_imperial_edict_ai_activation_on_the_played_path`. Use `_new_test_game`. Stock the library with `KURIBOH, BLUE_EYES_WHITE_DRAGON, DARK_HOLE` and call `_set_ai` on seat `a`. Put an `IMPERIAL_EDICT` object (from `...kamigawa.samurai`) in `a`'s hand and activate it through `_execute_action`. Assert that `pending_choice` is `None`, the Edict is in the graveyard, the top two library cards have left the library and Dark Hole has not, and the returned events include `YGO_DRAW` and `YGO_SEND_TO_GY`.
   - `test_jugan_soulshift_mid_chain_does_not_corrupt_stack` (`:1133`, import `:1138`) becomes `test_jugan_destroyed_by_dark_hole_soulshifts_for_ai`. Seat `a` is AI, with `HANA_KAMI` and `INAME_LIFE_ASPECT` in its graveyard and three cards in its library. Put Jugan face-up in ATK position in `a`'s monster zone, then activate `DARK_HOLE` from `a`'s hand through `_execute_action`. Assert that Jugan is in the graveyard, `pending_choice` is `None`, `a` drew 3, and at least one of the two Spirits has left the graveyard.
   - Measured: both rewrites pass at `2ecfae5aa`. A probe returned `YGO_DRAW ×2, YGO_SEND_TO_GY, YGO_SENT_TO_GY, YGO_ACTIVATE_SPELL` for the Edict, and `YGO_DESTROY, YGO_DESTROYED, YGO_SENT_TO_GY, YGO_DRAW ×3, YGO_SPECIAL_SUMMON, YGO_ACTIVATE_SPELL` for Jugan. If a rewrite cannot pass without editing Beyond Kamigawa card code, delete that test by id and say why.
   - Remove the 11 unused locals. Where the right-hand side does work, keep the call and drop only the name (for example, `out = _brainstorm_resolve(...)` becomes `_brainstorm_resolve(...)`).

c. **`tests/test_yugioh_cards.py`.** Move `test_dark_hole_destroys_all` (`:79`) and `test_mirror_force_destroys_atk_opponents` (`:100`) to `_execute_action`. `test_monster_reborn_revives` (`:123`) builds a manager it never uses and calls `mr_def.resolve` directly. Delete the manager line, activate Monster Reborn through `_execute_action` with `'targets': [dm.id]`, and also assert that Monster Reborn ends in the graveyard. Measured: it passes. Delete the import at `:15`.

d. **`tests/test_yugioh_interceptors.py`.** Move `test_raigeki_destroys_opponent_monsters_via_event` (`:157`) to `_execute_action`, and delete the import at `:18`. Measured: the file's 11 tests pass.

e. **New `tests/test_yugioh_spell_trap.py`.** Port the nine lifecycle checks of `tests/test_yugioh_chain.py` that the played path can run, under the same names: `test_normal_spell_activation`, `test_quick_play_from_hand_your_turn`, `test_continuous_spell_stays`, `test_field_spell_replaces`, `test_trap_must_be_set`, `test_trap_set_timing`, `test_normal_trap_goes_to_gy`, `test_continuous_trap_stays` and `test_counter_trap_goes_to_gy`. Each one builds its card with `make_ygo_spell` or `make_ygo_trap`, sets it with `_do_set_spell_trap` where the original did, activates it through `_execute_action`, and asserts the zone the original asserted (and `face_down` where it applies).
   - `test_trap_must_be_set` asserts that `_execute_action` returns `[]` and the trap stays in hand. The played path gives no reason for the refusal; reasons belong to YGO-5 and YGO-7.
   - `test_trap_set_timing` is refused at `turns_set == 0` and activates at 1.
   - `test_counter_trap_goes_to_gy` keeps its `spell_speed == 3` assertion.
   - Measured: all nine pass at `2ecfae5aa`.
   - Not ported, and deleted with the file in step 2: the seven chain-manager tests, `test_quick_play_from_hand_opp_turn` and `test_quick_play_set_activation`. The played game has no action on the opponent's turn (`yugioh.md` §1 point 4). YGO-8 builds the response window, with its own tests.
   - The name matches `tests/test_yugioh*.py`, so both today's `ci_quick.sh yugioh` glob and T2's selection pick the file up.

f. **`tests/test_yugioh.py`.** The nine calls `turn_mgr._inline_resolve_attack(` (`:285, :308, :331, :356, :379, :403, :421, :437, :497`) become `game.combat_manager.resolve_attack(` with the same arguments. In `test_combat_manager` (`:544`), delete the four `get_attack_targets` lines (`:565-568`). Measured: all 37 tests pass.

g. Run the six test files you changed or added, plus `tests/test_yugioh_chain.py`, at this commit while the copies are still present (proof 1). Every test must pass. Then commit.

### 2. Commit 2: the chain and the spell manager

- Delete `src/engine/yugioh_chain.py`, `src/engine/yugioh_spells.py` and `tests/test_yugioh_chain.py`.
- `ARCHITECTURE.md:93`: the sentence as under "Files you own".
- `yugioh_turn.py`: delete `self._chain_manager = None` (`:71`). Nothing sets it, and its comment ("Set by Game._connect_subsystems") is false. Also delete the class docstring line `- Chain system for responses (handled by chain manager)` (`:62`).
- `ygo_optimized.py:873-879`: the Snatch Steal setup's docstring says `yugioh_spells.activate_spell` does the control theft. Say instead that `YugiohTurnManager._do_activate_spell` records the equip (`obj.state.equipped_to`), that nothing takes control of the target yet, and that this setup covers only the LP gift.

### 3. Commit 3: the attack fallback and the engine helpers with no caller

- `yugioh_turn.py`:
  - `_resolve_attack` (`:884-893`) becomes one line, `return self.combat_manager.resolve_attack(...)`. Every `Game` wires the combat manager (`mode_adapter.py:685-687`, then `game.py` `_connect_subsystems`). `run_turn` (`:309`), `tests/test_yugioh.py:841, :867` and `scripts/play/yugioh_codex_match.py:343` keep calling `_resolve_attack`.
  - Delete `_inline_resolve_attack` (`:895-1014`).
  - Delete `_destroy_monster` (`:1121-1126`). Only the fallback called it.
  - Delete `_cleanup_end_of_turn` (`:1142-1144`, body `pass`), with its call and comment in `_run_end_phase` (`:366-367`).
  - Delete `get_monsters_on_field` (`:1177-1190`) and `get_spell_traps_on_field` (`:1192-1205`).
  - Delete the import of `get_ygo_atk, get_ygo_def` at `:28`. Only the fallback used it.
- `yugioh_combat.py`: delete `get_attack_targets` (`:64-89`). Delete the false docstring line "Delegates to the turn manager's inline resolution for now." (`:95`).
- `yugioh_helpers.py`: delete `make_ygo_send_to_gy_trigger` (`:160-181`), `search_deck` (`:596-659`), `add_from_gy_to_hand` (`:662-697`), `search_deck_by_subtype` (`:700-726`) and `search_deck_by_name` (`:729-735`). No served card and no Beyond Kamigawa card uses any of them. Beyond Kamigawa imports only `destroy_all_monsters`, `destroy_spell_trap`, `make_ygo_{continuous_effect,destroy_trigger,equip_boost,flip_trigger,ignition_effect,quick_effect,summon_trigger}` and `revive_from_graveyard`.
  - Delete the two imports of `make_ygo_send_to_gy_trigger`, at `ygo_optimized.py:22` and `ygo_starter.py:25`.
  - In `tests/test_ygo_recovery_fixes.py`, delete `test_add_from_gy_to_hand_orphan_makes_no_phantom_card` (`:66`) and `test_add_from_gy_to_hand_real_recovery_still_works` (`:82`), the name in the import at `:24`, and point 2 of the module docstring. They guard a helper no card calls. `test_get_ygo_atk_floors_at_zero` stays.

### 4. Commit 4: dead code and unused imports in the card files

- `ygo_optimized.py`: delete Giant Germ's unreachable second body, `:1442-1511`, from the stray docstring after the `return` at `:1441` to the closing `)]`. The first body of `_giant_germ_setup` (`:1432-1441`) stays unchanged. `_battle_destroyed_filter` stays, because `:753` and `:1858` still call it.
- `ygo_classic.py`: delete `_kuriboh_resolve` (`:38-42`). `KURIBOH` (`:44-50`) never used it.
- Delete the duplicate `make_ygo_summon_trigger, make_ygo_destroy_trigger` at `ygo_optimized.py:21`. Also delete every other name that `ruff --select F401,F811` reports in the engine and card files you own. At `2ecfae5aa` these are: `yugioh_turn.py` `Enum`, `auto`, `new_id`, `Phase`, `Step`, `TurnState`, `STARTING_LP` and the three `TYPE_CHECKING` names (the `if TYPE_CHECKING:` block they leave empty goes too, with its `TYPE_CHECKING` import); `yugioh_combat.py` `EventStatus`, `CardType` and `YGOPosition`; `yugioh_helpers.py` `CardType`; `ygo_classic.py` `GameState`; `ygo_optimized.py` `GameState`, `destroy_attacking_monsters` and `make_ygo_flip_trigger`; `ygo_starter.py` `GameState` and `make_ygo_destroy_trigger`. Before you remove an import, grep for `from <that module> import <name>` across `src tests scripts`. The only outside import from `yugioh_turn` is `YugiohTurnState` (`src/ai/yugioh_adapter.py:20`), and it stays.

## Proof

1. **Tests first.** At commit 1, before any deletion, run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_beyond_kamigawa.py tests/test_beyond_kamigawa_depth.py tests/test_yugioh.py tests/test_yugioh_cards.py tests/test_yugioh_interceptors.py tests/test_yugioh_spell_trap.py tests/test_yugioh_chain.py`. Everything passes. Report the counts per file.
2. **The Yu-Gi-Oh tests at your head.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py` prints `242 passed`, with nothing failed, skipped or erroring. That is 253 − 18 (`test_yugioh_chain.py`) − 2 (`add_from_gy_to_hand`) + 9 (`test_yugioh_spell_trap.py`). It is 240 if both Beyond Kamigawa chain cases had to be deleted. `scripts/ci_quick.sh yugioh`, as it stands at your base, also passes.
3. **The recording is unchanged.** `PYTHONPATH=. python3 -m pytest -q "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]"` passes against the committed fixture. This unit changes no play and nothing the server sends, so it records nothing and its report names no recording difference. Any difference is a fault in the change, not a re-record.
4. **Other users of the engine.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_non_mtg_mode_health.py tests/test_mode_adapter_dead_llm.py tests/test_tool_paths.py` passes.
5. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.yugioh, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter"` exit 0.
6. **No caller is left.** Run this at your last commit. `git grep` on `HEAD` also reads files a sparse checkout hides:
   `git grep -n -w -E "yugioh_chain|yugioh_spells|YugiohSpellTrapManager|YugiohChainManager|_inline_resolve_attack|get_attack_targets|get_monsters_on_field|get_spell_traps_on_field|_cleanup_end_of_turn|_chain_manager|search_deck|search_deck_by_subtype|search_deck_by_name|add_from_gy_to_hand|make_ygo_send_to_gy_trigger|_kuriboh_resolve|test_yugioh_chain" HEAD -- src tests scripts frontend/src .claude .codex prompts Makefile deploy.sh Dockerfile`
   It must exit 1 (no match). Keep `-w`: without it, `search_deck` matches Depths' `make_abys_research_deck`. At `2ecfae5aa` the same command hits only the 15 files this brief edits or deletes. Outside that path list, the names remain only in `docs/draft-door/` (the plan and its notes) and `ARCHITECTURE.md:93`, which commit 2 corrects. At your head, `git grep -n -w -E "yugioh_chain|yugioh_spells" HEAD -- ARCHITECTURE.md` prints nothing.
7. **Lint.** `ruff check --no-cache --select F401,F811,F841,F821 src/engine/yugioh_turn.py src/engine/yugioh_combat.py src/engine/yugioh_helpers.py src/cards/yugioh/ygo_classic.py src/cards/yugioh/ygo_optimized.py src/cards/yugioh/ygo_starter.py` and `ruff check --no-cache --select F841 tests/test_beyond_kamigawa.py` each print `All checks passed!`.
8. **suite_diff** (PLAN §2.1): `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted tests/test_yugioh_chain.py --direct <base_direct.txt> <after_direct.txt>`. The only allowed differences:
   - missing: the 2 `add_from_gy_to_hand` ids and the 2 old Beyond Kamigawa chain ids;
   - new and passing: the 2 rewritten Beyond Kamigawa ids and the 9 `test_yugioh_spell_trap` ids.
   - No id changes outcome. The ported ids (7 in `test_beyond_kamigawa_depth.py`, and the ones in `test_yugioh.py`, `test_yugioh_cards.py` and `test_yugioh_interceptors.py`) show as unchanged. The direct runs of `tests/test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py` and `test_ygo_recovery_fixes.py` still exit 0.
9. **No regression test.** This unit fixes no bug. A deletion is proved by an unchanged suite (§2.1).

## What must not change

- How Yu-Gi-Oh plays and what the server sends. The `yugioh` recording still equals the committed fixture, and every test id kept from the base keeps its outcome.
- The Beyond Kamigawa cards, the summon manager and its tests, the legal-actions module, the bot, every server file and `types.py`.
- **The recording rule** (PLAN §4.2): a deliberate change to a game's play or to what the server sends is re-recorded to a scratch file with `python3 -m tests.server.snapshot_recorder yugioh --out <file>`, and every difference is checked and named. This unit makes no such change, so the rule applies here only as proof 3. No unit commits a recording; the wave's integration re-records.

## Breaks to report, not fix

Confirm or correct each of these in your report, and add any you meet:

- The played path lets you activate a Quick-Play Spell the same turn it is set (measured: `_do_set_spell_trap` and then `_execute_action` activate it, and it goes to the graveyard). Only the deleted copy refused this (`yugioh_spells.py:56-59`). No player can reach it today: a human cannot activate a set card (`modes/ygo.py:304-306`), and the bot activates spells from hand and set traps only. It becomes reachable when YGO-5 lets set Quick-Plays activate from the field, so it belongs to YGO-5.
- Giant Germ's printed text promises "then Special Summon up to 2 copies from Deck". Its live setup only deals the 500 damage (YGO-9).
- Kuriboh has no effect (YGO-9).

## Rules every wave-2 unit follows

- **Base.** Use the wave-2 base commit the coordinator names. Its code equals hd-bots at `2ecfae5aa`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. To put one file back, use `git checkout -- <file>`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Run no tournament, no ladder and no long-lived process.
- **A test that fails at the base** (PLAN §4.2). `PYTHONPATH=<hd-bots>` does not run the base: pytest imports your worktree's `src`. To show a test failing at the base, reverse only your source change in your worktree (`git diff <base>..HEAD -- <source files> | git apply -R`), run the test, then run `git checkout -- <those files>`.
- **Deleting a path.** Before you delete it, grep for the path and its basename in `.claude/`, `.codex/` (use `git grep ... HEAD` if the sparse checkout hides them), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/` and `frontend/src/`. A hit outside the files you own stops that deletion; report it.
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base. If you have none, make them at your base before your first edit, with the two commands at the top of `scripts/safety/suite_diff.py`. At your head, run the same commands into `after.xml` and `after_direct.txt`, then run `suite_diff.py` as in proof 8. Rerun each differing test id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count. Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed, and the source lines deleted per file.
- Each proof: the command and the last lines of its output.
- Every test id deleted, added or renamed, with its reason. Every test id whose outcome changed (expected: none).
- For each of the two Beyond Kamigawa chain cases: rewritten or deleted, and why.
- What this brief asked that you did not do, and why.
- The breaks above, confirmed or corrected, and any other break you met that belongs to another unit, one line each.
