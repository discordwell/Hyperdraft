# CLK-2 report: Clankers dead code and honest server answers

Branch `hd-w2/CLK-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Brief: `docs/draft-door/wave-2/CLK-2.md`. `$S` below is the unit's scratch folder, `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w2/CLK-2`; each probe script named here is in `$S/probes/`.

## What a player or a caller sees now

- **A card the pool cannot pay for is refused with its price.** `CLANKERS_PLAY_CARD` answers `(False, "Costs 7 compute, you have 6")`: no "played X" log line, no replay frame, nothing spent. The engine has one place for the checks before paying, `clankers.play_refusal(state, player_id, card_obj_id) -> Optional[str]`. `play_card_from_hand` uses it and still returns `[]`, so the bot path is unchanged.
- **An attack outside Combat is refused.** `CLANKERS_DECLARE_ATTACKERS` in Assemble or Reassemble answers `(False, "You can attack only in Combat, not in Assemble")` and changes nothing. One attack in Combat still resolves the combat and moves to Reassemble, so the "two quick clicks" second attack is refused.
- **Turns count from 1.** The human (first seat) plays turns 1, 3, 5, ... with 4, 6, 8, 10 compute, and the bot plays turns 2, 4, 6, ... with 5, 7, 9, 10. The header reads "Turn 1" on the first turn.
- **The board gets the numbers its client reads.** Each player state carries `workshop_integrity_max`: its Core's printed number, or `None` when there is no Core object. Chassis, attached parts, solo parts and structures carry their printed `compute_cost`. A structure's `kind` is `"Structure"`, not `"Part"`.
- **Combat hits for the number the board shows.** A solo part's combat power and integrity come from the engine's `compute_effective_power` and `compute_effective_integrity`. These are the numbers the server sends and the bot reads.
- **4,102 fewer lines** (556 added, 4,658 removed, 27 files).

## Commits

1. `c7299ec15f53cb9533656427211a723f270e7389` refactor(clankers): delete what nothing calls
2. `c3f9466fe4a9e99c0697fd712ab476d6fc3d42b8` refactor(clankers): delete the turn manager's fallbacks for unshipped modules
3. `f133ed85f3aa0050c88d70618239e197cd17a6b2` refactor(clankers): combat reads a unit's numbers from the engine
4. `2d750c0f2bf732c916215e69de9f65c620245f40` fix(clankers): the server accepts an attack only in Combat
5. `fe96db6fa9b1d9180436efe85fc602115b7b361d` fix(clankers): a card the pool cannot pay for is refused with its price
6. `36d1f7008b768b01ea14cd6d0f84105b9690a4d6` fix(clankers): turns count from 1 and each seat gets its turn's compute
7. `c2642873a8f59b7eee614be1f8e528c7d2bb4593` fix(clankers): the board gets the numbers its client reads
8. `b0d7bd2d02bfdc1bdf3c1ac045a2b0e0dea520b1` docs(clankers): the Ultra prompt names real cards; process documents go
9. This report.

## Files changed (lines added / removed)

| File | + | − |
|---|---|---|
| `.claude/commands/llm-match.md` | 1 | 2 |
| `docs/games/clankers.md` | 0 | 72 |
| `docs/games/clankers_contract.md` (deleted) | 0 | 351 |
| `docs/sets/clan_balance_plan.md` | 2 | 951 |
| `engine_gaps_clan.md` (deleted) | 0 | 240 |
| `frontend/src/data/rulesSheets/clankers.md` | 1 | 1 |
| `frontend/src/hooks/useClankersGame.test.ts` | 4 | 4 |
| `frontend/src/hooks/useClankersGame.ts` | 3 | 2 |
| `frontend/src/pages/ClankersGameView.tsx` | 3 | 2 |
| `prompts/ultra_ai/clankers.md` | 19 | 19 |
| `scripts/play/clankers_candidate_tournament.py` (deleted) | 0 | 549 |
| `scripts/play/clankers_llm_tournament.py` (deleted) | 0 | 214 |
| `scripts/play/clankers_tournament.py` | 1 | 1 |
| `scripts/play/rebuild_clankers_rulebook.py` (deleted) | 0 | 248 |
| `src/ai/clankers_adapter.py` | 23 | 92 |
| `src/ai/clankers_llm_adapter.py` (deleted) | 0 | 563 |
| `src/cards/clankers/CLAN/candidate_decks.py` (deleted) | 0 | 566 |
| `src/cards/clankers/__init__.py` | 1 | 8 |
| `src/engine/clankers.py` | 51 | 28 |
| `src/engine/clankers_combat.py` | 26 | 103 |
| `src/engine/clankers_turn.py` | 81 | 528 |
| `src/server/modes/clankers.py` | 45 | 37 |
| `tests/test_clan.py` (deleted) | 0 | 69 |
| `tests/test_clan_card_creation.py` | 16 | 0 |
| `tests/test_clankers_activated_abilities.py` | 1 | 2 |
| `tests/test_clankers_server.py` (new) | 275 | 0 |
| `tests/test_clankers_smoke.py` | 3 | 6 |
| `docs/draft-door/wave-2/reports/CLK-2.md` (new) | this file | |

## Open items reproduced at the base

`PYTHONHASHSEED=0 PYTHONPATH=. python3 $S/probes/open_items.py` at `8ced7db79` builds a real `GameSession` the way the recorder's `_new_session` does, with seed 5. Output (`$S/probes/open_items.base.txt`):

```
item1: card Apex Hulk cost 7 pool before 6
item1: handle_action -> (True, 'Action accepted')
item1: still in hand: True pool after: 6 log entries added: 1 frames added: 1 last log: Human: played Apex Hulk
item2: player keys: ['compute_cap', 'compute_pool', 'core', 'floor', 'hand', 'hand_size', 'library_size', 'scrap_heap_size', 'scrap_pool', 'structures', 'workshop_integrity']
item2: workshop_integrity_max present: False opponent: False
item2: chassis Ironclad Foreman has compute_cost: False
item2: solo parts [('Buzzsaw Arm', 'Weapon', False)]
item2: structures [('Compounding Buttress', 'Part', False)] printed type: Compounding Buttress ['CLANKERS_STRUCTURE']
item3: after start_game turn_number = 0 human pool = 4
item3: human (turn_number shown, pool) at each turn open: [(0, 4), (2, 5), (4, 7)]
item3: bot TURN_START turn numbers: [1, 3, 5] bot boot_refresh pools: [4, 6, 8]
item8: phase assemble bot hp 23
item8: attack in Assemble -> (True, 'Action accepted') phase after reassemble bot hp 19
item8: second attack (from Reassemble) -> (True, 'Action accepted') phase after reassemble bot hp 15 second tapped True
```

- **Item 4 (the prompt).** `PYTHONPATH=. python3 $S/probes/prompt_cards.py prompts/ultra_ai/clankers.md` at the base printed, among others (full output `$S/probes/prompt_cards.base.txt`):
  - `Iron Frame: NOT IN CLAN` and `Heavy Iron: NOT IN CLAN`
  - `BUZZSAW MK-III: WEAPON cost 3 +4/+0` and `Modular Railgun: WEAPON cost 4 +4/+0`
  - `Vault Chassis: CHASSIS cost 4 2/7`
  - `Burnout Cannon: ... (mill 1)`
  - `Heavy Forge: ... Your Weapons cost 1 less Compute (min 1).`
  - `Reactive Shielding: ... armor 3`

  Line 7 said 30.
- **Item 5.** At the base, `useClankersGame.ts:233`, `useClankersGame.test.ts:4-5` and `:13` named `session.py _serialize_clankers_state`, and `ClankersGameView.tsx:8` said "Currently mock-data only".
- **Item 6.** `docs/sets/clan_balance_plan.md:856-858` cited the deleted Cats tournament and `prompts/ultra_ai/cats.md`.
- **Item 7.** `src/ai/clankers_llm_adapter.py:43` and `scripts/play/clankers_llm_tournament.py:4` cited deleted Cats files. Both files are deleted.

## Proofs

### 1. Each regression test fails at the base and passes at the head

All six tests are in `tests/test_clankers_server.py` and run through a real `GameSession` (`create_match`, `session.start_game`, `session.handle_action`).

For the base run, I reversed the source change with `git diff 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd..HEAD -- src/engine/clankers.py src/engine/clankers_turn.py src/engine/clankers_combat.py src/server/modes/clankers.py | git apply -R` and ran `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rA tests/test_clankers_server.py`. Then I restored the four files with `git checkout --`, and `git status --short` was empty. Output (`$S/proof1_base.txt`):

```
FAILED tests/test_clankers_server.py::test_attack_is_refused_outside_combat_and_after_the_first_attack
FAILED tests/test_clankers_server.py::test_a_solo_part_hits_for_the_power_the_board_shows
FAILED tests/test_clankers_server.py::test_a_card_the_pool_cannot_pay_for_is_refused_with_its_price
FAILED tests/test_clankers_server.py::test_the_first_turn_is_turn_1_with_4_compute
FAILED tests/test_clankers_server.py::test_each_seat_gets_the_compute_its_turn_number_gives
FAILED tests/test_clankers_server.py::test_the_board_gets_maximum_integrity_floor_costs_and_structure_kind
6 failed in 1.13s
E       assert (not True)                      <- the attack in Assemble was accepted
E       assert (23 - 22) == 3                  <- the solo part showed 3 power and hit for 1
E       assert not True                        <- the unaffordable play was accepted
E       assert 0 == 1                          <- the first turn read turn 0
E       assert [(0, 4), (2, 5), (4, 7)] == [(1, 4), (3, 6), (5, 8)]
E           KeyError: 'workshop_integrity_max'
```

The same command at the head, with nothing reversed, gave `6 passed in 1.01s` (`$S/proof1_head.txt`).

The step-6 compute test fails at the base on the human's numbers first: turns 0, 2, 4 with 4, 5, 7 compute. It never gets to the bot's 4.

The solo-part test belongs to step 3. Step 3's seeded games did not change (proof 4), so the brief asked for no test. I added one anyway, because the change fixes a real bug: a player could see one number and be hit for another. The effect in the test is a test interceptor that adds +2 to the part's `CLANKERS_QUERY_POWER`, because no card on the human's path buffs a solo part today.

### 2. The Clankers tests

The step-0 set is `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py`.

- **Step 0, at the base:** `179 passed, 44 skipped, 2 warnings` (`$S/step0_pytest.txt`).
- **Head:** `1 failed, 189 passed, 44 skipped, 2 warnings` (`$S/final_pytest.txt`). Diffing the outcome lists shows only these changes:
  - the five `tests/test_clan.py` ids are gone;
  - four `test_clan_card_creation.py::test_starter_deck_builds_60_cards_and_a_core[CLAN_*]` ids are added (the moved check);
  - six `test_clankers_server.py` ids are added, all passed;
  - `test_client_state_matches_recording[clankers]` went from passed to failed, on purpose (see Recordings).

  Both globs match `test_clankers_*.py`, so pytest lists those ids twice in both runs.
- **After steps 1, 2 and 3:** `178 passed, 44 skipped`, with `test_client_state_matches_recording[clankers]` passing (`$S/step1_pytest.txt`, `step2_pytest.txt`, `step3_pytest.txt`).

### 3. Dead before deletion (step 0 coverage)

I used `coverage` 7.13.4, with its data in `$S/cov/`. Each of three runs went through `PYTHONHASHSEED=0 PYTHONPATH=. coverage run -p`, and `coverage combine` merged them:

- the Clankers tests (`165 passed, 44 skipped`);
- the recorder (`clankers --out`);
- `scripts/play/clankers_tournament.py -t 1 -n 2 -d hard`. It printed `1 trials × 2 games/pairing × 4 decks × 3 ordered pairings = 12 games`, so the run was 12 games, not the brief's 24.

`$S/probes/cov_blocks.py` counts the statements of each deleted block that ran, leaving out the `def` line. Line numbers are at the base.

| Block (base lines) | Statements | Ran |
|---|---|---|
| `clankers_adapter.py:154-168` `mulligan_decision` | 9 | 0 |
| `clankers_adapter.py:512-518` `_damage_marked` | 7 | 0 |
| `clankers_adapter.py:1210-1219` `_medium_mulligan` | 9 | 0 |
| `clankers_adapter.py:1827-1845` `_hard_mulligan` | 18 | 0 |
| `clankers_adapter.py:1979-1992` `_attack_will_kill` | 5 | 0 |
| `modes/clankers.py:228-232` `get_human_action` | 2 | 0 |
| `clankers_turn.py:307-315` `setup_game`'s `except` to `_inline_setup_player` | 5 | 0 |
| `clankers_turn.py:383-456` `_inline_setup_player` | 34 | 0 |
| `clankers_turn.py:458-461` `_ensure_zone` | 3 | 0 |
| `clankers_turn.py:463-510` `_create_card_object` | 14 | 0 |
| `clankers_turn.py:512-536` `_resolve_zone_key` | 12 | 1: line 513 is the `def` under the `@staticmethod` at 512, which runs at import |
| `clankers_turn.py:538-547` `_register_interceptor` | 8 | 0 |
| `clankers_turn.py:549-574` `_move_top_n_to_hand` | 17 | 0 |
| `clankers_turn.py:680-689` `_check_workshop_breached`'s `except` and fallback | 9 | 5 (see below the table) |
| `clankers_turn.py:921-925` refill `TypeError` retry | 2 | 0 |
| `clankers_turn.py:929-933` refill `except`/`else` to `_inline_refill` | 3 | 0 |
| `clankers_turn.py:947-952` deathclock `except`/`else` | 4 | 0 |
| `clankers_turn.py:959-1016` `_inline_refill` | 24 | 0 |
| `clankers_turn.py:1018-1067` `_inline_deathclock` | 28 | 0 |
| `clankers_turn.py:1176` `_dispatch_play_card` `hasattr` guard body | 1 | 0 |
| `clankers_turn.py:1189-1195` `_dispatch_play_card` `TypeError` retry | 6 | 0 |
| `clankers_turn.py:1206` `_dispatch_attach` `hasattr` guard body | 1 | 0 |
| `clankers_turn.py:1242` `_dispatch_activate` `clankers is None` body | 1 | 0 |
| `clankers_turn.py:1392-1402` the four async MTG no-ops | 8 | 0 |

In `_check_workshop_breached`, the five lines that ran are these:

- Line 680 is the real `check_workshop_breached` call, which stays.
- Lines 683-687 are the fallback scan. It ran each time the check returned None and never found a loser: 688-689, which assign the loser, never ran.
- The scan reads the same dict with the same `<= 0` test as the check, so it could only give another answer after the check raised. The `except` (681-682) never ran.

`_import_clankers_module`, `_get_constant` and the `_DEFAULT_*` constants also ran, but only as indirection: no default value was ever used. Every name `_get_constant` was asked for exists on `src.engine.clankers`:

- `CLANKERS_HAND_FLOOR` 7
- `CLANKERS_COMPUTE_POOL_BASE` 3
- `CLANKERS_COMPUTE_CAP` 10
- `CLANKERS_STARTING_WORKSHOP_INTEGRITY` 30
- `CLANKERS_DEATHCLOCK_BASE` 2

The turn manager now reads `_clankers_module.<NAME>` at the same points.

`CLANKERS_CARDS` is a module-level assignment, so it runs at import, and `git grep` finds no reader.

### 4. No play changed in steps 1 to 3

`$S/clk_events.py` seeds `uuid4` and `random`, runs with `PYTHONHASHSEED=0` and wraps `ClankersTurnManager.run_turn`. It plays two games through `scripts.play.clankers_tournament._play_one_game`:

- `CLAN_forge` against `CLAN_mirth`, seed 101;
- `CLAN_ethos` against `CLAN_bulwark`, seed 7.

`src.ai.core.fork.renumber` renumbers the ids in the output. Each run printed `CLAN_forge v CLAN_mirth seed 101: winner #1, 5 turns, 148 events CLAN_ethos v CLAN_bulwark seed 7: winner #1, 9 turns, 271 events`.

