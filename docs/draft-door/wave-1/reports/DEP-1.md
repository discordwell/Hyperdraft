# DEP-1 report: Depths bot imports, fallbacks and the Hard tier

Branch `hd-w1/DEP-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## What a player or caller sees now

- **A Hard bot plays cards.** `difficulty="hard"` runs the medium policy. The line in `DepthsAIAdapter.__init__` says so: "Hard has no policy of its own until DEP-10's bot: it plays medium." At the base, Hard against a human seat deployed nothing. Its lookahead ran `copy.deepcopy(state)`, the state reaches the `GameSession` and its pending action future, and the copy raised `TypeError: cannot pickle '_asyncio.Future' object`. Hard then answered Done to every action. In bot-vs-bot or engine-only games the copy works and Hard did play. The break was on the human-vs-Hard path, the path `depths.play.md` break 3 hit.
- **The bot uses the engine's types.** It imports `DepthBand`, `get_flagship`, `is_vessel` and `depth_difference` from `depths.py`, and `AttackerSpec`, `BlockerSpec`, `legal_targets_for`, `detection_cost` and `is_detected` from `depths_combat.py`. Before, its import of `depths.py` asked for `cap_for_turn`, a name that module lacks. That failure put the bot on a private `DepthBand`. The private enum caused one bug in play. When the opponent had a Mine on SURFACE, a medium bot asked to surface its own Vessels that were already at SURFACE: `band != DepthBand.SURFACE` was always true when the two enums were compared. The engine refused, and the bot asked again until its 30-action cap. This happened every turn, so the bot never got to diving, abilities or Actions. The seeded minefield game in the tests had 381 refusals at the base and has none now.
- **Medium play in SUBS games is unchanged.** One seeded medium-vs-medium game's event log, with ids renumbered, equals the log recorded at the base.
- **Callers.** `depths_turn` imports `depths`, `DepthsCombatManager` and `get_mode_adapter` at the top of the file. `run_turn`'s returned list no longer holds the `AttackerSpec` and `BlockerSpec` objects that `_invoke_combat` added to it. No Depths caller reads that list; the search is under Proofs.

## Commits

1. `abf83f721` test(depths): record one seeded medium-vs-medium game's event log at the wave-1 base
2. `b8d9cc873` fix(depths-ai): the bot imports the engine's types; Hard plays the medium policy
3. `542f96920` refactor(depths-turn): import depths and depths_combat directly; drop the peer-agent probes
4. this report

## Files changed (added, removed)

| File | + | - | Lines base → head |
|---|---|---|---|
| `src/ai/depths_adapter.py` | 43 | 536 | 2132 → 1639 |
| `src/engine/depths_combat.py` | 21 | 158 | 1071 → 934 |
| `src/engine/depths_turn.py` | 65 | 459 | 1425 → 1031 |
| `tests/test_depths_bot_imports.py` | 212 | 0 | new |
| `tests/test_depths_event_log_unchanged.py` | 248 | 0 | new |
| `tests/fixtures/depths/medium_game_event_log.json.gz` | binary (2,384 B) | | new |
| `docs/draft-door/wave-1/reports/DEP-1.md` | this file | | new |

Markers left (`grep -c "Agent \|in flight\|_HAS_"`): `depths_turn.py` 0 (base 31), `depths_combat.py` 0 (base 13).

## What was deleted

- `depths_adapter.py`: both try/except import blocks and their fallback copies (`DepthBand`, `cap_for_turn`, `is_vessel`, `get_flagship`, `vessels_at_depth`, `depth_difference`, `AttackerSpec`, `BlockerSpec`, `legal_targets_for`, `detection_cost`, `is_detected`), with `_HAS_DEPTHS_MODULE` and `_HAS_COMBAT_MODULE`. Also the state-first wrapper functions; the call sites now use the engine's argument order. The Hard tier is deleted: `_hard_maneuver`, `_hard_attackers`, `_hard_detections`, `_hard_interceptors`, `_simulate_action`, `_score_state`, the `HARD_*` constants and `import copy`.
- `depths_combat.py`: the guarded import of `depths.py` and its fallbacks (`_USING_DEPTHS_FALLBACK`); `_vessel_charges`, which had no caller; the `depths_charges` dict path and the "unwired, spend for free" path of `_spend_charges`; and `_optional_event_type`. `DEPTHS_DETECT` and `DEPTHS_DETECTION_FAIL` exist, so the code now uses them directly.
- `depths_turn.py`:
  - Deleted: `_import_depths_module`, `_import_combat_module` and `_resolve_event_type`; `_opening_hand_size` and `_DEFAULT_OPENING_HAND`, which had no caller; and `_DEFAULT_HAND_LIMIT`.
  - Replaced by the real thing: `_hand_limit` by `depths.HAND_SIZE_LIMIT`; `_cap_for_turn` by `DepthsChargeSystem.cap_for_turn`; `_adapter_class` by `get_mode_adapter("depths")`; `_is_vessel` by `depths.is_vessel`; and `_vessel_hull` by `characteristics.toughness`.
  - Combat calls: `_get_combat_mgr`, which tried three constructor signatures, is gone; the manager is built once in `__init__`. `_invoke_combat` (TypeError retries, an awaitable branch and a triple unpacker) is replaced by direct calls. The reset loop over three method names is replaced by `reset()`.
  - Loss check: the inline `_flagship_sunk` and `_scuttle_loss` copies of `check_loss`, and the `depths_flagship_id` attribute they read, are gone. A loss comes only from `check_loss`, as it already did in play: `reason` was `"depths_loss"` in every game.
  - `execute_action` calls the handler directly. Each `depths` handler returns `(ok, message, events)` on every path.
  - The MTG no-op phase overrides are gone, because `run_turn` is overridden.

## Proofs

1. **New tests at head.** Command: `python3 -m pytest -p no:cacheprovider -v tests/test_depths_bot_imports.py`
   ```
   test_bot_uses_the_engine_types PASSED
   test_medium_lay_mine_meant_for_mid_lands_at_mid PASSED
   test_medium_does_not_surface_a_vessel_already_at_surface PASSED
   test_seeded_minefield_game_makes_no_refused_surface_move PASSED
   test_hard_bot_deploys_vessels_against_a_human PASSED
   5 passed in 2.47s
   ```
2. **The same tests against the base code.** Command, run from the base checkout: `PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider -c <hd-bots>/pytest.ini -v <DEP-1>/tests/test_depths_bot_imports.py <DEP-1>/tests/test_depths_event_log_unchanged.py`. The `-c` flag is needed because without it `pytest.ini`'s `pythonpath = .` puts the head first.
   ```
   ::test_bot_uses_the_engine_types FAILED
   ::test_medium_lay_mine_meant_for_mid_lands_at_mid PASSED
   ::test_medium_does_not_surface_a_vessel_already_at_surface FAILED
   ::test_seeded_minefield_game_makes_no_refused_surface_move FAILED
   ::test_hard_bot_deploys_vessels_against_a_human FAILED
   ::test_seeded_medium_game_event_log_matches_base_fixture PASSED
   E  AssertionError: assert <enum 'DepthBand'> is <enum 'DepthBand'>
   E  AssertionError: the bot asked to surface a Vessel already at SURFACE: SurfaceVessel(vessel_id='9398dd13')
   E  AssertionError: 381 refused surface moves, first: DEPTHS_SURFACE_VESSEL: Already at SURFACE
   E  AssertionError: the Hard bot deployed no Vessel in four turns
   4 failed, 2 passed in 3.42s
   ```
   - The Hard test runs on the real path: `create_match(human_vs_bot, depths, ai_difficulty="hard")`, `GameSession.start_game`, the Depths server mode's `setup_game`, then `run_until_human_input`. A scripted human sends `DEPTHS_END_TURN` through `session.handle_action`.
   - The mine test passes at the base too; see Not done.
3. **The event log is unchanged.** Command: `python3 -m pytest -q tests/test_depths_event_log_unchanged.py` passes at head and at the base (proof 2).
   - The test runs a SUBS_wolfpack vs SUBS_silent_hunter game in a child interpreter: seed 20261212, `PYTHONHASHSEED=0`, `random.seed`, `state.rng_seed`, and `uuid4` drawn from a seeded RNG. The game lasts 23 turns and logs 515 events. Ids are renumbered by the PLAN 2.1 rule; `renumber` is the same as SRV-1's.
   - Two recordings were byte-identical (`cmp` gave `IDENTICAL`).
   - Mutation check, so the test is known to catch a change: in a scratch copy of `src`, with `MEDIUM_MIN_ATTACK_DAMAGE` set from 2 to 3, the recording gave `events 977 vs fixture 515 ; first differing event 122 ; turns 44 vs 23`.
4. **All Depths tests.** Command: `python3 -m pytest -p no:cacheprovider -q tests/test_depths*.py` gives `34 passed in 9.20s`. With `tests/test_subs.py`: `48 passed`.
5. **suite_diff.** Command: `run_suite.py <DEP-1> <scratch>/hd/w1/DEP-1 after` at `542f96920`, then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`.
   ```
   NEW      tests.test_depths_bot_imports::test_bot_uses_the_engine_types: passed
   NEW      tests.test_depths_bot_imports::test_hard_bot_deploys_vessels_against_a_human: passed
   NEW      tests.test_depths_bot_imports::test_medium_does_not_surface_a_vessel_already_at_surface: passed
   NEW      tests.test_depths_bot_imports::test_medium_lay_mine_meant_for_mid_lands_at_mid: passed
   NEW      tests.test_depths_bot_imports::test_seeded_minefield_game_makes_no_refused_surface_move: passed
   NEW      tests.test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture: passed
   DIRECT   tests/test_stress_standard_random.py: exit 1 -> 124
   12418 base ids, 12424 after, 7 differences
   ```
   The pytest run gave `253 failed, 12147 passed, 24 skipped`, and no pre-existing test id changed outcome. The one direct-run difference is under Outcomes changed. No Depths test used the Hard tier: `grep` for `difficulty="hard"` / `AIDifficulty.HARD` in `tests/` finds only the new test.
