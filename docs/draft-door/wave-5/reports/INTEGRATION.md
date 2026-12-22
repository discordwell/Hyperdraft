# Wave 5 integration

Goal of the wave (PLAN §4.5 to §4.7 and §4.11): the Cats Hard bot and the Cats board on the client kit, SCP's Insurgency seat and client, the forward models of the other games, and the dead shared fields and hooks, as units with disjoint files. This report covers the 18 units that passed independent verification, merged into one branch.

Branch `hd-w5-all`, base `876b2401914e0e6478f44cd9dac55ba9a194e253`. Merged head before this report: `300b5be69`. Written 2026-12-14. `<scratch>` below is the run's scratch folder, outside the repository; this run's files are in `<scratch>/hd/w5/_integrate/`.

**Verdict: not green.** All 18 units merged with no conflict, the client type-checks, its 753 tests pass and it builds, and `src.server.main` imports. In the Python suite every changed and missing id is one a unit's report names, and the 21 new ids that fail only on the merge for a named reason (PKM-6's 14 strict xfails that PKM-5 makes pass; the Cats, Depths and Finance corpora that SRV-3's deleted keys and DEP-8's tie change) are named too. Ten ids are faults of the merge that no report names, each reproduced with only its two units merged:

1. SRV-3 × PKM-6, SRV-3 × FIN-8, SRV-3 × DEP-9: six cases of SRV-3's `test_srv3_move_log.py::test_the_move_that_ends_the_game_is_in_the_last_state` (pokemon, finance, depths; socket and no socket) fail, since those three games no longer pass a move's log line.
2. SRV-3 × DEP-9 and SRV-3 × FIN-8: `test_depths_client_play::test_a_persons_x_reaches_the_turn_manager` and `test_finance_board_fields::test_an_ability_request_reaches_the_engine_with_the_index_sent` fail when SRV-3's move-log test runs before them; its monkeypatch leaves an attribute on the shared adapter that hides their spies.
3. SRV-3 × YGO-5: `test_yugioh_server_path::test_a_special_summon_request_is_not_part_of_this_game` builds a request type SRV-3 deleted (`ValidationError`).
4. MTG-9 × MTG-20: `tests/ai/mtg/test_port.py::test_a_block_combat_refuses_is_refused_with_its_reason_and_changes_nothing` goes from passed to skipped, checking nothing.

Nothing was fixed here, and nothing the reports leave to the integration (re-recording, re-walking, the named test edits) was applied: this run changes no source file except to resolve a conflict.

## What merged

18 merges, one `--no-ff` merge commit each, in the order the run gave. No merge had a conflict. Before merging, each unit's changed paths were listed (`git diff --name-only 876b24019 hd-w5/<unit>`, `files.txt`): 345 paths, none changed by two units (`dups.txt` is empty). No unit deleted or renamed a file (`git diff --name-status -M 876b24019 HEAD`: 119 added, 226 modified).

| # | Unit | Unit head | Files, lines (+/−) | Merge commit |
|---|---|---|---|---|
| 1 | SRV-3 | `ca60386a2` | 19, +1290/−270 | `8a8b29ebe` |
| 2 | MTG-9 | `f04ca75e0` | 14, +3810/−123 | `dd028f83a` |
| 3 | PKM-5 | `79b649067` | 23, +2495/−193 | `ff17d400f` |
| 4 | SCP-7 | `f4d85a59d` | 18, +1910/−134 | `10593f3af` |
| 5 | DEP-8 | `b8e61adf6` | 11, +3183/−1002 | `0704f33fd` |
| 6 | HS-7 | `ab682da99` | 91, +4996/−3093 | `573fcecb0` |
| 7 | MTG-20 | `6da91cf3f` | 27, +1521/−336 | `ff250572e` |
| 8 | CLK-5 | `5ddf67f77` | 9, +2197/−54 | `9de657b01` |
| 9 | CATS-8 | `19160bccb` | 14, +2910/−1602 | `5e44e53ea` |
| 10 | SCP-5 | `3ef655577` | 12, +2428/−746 | `86245f5e4` |
| 11 | PKM-6 | `1508f7215` | 4, +1639/−139 | `60e17a32e` |
| 12 | FIN-8 | `c9d46efc6` | 19, +3974/−2325 | `fb13c5be6` |
| 13 | DEP-9 | `0d8ef2244` | 16, +2932/−725 | `dcc20d6a1` |
| 14 | YGO-5 | `b6232a8c4` | 13, +1996/−395 | `066880d53` |
| 15 | MTG-10 | `aefe10e0b` | 5, +2346/−0 | `a55fa7e8b` |
| 16 | CLK-B1 | `e1bbf2514` | 13, +3264/−0 | `487ca9e53` |
| 17 | DEP-6b | `7903edb30` | 16, +1339/−234 | `d76f3d453` |
| 18 | MC-5 | `e12e33a97` | 21, +1433/−336 | `300b5be69` |

Merged diff from the base: `345 files changed, 45663 insertions(+), 11707 deletions(-)`. Each unit's suite was run at its last code commit; the one commit after it on every branch adds only the unit's report (checked: `git diff --name-only <after.head> hd-w5/<unit>` names only `docs/draft-door/wave-5/reports/<unit>.md` for all 18).

## Left out

As the run directed, these two branches are not merged (they did not pass their verification). What their own reports say is open:

- **CATS-7** (`hd-w5/CATS-7`, `dc722263b`), the Cats Hard bot and the refill. Its report's bar table: criterion 3a (flat 0.95 against random-legal) reads 0.945, "not met under the Cats reading"; the report leaves the bar to the coordinator. Without it, the Cats refill change and its re-walk (CATS-8's break for CATS-7) wait.
- **FIN-7** (`hd-w5/FIN-7`, `b54940fd2`), Finance's forward model, its activated abilities, its RNG, its registry and the choices a person is owed. Its report's "Not done": `assert_fork_is_cheap` at turn 8 does not hold (9.63 ms against a 7.69 ms deep copy on the Mac; 17.97 ms of CPU against 15 on the suite box), held as a strict xfail, and the report asks the coordinator for a waiver. FIN-8's breaks for FIN-7 (below) stay open, and the recorder patch PLAN §4.13 gave FIN-7 is not applied.

## The Python suite

On the Linux suite box, with the run's tools (`SUITE_TOOLS=<scratch>/hd/base5`). The base files are the wave's, made at `ce560a848`, which differs from `876b24019` only under `docs/`.

```
$ SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <merged worktree> <scratch>/hd/w5/_integrate after
pytest exit 1, direct files 17                       (after.head: 300b5be698daa21dbc192d128990a480d83cc963)
base:  249 failed, 16693 passed, 216 skipped, 158 xfailed, 50 warnings in 921.43s (0:15:21)
after: 303 failed, 19717 passed, 224 skipped, 154 xfailed, 50 warnings in 1536.73s (0:25:36)
$ python3 <scratch>/hd/base5/suite_diff.py base5/base.xml after.xml --deleted --direct base5/base_direct.txt after_direct.txt
17316 base ids, 20398 after, 3750 differences
```

`--deleted` names nothing: no unit deleted a test file (above). The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing). The id count is the one the reports predict: 17,316 plus each unit's new ids less its removed ids (CATS-8 +21, CLK-5 +90, CLK-B1 +69, DEP-6b +962, DEP-8 +55, DEP-9 +18, FIN-8 +55, HS-7 +148, MC-5 +8, MTG-10 +1165, MTG-20 +48, MTG-9 +85, PKM-5 +83, PKM-6 +94, SCP-5 +12, SCP-7 +49, SRV-3 +73, YGO-5 +47) = 20,398.

Each difference was grouped by the units whose own head shows the same outcome (`classify.py`, which reads each unit's `hd/w5/<unit>/after.xml`, made at the unit's last code commit; `classified.txt`). An outcome that no unit's head shows is a fault of the merge (below).

The counts check: failures 249 + 24 changed to failure + 30 new failures = 303; xfails 158 − 4 now passing = 154; skipped 216 + 7 (CLK-B1) + 1 (the MTG-9 × MTG-20 skip) = 224; passed 16693 − 24 + 4 − 320 missing + 3364 new = 19717.

### Each difference, by the unit that explains it

