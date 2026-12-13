# DEP-2 report: Depths rules in the engine and combat

Branch `hd-w2/DEP-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Brief: `docs/draft-door/wave-2/DEP-2.md`.

## What a player or caller sees now

- **One detection price.** The table lives once, in `depths.py`, with combat's values. Detecting costs 1, 2, 2, 3 and 4 Sonar from SURFACE to CRUSH, +1 for silent running. `depths.detection_cost(PERISCOPE)` is 2 (it was 1). `depths_combat` imports the table and prices detection as `depths.detection_cost(band)` + 1 for silent running. The board's band headers read `ping +0S`, `ping +1S`, `ping +1S`, `ping +2S`, `ping +3S` (PERISCOPE read `+0S`), and the ping batch prices a PERISCOPE target at 2S, as combat charges. Combat's prices are unchanged.
- **The fleet-wipe loss is live.** `count_vessels` leaves the Flagship out, so a player left with nothing but a Flagship loses (`check_loss` is `True`). `all_vessels` still counts the Flagship.
- **Wolfpack counts the whole attack.** `DepthsCombatManager.declare_attackers` validates, taps and marks every attacker, then emits one `ATTACK_DECLARED` per accepted attacker in order. Three Pack Runners get +1 each (they got +0, +1, +1). Pack Leader U-99 declared first with two Wolf-cubs pumps all three (it pumped nobody).
- **A refused payment names the shortfall.** `DepthsChargeSystem.shortfall(player_id, cost_str, x=0)` returns `None` for a payable cost, else `Needs <cost>, you have <pools>`. The six handler refusals (deploy, dive, mine, attach, cast, activate) return it: `Needs 2T, you have 1T`, `Needs 1S, you have 0S`, `Needs 1T 1S, you have 1T 0S`, `Needs 2 T or S, you have 1T 0S`. Payment is unchanged.
- **No swallowed factory errors.** The `create_combat_manager` override (it called `DepthsCombatManager(state)`, which raises TypeError, and fell back) and its "Agent 2 / Agent 3 / Agent 4" comment are deleted. `create_turn_manager` returns `DepthsTurnManager(state)` with no try/except. `game.combat_manager` is still the base `CombatManager`, now from the base factory with no exception caught; the class docstring says why.
- **The `?` sheet is true.** `frontend/src/data/rulesSheets/depths.md` is rewritten in MC-0's form, 300 words: the three losses (Flagship sunk; no other Vessel in play, hand or deck; drawing from an empty deck), the five phases, charges and caps, depth and mines, combat, detection and interception. Oxygen, the fleet-wipe win, "untargetable" and "can't reach Crush" are gone.

## Commits

1. `f5bff3b1d96df842ae14ea47481bf1c6e7c74240` fix(depths): one detection table, PERISCOPE costs 2 Sonar everywhere
2. `d1c713f44abf4e1fe4980d6f86f435fc99db2eeb` fix(depths): the Flagship does not count for the fleet-wipe loss
3. `97e26b2e21e1a43582e6affefb41cceb714443ad` fix(depths): attack triggers see the whole attack
4. `cd7e52d774f09689b159368f3a124513596c1d25` fix(depths): a refused payment names the shortfall
5. `40123822655f8d5b9f883c6744a8df9af92ed5d3` fix(depths): delete the failing combat-manager override
6. `a40c602a313f0f1b51207eabbdf7246da8fb3c93` docs(depths-rules): the ? sheet states the rules the engine runs
7. `cc2485a666ed4fd043cf23ea8a8363f5f214d80b` test(depths): check the five detection prices as one case
8. `359299f925d4e08b265862f4cda31a7f88d24189` test(depths): rule tests start from a legal two-seat game
9. `5dbc9ee2168cd0e88f973e26011e27f3e619fe69` test(depths-client): name the detection table in words, not by its Python name
10. this report

## Files changed (added, removed)

| File | + | - |
|---|---|---|
| `src/engine/depths.py` | 63 | 33 |
| `src/engine/depths_combat.py` | 13 | 26 |
| `frontend/src/data/rulesSheets/depths.md` | 16 | 8 |
| `frontend/src/games/depths.tsx` | 1 | 1 |
| `frontend/src/games/depths.test.tsx` | 11 | 0 |
| `tests/test_depths_rules.py` (new) | 288 | 0 |
| `docs/draft-door/wave-2/reports/DEP-2.md` (new) | 151 | 0 |

## Proofs

`<scratch>` is `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w2/DEP-2`. Vitest ran with `--config <scratch>/vite/vitest.config.ts`, which merges `frontend/vitest.config.ts` with `cacheDir: <scratch>/vite/cache`; `hd-bots/frontend/node_modules/.vite/vitest/results.json` kept its Dec 13 00:19 time.

1. **The rule tests fail at the base and pass at the head.** Base run: with everything committed, `git diff 8ced7db79..HEAD -- src/engine/depths.py src/engine/depths_combat.py frontend/src/games/depths.tsx frontend/src/data/rulesSheets/depths.md | git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_depths_rules.py`, then `git checkout --` the four files (`git status --short` empty afterwards). Output in `<scratch>/rules_base.txt`:
   ```
   FAILED tests/test_depths_rules.py::test_combat_reads_the_one_detection_table
   FAILED tests/test_depths_rules.py::test_detection_costs_one_two_two_three_four_in_the_engine_and_in_combat
   FAILED tests/test_depths_rules.py::test_silent_running_costs_one_more_to_detect
   FAILED tests/test_depths_rules.py::test_a_player_with_nothing_but_a_flagship_loses
   FAILED tests/test_depths_rules.py::test_one_vessel_left_in_the_library_keeps_the_player_in
   FAILED tests/test_depths_rules.py::test_three_pack_runners_each_get_plus_one
   FAILED tests/test_depths_rules.py::test_pack_leader_declared_first_pumps_the_whole_pack
   FAILED tests/test_depths_rules.py::test_a_deploy_short_of_torpedo_says_what_it_needs
   FAILED tests/test_depths_rules.py::test_a_dive_with_no_sonar_says_what_it_needs
   FAILED tests/test_depths_rules.py::test_shortfall_names_the_cost_and_the_pools_it_draws_on[...] (6 cases)
   FAILED tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call
   FAILED tests/test_depths_rules.py::test_an_error_building_the_depths_turn_manager_surfaces
   FAILED tests/test_depths_rules.py::test_rules_sheet_holds_the_numbers_the_engine_uses
   FAILED tests/test_depths_rules.py::test_rules_sheet_names_the_empty_deck_loss_and_nothing_the_engine_lacks
   19 failed in 0.42s
   ```
   The base failures are the bugs: `{'PERISCOPE': 1} != {'PERISCOPE': 2}`; silent running `3 == (1 + 1)`; `count_vessels` `1 == 0` (Flagship only) and `2 == 1` (one Vessel left); Pack Runners `[2, 3, 3] == [3, 3, 3]`; Pack Leader first `[3, 2, 2] == [4, 3, 3]`; `Cannot pay deploy cost`; no `shortfall`; the spy saw one `DepthsCombatManager(state)` call; a broken turn manager was swallowed; the old sheet. Head: `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_depths_rules.py` gives `19 passed in 0.29s`.
2. **The client.** Head: `cd frontend && npx vitest run --config <scratch>/vite/vitest.config.ts src/games/depths.test.tsx --reporter=verbose`:
   ```
   ✓ src/games/depths.test.tsx > DepthsGameBoard band headers > price a ping at each band as combat does, Periscope the same as Mid
   ✓ ... 4 art-slot cases
         Tests  5 passed (5)
   ```
   Base (same reverse-apply as proof 1): `Tests  1 failed | 4 passed (5)`, the new case with
   ```
     Array [
       "ping +0S",
   -   "ping +1S",
   +   "ping +0S",
       "ping +1S",
   ```
   `npx tsc --noEmit`: no output, exit 0.
3. **Searches** over `src tests scripts .claude .codex prompts frontend/src`:
   - `git grep -n "DETECTION_DIFFICULTY"`:
     ```
     src/engine/depths.py:87:DETECTION_DIFFICULTY: dict[DepthBand, int] = {
     src/engine/depths.py:522:    return 1 + DETECTION_DIFFICULTY.get(band, 0)
     src/engine/depths_combat.py:27:from .depths import DETECTION_DIFFICULTY, DepthBand, depth_difference, is_vessel
     tests/test_depths_rules.py:75:    assert depths_combat.DETECTION_DIFFICULTY is depths.DETECTION_DIFFICULTY
     ```
     The fourth line is the identity check proof 1 asks for.
   - `git grep -n "DETECT_DIFFICULTY"`: four lines, all in `frontend/src/games/depths.tsx` (`:69`, `:432`, `:846`, `:860`).
   - `git grep -n "except Exception" src/engine/depths.py`: `:883` (`cast_spell`), `:944` (`activate_ability`), `:1258` (`_install_depths_system_interceptors`). `DepthsModeAdapter` starts at `:1326`, so none is inside it. The first two are the TypeError fallbacks the brief leaves to DEP-4.
   - `python3 -c "from src.engine.game import Game; print(type(Game(mode='depths').combat_manager))"` prints `<class 'src.engine.combat.CombatManager'>`, as at the base.
4. **The Depths files.** `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_depths*.py tests/test_subs.py`:
   ```
   FAILED tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture
   1 failed, 66 passed in 2.23s
   ```
   The one failure is the recording changed on purpose (below). `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`: `1 passed`.
5. **suite_diff.** At `5dbc9ee21` (`after.head`; the only later commit is this report): `python3 <run-scratch>/hd/base2/run_suite.py <worktree> <scratch> after` gave `254 failed, 12725 passed, 205 skipped, 149 xfailed, 53 warnings in 154.97s`. Then `python3 <run-scratch>/hd/base2/suite_diff.py <run-scratch>/hd/base2/base.xml <scratch>/after.xml --direct <run-scratch>/hd/base2/base_direct.txt <scratch>/after_direct.txt` (no `--deleted`; full output in `<scratch>/suite_diff.txt`):
   ```
   CHANGED  tests.test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture: passed -> failure
   NEW      tests.test_depths_rules::... (19 ids, all passed)
   13314 base ids, 13333 after, 20 differences
   ```
   The direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty). The one changed id, rerun with `PYTHONPATH=. python3 -m pytest -p no:cacheprovider <id>`: at hd-bots (`8ced7db79`) `1 passed`, `1 passed`; at the head `1 failed`, `1 failed`. Not flaky; changed on purpose (Recordings).
6. `python3 -c "import src.server.main"`: exit 0.
7. **The probe** (`python3 <run-scratch>/hd/w2/_plan/dep/probe_dep2.py <run-scratch>/hd/depths` at the head):
   ```
   [wolfpack] 3x Pack Runner (Wolfpack 1: +1 power) power after declare, in order: [3, 3, 3]
   [wolfpack] Pack Leader declared first with 2 cubs -> powers [4, 3, 3]
   [scuttle] no cards but Flagship: count_vessels=0 check_loss=True
   [detect] depths.detection_cost: {'SURFACE': 1, 'PERISCOPE': 2, 'MID': 2, 'DEEP': 3, 'CRUSH': 4}
   [detect] combat table: {'SURFACE': 1, 'PERISCOPE': 2, 'MID': 2, 'DEEP': 3, 'CRUSH': 4}
   [factory] game.combat_manager: src.engine.combat CombatManager
   ```
8. **The sheet as a player opens it.** A scratch vitest (`<scratch>/vite/probe/sheet.probe.test.tsx`) rendered the shipped `RulesSheet` at `/game/m1/depths` and pressed `?`. It shows six `h2` headings (`Winning and losing`, `A turn`, `Charges`, `Depth`, `Combat`, `Detection and interception`) and six paragraphs with the new text (`<scratch>/sheet_render.txt`). `src/components/lab/RulesSheet.test.tsx` and `src/draft/draft.test.tsx` still pass (52 tests with the Depths board file).

## Recordings

Both recorded at the base first, to scratch, with `PYTHONHASHSEED=0`: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` equals `tests/fixtures/client_state/depths.json.gz`, and `python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz` equals `tests/fixtures/depths/medium_game_event_log.json.gz` (515 events, 23 turns, winner `#7`). After each step both were recorded again (`depths.<step>.json`, `events.<step>.json.gz`) and compared with the previous step (`<scratch>/cmp.py`, which calls the recorder's `first_difference`).

| Step | Client state (`depths`) | Event log (Wolfpack against Silent Hunter) |
|---|---|---|
| 2 detection table | identical | identical |
| 3 Flagship not counted | identical | identical |
| 4 two-pass declare | identical | differs from event 225 |
| 5 shortfall text | identical | identical |
| 6 factory | identical | identical |
| 7 rules sheet | identical | identical |

The one difference, step 4: events 0-224 are identical. On turn 12 player `#1` attacks with Sea Wolf Scout (`#13`, "When this attacks alongside another attacking Submarine, draw 1") declared first and Pack Runner (`#4`) second. At the base the Scout's trigger ran before Pack Runner was marked attacking and drew nothing; now it sees Pack Runner and event 225 is `DRAW` (card `#25`). Pack Runner's own +1 (event 228) is as before, since it was declared second. With one more card in hand the rest of the game differs: 693 events and 29 turns against 515 and 23, the same winner `#7`. Over the whole log the Sea Wolf Scout trigger fires 3 times against 2. No other kind of difference precedes the divergence.

The client-state game is unchanged by every step. Neither fixture is re-recorded here; the wave's integration re-records the event log.

## Tests deleted

None.

## Outcomes changed

- `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`: passed -> failed, on purpose, at commit `97e26b2e2` (step 4). Sea Wolf Scout now sees the Pack Runner declared after it and draws a card (event 225); the game then runs 29 turns, same winner. The wave's integration re-records the fixture with `PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --write` on the merged head.
- 19 new ids in `tests/test_depths_rules.py`, all passing.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`: unchanged (passes); no step changed the client-state game.

## Not done, and why

- `game.combat_manager` as a `DepthsCombatManager`: not this unit's (brief step 6). `GameSession.get_client_state` reads `combat_manager.combat_state` in COMBAT (`session.py:565-578`, SRV-2's file); SRV-2 guards it this wave and DEP-4 wires the manager in wave 3. `DepthsCombatManager` got no `combat_state` attribute.
- Everything else in the brief is done.

## Breaks met that belong to another unit

- PUZ-dep's brief (`docs/draft-door/wave-2/PUZ-dep.md:22`) lists "`game.combat_manager` becomes a `DepthsCombatManager`" among DEP-2's changes. It does not this wave; its own line 51 is right (DEP-4, wave 3).
- The client's other false lines named in the brief stay: "Hostile vessels marked SILENT are untargetable until pinged" (`depths.tsx:838`), "FLEET n + FLAG" and the "/ 10" charge pills. DEP-9 and SRV-2.
- A charge gained from a card is capped at 10, not at the turn number: the ABYS `_add_charges` (`src/cards/depths/abyssal_expanse/_mechanics.py:144-149`) and `DepthsChargeSystem.add_charges(cap=None)` both use 10. The sheet says only what holds for both ("The Dive gain stops at the turn number ... and no pool passes 10"). DEP-4 (one charge-gain path) decides whether card gains should respect the turn cap.
- The free deploy band (DEP-6), the dead SUBS charge gains and activated abilities (DEP-4), and the `get_pool` / `get_untapped_lands` shims (`depths.py`, `DepthsChargeSystem`) are untouched, as the brief says.