6. **No callers of the deleted names.** Command: `git grep -n -E "_HAS_DEPTHS_MODULE|_HAS_COMBAT_MODULE|_USING_DEPTHS_FALLBACK|_vessel_charges|_optional_event_type|_import_depths_module|_import_combat_module|_resolve_event_type|_opening_hand_size|_DEFAULT_OPENING_HAND|depths_flagship_id|_get_combat_mgr|_invoke_combat|_flagship_sunk|_scuttle_loss|_adapter_class|_vessel_hull|_simulate_action|_score_state\b|_hard_maneuver|_hard_detections|_hard_interceptors|HARD_LOOKAHEAD_TOP_K|HARD_W_(FLAGSHIP|BOARD|CHARGE)|depths_charge_spend_unwired" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests docs`.
   - Every hit is a same-named helper in another game's own module: `finance_turn.py` `_invoke_combat` and `_HAS_COMBAT_MODULE`, `finance_wet_test.py`, `cats_turn.py` `_import_combat_module`, and the `_<game>_mode_adapter_class` builders. The one other hit is the comment at `src/ai/finance_adapter.py:1401`.
   - `run_turn` return value: no Depths caller binds it. `grep "= await tm.run_turn"` finds only SCP, Hearthstone and Pokémon scripts.
   - The tournament adapter, `depths_demo.py`, `depths_wet_test.py`, the Depths server mode and `src.server.main` all import cleanly.