- Base, twice: `cmp events.base1.json events.base2.json` → equal (sha1 `9c202494ce844688794860b7059c8b8894ee0a58`).
- After step 2: `cmp events.base1.json events.step2.json` → equal.
- After step 3: `cmp events.base1.json events.step3.json` → equal. No game reached a solo part under another effect.
- At the head: `cmp events.base1.json events.head.json` → equal.

`test_client_state_matches_recording[clankers]` passed after steps 1, 2 and 3 (proof 2), and the step-4 recording equals the base's (Recordings).

### 5. No caller is left for anything deleted

```
$ git grep -n -E "clankers_contract|engine_gaps_clan|CLAN/candidate_decks|CLAN\.candidate_decks|CLAN_CANDIDATE_DECKS|clankers_candidate_tournament|clankers_llm_adapter|clankers_llm_tournament|ClankersLLMAdapter|rebuild_clankers_rulebook|CLANKERS_CARDS|_inline_setup_player|_inline_refill|_inline_deathclock|_import_clankers_module|_solo_part_effective|_has_clankers_keyword|_attack_will_kill|_hard_mulligan|_medium_mulligan|tests/test_clan\.py" HEAD -- . ':!docs/draft-door'; echo "exit $?"
exit 1
$ git grep -n -E "_get_constant|_DEFAULT_|mulligan_decision|_create_card_object|_move_top_n_to_hand|_resolve_zone_key|_run_beginning_phase" HEAD -- src/engine/clankers_turn.py src/ai/clankers_adapter.py; echo "exit $?"
exit 1
```