| Kind | Count | Ids | Unit, reason |
|---|---:|---|---|
| NEW, passed | 3364 | CATS-8 19, CLK-5 90, CLK-B1 62, DEP-6b 1264, DEP-8 55, DEP-9 14, FIN-8 52, HS-7 148, MC-5 21, MTG-10 1165, MTG-20 48, MTG-9 84, PKM-5 83, PKM-6 80, SCP-5 14, SCP-7 51, SRV-3 67, YGO-5 47 | each unit's added tests; where a count is below the report's, the rest are in the rows below |
| NEW, skipped | 7 | the `main` positions of `tests/ai/clankers/test_combat_puzzles.py` | CLK-B1: they skip by design |
| MISSING | 302 | `tests/cards/depths/test_depths_card_text.py`'s old ids | DEP-6b: renamed when the checks were extended to every card (the 662 new names are among its NEW) |
| MISSING | 13 | 4 `test_human_is_asked_and_the_wall_waits_for_the_answer[...]`, 2 `test_human_hits_the_avatar_at_once_when_the_grid_is_empty[...]`, 5 `test_bot_seat_hits_the_first_frontmost_card[...]`, `test_the_prompt_reaches_only_the_human_client`, `test_minecraft_tricky_trials::test_mct_damage_target_emits_pending_choice_when_target_id_omitted` | MC-5: the prompt is deleted; each id's cover is in MC-5's table |
| MISSING | 2 | `test_scp_server_turns::test_the_foundation_seats_adapter_is_asked_its_rez`, `::test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card` | SCP-5: replaced (its new rez and discard tests) |
| MISSING | 2 | `tests.ai.scp.test_bot::test_the_insurgencys_seat_raises`, `tests.ai.scp.test_redeal::test_the_insurgencys_seat_is_scp_7s` | SCP-7: replaced, as its brief names (the seat now plays and deals) |
| MISSING | 1 | `tests.ai.yugioh.test_puzzles::test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]` | YGO-5: the parameter is gone (Bottomless Trap Hole with no target is refused) |
| CHANGED skipped → passed | 3 | `tests.ai.hearthstone.test_puzzles::test_avoided_actions_are_real[hearthstone-lethal-board-plus-fireball]`, `[hearthstone-taskmaster-spares-mirror-images]`, `::test_expected_action_is_legal[hearthstone-taskmaster-spares-mirror-images]` | HS-7: its xfails now pass (every target listed) |
| CHANGED skipped → passed | 1 | `test_mtg_cast_path_w4::test_insatiable_avarice_search_mode_puts_the_card_searched_on_top` | MTG-20: the strict xfail lost its mark (shuffle, then top) |
| CHANGED passed → failure | 10 | `test_client_state_matches_recording[<mode>]`, all ten | SRV-3 (every mode loses `chain_links` and `minecraft_exposed_targets`; step 4, 8, 9 changes), with MTG-9 (mtg), PKM-5 and PKM-6 (pokemon), YGO-5 (yugioh), MC-5 (minecraft), FIN-8 (finance), DEP-8 and DEP-9 (depths), CATS-8 (cats), SCP-5 (scp): changed on purpose; the closing re-records |
| CHANGED passed → failure | 4 | `tests.play.test_walk_scp::test_the_committed_corpus_is_a_fresh_walk[61]`, `[4]`, `[45]`, `[5]` | SRV-3 (the two keys) and SCP-5 (the emptied lists, the id shift, the new keys, the person's discard and rez): changed on purpose. Checked: a fresh walk at the merged head equals SCP-5's own head walk (`hd/w5/SCP-5/corpus.head`) with the two keys dropped, all four seeds, 0 differences |
| CHANGED passed → failure | 1 | `test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture` | DEP-8: `setup_game`'s second shuffle removed; the closing re-records |
| CHANGED passed → failure | 2 | `test_subs::test_crash_boat_pilot_sac_behavior`, `test_depths_turn_server::test_a_type_error_inside_a_bot_reaches_the_turn` | DEP-8: flips named with their new expectations (the first passes vacuously when the unseeded deal puts the Pilot in hand) |
| CHANGED passed → failure | 1 | `test_depths_turn_server::test_a_refused_move_returns_the_engine_reason_and_logs_nothing` | DEP-9: the flip named with its new expectation |
| CHANGED passed → failure | 1 | `tests.server.test_choice_route::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes` | HS-7: Cinder Lance opens no choice; new body in its report |
| CHANGED passed → failure | 2 | `tests.server.test_action_result::test_the_answer_is_the_engines[taken]`, `[not-reporting]` | PKM-6: the attack's line comes only from the engine now; expectation in its report |
| CHANGED passed → failure | 3 | `test_cats_server_smoke::test_knock_over_request_is_refused_and_changes_nothing`, `test_mtg_seat_choices::test_combat_declarations_through_action_point_to_the_choice`, `test_minecraft_tcg::test_create_match_minecraft_bot_random_pool_includes_expansion_starters` | SRV-3 (the second also MTG-9): flips named with their expectations |
| NEW, failure (merge) | 14 | `tests.test_pokemon_log::*`: the 14 strict xfails | PKM-6 × PKM-5, **named**: PKM-6's report says all 14 pass with PKM-5 merged and the marks go at the integration |
| NEW, failure (merge) | 7 | `test_walk_cats::...fresh_walk[0]`, `[1]`; `test_walk_finance::...[0]`, `[12]`; `test_walk_depths::...[20]`, `[35]`, `[40]` | **named**: SRV-3 × CATS-8, SRV-3 × FIN-8, SRV-3 × DEP-9 (SRV-3's report: these first corpora lose the two keys), and DEP-8 × DEP-9 (DEP-8's report: the `detectable` key, and the medium bot's tie by board order "which the integration's re-walk shows"). Checked by fresh walks at the merged head against the committed files with the two keys dropped (`corpus_cmp.py`, `walk/cmp.txt`): Cats 0 and 1, Finance 0 and 12, Depths 20: 0 differences; Depths 35: 6, all `depths_combat.attackers[].detectable` added; Depths 40: the same end (19 actions, winner, turn 16), but at turn 12 the bot's Snorkel Stalker fires at the Flagship where the committed walk has it fire at Coastal Raider (1641 differing paths from state 27 on). A scratch merge of DEP-9 with DEP-8 alone walks seeds 40 and 35 exactly as the merged head does (0 differences with the two keys dropped), so the change is DEP-8's tie |
| NEW, failure (merge) | 6 | `tests.server.test_srv3_move_log::test_the_move_that_ends_the_game_is_in_the_last_state[pokemon-socket]`, `[pokemon-no_socket]`, `[finance-socket]`, `[finance-no_socket]`, `[depths-socket]`, `[depths-no_socket]` | **no report names these ids: fault of the merge** (below) |
| NEW, failure (merge) | 2 | `test_depths_client_play::test_a_persons_x_reaches_the_turn_manager`, `test_finance_board_fields::test_an_ability_request_reaches_the_engine_with_the_index_sent` | **no report: fault of the merge**, a test-isolation knock-on of SRV-3's move-log test (below) |
| NEW, failure (merge) | 1 | `tests.test_yugioh_server_path::test_a_special_summon_request_is_not_part_of_this_game` | **no report names this id: fault of the merge** (below) |
| NEW, skipped (merge) | 1 | `tests.ai.mtg.test_port::test_a_block_combat_refuses_is_refused_with_its_reason_and_changes_nothing` (passed at MTG-9's head) | **no report: fault of the merge** (below) |

Not a difference: `tests/test_scp_actions.py::test_fork_is_independent_and_cheap`, which MTG-9 saw flake on the loaded box, passed here.

### The faults of the merge

Each was reproduced on this Mac in a scratch worktree holding only the two units merged (`pairs.sh`: `git checkout --detach hd-w5/<A>`, `git merge --no-ff hd-w5/<B>`, then the tests; output `pairs1.txt`, `pairs2.txt`; the worktree is removed). Each test passes at its own unit's head on the box.

1. **SRV-3 × PKM-6, SRV-3 × FIN-8, SRV-3 × DEP-9: the six move-log cases.** SRV-3's `test_the_move_that_ends_the_game_is_in_the_last_state` first asserts the mode handed `submit_human_action` a `log` line for the move that ends the game. PKM-6, FIN-8 and DEP-9 write their games' lines from the engine's events and no longer pass a request line for the end of a turn, so the assertion fails: `AssertionError: pokemon's ActionType.PKM_END_TURN passed no log line` (and `finance's ActionType.FIN_END_TURN`, `depths's ActionType.DEPTHS_END_TURN`). Pairs: SRV-3 + PKM-6 `2 failed, 12 passed` (the two pokemon cases); SRV-3 + FIN-8 the two finance cases; SRV-3 + DEP-9 the two depths cases. The reports name the meeting but not these failures: SRV-3 lists the step-4 contract as a break for PKM-6, DEP-9 and FIN-8; PKM-6 says step 4 "no longer meets Pokémon, which passes no log"; DEP-9 says "not met in Depths". Not checked here: whether the line of the game-ending move now reaches the last state through the event log, which is what the test exists to hold.
2. **SRV-3 × DEP-9 and SRV-3 × FIN-8: two spies that see nothing.** DEP-9's `test_a_persons_x_reaches_the_turn_manager` and FIN-8's `test_an_ability_request_reaches_the_engine_with_the_index_sent` put a spy on the adapter class's `submit_human_action`. SRV-3's `_keep_logs` (`tests/server/test_srv3_move_log.py:46-56`) patches the shared adapter instance with `monkeypatch.setattr(adapter, "submit_human_action", keep)`, and the undo leaves an instance attribute holding the original bound method, which shadows any later class-level spy. Shown directly: on `get_server_mode_adapter("depths")` (a singleton), `MonkeyPatch().setattr(a, "submit_human_action", ...)` then `undo()` leaves `"submit_human_action" in vars(a)` True. On the box `tests/server/` runs before `tests/test_*.py`, so the spies record `[]` (`assert [] == [{'action_type': 'DEPTHS_CAST_SPELL', ..., 'x': 2}]`; `IndexError: list index out of range` at `test_finance_board_fields.py:541`). At the merged head both pass alone (`2 passed`, four runs) and both fail when `tests/server/test_srv3_move_log.py` runs first (`8 failed, 8 passed`). This is a test fault, not a server fault: the X cast itself is taken (a probe at the merged head answers `(True, 'Spell cast')`).
3. **SRV-3 × YGO-5: the deleted request type.** YGO-5's `test_a_special_summon_request_is_not_part_of_this_game` builds `PlayerActionRequest(action_type="YGO_SPECIAL_SUMMON", ...)`; SRV-3 deleted the type from `ActionType`, so it raises `pydantic_core.ValidationError` (`Input should be 'PASS', ...`) at `tests/test_yugioh_server_path.py:55`. Pair SRV-3 + YGO-5: `1 failed`. YGO-5's report foresaw the answer changing once SRV-3 merged; `tests/server/test_srv3_wire.py` holds the model's refusal of the type.
4. **MTG-9 × MTG-20: a refusal test that no longer runs.** MTG-9's `test_a_block_combat_refuses_is_refused_with_its_reason_and_changes_nothing` walks seeds 20 to 59 for a refused block, playing each game by its first land or cast, and skips the whole test at the first seed whose game reaches no block decision. With MTG-20's casts, seed 20 reaches a block decision with no refusal and seed 21's game ends with no block decision, so the test skips (`no block decision reached`, `test_port.py:102`) and checks nothing. Pair MTG-9 + MTG-20: `1 skipped`; at the merged head it skips twice in a row.

Nothing was fixed here. The fixes belong to the owners of the test files (SRV-3's two server test files, YGO-5's, MTG-9's) in the next wave, or to the closing.

## The client

From `frontend/` at the merged head, with `node_modules` linked to `hd-bots`' (the link is not tracked):

- `npx tsc --noEmit`: exit 0, no output.
- `npx vitest run`: `Test Files 76 passed (76)`, `Tests 753 passed (753)`, exit 0 (SRV-3's report gives the base's counts as 70 files, 639 tests). No failure, so the base was not run.
- `npm run build`: exit 0, `✓ built in 1.71s`.

## The server

`python3 -c "import src.server.main"` from the merged root: exit 0, nothing on stderr (`import.err` is empty).

## What the reports ask the wave's integration to apply (not applied here)

PLAN §4.2 gives the wave's integration the recordings, the corpus walks and the test edits a unit may not make in a file it does not own. This run's instructions were to change no source file except to resolve a merge conflict, and there was none, so nothing below is applied; each is a difference above, and each is for the closing on the merged head.

1. **The recorder patch, before re-recording.** SCP-5's patch to `tests/server/snapshot_recorder.py` (`_scp_candidates` and `_scp_bot_turn`, in SCP-5's report under "Recordings"), against SRV-3's recorder. YGO-5's `_ygo_move` patch is for the recorder's next owner, "not applied, not run". FIN-7's recorder patch is not due (FIN-7 left out).
2. **Re-record** `tests/fixtures/client_state/<mode>.json.gz` with `--write` for all ten modes: every mode loses `chain_links` and `minecraft_exposed_targets` (SRV-3), and mtg (MTG-9, SRV-3), hearthstone (SRV-3), pokemon (PKM-5, PKM-6, SRV-3), yugioh (YGO-5), minecraft (MC-5, SRV-3), finance (FIN-8, SRV-3), depths (DEP-8, DEP-9, SRV-3), cats (CATS-8) and scp (SCP-5) each change as their reports list. Re-record `tests/fixtures/depths/medium_game_event_log.json.gz` (DEP-8, the deal).
3. **Re-walk** each corpus with `--write`: SCP seeds 61, 4, 45, 5 (SRV-3, SCP-5); Cats seeds 0, 1 (SRV-3); Depths seeds 40, 35, 20 (SRV-3, DEP-8); Finance seeds 0, 12 (SRV-3).
4. **Test edits named by the reports**: `tests/test_cats_server_smoke.py::test_knock_over_request_is_refused_and_changes_nothing` builds its request with `PlayerActionRequest.model_construct(...)` (SRV-3); delete `tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice` (SRV-3, MTG-9; the checker's decision); `tests/test_minecraft_tcg.py::test_create_match_minecraft_bot_random_pool_includes_expansion_starters` patches `random.Random.shuffle` with a function taking `self` (SRV-3); `tests/test_subs.py` line 744 sets `g.state.active_player = p1.id` before `DepthsCombatManager()` (DEP-8); `tests/test_depths_turn_server.py::test_a_type_error_inside_a_bot_reaches_the_turn` sets `has_lost = False` for both seats after `_engine_game()` (DEP-8); `test_a_refused_move_returns_the_engine_reason_and_logs_nothing` builds the person's state before `log_before` and before slicing (DEP-9); `tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes` gets HS-7's new body; the 14 strict xfail marks of `tests/test_pokemon_log.py` go (PKM-6: they pass with PKM-5 merged); `tests/server/test_action_result.py::test_the_answer_is_the_engines[taken]` and `[not-reporting]` expect `logged` False with the Pokémon stub (PKM-6).
5. **Words**: `src/engine/depths.py:1602-1604`'s docstring (SRV-3's file this wave) becomes "``game.combat_manager`` is a ``DepthsCombatManager``, the one the turn's combat runs on (``depths_actions``)." (DEP-8); `tests/test_depths_rules.py:224-231`'s stale comment and import can go (DEP-8).
6. **One check on the merged head** (DEP-9, where it meets DEP-8): a Contingency Plan cast with `x_value: 2` is taken and pays X, and an Iron Discipline row draws ⊘. Not run here.

## Breaks for others, by owning unit (the next wave's intake)

Every unit's "Breaks for others" (and the items its "Not done" hands to a named owner), gathered by the unit or owner they name; "(from X)" is the reporting unit. The wording is shortened; each report holds the file lines and probes. Items the reports address to the wave's integration are in the section above, not repeated here.

**Settled by the merge, checked on the merged head:**

- SRV-3's "MTG-9 / YGO-5: `session.py:67` and `:873`, `modes/ygo.py:154-155, 183-184` are dead" and YGO-5's "SRV-3 and MTG-9: the `YGO_SPECIAL_SUMMON` request type and its session entry": `git grep -n -E "\"YGO_SPECIAL_SUMMON\"|ActionType\.YGO_SPECIAL_SUMMON|\"DECLARE_ATTACKERS\"|\"DECLARE_BLOCKERS\"|ActionType\.DECLARE_" -- src frontend/src tests/server` finds only `tests/server/test_srv3_wire.py:24`. The names left are `game.ts:101-102` (the `Step` union, not a request) and `scripts/wet/wet_test.py:265,275` (Magic track, below).
- MTG-9's "Burst Lightning, Firebending Lesson and Consult the Star Charts still ask kicker as a shockland True/False prompt": MTG-20 (merged) makes each kicked cast its own action and reports the prompt gone. Not rechecked here beyond the suite.

**Coordinator and plan**

- (from MTG-9) The Magic turn's sequence now lives twice: the async `run_turn`/`run_combat`/`run_priority_loop` (server) and `src/ai/mtg/port.py`'s driver (forks), held equal by `tests/ai/mtg/test_driver.py`. MTG-13 (W8, holds `turn.py`, `combat.py`, `priority.py`) should move the server onto the driver and delete the async copy. No core change was needed by the port.
- (from MTG-9, SCP-7, FIN-7's unmerged report) `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` and `tests/ai/scp/test_fork.py::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` sit at their CPU bounds on the loaded suite box (16.25 ms and 15.38 ms against 15 in single runs).
- (from SCP-7) The fork pickler (`fork.py:79-82`): at PLAN's Hard preset a Hard Foundation plan's forks took 2.65 s of 4.45 s; `reducer_override` 1.02 s over 230,118 calls, `loads` 1.17 s. A round trip is 3.6-3.9 ms on the Mac, 6.0-8.6 ms on the box.
- (from SCP-7) The planner's digest merge keeps the first-reached order of equal states, so a line that takes a chance action last is merged away (strategy fusion; worked around by `plans.TrapGuard`). A re-plan's floor is `min(REGULAR.search_nodes, budget.search_nodes)`, so under 96 search nodes the per-turn cap never binds.
- (from SCP-7) The bar: hard-insurgency against legacy can score at most 0.570 on run seed 1's deals (legacy hard's Insurgency already scores 0.860 against legacy hard's Foundation), so criterion 1 at 0.60 cannot be met for the Insurgency against legacy hard.
- (from CATS-8, kit, to assign) `ActionLog`'s colors assume a dark ground; `KeywordTip` renders an `<a>`, so a face that is a button holds links; a non-link variant would let faces stay plain buttons. (from SCP-5, kit owner) On a disabled face control, `DisabledReason`'s tooltip and the face's rules tooltip show together. (from FIN-8, to the kit's owner) `LOG_LINES_AT_REST` is not exported from the kit's index.
- (from CATS-8) The CATS-8 brief's proof 1 command names `tests/test_cats_server_board.py` twice.
- (from SCP-5) `tests/play/walk.py`'s docstring says a corpus test renders the `source: "state"` entries; SCP's corpus has none. The next owner of `walk.py` could say "a state whose offers are non-empty".

**The next owner of the server's shared files** (`modes/base.py`, `mode_adapter.py`, `routes/match.py`, `models.py`, `types/game.ts` and the recorder were SRV-3's this wave; `session.py` MTG-9's)

- (from SRV-3) `GameSession` could declare `_pending_move: Optional[PendingMove] = None`; `base.py` sets and reads it as a plain attribute.
- (from SRV-3, to PKM-10 and the deck-owning tracks) A human-against-bot match still draws its decks from the global random: Pokémon's `create_match` shuffle, Hearthstone's class shuffle, Yu-Gi-Oh!'s `resolve_deck_key`, Magic's `get_deck_cards()`.
- (from SRV-3, to PKM-6, DEP-9, FIN-8; a contract, informational) Lines passed as `log` to `submit_human_action` are written as soon as the engine answers ok, at the submit's log position, before any later push; a refused or unanswered move writes nothing. (from PKM-6) Pokémon no longer passes a `log`, so step 4 no longer meets it.
- (from YGO-5) The line of a person's move that ends the game is not in the final pushed state (now true for Yu-Gi-Oh!); `get_human_choice` has four copies (`modes/pkm.py`, `depths_mode.py`, `finance.py`, `ygo.py`).
- (from MTG-9, to SRV-3's `mode_adapter.py` or MTG-14) A Magic seat that draws from an empty library loses with no `PLAYER_LOSES` (`handle_empty_library_draw` sets `has_lost`), so nothing names the cause; 4 of 72 legacy ladder games ended so.
- (from HS-7) A minion returned from the graveyard keeps its buffs. SRV-3 (merged) resets a resurrected minion to its printed card; whether that covers HS-7's case is not checked here.
- (from CATS-8, `types/game.ts`) `PlayerActionRequest` has no `pile_name`, the field the server reads for `CATS_CHOOSE_PILE`; `useCatsGame.ts` types it locally. (Checked: `git grep pile_name -- frontend/src/types/game.ts` finds nothing at the merged head.)
- (from PKM-6, to SRV-3's `mode_adapter.py` or the integration, then the Pokémon track) **A served Pokémon match always gives the person turn 1, whatever the coin says**: the Pokémon engine adapter has `delegates_start_to_session` but not `skips_turn_order_setup` (`mode_adapter.py:668-716`), so `Game.start_game` resets the turn order (`game.py:915-916`). Seeds 7 and 8 of served matches: "coin says bot goes first; turn 1 is the person's". The fix changes every served Pokémon game and its recording.
- (from FIN-8 and DEP-9, `session.py`) `_serialize_card` and `_serialize_permanent` send `types`, `subtypes` and `keywords` from sets, in hash order, so `PYTHONHASHSEED` moves them (every FINM and FINX card); `sorted(...)` fixes it. Until then Finance's corpus is FINA only; Depths sorts its own.
- (from FIN-8, `session.py` `add_cards_to_deck` or `routes/match.py`) The match route deals at `/create`, from `_get_rng`, before a walk or caller can set `rng_seed`; the walks deal again in `prepare`.
- (from FIN-8, `base.py`) `submit_human_action`'s 0.05 s sleep makes each Finance walk 5-40 s (the walk file takes 192 s for 11 walks).
- (from DEP-8, to SRV-3/DEP-11) `depths.attach` checks neither attachment type nor that the host is a Vessel; `cast_spell` accepts and logs targets for untargeted cards; `legal_actions` lists less than `apply` accepts.

**Magic** (MTG-11, MTG-12, MTG-13, MTG-14, the track)

- (from MTG-9, to MTG-20's files' next owner) Lightning Helix, Get Lost and The End ask their target at resolution (`target_with_callback`), not at cast (CR 601.2c); Doomsday Excruciator's face-down exile is not implemented.
- (from MTG-9, to MTG-11/MTG-12) Legacy hard scores 0.500 [0.424, 0.569] against legacy medium; random-legal takes 0.354 [0.264, 0.444] from legacy hard; budget a served game's fork at 10-20 ms; the legacy seat answers casts the engine refuses ("Bitter Triumph: nothing happened"), which the registry asks again. MTG-9's "Not done": activated abilities are listed without their targets (the id grammar's `t:` field is read for them), X is listed only for a normal cast of an X spell, and a served pairing's fork is recorded, not gated (9.7 ms CPU on the Mac, 20.3 ms on the loaded box).
- (from MTG-9, the puzzle file, MTG-11 on) `mtg-no-counter-on-an-empty-stack` is posed as `main`, but the port names that priority `respond`.
- (from MTG-20, to MTG-11) The legacy bot took the optional cast in 9 of 40 offers over 48 games and never kicked Burst Lightning; it does not hold mana to kick.
- (from MTG-20, to MTG-14) The kicker True/False prompt is gone; new faces are needed for `collect_evidence` (min 1, max all, refused under N), `blight` on a cast, the `tap` help choice after `counter_unless_paid` pay (The Unagi), and Deadly Cover-Up's second `target` choice (min 0); casts now read "Cast X (kicker {4})", "(collect evidence 6)", "(blight 1)".
- (from MTG-20, to MTG-9's port) The cast path asks `collect_evidence`/`blight` picks mid-action on a `hand:additional` cast, before targets; the Unagi ward asks `tap` after `pay`.
- (from MTG-20, PLAN §7, unserved) Dispelling Exhale's "behold a Dragon" is not offered; "Ward—Discard a card" (Spectral Snatcher) still counters outright; Unscrupulous Agent reads a hand key the engine lacks; some kicker cards never read the `kicked` mark (Whoosh!, Foundations kicker creatures); non-mana kickers are not parsed; other sets' Treasure makers do not use `treasure_token`; Insidious Roots triggers on any card leaving the graveyard.
- (from MTG-10, to MTG-9 and MTG-11) `CombatManager.check_blocks` accepts one creature blocking two attackers and a "can't block" creature, so a port that lists blocks through it alone offers illegal blocks (`may_block` and `blocks_are_legal` do not). The model's default score and `value` are placeholders: `plan_attack`'s pruning needs a zero-sum score, `plan_blocks`' a monotone one.
- (from MTG-10, to the next owner of `combat.py`, MTG-13 in W8) Engine findings 1 to 3: the double block, the "can't block" creature, a shadow creature blocking one without shadow (probes in MTG-10's scratch).
- (from MTG-10, to the track, `planeswalker.py`, no unit named) A planeswalker that combat damage takes to 0 loyalty is destroyed at once and twice, and a later hit in the step is lost.
- (from MTG-10, to MTG-11's `plans.py`) Hired Claw's attack trigger and Sunspine Lynx's "Players can't gain life" are outside the combat model. MTG-10's "Not done": `best_attack` with 8 attackers and a planeswalker takes p95 3.7 s, max 47 s, against a 1 s target.
- (from SRV-3, the track) `scripts/wet/wet_test.py:265-275` is a dead `DECLARE_ATTACKERS` branch naming a type the request model refuses.

**Hearthstone**

- (from HS-7, to HS-8, W6) The board sends no target, option or place and reads `hero_power_cost || 2`; `PlayerActionRequest` has no `choice` or `slot`, so the server, recorder and Ultra API cannot send them. Until then targeted Battlecry minions (while a target stands), Choose One cards, Fireblast and Lesser Heal are refused from the board.
- (from HS-7, to HS-12) A minion burned by the full-hand rule keeps its leave watchers unfired (its cost aura stays).
- (from HS-7, to HS-9 or the legacy bot's swap) The bot plays cards before attacking, so Execute is held when its own attacks would make a target; one proof-6 attack was refused "Not your turn" (Mage v Priest seed 109, a stolen Mana Wyrm; not traced).
- (from SRV-3, to HS-7's files' next owner) Silence replaces `card_def` with a stripped copy, so a silenced minion resurrected gets its printed stats and keywords back but still has no Deathrattle or Battlecry.
- (from HS-7, no unit named) "Can't be targeted by spells or Hero Powers" (Faerie Dragon, Laughing Sister) is not in the legal-target rule. Served Swipe and Shield Slam pick at random, Lightning Storm's amount is random, Void Sprite's Deathrattle picks; 45 unserved cards still pick targets from the RNG (49 `.choice(` sites). A silenced minion returned to the hand keeps its blank `card_def`.

**Pokémon**

- (from PKM-5, to PKM-7) A request for `PKM_USE_STADIUM` has no mapping in `modes/pkm.py` (Artazon is in no deck yet); the engine picks which Energy Ember, Twin Cannons and a retreat discard; the discard view holds a knocked-out Pokémon's lower stages with no damage badges; `serialize_card` sends Artazon's `ability_text`, repeating its card text.
- (from PKM-6, to PKM-7) Map the icon keys `evolve`, `energy`, `retreat`, `status`, `coin`, `prize` through `ActionLog`'s `icons`; replay the bot's lines paced. A move sent while the person's own choice is open still answers "No pending action expected" ("Choose first: <prompt>" would read better). Today's panel (`gameLogShared.ts:iconForEvent`) reads `setup` as "set" and gives nine other kinds its default glyph.
- (from PKM-5, to PKM-8) Fork and redeal must keep the cards beneath a Pokémon public and in place (zone BATTLEFIELD, in no zone list, reached by `evolved_from_id`); `Player.stadium_used_this_turn` is an attribute, not a declared field. `scripts/play/pokemon_codex_match.py`'s `answer_open_choices` checks no knockouts after its answers.
- (from PKM-5, to PKM-9) The legacy bot never uses an Ability or a Stadium; the new moves are listed but not chosen.
- (from PKM-5, to PKM-10) Venusaur ex, Pikachu, Raichu, Lucario, Kirlia, Gardevoir ex, Artazon and Choice Belt now do what they print.
- (from PKM-5, to PKM-11) Register `tests/cards/pokemon` by `text_sha`.
- (from PKM-5 and PKM-6, no owner) The checkup's Burn flip and status removals, and a deck-out's `PLAYER_LOSES`, write no line.
- (from PKM-5, ask 6, no owner) Beyond Ravnica's `pkm_skip_evolution_stage` (`_helpers.py:439`) still rewrites a Basic in place; a BRV effect that takes a Pokémon out of play other than by a knockout (`pkm_move_to_lost_zone`) leaves its beneath cards at zone BATTLEFIELD with no holder.

**Yu-Gi-Oh!**

- (from YGO-5, to YGO-6) The client can now send tributes in `targets[0]`, activate set cards and monster effects through `YGO_ACTIVATE`, and answer the `discard` choice; `ygo_targets(card_def)` says what a card targets (not sent to the client yet).
- (from YGO-5, to YGO-7) `legal_yugioh_actions` still offers moves the engine refuses: Lava Golem's summon with its owner's tributes; an untargeted Magic Cylinder; Sakuretsu Armor, Bottomless Trap Hole and Dimensional Prison at any visible opposing monster; Premature Burial "equipped" (its revive is never offered); a face-up Continuous Trap's activation. It offers no activation of a set Spell or a monster's effect.
- (from YGO-5, to YGO-8) Quick-Play and Trap activation outside the Main Phase and every "When ..." trigger; Magic Cylinder is dead for the bot and the person until then.
- (from YGO-5, to YGO-9) An activated effect whose cost cannot be paid still resolves (Armed Dragon, Tribe-Infecting Virus); Brain Control's control does not end at the End Phase and, with a full Monster Zone, loses the target (read, not run); the blank targeted cards (Book of Moon, Enemy Controller, Snatch Steal, Call of the Haunted, Sword of Dark Destruction, Interdimensional Matter Transporter); Stamping Destruction's "If you control a Dragon".
- (from YGO-5, to YGO-10, YGO-11) Lava Golem is dead in the legacy bot; `_pick_spell_activation` offers a Continuous Spell with no free slot (Swords of Revealing Light 239, Messenger of Peace 238 refusals in 256 games, 24 valve stalls).
- (from YGO-5, to the recorder's next owner) A `_ygo_move` patch (in YGO-5's report, not applied, not run) so the recording covers tributes, set Traps and monster effects.

**Cats**

- (from CATS-8, to CATS-9, W6) Mount `IntroScreens` (`useFirstMatchIntro('cats')`) in `frontend/src/pages/CatsGameView.tsx` at the comment above the board's wrapper; the glossary terms the board links are `GLOSSARY` in `games/cats.tsx`; until the wiki lands the links open a wiki with no Cats page. (from SRV-3) `docs/games/cats.md:162` and `docs/strategy/cats.md:118` name the deleted `CATS_KNOCK_OVER`.
- (from CATS-8, to the `cats_core` owner, CATS-7 or next) Add a public `forced_claim(state, seat, card) -> (pile, cards) | None` so `modes/cats.py` can drop its own claim-state building in `_forced_claim`.
- (from CATS-8, to CATS-7, left out) The refill change will change the Cats walks; re-walk `--seed 0 --seed 1 --write` and let `test_the_corpus_seeds_hold_every_frame_the_vitest_reads` say whether both seeds still hold all seven frames.
- (from CATS-8, to CATS-10) The board needs nothing to seat a new bot; a changed bot changes the corpus and the Cats recording.

**Clankers**

- (from CLK-5, to CLK-B1, merged) An attach choice is `Pending(seat, 'choice')` with `choose` actions whose targets are (part, chassis); "Attach nothing" has none. Row 38 ties units together, so a pairwise block solver is not exact for MIRTH; `host_unblocked` triggers resolve after the combat damage. MIRTH apply costs 0.166 ms mean, 0.382 ms p95. (from CLK-B1) The differential names its decks, so MIRTH does not join it on the merged head; extending it to `CLAN_mirth` is CLK-B2's.
- (from CLK-5, to CLK-6) Reuse the control and `host_has` checks, `Condition.keyword/other/max_printed_cost`, `attach_part`, `return_to_hand` with a floor target, `applies=entered` and the `host_unblocked` moment; Riot Mortar's "instead of power" is a replacement CLK-6 must shape. (from CLK-B1) Automatic armor makes a host weaker than printed when an add-on's integrity bonus exceeds its armor (Tungsten Carapace +4/Armor 3, Thick Hide +3/Armor 2); CLK-6 decides armor's "may".
- (from CLK-5, to CLK-7) The puzzle `clankers-mirth-keeps-three-synchronize` holds on the core; moving its `after` mark is CLK-7's. New event fields: `attached`/`host` on an effect's attach, `returned`/`solo` on a returned chassis. The old engine still names the add-on Affection.exe. (from CLK-B1) `registry._decks` and `tests/ai/clankers/seeded.deck` read `CLAN_STARTER_DECKS`, whose import loads the old engine; `tests/ai/clankers/core_puzzles.py` builds the combat positions on the core, so `test_puzzles.py`'s combat checks can move onto it when CLK-7 deletes the old engine.
- (from CLK-B1, to CLK-7 and CLK-8) The port's `Result` has no `notes` (a part that "landed solo"); the server reads them from the core's `apply`. (from CLK-5, to CLK-8) Draw attach choices from the `choose` labels: one per solo part and chassis with room; two chassis of one name give two equal labels.
- (from CLK-5, to CLK-9) Affection Module's art is `frontend/public/clankers-art/CLAN/affectionexe_add_on.png`; serve it under the new name.
- (from CLK-5, to CLK-11) Synchronize's glossary entry is in `reminder_text`; manual rows 37-50 are in `clankers_core.py`'s docstring.
- (from CLK-5, to CLK-12) 21 ported MIRTH cards are in no deck (the list is in CLK-5's report). (from CLK-B1) Scrap Salvo was played 0 times in ETHOS over 200 measured games; ETHOS gains scrap only from Long-Memory Husk's Reclaim 2.
- (from CLK-5 and CLK-B1, to CLK-B2) The Synchronize cap is `core.SYNCHRONIZE_MAX` (3). The port's costs: fork 0.43 ms p50, redeal 0.08 ms, apply 0.09 ms, legal 0.04 ms, digest 0.22 ms; an attack decision on a wide board can take 0.6 s in the solver, so a Hard plan should hand the attack step to it; `Race` is the score parameter; `PlannerBot`'s beam runs on through the seat's own attack steps, and CLK-B2 decides whether a plan stops at the attack.

**Depths**

- (from DEP-9, DEP-6b, to the engine's next owner; DEP-8's files this wave) `depths.activate_ability` emits no event, so an ability's use has no log line of its own; `DepthsCombatManager.assign_damage` resolves a later shot of a volley at a Vessel an earlier shot sank; the Defender refusal reads "Listening Post: defender keyword"; `lay_mine` falls back to PERISCOPE when sent no band, not to the card's printed band. DEP-8's "Not done": `assert_fork_is_cheap`'s first clause (no slower than a deep copy) fails for Depths every run; the test asserts PLAN §5's 15 ms CPU clause instead.
- (from DEP-8, to DEP-10) The medium bot names Defender Vessels as attackers (`_is_ready_to_attack` ignores Defender), its defender projects from and commits Sonar to refused attackers and fires from its own band; legacy beats random 0.875 and easy 0.844 (32 pairs). The registry's `PORT` returns `DepthsDecision`/`DepthsAction` directly; core `Decision` kinds lack detect, intercept and discard. The turn's combat never clears attacking/blocking flags, so a Vessel that attacked once reads as attacking all game (pre-existing; DEP-6b, merged, does not name it as fixed). (from DEP-6b) The medium bot sends its own target to an ABYS damage ability, which the effect uses over its own pick; a person's board sends none.
- (from DEP-8, to DEP-11) A served match seats the person first every time (`Game.start_game` keeps seat order). (from DEP-9) The Concede asks twice ("Leave the match?", then a native `confirm('Concede?')`); once DEP-8's legal list reaches the board, the walk's `offers` can read it and `exact_reasons` can turn true. (from DEP-6b) Skipjack Drone (SUBS_carrier, served) prints "you may pay {1T}" and creates its Drone free: fix the text or the card, then take it off `UNDONE` and `SERVED_AND_UNDONE`; `make_abys_flagship` passes `text` and `is_flagship` to `abys_vessel`, which could drop both; ABYS_convoy holds Line Ahead Doctrine, which does nothing. (from SRV-3, W7) `frontend/src/games/depths.tsx:102-142` keeps its own `DepthsCost`/`DepthsTarget`/`DepthsAbility`/`DepthsCardInfo`; it can import `DepthsCostData`, `DepthsTargetSpec`, `DepthsAbilityEntry`, `DepthsCardEntry`, `DepthsModeState` from `types/game.ts`.
- (from DEP-9, to DEP-12) The keyword icons name the keyword only; the one-sentence meanings, glossary links and the kit's `Inspector` are DEP-12's. (from DEP-6b) The glossary's entries for Vent, Salvage, Pressure, Formation and Scan come from `keywords.py`; an ABYS card prints the Abyss Drone's stats in its text.

**Finance**

- (from FIN-8, to FIN-7, left out this wave) `action_log_handler` has no setter now: delete it and its calls (`finance_turn.py:183`, `:913-914`, `:1018-1019`, `:1178-1179`, `:1206-1207`, `:1254-1255`, `:1305-1306`). A refused response closes the person's window instead of asking again (`_run_priority_loop`). A combat kill sets `has_lost` with no `PLAYER_LOSES` (`_check_bankruptcy`), so the commonest end writes no "went bankrupt" line. Monopoly Position's `PLAYER_WINS` has no handler, so the alternate win does not end the game.
- (from FIN-8, to FIN-7 or FIN-9) A person's ability activation has no engine event, so its line is a request line. A bot's pending choice is never answered: Dark Inventory Position's library search for the bot stays in `state.pending_choice` while the person's turns go on (walk seed 1).
- (from FIN-8, to FIN-10) The board and the walk build their offers from `_play_cost`, `_response_cost`, `get_legal_attackers` and `get_legal_blockers`; once FIN-7's `legal_actions` is merged, `modes/finance.py` can send that list.
- (from FIN-8, to FIN-11) The `?` sheet and a Rules button wait for the wiki; each `KeywordTip` already links to `/draft/finance/wiki#glossary-<term>`.

**Minecraft**

- (from MC-5, to MC-7) Yawgmoth's Will replays a card without its target, so its rule lists only actions that take none; Hex Parasite destroys where its text says "deal 2" (`phyrexia.py`, `_destroy_mob`).
- (from MC-5, to MC-8) Ominous Bottle asks for its target even with its trial off; Wardens Warning's "wounded" is in its text and not its rule; thirteen "enemy target" cards print "Deal N." (seven) or a placeholder (six), and Ominous Bottle "Trial: deal 2.", where MC-8 renders "Deal N to a target."
- (from MC-5, to MC-9) `mode_state.targets` is the precursor of the legal-action list: a play's legal targets are `mc.target_choices`, and `target_refusal` is the reason a disabled play carries.
- (from MC-5, to MC-12) `scripts/play/mc_wet_test.py` passes its pilot's target as given, so a pilot that names a target for a card that takes none, or none for one that needs one, is now refused.
- (from MC-5, to MC-15) A "deal N to a target" card now reaches the opponent's mobs, which makes the cheap burn removal too (Sonic Boom, Raid the Bed, Lava Bucket, Dragon Breath); retune against the new bot.
- (from MC-5, no owner named) `prompts/ultra_ai/minecraft.md`'s "Pending choice flow" (no Minecraft card opens a choice now); stale words in `tests/test_minecraft_interceptors.py:95-102` and in `tests/test_minecraft_tricky_trials.py::test_mct_damage_target_uses_preresolved_target_id_without_choice`'s docstring.

**SCP**

- (from SCP-7 and SCP-5, to SCP-8) A sentry inside a legacy Insurgency's own run still trashes the oldest breaker unasked (`scp.py:1010`) until the legacy bot is deleted. The bar runs SCP-7 did not play (hard-insurgency against legacy, 3a hard against random, 3b hard against regular, the regular floor) run on `fe7ccf779`'s rungs; SCP-7's tuning preview: new Insurgency 20/20 and new Foundation 14/20 against random (would fail 3a); Hard Foundation turn p95 3.24 s against 3 s. `ARCHITECTURE.md:101` ("a person's seat answers through a stand-in bot until SCP-5") is false now; SCP-5's report gives the new words. A spectator's SCP payload shows the Foundation's perspective, its hand included (no board draws it).
- (from SCP-7, to SCP-8 and SCP-10) The Foundation's caution: a Site-19 Command Foundation with no burnout cards reaches the turn cap against a rig that can break any wall it builds (58 of 200 turn caps in the bar run).
- (from SCP-5, to SCP-10) Honeypot Cell ("Dressed as a fat Euclid") and the Black Lodge Cell identity carry flavor in their rules text, which now shows on hover.
- (from SCP-5, no wave-5 unit; `src/engine/scp*`) The engine refuses with "Insufficient credits" (`scp_actions.py:151`, `:169`, `:181`) where the board and the terms say Funding and Cells.

## Closing

Written 2026-12-15 by the wave's closer at `71d388fce`, then amended after the verifier ("After the verifier": the closer's verdict is withdrawn, and two test faults the verifier found are fixed). **Verdict: not green on the suite box, so the wave is not merged into `hd-bots`.** Every changed outcome is one a unit's report or this closing explains. Every test that fails in the suite run fails at the base, except time bounds: the fork-cost tests that hold a fork to 15 ms of CPU time at turn 8 (Depths' and Magic's, new this wave, and SCP's two) and HS-7's legal-list test, which must finish in 30 s of wall time. They pass or fail with the speed the machine gives the test's thread, not with the wave's code. On the suite box, at the same load of 5-7, a thread runs at one of two speeds about 1.9 times apart; in the slower one Depths and Magic go over 15 ms, and SCP did in the last run. On this Mac at load 31-34 Depths and Magic go over too. The bounds are the plan's and the briefs', and which machine they are read on is the coordinator's to decide. The ten merge-fault ids are settled: in each, the units' source is right and the test was wrong, and each test now holds what it was written for. Every expectation the units named is applied, after checking it against the unit's report and the card's or rule's text. Four of the verifiers' findings were real defects or missing checks, and all four are fixed: Magic's block solver let a planeswalker die rather than chump for it, Clankers' port learned a scry's kept cards from the caller, Yu-Gi-Oh!'s new refusal reasons had no test, and a committed report held a machine path. The first three now have tests. The ten client-state recordings, the Depths event log and the four corpora are re-recorded. That was done only after every difference was traced to a unit's change by recording with units' source reversed. A unit's report names every difference but one: in the Magic recording, MTG-9 and MTG-20 meet. That one is the card's text at work and is shown below. CATS-7 and FIN-7 stay out. A bar and a plan decision block them, not a defect of their work, and both wait on the coordinator. Suite on the box at `71d388fce`, before the verifier: `252 failed, 19797 passed, 223 skipped, 154 xfailed`. The base is `249 failed, 16693 passed, 216 skipped, 158 xfailed`, and the merged head before this closing was `303 failed, 19717 passed, 224 skipped, 154 xfailed`. The client type-checks, its 753 tests pass, and it builds.

### What was fixed

| Fault | Which side is right, and the fix | What proved it |
|---|---|---|
| The six `test_srv3_move_log.py::test_the_move_that_ends_the_game_is_in_the_last_state[pokemon\|finance\|depths-socket\|no_socket]` (SRV-3 × PKM-6, FIN-8, DEP-9) | The units are right. PKM-6, FIN-8 and DEP-9 write their games' lines from the engine's events, as their briefs ask, so the game-ending move passes no `log` line. The test exists to hold that the move's lines are in the last state. For those three games it now reads the lines the server's log gained from the move. It builds the person's state just before the move and asserts the move passed no line of its own (`cab7122da`) | A probe at the merged head (`f1/probe_endlines.py`) shows the event lines reach the last push, the loop-end state and the after-answer state. Pokémon: "Turn 2: AI Opponent.". Finance: "Flash Crash Bot attacks.", "Flash Crash Bot hit AI Opponent.". Depths: "AI Opponent's turn.", "AI Opponent drew from an empty deck.". All 21 ids of the file pass |
| `test_depths_client_play::test_a_persons_x_reaches_the_turn_manager` and `test_finance_board_fields::test_an_ability_request_reaches_the_engine_with_the_index_sent` failed after the move-log test ran | It was a test fault. `_keep_logs` patched the shared adapter with `monkeypatch.setattr`, whose undo left the original bound method in the instance's `__dict__`, and that hid the class-level spies. It now patches with `monkeypatch.setitem(vars(adapter), ...)`, whose undo deletes the key (`cab7122da`). New: `test_keeping_the_logs_leaves_the_shared_adapter_as_it_was[5 modes]` | The move-log file followed by the two spy tests gives `21 passed`. With the old `setattr` the same run gives `7 failed, 6 passed`: the five new cases and both spy tests |
| `test_yugioh_server_path::test_a_special_summon_request_is_not_part_of_this_game` (SRV-3 × YGO-5) | SRV-3 is right: the type is deleted, and the request model refuses it with a 422 at the route. The test now asserts that refusal. It then sends a request built in process (`model_construct`), which the session refuses since MTG-9 took the type out of `_YGO_ACTION_TYPES`, and asserts that nothing moves and no line is written (`8c5e1c202`) | `tests/test_yugioh_server_path.py`: `48 passed`. The mode's own refusal, "That move is not part of this game." (`modes/ygo.py:210`), can no longer be reached through the session, since every type in `_YGO_ACTION_TYPES` is mapped (Yu-Gi-Oh! track, below) |
| `tests/ai/mtg/test_port.py::test_a_block_combat_refuses_is_refused_with_its_reason_and_changes_nothing` passed → skipped (MTG-9 × MTG-20) | MTG-20's casts move the seeded games, and both units are right. The test skipped the whole test at the first seed whose game reached no block decision. It now passes over such a seed, and it fails instead of skipping when no game of seeds 20-59 reaches a block that combat refuses (`70f42a03e`) | Seeds 21 and 42 reach no block decision. Seed 36 gives the refusal "Nova Hellkite has flying: only a creature with flying or reach can block it", and the test passes (`3 passed` for the refusal tests, 16.9 s) |

### Test expectations the units named, applied

Each was checked against the unit's report and against the card's or rule's text.

| Tests | New expectation, and why | Unit, commit | Checked |
|---|---|---|---|
| `test_cats_server_smoke::test_knock_over_request_is_refused_and_changes_nothing` | The request is built with `PlayerActionRequest.model_construct`, since the model refuses the type and no Cats card knocks over | SRV-3, `5f4ed7f24` | passes |
| `test_mtg_seat_choices::test_combat_declarations_through_action_point_to_the_choice` | Deleted, by the checker's decision (PLAN §4.13). `test_srv3_wire.py::test_a_deleted_request_type_is_refused_by_the_request_model[DECLARE_ATTACKERS\|DECLARE_BLOCKERS]` holds the refusal | SRV-3, MTG-9, `5f4ed7f24` | the file passes, 17 |
| `test_minecraft_tcg::test_create_match_minecraft_bot_random_pool_includes_expansion_starters` | It patches `random.Random.shuffle`, since a bot-against-bot match shuffles its deck keys with its own seeded `Random` | SRV-3, `5f4ed7f24` | passes |
| `test_subs::test_crash_boat_pilot_sac_behavior` | The active player is set before the combat: a Vessel attacks only on its controller's turn | DEP-8, `3417994ba` | 6 runs, each passed. After the verifier it also takes the Pilot from the hand, so a deal that puts it there is checked too (`1432f1205`) |
| `test_depths_turn_server::test_a_type_error_inside_a_bot_reaches_the_turn` | Both seats get `has_lost = False`: the empty libraries had ended the game, and a finished game owes no decision | DEP-8, `3417994ba` | passes |
| `test_depths_turn_server::test_a_refused_move_returns_the_engine_reason_and_logs_nothing` | The person's state is built before counting and before reading, since lines are written from events when a state is built | DEP-9, `3417994ba` | the file passes, 26 with `test_depths_rules.py` |
| `tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes`, renamed after the verifier `::test_an_answer_whose_events_carry_a_card_definition_serializes` (`1ac12de52`) | HS-7's body. Cinder Lance's text, "Deal 3 damage to the highest-Attack enemy minion...", names no choice, so the test opens a choice of its own whose answer adds a Cinder Charge | HS-7, `bcce67db3` | Passes. With the route's `to_jsonable_python` reversed it fails (`1 failed`) |
| `tests/test_pokemon_log.py`, the 14 strict xfails | The marks are removed, since PKM-5's events now write those lines | PKM-6 × PKM-5, `510a30186` | `94 passed` |
| `tests/server/test_action_result.py::test_the_answer_is_the_engines[refused\|taken\|defined-but-empty\|not-reporting]` | With the Pokémon stub no attack line is written in any case. The stub applies no move, and Pokémon's lines come from its events. The rule for a mode that passes lines now has its own test, `test_a_line_passed_with_the_move_is_written_only_when_the_engine_takes_it[4 cases]`, which passes a line to `submit_human_action` on the same stub | PKM-6, `510a30186` | `9 passed` |
| `src/engine/depths.py`'s combat-manager docstring, and `tests/test_depths_rules.py`'s stale comment and import | DEP-8's words: "``game.combat_manager`` is a ``DepthsCombatManager``, the one the turn's combat runs on (``depths_actions``)." | DEP-8, `3417994ba` | `src/engine/depths_turn.py` builds no manager of its own (`_combat` reads `game.combat_manager`) |
| `tests/server/snapshot_recorder.py` | SCP-5's patch: a person's SCP play takes its first offered place, and a rez or discard is answered | SCP-5, `b1c84dd5d` | The SCP recording equals SCP-5's own (below). `ruff --select F` is clean |
| DEP-9's check on the merged head | A Contingency Plan ({X(T/S)}) cast with `x_value: 2` is taken and pays X. With 2T 0S it ends at 1T 1S, logging "Human cast Contingency Plan." and "Human gained 1T 1S from Contingency Plan."; with 0T 3S it ends at 1T 2S; with 1T 0S it is refused, "Needs 2 T or S, you have 1T 0S", and the card stays in hand. The Iron Discipline row is held by `depths.test.tsx` ("draws no detection box for an attacker no detection reaches") and by `tests/test_depths_actions.py::test_the_context_marks_an_undetectable_attacker_and_a_detection_of_it_is_refused` | DEP-9 × DEP-8 | `f1/probe_x_pays.py`; both tests pass |

### Ids the units removed

The integration listed 320 ids as MISSING. Each is covered by the test that replaced it; none was restored.

| Id (MISSING) | Unit | What covers it (passes here) |
|---|---|---|
| `tests/cards/depths/test_depths_card_text.py`'s 302 old ids | DEP-6b | The same checks, renamed when they were extended to every Depths card. A script maps each old id to its new name: all 302 are collected at the head (`dep6b_missing.txt` against `dep6b_collect.txt`, 0 uncovered) |
| `test_minecraft_effects::` 12 ids and `test_minecraft_tricky_trials::test_mct_damage_target_emits_pending_choice_when_target_id_omitted` | MC-5 | The table in MC-5's report. The tests are in `tests/test_minecraft_targets.py` (`23 passed` with the Yu-Gi-Oh! trap test below) |
| `test_scp_server_turns::test_the_foundation_seats_adapter_is_asked_its_rez`, `::test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card` | SCP-5 | `::test_a_bot_run_that_meets_the_persons_layer_asks_the_person_to_rez_it[rez\|decline]`, `::test_a_person_over_the_hand_limit_chooses_each_discard` |
| `tests.ai.scp.test_bot::test_the_insurgencys_seat_raises`, `tests.ai.scp.test_redeal::test_the_insurgencys_seat_is_scp_7s` | SCP-7 | The Insurgency's seat now plays and deals: `test_bot.py::test_the_insurgency_breaks_a_rezzed_barrier_it_can_afford_before_a_lockable_anomaly`, `::test_the_insurgency_lets_a_sensor_fire_against_a_deck_with_no_interrogation`, `::test_one_view_gets_one_action_from_one_seed`, `test_redeal.py::test_no_insurgency_world_keeps_a_face_down_card_the_library_order_or_the_rng`, `::test_every_face_down_card_keeps_its_place_kind_and_public_state` |
| `tests.ai.yugioh.test_puzzles::test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]` | YGO-5 | Bottomless Trap Hole at a face-down monster is refused before it resolves: `tests/test_yugioh_server_path.py::test_bottomless_trap_hole_at_a_face_down_monster_is_refused` |

### The verifiers' findings

| Finding (unit, severity) | What became of it | Proof |
|---|---|---|
| MTG-10, should-fix: Magic's block solver lets a planeswalker die rather than chump for it, because the chump rule counted only the attackers on the player | It was a real defect. A chump is now tried on an attacker at a planeswalker when the attackers at it could deal its loyalty or more. The brute-force reference in the test follows the same rule (`a70627943`) | New `test_a_chump_saves_a_planeswalker_the_attack_would_kill_out_of_lethal_range`: a 5/5 at a 5-loyalty planeswalker, the defender at 20 with a 1/1. The 1/1 chumps, and a 4/4 gets no chump. With `combat.py` reversed it fails (`1 failed, 368 passed`). `tests/ai/mtg`: `1433 passed, 2 xfailed`. The verifier's fuzz against the reference, 1,500 positions plain and 1,500 with the bound forced: `mismatches 0` both times |
| CLK-B1, should-fix: `PORT.apply` learns a scry's kept cards from the caller's `Action.targets`, which the core never checks | It was a real defect. The kept cards are now read from the core's own action with that id (`9f9a20d98`) | New `tests/ai/clankers/test_port.py::test_the_kept_cards_are_the_cores_whatever_targets_the_caller_sends`: a keep sent by id alone still knows its three cards, and a scrap-all with forged targets learns nothing. With the fix reversed it fails (`assert [] == ['o124', 'o125', 'o126']`). `tests/ai/clankers`: `193 passed, 7 skipped, 2 xfailed` |
| YGO-5, should-fix: about 20 new refusal reasons had no test | A check was missing. `test_each_refused_move_names_its_reason_and_does_nothing[17 cases]` and `test_each_refused_attack_names_its_reason` assert each reason through `_execute_action` and the combat manager (`71d388fce`) | `tests/test_yugioh_server_path.py`: `66 passed` |
| CLK-5, should-fix: a machine path in the committed report | Replaced with `<scratch>/hd/w5/CLK-5` (`0bc4b8dd1`) | Searching the lines the wave adds, this report aside, for the scratch folder's prefix and the home folder finds nothing. The one other hit for the user's handle is an SCP deck id that predates the wave |
| HS-7, should-fix: 52 more Hearthstone test files depend on the legacy bot, which HS-13 deletes | Not a defect a player meets, and not a mechanical change. 68 test files import `hearthstone_adapter` (16 at the base), and 51 share the codemod's `_named`/`_power_target`, which ask the legacy bot for targets. In a scratch copy, those helpers changed to the first legal target and option 0 give `66 failed, 1838 passed` of the 51 files' 1,904 tests, where the head gives `1904 passed`. Each failing test needs its own target named. That is for HS-13 when it deletes the adapter; PLAN §4.7's HS-13 row counts three test files | `hs7probe/scratch_run.txt`, `hs7probe/head_run.txt` |
| DEP-9, should-fix: the person who concedes never sees "You conceded" | Not changed here. All six views with a Concede (Depths, Finance, Magic, Hearthstone, Pokémon, Yu-Gi-Oh!) leave for the Draft page once it is answered, after the layout's "Leave the match?". The cause text is reachable only from another view. It is a design call, left with DEP-11, which owns the double ask | `git grep -n "await matchAPI.concede" frontend/src/pages`: each is followed by `navigate(DRAFT)` |
| SCP-7, should-fix: step 7 not done (the Foundation stays cautious: 58 of 200 bar games at the 66-turn cap) | Not done here. It is a measured tuning step with SCP-7's unplayed bar runs, which PLAN §4.13 gives to SCP-8 | — |
| CATS-7 and FIN-7, blocks | Next section | — |

### The units left out

Neither is merged. In each, what blocks is a bar or a decision the plan has not made, not a defect of the work. The verifiers' round-3 reports (`hd/w5/CATS-7/verify-r3.md`, `hd/w5/FIN-7/verify-r3.md`) reran every other proof green.

- **CATS-7** (`dc722263b`), the Cats Hard bot and the refill on the server's path.
  - Criterion 3a on run seed 1 is not met: `ladder.py run --game cats --a hard --b random --pairs 200` gives 0.945 [0.9225, 0.965], 378 won and 22 lost. The flat bar is 0.95.
  - The hidden-card search (`ceil_seed1.py 30 200 1`) scores 0.976 (390, 9, 1) on the same 400 game seeds, so Hard is 0.031 behind, where §5's Cats reading allows 0.02.
  - On seed 1 the other criteria pass: legacy 0.834 [0.801, 0.865]; Regular 0.564 [0.540, 0.589] against 3b's 0.55; time p95 43.0-48.9 ms in the proof runs. The verifier read 81-90 ms at load 10-15, and 38-41 ms at load about 10.
  - Pooled over 1,700 pairs on 31 run seeds, the search leads Hard by +0.0113 [+0.0031, +0.0194], with Hard at 0.9566. On the 20 held-out seeds (111-130) alone the lead is +0.0103 [-0.0003, +0.0208]. A 200-pair resample shows a gap of 0.031 or more about 4% of the time.
  - The choices as I see them: (a) accept CATS-7 on the pooled numbers, as CATS-6 was accepted, then merge, re-walk the Cats corpus and re-record `cats`, which its refill changes; (b) measure seed 1's bar over more pairs, or define Cats' bar run as pooled over seeds; (c) keep it out until a stronger Hard exists. None was found: no design beat Hard on the tuning seeds. The time margin is a separate choice: `HARD.steps=540` was measured, at 0.580 against Regular.
- **FIN-7** (`b54940fd2`), Finance's forward model, activated abilities, RNG, registry and the choices a person is owed.
  - The brief's step 6.2 and proof 4 need `assert_fork_is_cheap` at turn 8, and it fails. On the Mac at load about 14, measured as fork ms, deep-copy ms and fork CPU ms: turn 4 (8.46, 6.28, 8.46); turn 8 (9.08, 7.03, 9.05); turn 12 (8.83, 7.43, 8.83). On the suite box the fork took 17.97 ms of CPU against the 15 ms bound.
  - The test holds this as a strict xfail, which the brief does not allow, and no waiver is recorded.
  - The cause is outside the unit's files. With every function in its files made free, the FINM pairing still forks slower than a deep copy (7.48 against 6.81 ms). DEP-8 merged with only the 15 ms CPU clause, since its fork is also 1.15-1.25 times a deep copy.
  - The choices: (a) record a waiver in PLAN §4.13 under §1.3 and merge, so the xfail stays until FIN-9's Finance fork or a core pickler that shares card closures (measured at about half a deep copy) deletes it; (b) have a core unit change the pickler first; (c) carry FIN-7 into wave 6.
  - Until it merges, FIN-8's breaks for FIN-7 stay open (`action_log_handler`, the refused response, the bankruptcy and Monopoly Position wins), and Finance has no `legal_actions`.

### The recordings

**Method.** I recorded every mode and the Depths event log at the head (`rec/head`), with SCP-5's recorder patch applied. Then I recorded scratch copies of the head (`git archive`) with named changes reversed (`cf.sh`). Each change was a unit's diff from the base of `src`, the recorder and the Depths-log test, or this closing's own.

1. With all eleven named units (SRV-3, MTG-9, PKM-5, PKM-6, YGO-5, MC-5, FIN-8, DEP-8, DEP-9, CATS-8, SCP-5) and this closing reversed, all eleven recordings equal their fixtures exactly (`cf/ALL`). So no difference comes from an unnamed unit (HS-7, MTG-20, MTG-10, CLK-5, CLK-B1, SCP-7, DEP-6b) on its own.
2. With only SRV-3 kept, each of the ten modes equals SRV-3's own head recording (`cf/onlySRV3`).
3. With only SRV-3 reversed, each mode was compared with the other named unit's own recording (`cf/noSRV3`).
4. Pokémon and Depths were also recorded one unit at a time (`cf/onlyPKM5`, `onlyPKM6`, `onlyDEP8`, `onlyDEP9`). Each equals that unit's own head recording.
5. What SRV-3 adds on top of the others was diffed path by path (`rec/diffs/*.noSRV3_to_head.txt`, `pathgroups.py`).

Each mode was written with `--write` (`1658ec410`), and each written fixture equals the checked scratch recording. `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` give `17 passed`.

| Mode | Snapshots | Each change, and the unit that names it |
|---|---|---|
| mtg | 160 → 160 | MTG-9's share: the mulligan choice the recorder answers Keep, and no legal action while a choice is open. SRV-3 adds only its two keys; its Winternight point is not reached on this game's path. **Not named by a report:** from point 75 the bot's turn-8 draw is Swamp where MTG-9's own recording draws Multiversal Passage. Reversing only MTG-20's `library_search.py` (with SRV-3) gives MTG-9's recording exactly. Both players cast Insatiable Avarice in this game. Avarice's text is "Search your library for a card, then shuffle and put that card on top." With MTG-20's fix the card found stays on top through the shuffle; MTG-9's own recording was made with the old order. The card's text decides it, and `test_mtg_end_to_end_w5.py::test_a_library_search_to_the_top_with_a_shuffle_leaves_the_card_found_on_top` holds the rule |
| hearthstone | 56 → 56 | SRV-3 only, equal to its own recording: the two keys, and the number of a damage or life line in its text only (`amount` null) |
| pokemon | 116 → 100 | PKM-5 with PKM-6, equal to PKM-6's merged recording (`pokemon.merged.json`). PKM-5 alone equals PKM-5's recording: knocked-out cards carry no counters, Ember from snapshot 8, Judge from 14. PKM-6 alone equals PKM-6's: lines from events for both seats. SRV-3 adds only its two keys |
| yugioh | 36 → 36 | YGO-5, equal to its own recording. SRV-3 adds its two keys and the game-ending move's line, "Human ended their turn.", in the four end snapshots (SRV-3 step 4; YGO-5's verifier, note N2) |
| minecraft | 134 → 134 | MC-5, equal to its own recording: `mode_state.targets`. SRV-3 adds its two keys and the game-ending move's line, "Human acted.", which SRV-3's own recording has |
| finance | 196 → 196 | FIN-8, equal to its own recording: log from events, new `mode_state` fields. SRV-3 adds only its two keys |
| depths | 180 → 202 | SRV-3's game, equal to its own recording: the Depths person's non-Vessel plays, parting at point 24. On SRV-3's recording, every other differing path is DEP-9's (both seats' lines, `band_costs`, `depths_end`, sorted keywords, graveyard costs) or DEP-8's `detectable`; `pathgroups.py` finds 0 other paths. DEP-8 alone and DEP-9 alone each equal their own recordings |
| cats | 28 → 28 | CATS-8, equal to its own recording: scores, trinkets, marks, claim, effects, attaches. SRV-3 adds only its two keys |
| clankers | 50 → 50 | SRV-3 only, equal to its own recording: the two keys |
| scp | 32 → 32 | SCP-5 with its recorder patch, equal to its own recording. SRV-3 adds only its two keys |
| Depths event log | 711 events, 32 turns, `#7` → 660, 30, `#7` | DEP-8, equal to its own `events.head`: `setup_game`'s second shuffle removed. DEP-9 alone records the old fixture |

**The corpora.** I walked each corpus to scratch at the head: Cats seeds 0 and 1, SCP 61, 4, 45 and 5, Depths 20, 35 and 40, Finance 0 and 12. Each of the 11 files is byte for byte the integration's checked walk (`walk/`). The integration showed every difference in those walks named: SRV-3's two keys; DEP-8's `detectable` (Depths 35); DEP-8's tie by board order, which moves Depths 40 at turn 12, as a merge of DEP-8 and DEP-9 alone shows; and SCP-5's walk with the two keys dropped (SCP). They are committed (`df237446a`), and `tests/play` gives `66 passed`.

### The Magic end-to-end checks (PLAN §4.11)

MTG-20 ran all three, and its census entries are gone (`KNOWN_GAPS` is empty). On the merged head, `tests/test_mtg_end_to_end_w5.py` gives `6 passed`:

- An auto-paid and a hand-tapped Llanowar Elves with Badgermole Cub in play add the extra {G}.
- Damage while Sunspine Lynx is on the battlefield gets past Anti-Venom's prevention (3 damage, no counter), and without the Lynx it becomes three +1/+1 counters.
- A person casts Three Steps Ahead with the mode ids ChoiceModal sends (`["0", "2"]`): the counter's target is asked next, the Shock is countered, and two cards are drawn and one discarded. `ChoiceModal.spree.test.tsx` passes in the client run.

`tests/test_mtg_deck_census.py` passes as well (`30 passed` with the end-to-end file).

### After the verifier

The verifier ran the suite on the box at `ede247117`: `251 failed, 19798 passed, 223 skipped, 154 xfailed`. Its outcomes equal the closer's except the fork-cost tests, a different subset of which fails in each run. It checked ten changed expectations against the cards' and rules' text, traced every class of re-recorded difference to a report, rebuilt MTG-9's recording with only `library_search.py` reversed, reversed MTG-10's fix (its test fails), replayed seeded Depths, SCP and Magic games under two hash seeds to the same bytes, played Cats, SCP, Depths and Finance on its own server with no refusal or error, and played the Cats and SCP boards in a browser with no console error. It found the plan and the bar code unchanged. Its verdict: the closing does not hold. It returned three findings.

| Finding | Worst | What became of it | Proof |
|---|---|---|---|
| The fork-cost tests fail on the box even alone at low load, so the closing's explanation (other jobs at load 12-18) is wrong and the box's verdict changes from run to run. `tests/ai/depths/test_fork.py::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` (DEP-8) and `tests/ai/mtg/test_fork.py::test_a_fork_of_the_core_fixture_at_turn_8_costs_at_most_15_ms_of_cpu` (MTG-9) failed 5 of 7 alone at load 5.4-5.7; SCP's turn-8 test failed in its suite run | 2 | Reproduced, and not fixed: it is not a defect of the wave's code, and the two ways to remove it are the coordinator's. The box is an Intel i7-7700 (4 cores, 8 threads); other jobs (`node`, nice 19) keep about 5 threads busy. The same test thread runs at one of two speeds about 1.9 times apart, at the same load, even inside one process, and a deep copy timed beside the fork slows with it. CPU time leaves out time-slicing, but not a busy sibling thread on the same core. The base's SCP code shows the same two speeds as the head's, so no wave-5 change slowed a fork. On this Mac at load 31-34 Depths and Magic fail too. PLAN line 114 places the bound "on the reference machine", which no decision names. A cheaper fork is the coordinator's to assign (§4.13: "The fork pickler's cost: Not in wave 5"). Neither the bound nor its reading is changed here | Box, at the head, three runs in a row at load 5.3-5.5 (`mend/box_head_forks1.txt`): run 1 Depths 22.21 ms (deep copy 19.05), Magic 19.26, SCP 13.74, `2 failed, 5 passed`; runs 2 and 3 Depths 12.67 and 12.73 ms (deep copy 10.3), Magic 11.09 and 10.83, SCP 7.6, `7 passed`. Inside one run SCP's test read 7.48 ms at turn 4 and 13.42 ms at turn 8. Base and head, interleaved four times (`mend/box_scp_base_head.txt`): both read 6.4-7.9 ms or 11.6-13.9 ms, with deep copies of 10.3-11.7 or 19.2-21.6 ms. This Mac at load 31-34 (nice 10): Depths 27.94 ms, Magic 26.78 ms, `2 failed` |
| `test_subs::test_crash_boat_pilot_sac_behavior` returns before checking when the unseeded deal puts Crash-Boat Pilot in the hand, since it searches only the library | 1 | Fixed (`1432f1205`). The test takes the Pilot from the hand or the library and fails if the carrier deck holds none | With the Pilot in the hand after the deal (`mend/cbp_hand_probe.py`), the new test runs the combat once and the old one returns without running it. Eight plain runs: `2 passed` each, with the route test |
| `test_choice_route::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes` no longer says what it tests: its body opens a choice of its own, casts no Cinder Lance and kills no minion | 1 | Fixed (`1ac12de52`): renamed `test_an_answer_whose_events_carry_a_card_definition_serializes`. The body is HS-7's, and the verifier found its expectation right | Passes in the suite run below |

**A fourth time bound, found in the suite run after the fixes.** `tests/hearthstone/test_hs7_legal.py::test_the_legal_list_lists_exactly_the_moves_the_rule_takes` (HS-7) asserts that it finishes in under 30 s of wall time, as HS-7's brief asks. On the box it took 15.9 s in HS-7's run, 16.4 s in the integration's, 26.8 s in the closer's, 27.5 s in the verifier's and 30.84 s in this one. Run alone on the box at load 8-11, the integration's head and this head both take 27.6-29.4 s and do the same work (71 decision points, 846 actions listed, 10,745 combinations); no Hearthstone source changed after the integration's head. So it is the same kind of fault as the fork tests: a time bound that the box's load decides (`mend/box_hs7_legal.txt`). It is not changed here.

**Not merged.** The suite at the head below fails four tests that pass at the base, and each is a time bound: three fork-cost tests and HS-7's 30 s. In the three suite runs of this closing a different subset of them failed each time, on the same code. The step that merges `hd-w5-all` into `hd-bots` asks for a suite with no failure the base lacks, so `hd-bots` is untouched at `876b24019`. A decision on how the suite's time bounds are read on the box is what stands in the way (below, "Waits on the coordinator").

### Final numbers

- **After the verifier**, at `1ac12de52`, on the box, with the same command (label `w5mend`): `253 failed, 19796 passed, 223 skipped, 154 xfailed, 50 warnings in 2532.91s`, with the box at load 6-9. `suite_diff.py` against the base: `17316 base ids, 20426 after, 3760 differences`: 3,423 NEW passed, 7 NEW skipped (CLK-B1's), 4 CHANGED skipped → passed, 322 MISSING (the 321 below and the renamed route test's old id), and four failures the base lacks, all time bounds: `tests.ai.depths.test_fork::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` (NEW, 22.48 ms against 15; deep copy 19.54 ms), `tests.ai.scp.test_fork::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` (passed → failure, 18.76 ms; deep copy 21.52 ms), `tests.test_scp_actions::test_fork_is_independent_and_cheap` (passed → failure, 18.46 ms; deep copy 20.90 ms) and `tests.hearthstone.test_hs7_legal::test_the_legal_list_lists_exactly_the_moves_the_rule_takes` (NEW, 30.84 s against 30). Magic's fork test passed in this run. 249 + 4 = 253 failures. The 17 direct-run files exit as at the base. Against the verifier's run at `ede247117`, 4 differences: the SCP test and HS-7's test passed there, and the renamed id. Client at `1ac12de52`, the same way as below: `npx tsc --noEmit` exit 0, no output; vitest `76 passed (76)` files, `753 passed (753)` tests (1,381 s with this Mac at load 33); `tsc && vite build` exit 0, `built in 50.27s`; `hd-bots`' `.vite` kept its mtimes; `import src.server.main` exit 0.

- **Python suite**, on the box at `71d388fce`, run with `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <checkout> <scratch>/hd/w5/_close/suite close`: `252 failed, 19797 passed, 223 skipped, 154 xfailed, 50 warnings in 2419.46s`. Other jobs held the box at load 14-19 during the run. The base gives `249 failed, 16693 passed, 216 skipped, 158 xfailed`, and the merged head before this closing gave `303 failed, 19717 passed, 224 skipped, 154 xfailed`. The 17 direct-run files exit as at the base (`diff base_direct.txt close_direct.txt` prints nothing).
- **Against the base** (`suite_sum.py`, which reads the files as `suite_diff.py` does; `suite/sum.txt`): `17316 base ids, 20426 after, 3757 differences`.
  - 3,422 NEW, passed: every unit's added tests, the integration's 31 merge-fault and named ids, and this closing's 29.
  - 7 NEW, skipped: CLK-B1's `main` positions, which skip by design.
  - 4 CHANGED skipped → passed: HS-7's three xfails, MTG-20's one.
  - 321 MISSING: the 320 in "Ids the units removed" and `test_mtg_seat_choices::test_combat_declarations_through_action_point_to_the_choice`, deleted by decision.
  - The three fork-cost tests, all CPU-time bounds: `tests/ai/depths/test_fork.py::test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` (NEW, failure: 22.8 ms against 15), `tests/ai/mtg/test_fork.py::test_a_fork_of_the_core_fixture_at_turn_8_costs_at_most_15_ms_of_cpu` (NEW, failure: 20.5 ms) and `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` (CHANGED passed → failure).
  - That gives 249 + 3 = 252 failures, and 16693 − 1 + 4 − 321 + 3422 = 19797 passed.
- **The three fork tests.**
  - Rerun alone on the box right after the suite, at load 11-18, with another project's node processes using about six cores: Depths 25.3 ms and MTG 20.4 ms fail, and SCP passes.
  - The integration's head (`300b5be69`), run on the box at the same time: Depths 20.9 ms fails, so the code of this closing is not the cause. A deep copy was also about three times slower there than on this Mac (19-21 ms against 6-7 ms).
  - Rerun alone on the box at 07:17, load 7.3: `3 passed` (Depths 13.26 ms, MTG 10.58 ms, SCP 13.49 ms at turn 8).
  - On this Mac at load 20, twice: `3 passed` (Depths 7.97 and 6.72 ms, MTG 6.31 and 6.20 ms, SCP 4.91 and 4.69 ms).
  - None of the three changed in this closing, and none read the files it changed.
- **Against the merged head before this closing** (`20398 ids → 20426`, 87 differences):
  - 53 failure → passed: the 23 ids the units named as flipped that are still collected, and the 30 merge-fault and named NEW failures.
  - 1 skipped → passed: MTG-9's block refusal test.
  - 1 MISSING: the deleted Magic declarations test.
  - 29 NEW, passed: this closing's tests. They are `test_srv3_move_log` 5, `test_action_result` 4, `test_yugioh_server_path` 18, `test_combat_model` 1 and Clankers' `test_port` 1.
  - The 3 fork tests, passed → failure under load, above.
- **Client**, from `frontend/` at `71d388fce`, with a scratch `cacheDir` (configs that import the real ones, as `ci_quick.sh` writes them) and the build into a scratch `--outDir`: `npx tsc --noEmit` exit 0, no output; `npx vitest run --minWorkers=1 --maxWorkers=2`: `Test Files 76 passed (76)`, `Tests 753 passed (753)`; `tsc && vite build` exit 0, `built in 1.58s`. `hd-bots/frontend/node_modules/.vite` kept its mtimes.
- `python3 -c "import src.server.main"`: exit 0, nothing on stderr.

### Still open for wave 6

The integration's intake ("Breaks for others") stands as filed, except what this closing settled: the ten merge faults, every named test change, the recorder patch, the recordings and corpora, DEP-9's X check, and the four findings fixed above. From this closing:

- **HS-13:** 68 test files import `hearthstone_adapter`, and 51 ask it for targets through the codemod's helpers. Switching those helpers to the first legal target fails 66 of their 1,904 tests, so each needs its target named when the adapter goes.
- **Yu-Gi-Oh! track (YGO-6/7):** `modes/ygo.py:210`'s "That move is not part of this game." cannot be reached through the session now; it can go, or the session's routing can.
- **DEP-11:** whether a person who concedes sees the end screen ("You conceded"); today all six views with a Concede leave for the Draft page.
- **SCP-8:** SCP-7's step 7 (the Foundation's caution, 58 of 200 bar games at the turn cap) with its unplayed bar runs.
- **MTG-11:** MTG-10's `best_attack` time with 8 attackers and a planeswalker, p95 6.0 s and max 43.9 s on the verifier's rerun, against §1.4's 1 s.
- **Minecraft track, at the base already:** a person's block writes the line "Human acted." (`modes/mc.py:122`'s fallback; it is the recording's last line).
- Every open item from the units' records and this closing that PLAN's waves 6 and later do not name, one line each with its finder, is in the run's scratch file `hd/w5/wave-5-open-items.md`, for the wave-6 plan.

### Waits on the coordinator

- **First, what keeps the wave out of `hd-bots`: how the suite's time bounds are read on the suite box.** The fork tests assert PLAN §5's 15 ms of CPU at turn 8, which PLAN line 114 places "on the reference machine", and HS-7's legal-list test asserts its brief's 30 s of wall time. The box (an i7-7700, other jobs holding about 5 of its 8 threads) gives a test thread one of two speeds about 1.9 times apart: Depths reads 12.7 or 22.2-22.5 ms, Magic 10.8-11.1 or 19.3 ms, SCP 6.4-7.9 or 11.6-18.8 ms, and HS-7's test 15.9-16.4 s at low load or 26.8-30.8 s at load 6-11. The code is the same at the base (SCP) and at the integration's head (HS-7). The choices: name the reference machine and run the time bounds there; set each bound from a deep copy or a calibration measured in the same run; run the suite only when the box is otherwise idle; or make forks cheaper (the pickler, next item), which would put the forks under 15 ms in both speeds only if it roughly halves them.
- The fork pickler's cost, which §4.13 left for the coordinator to assign: on this Mac a Depths fork at turn 8 is 180 KB, two thirds of it `dumps`, with 346 functions (189 code objects, 170 closures) and 477 cells. Cloudpickle pickles each closure's code and referenced globals by value on every fork. FIN-7 measured that, with every card function free, the Finance forks cost about half a deep copy.
- CATS-7's criterion 3a and FIN-7's fork bound, with the numbers and choices above.
- The rule for `assert_fork_is_cheap`'s first clause (no slower than a deep copy): DEP-8 merged asserting only the 15 ms CPU clause, while FIN-7 fails both clauses.
- PLAN §4.7's HS-13 row (three test files; 68 now import the adapter).
- At the base already: about 20 committed files under `docs/draft-door/` (the `*.play.md` notes, `games/*.md`, `ai-core.md`, `dead-code.md`) hold this machine's scratch path with the user name, in a public repository (`git grep -l` of the scratch folder's prefix over `docs`). Fixed in the landing (`LANDING.md`, "The docs").
- The `units.json` record handed to this seat was cut off in the middle of DEP-9's record. It is written as given, so it is not valid JSON and lacks YGO-5, MTG-10, CLK-B1, DEP-6b and MC-5. This closing read those units' findings from their verifiers' reports.
- The integration's "Coordinator and plan" list stands (the fork pickler's cost, the planner's strategy fusion, SCP's bar for the Insurgency against legacy hard, the kit items, the server's shared-file items).

How this was checked: no stash, reset, clean or rebase ran. Source was reversed in this worktree only for single test runs (the move-log spy, the route fix, the Clankers port and the Magic solver), each restored with `git apply` from a saved diff and checked with `git diff --stat`. The counterfactual recordings and the Hearthstone helper probe ran in scratch copies of the head. No server was started. The scripts (`cf.sh`, `rec_all.sh`, `cmpfix.py`, `recdiff.py`, `pathgroups.py`, the probes in `f1/`), the recordings, the walks, the client logs and the suite files are in the scratch folder `hd/w5/_close/`, outside the repository, with `notes.md`. The runs after the verifier (the fork and HS-7 timings on the box in their own worktrees there, the Crash-Boat Pilot probe, the fork profile, the client logs and the suite files) are in `hd/w5/_close/mend/`. No source file changed after the verifier; `hd-bots` was not touched.