## Tests deleted

None.

## Outcomes changed

- Six new test ids, all passing (proof 5).
- `tests/test_stress_standard_random.py` (direct-run): exit 1 at the base, 124 (ran past 600 s) at head.
  - It is an MTG stress run that picks a fresh random seed on every run (`random.randrange` when `--seed` is not given). It touches no Depths code, and DEP-1 changed none of its imports' behaviour.
  - Reruns, each through the same harness command (`python <file>`, `PYTHONPATH=.`, `PYTHONHASHSEED=0`, 600 s cap): base exit 1 (166 s), exit 1 (9 s); head exit 1 (140 s), exit 124 (600 s).
  - Head changed between two runs of one commit, so the file is **flaky** and does not count. Its exit depends on the random seed it draws on each run.

## Not done, and why

- **"A medium LayMine meant for MID lands at MID" passes at the base too.** The test pins the behaviour but does not catch a regression.
  - In a real game the opponent's Flagship is a Vessel, so the bot's mine band always came from an engine object's `depth_band`, which is the engine's enum, and the mine landed where the bot meant.
  - The private `DepthBand.MID` fallback was reachable only with no opposing Vessel and a Mine with no printed depth. Both real Mines (Shelf Mine, Cold Pressure Mine) print one.
  - The private enum's bug that showed in play was the SURFACE loop. Two regression tests cover it, and both fail at the base.
- Not in this brief, so left as is, although `depths.md §5` lists them:
  - `mulligan_decision` (no caller), `_parse_charge_cost*`, `_can_afford`, `_can_intercept` and the `iter-N` constants in the adapter;
  - oxygen in `depths_turn.py` (DEP-2);
  - `_call_ai`'s TypeError retry and `execute_action`'s TypeError catch. Both still swallow a TypeError raised inside a handler.

## Breaks met that belong to another unit

- DEP-3, on scope: the PLAN gives DEP-3 "oxygen and the inline loss duplicates deleted". The inline loss duplicates (`_flagship_sunk`, `_scuttle_loss`) are already gone here. They sat in `_check_sba` beside `_adapter_class`, which this brief removes, and the event log stayed identical without them. DEP-3 still has oxygen.
- A server bot seat never acts in REGROUP. The turn manager asks `choose_regroup_action`, and `DepthsAIAdapter` has no such method, so the phase ends at once. The tournament's `DecisionTracker` adds the method. Owner: DEP-3, which owns `depths_turn.py` in wave 2; failing that, DEP-10's bot.
- `depths.py` `create_combat_manager` calls `DepthsCombatManager(state)`. The constructor takes no arguments, so the call raises TypeError, and `game.combat_manager` falls back to MTG's `CombatManager`. The turn manager does not use it. Owner: DEP-2 (`depths.py`).
- `src/ai/finance_adapter.py:1401` names `depths_adapter._simulate_action`, which is now deleted. It is a comment only. Owner: the Finance bot track (FIN-3).
- Note correction: `docs/draft-door/games/depths.md` and `depths.play.md` break 3 say Hard's copy fails on the `state._game` back-reference. It does not: in engine-only and bot-vs-bot games the copy works, and Hard played. It fails on the session's asyncio Future, so only against a human seat.