Both print nothing. Before deleting each file, I grepped its path, basename and names in `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests docs`. The only hits outside the deleted files were `.claude/commands/llm-match.md:32` and `docs/sets/clan_balance_plan.md`. Both are in this unit's files, and I changed both.

### 6. Lint

`ruff check --select F --output-format concise <file>`, errors at the base → head:

| File | Base | Head |
|---|---|---|
| `clankers_adapter.py` | 4 | 4 |
| `clankers_turn.py` | 3 | 2 |
| `clankers_combat.py` | 0 | 0 |
| `clankers.py` | 0 | 0 |
| `cards/clankers/__init__.py` | 0 | 0 |
| `modes/clankers.py` | 3 | 3 |
| `test_clan_card_creation.py` | 0 | 0 |
| `test_clankers_smoke.py` | 3 | 3 |
| `test_clankers_activated_abilities.py` | 2 | 2 |
| `clankers_tournament.py` | 1 | 1 |
| `test_clankers_server.py` (new) | n/a | 0 |

### 7. The server imports

`python3 -c "import src.server.main"` → exit 0. `python3 -c "import scripts.play.clankers_local_match"` → exit 0.

### 8. The client

I ran these from `frontend/`, with `node_modules` linked to hd-bots'. Scratch configs merge the repo's `vitest.config.ts` and `vite.config.ts` and move Vite's `cacheDir`, and the build's `outDir`, to `$S/fe/`. The vitest command is `NODE_PATH=$PWD/node_modules npx vitest run --config $S/fe/vitest.scratch.config.ts ...`. Hd-bots' `node_modules/.vite` kept its times (`deps` Dec 12 20:23, `vitest` Dec 12 16:51).

- `npx tsc --noEmit` → exit 0.
- `vitest run src/hooks/useClankersGame.test.ts src/games/clankers.test.tsx src/components/lab/RulesSheet.test.tsx` → `Test Files 3 passed (3)`, `Tests 28 passed (28)`.
- `npm run build` is `tsc && vite build`. `npx tsc && vite build --config $S/fe/vite.scratch.config.ts` → exit 0, `✓ built in 2.20s`.

### 9. `tests/test_tool_paths.py`

Its three tests passed in proof 2's head run: `test_a_planted_missing_script_fails`, `test_a_spectator_mode_without_its_prompt_fails` and `test_every_path_a_tool_names_exists`.

### 10. The recording

See Recordings. For the put-back check, I reversed the four source files to the base at the head (the `git apply -R` form above) and ran `python3 -m tests.server.snapshot_recorder clankers --out $S/clankers.putback.json`, then restored the files. Result: `put-back == committed fixture: True | first difference: None`.

### 11. suite_diff

I ran the run's `run_suite.py` at `b0d7bd2d02bfdc1bdf3c1ac045a2b0e0dea520b1` (`$S/after.head`). Pytest gave `254 failed, 12711 passed, 205 skipped, 149 xfailed, 53 warnings in 276.11s`. Then I ran `python3 suite_diff.py base.xml $S/after.xml --deleted tests/test_clan.py --direct base_direct.txt $S/after_direct.txt`:

```
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[clankers]: passed -> failure
NEW      tests.test_clan_card_creation::test_starter_deck_builds_60_cards_and_a_core[CLAN_bulwark]: passed
NEW      tests.test_clan_card_creation::test_starter_deck_builds_60_cards_and_a_core[CLAN_ethos]: passed
NEW      tests.test_clan_card_creation::test_starter_deck_builds_60_cards_and_a_core[CLAN_forge]: passed
NEW      tests.test_clan_card_creation::test_starter_deck_builds_60_cards_and_a_core[CLAN_mirth]: passed
NEW      tests.test_clankers_server::test_a_card_the_pool_cannot_pay_for_is_refused_with_its_price: passed
NEW      tests.test_clankers_server::test_a_solo_part_hits_for_the_power_the_board_shows: passed
NEW      tests.test_clankers_server::test_attack_is_refused_outside_combat_and_after_the_first_attack: passed
NEW      tests.test_clankers_server::test_each_seat_gets_the_compute_its_turn_number_gives: passed
NEW      tests.test_clankers_server::test_the_board_gets_maximum_integrity_floor_costs_and_structure_kind: passed
NEW      tests.test_clankers_server::test_the_first_turn_is_turn_1_with_4_compute: passed
13314 base ids, 13319 after, 11 differences
```

The script exits 1 because it counts new ids as differences. Every difference is one the brief allows:

- the five deleted `tests.test_clan::*` ids, excluded with `--deleted`;
- the ten new ids, all passed;
- the Clankers recording, changed on purpose.

`diff base_direct.txt after_direct.txt` printed nothing: all 17 direct-run files exit as at the base.

I reran the changed id twice at hd-bots and twice at the head with `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[clankers]"`. Base: `1 passed`, `1 passed`. Head: `1 failed`, `1 failed`. The id is not flaky.

## Recordings (`tests/fixtures/client_state/clankers.json.gz`)

The new recording is not committed. `test_client_state_matches_recording[clankers]` changed on purpose, and the wave's integration re-records Clankers once on the merged head (`python3 -m tests.server.snapshot_recorder clankers --write`).

- **Base** (`$S/clankers.base.json`): equals the committed fixture (`first_difference` → None). 83 points, 166 snapshots.
- **Steps 1 to 4** change nothing. The snapshot test passed after steps 1, 2 and 3. A recording at step 4 (step 5's source reversed) is byte-equal to the base (`cmp` → equal).
- **Step 5** (`$S/clankers.step5.json`, 23 points). First difference: `[4].state.clankers.phase: 'assemble' != 'combat'`.
  - **Cause:** at point 1, the recorder's next candidate, Bolt-Driver Mk-II, cost more than the pool (0). The base answered "Action accepted", logged "Human: played Bolt-Driver Mk-II", changed nothing and counted a decision point. Now the play is refused, so the recorder tries the next candidates, all refused, and then ends the phase.
  - **Check:** `$S/probes/step5_diff.py` drops each base point whose state (log aside) equals the last kept point's and whose new log line is "Human: played X". There are 60 such false plays: Apex Coilgun 9, Big Swing 6, Bolt-Driver Mk-II 3, Forge-Cannon 6, Iron Spire 12, Ironclad Foreman 9, Modular Railgun 12, Smelter Frame 3.
  - **Result:** the 23 points left equal step 5's point by point, log aside (`True`). Each log differs only by those false lines and the base's 50-line window cut (`True`).
  - **The game is the same:** both runs end on turn 7, with the human at 0 and the bot at 23. The base hit the 80-point cap on false plays; step 5 reaches the end at point 20.
- **Step 6** (`$S/clankers.step6.json`, 25 points). First difference: `[0].state.turn_number: 0 != 1`.
  - **Snapshots 0-7** (the human's first turn): only `turn_number`, `clankers.turn_number` and the log lines' `turn` differ, 0 → 1.
  - **Snapshot 8** (the human's second turn): the turn is 3, not 2, and the human has 6 compute, not 5. The bot has 1 compute left over, not 0: it had 5 on its first turn instead of 4 and played the same card.
  - **From snapshot 12** the plays differ. After Bolt-Driver Mk-II the human has 4 compute left, so the recorder's next candidate, Big Swing (4), is now affordable. The base had 3 left and played Smelter Frame.
  - The game ends on turn 8, with the human at 0 and the bot at 23.
- **Step 7** (`$S/clankers.step7.json`). First difference: `[0].state.clankers.player.workshop_integrity_max: unexpected in actual`. Classifying every difference over all 50 snapshots finds only:
  - `workshop_integrity_max` on both seats: 25 for FORGE-Δ, 23 for MIRTHBOT-1, and `null` in the two `constructed:edges` snapshots, where the recorder removes the Cores;
  - `compute_cost` on chassis, attached parts, solo parts and structures;
  - `structures[].kind`, `"Part"` → `"Structure"` (9 times under `player` and 9 under `opponent`).

  The `constructed:card_type_missing` snapshots still serialize.
- **Step 8** changes no source the recorder runs: the head recording equals step 7's (`cmp` → equal).

## Tests deleted, moved and changed

- **Deleted:** `tests/test_clan.py` and its five ids. `test_every_card_loads` is covered by `test_clan_card_creation.py::test_clan_cards_create_without_raising`; the other four are `test_deck_{forge,ethos,mirth,bulwark}_builds`.
- **Moved:** the deck check is now `tests/test_clan_card_creation.py::test_starter_deck_builds_60_cards_and_a_core[CLAN_bulwark|CLAN_ethos|CLAN_forge|CLAN_mirth]`. It is parametrized over `CLAN_STARTER_DECKS`, the registry the server deals from, and checks for a named Core that is a Core and 60 named cards.
- **New, all passing:** the six ids of `tests/test_clankers_server.py`.
- **Outcome changed:** `tests.server.test_client_state_snapshots::test_client_state_matches_recording[clankers]`, passed → failed, on purpose (steps 5, 6 and 7). It should pass again once the integration re-records.

## The Ultra prompt (`prompts/ultra_ai/clankers.md`)

`$S/probes/prompt_cards.py` checks every name against `CLAN_CARDS` and prints each card's printed numbers, text and decks. A second scan of the head prompt finds 35 CLAN names and no other card-like name.

Corrected lines (head line numbers):

| Line | Now says | Rests on |
|---|---|---|
| 7 | 30 in `/llm-match` and the tournament; on the site, the Core's number (FORGE-Δ 25, ETHOS-7 22, MIRTHBOT-1 23, BULWARK-9 27) | the tournament and the harness (`clankers_local_match.py:342`) call `ClankersTurnManager.setup_game`, which sets 30 (`CLANKERS_STARTING_WORKSHOP_INTEGRITY`) before `setup_clankers_player`'s `setdefault`; the server mode calls `setup_clankers_player` alone, which uses the Core's `workshop_integrity` (`clankers.py:327-330`) |
| 21 | Recoil Mount: pay 1 Compute, exhaust: deal 1 damage to a chassis | Recoil Mount's text; the old "Fire: 1 Compute, deal 1" quoted no card |
| 46 | Synchronize: +1 power while you control 2 or 3 Synchronize chassis | the Synchronize cards' text ("+1 power") and `clan_mirth.py` `_SYNCHRONIZE_LORD_MIN`/`MAX` 2/3; it said "+1/+1" |
| 47 | Self-Mobile: a 1/1 plus the printed bonus (Joybuzzer 2/1, Scout Drone 3/2, Magenta Coil 4/2) | those cards' text; it said "usually a 2/2" |
| 48 | Modular: pay 1 Compute in Reassemble to move the weapon to a chassis with an open weapon slot | Modular Railgun's text; it said "at end of any turn" |
| 79 | Heavy Forge makes your Weapons cost 1 less (min 1) | Heavy Forge's text; it said "Forge weapons" |
| 81 | Ironclad Foreman (4/5 for 4) → Heavy Assembly (5/6 for 5) → Tungsten Walker (6/7 for 7, 1 less per scrap); FORGE-Δ takes 1 off each | the three FORGE chassis' definitions and FORGE-Δ's text; Iron Frame and Heavy Iron do not exist, and Heavy Forge discounts weapons, not chassis |
| 82 | BUZZSAW MK-III +4/+0, Modular Railgun +4/+0, Sacrificial Plating +0/+3 | definitions; it said +2 and +3, and Reinforced Plating is in no deck |
| 83 | Big Swing (a chassis deals its effective power to a chassis or Core) | Big Swing's text; Hammer-On is in no deck |
| 90 | Bulwark Frame 3/6 for 4, "a sturdy chassis" | definition; at 4 compute it is not "cheap" |
| 91 | Garbage Collector returns a Transient; Subroutine Cascade draws 3, and the next Transient costs 2 less | their text; it said "free re-cast" |
| 92 | Reroute Power: damage equal to the number of attached weapons | its text; "Big Swing analog" is dropped, since Big Swing is not in ETHOS |
| 99 | Skitterswarm 1/1, +1/+1 until end of turn when a part attaches | its text |
| 100 | Linked Crawler 1/2, Joyful Walker 2/2 and Magenta Buzzer 3/1 each get +1 power; Affinity Coil gives +1 power, Iron Cluster +1 integrity | definitions and text; it said "all become 2/2" |
| 101 | Joybomb: each chassis you control gets +1 power until end of turn | its text |
| 108 | Vault Chassis 2/7; Reactive Shielding +0/+2, Armor 3 | definitions; it said 3/6 and Armor 2 |
| 109 | BULWARK-9: at the end of your turn, 3+ exhausted add-ons give 1 scrap and 1 WI (max 27) | its text |
| 110 | Burnout Cannon (+4/+0) mills 1 when its host attacks unblocked; while the deathclock is active, Burnout Protocol doubles its damage to the opponent at end of turn | their text; it said "mills 5" |
| 126 | BUZZSAW MK-III; it said "a Buzzsaw" | card name |

Rules claims I left as they are, because the prompt gets rewritten from the corrected engine (CLK-3 to CLK-7):

- **Line 9:** the deathclock damages both players each turn. On the server it ticks only in the bot's Allocate (CLK-3's rule set).
- **Line 15:** scrap is "earned from destroying enemy parts". Scrap actually comes from card text (Reclaim, Forge Stoke, Ironclad Foreman).
- **Lines 16 and 30:** the refill is a choice. On the server the human's refill is forced (CLK-3).
- **Line 32:** the opponent declares blockers. A human cannot block (CLK-7).
- **Line 34:** Cleanup runs end-of-turn triggers. The engine never passes turn-end events to cards (CLK-3 to CLK-6).
- **Lines 42 and 73:** Armor absorbs damage and should be counted. Armor never absorbs (CLK-6).
- **Lines 49-50:** Reclaim fires on death and Reticulate at end of turn. I did not check these against the dispatcher (CLK-3 to CLK-6).
- **Lines 83, 91, 92, 109 and 110:** Big Swing, Heuristic Loop, Subroutine Cascade's draw, Reroute Power, BULWARK-9, Burnout Cannon and Burnout Protocol. These lines match the printed text, but the engine drops these effects today: targets are never chosen, and returned DRAW, end-of-turn and combat-damage events never reach cards (`clankers.md §5` item 11).

## FORGE-Δ affordability (for CLK-3)

`$S/probes/forge_discount.py` gives the human the FORGE-Δ Core ("Your Chassis with integrity ≥5 cost 1 less Compute (min 1)") and plays Carbon-Steel Drudge (printed cost 3, 2/6):

```
base:  pool 2: (True, 'Action accepted'); on floor False; pool after 2
       pool 3: (True, 'Action accepted'); on floor True;  pool after 1
head:  pool 2: (False, 'Costs 3 compute, you have 2'); on floor False; pool after 2
       pool 3: (True, 'Action accepted'); on floor True;  pool after 1
```

The chassis costs 2 once it is played (the pool goes from 3 to 1). But with exactly 2 compute it is not played, at the base or at the head, because the check compares the printed cost (`play_refusal`, as `play_card_from_hand` did before). The play note guessed that the server would take this play; it does not. At the base the server answered "Action accepted" and did nothing.

A core that prices cards as data can check the discounted price. This engine cannot ask the discount transforms for a price without using them up: Subroutine Cascade's and ETHOS-7's discounts are one-shot.

## Not done

The brief asked for nothing that is not done. I made two small additions beyond its letter:

- the regression test for step 3's combat change (proof 1);
- the docstring of `activate_deathclock_if_needed` in `src/engine/clankers.py`. It said "both libraries empty" and "a DAMAGE event", next to a "contract" sentence I was removing. It now states the 5-card trigger, the 2, 4, 8, ... damage and `CLANKERS_WORKSHOP_DAMAGE`.

My first try at writing this report into the scratch folder was refused by a tool hook ("Subagents should return findings as text"). The report is written here and also returned as text.

## Breaks for others

- **Plays are accepted in Combat** (CLK-7, which serves the human from the core's legal actions). `CLANKERS_PLAY_CARD` has no phase check. `$S/probes/play_in_combat.py` printed `play in combat -> (True, 'Action accepted') | left hand: True`.
- **A FORGE-Δ chassis printed one above the pool is refused**, although it would cost one less (CLK-3; see above).
- **`tests.server.test_client_state_snapshots::test_client_state_matches_recording[clankers]`** fails until the integration re-records Clankers on the merged head. The expected differences are under Recordings.
- **`tests/test_clankers_server.py` is new** (T2). If `ci_quick.sh`'s conftest table lists Clankers test files by name rather than by the `test_clankers_*` pattern, it needs this one too.
- **The breaks the brief leaves to later units are unchanged:**
  - a human cannot attach a part or block;
  - the human attacks with one unit per click;
  - player 1 may attack on turn 1;
  - the deathclock ticks only in the bot's Allocate;
  - targeted transients fizzle;
  - the human's refill is forced;
  - the two setup paths start at different integrity.
