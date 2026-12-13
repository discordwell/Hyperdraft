# Wave 3 integration

Goal of the wave (PLAN §4.5 to §4.7): the foundations (the bot ladder on SCP, an honest `ci_quick`, zone gating, one server loop with a result and a log, the client kit, the wiki shell, each game's puzzle file) and each game's rule fixes and dead code, as units with disjoint files. This report covers the 17 units that passed independent verification, merged into one branch.

Branch `hd-w3-all`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. Merged head before this report: `53a411eed403dd585b88aba5a3a9805b81bc0d20`. Written 2026-12-13.

**Verdict: not green, on one fault no report names.** `tests/test_tool_paths.py::test_every_path_a_tool_names_exists` and `::test_a_spectator_mode_without_its_prompt_fails` fail at the merged head. FE-4 alone causes them, not the merge: its new comment in `scripts/ci_quick.sh` names `frontend/node_modules/.vite`, a path that exists only where `frontend/node_modules` is installed or linked. They fail at FE-4's own head in a checkout without `node_modules`, and FE-4's own run passed only because its worktree links `node_modules` to `hd-bots`. Every other suite difference is one a unit's report names, with its reason. No merge had a conflict. Nothing was fixed here. The client type-checks, its 565 tests pass, and it builds. `src.server.main` imports.

## What merged

17 merges, one `--no-ff` merge commit each, in this order. No merge had a conflict. Before merging, the units' changed paths were checked for overlap (`git diff --name-status 7851c1f6f hd-w3/<unit>` for each, rename sources included): no path is changed by two units.

| # | Unit | Unit head | Files, lines (+/−) | Merge commit |
|---|---|---|---|---|
| 1 | ENG-RNG | `ae4b17b49` | 8, +633/−36 | `d33d12e5a` |
| 2 | CORE-3 | `e67cf4569` | 20, +2270/−19 | `7bf883b44` |
| 3 | FE-4 | `a0c07c266` | 14, +602/−248 | `e78b1e634` |
| 4 | MTG-5 | `a6d8cb6c0` | 9, +1568/−175 | `b46816b17` |
| 5 | SCP-4 | `7bc01bc89` | 16, +1731/−534 | `83cb6446b` |
| 6 | YGO-3 | `a34fd6ad7` | 19, +824/−1572 | `2cab32c0d` |
| 7 | MC-3 | `183d2ba16` | 16, +1021/−169 | `1c060003d` |
| 8 | MTG-17 | `d90e6011b` | 9, +1426/−264 | `427db7f93` |
| 9 | MTG-6 | `68a035126` | 37, +5070/−429 | `91cc10d87` |
| 10 | CATS-4 | `eef4cc3aa` | 25, +3453/−177 | `e1e36f4ca` |
| 11 | CLK-3 | `4c427ff74` | 12, +3768/−0 | `7690eba04` |
| 12 | PKM-3 | `6a23c62f2` | 14, +1723/−497 | `71ab6b2f7` |
| 13 | DEP-4 | `b90b4e630` | 17, +1171/−506 | `cd8b5d456` |
| 14 | FIN-4 | `97cbdfa5a` | 12, +1690/−135 | `e4433568c` |
| 15 | DEP-5 | `77a92ea87` | 7, +1771/−283 | `5caf955a1` |
| 16 | HS-4 | `af503cce0` | 13, +1036/−347 | `0233ab8ba` |
| 17 | HS-5 | `fa3cfaa5d` | 11, +731/−33 | `53a411eed` |

Merged diff from the base: `259 files changed, 30488 insertions(+), 5424 deletions(-)`.

## Left out

None.

## The Python suite

Commands, from the run's own scripts:

```
python3 <scratch>/hd/base3/run_suite.py <hd-w3/_integrate> <scratch>/hd/w3/_integrate after
python3 <scratch>/hd/base3/suite_diff.py <base3>/base.xml <w3/_integrate>/after.xml \
    --deleted tests/test_yugioh_summons.py \
    --direct <base3>/base_direct.txt <w3/_integrate>/after_direct.txt
```

| | failed | passed | skipped | xfailed |
|---|---|---|---|---|
| base `7851c1f6f` | 249 | 14457 | 205 | 163 |
| merged `53a411eed` | 280 | 15596 | 205 | 162 |

`suite_diff`: `15074 base ids, 16243 after, 1233 differences` (exit 1). 41 differences are changed or missing base ids, listed below with their units; 1192 are new ids. The only whole test file a unit deleted is `tests/test_yugioh_summons.py` (YGO-3), so it is the only `--deleted` argument; the other deleted ids sit in files that remain and print as MISSING. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing).

The 31 more failures than the base are exactly the 31 base ids that went from passed to failure below: 10 recordings, the Depths event log, 2 `test_tool_paths`, and 18 test expectations the units named.

### How each difference was matched to a unit

Every unit ran the same `run_suite.py` into `<scratch>/hd/w3/<unit>/after.xml`, at a commit whose code equals its head: for each unit, `git diff --stat <its after.head> hd-w3/<unit> -- . ':!docs'` prints nothing. `<scratch>/hd/w3/_integrate/attribute.py` reads the base, the merged run and the 17 unit runs, and for each merged difference lists the units whose own run shows the same id with the same outcome (`attribute.out`):

```
base 15074 ids, merged 16243 ids, 1248 differences     (15 of them are tests/test_yugioh_summons.py, deleted)
attributed 1246, mismatch 0, unattributed 2
UNATTRIBUTED: tests.test_tool_paths::test_a_spectator_mode_without_its_prompt_fails  passed->failure
UNATTRIBUTED: tests.test_tool_paths::test_every_path_a_tool_names_exists              passed->failure
unit differences that did not carry into the merged head:
  MC-3  tests.ai.core.test_bench::test_the_same_run_twice_gives_the_same_json_but_for_timing  passed->failure  merged: passed
```

No id has a merged outcome that differs from every unit that touched it. MC-3's `test_bench` failure was the flake its report names (it passed 2/2 at the base and 2/2 at its head on rerun); it passes at the merged head.

### Each difference and the unit that explains it

Recordings, all changed on purpose; each unit's report names its cause and asks the integration to re-record on the merged head:

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` passed → failed: ENG-RNG (the deal comes from `state._rng`; the human mulligans to 6), MTG-5 (a choice keeps priority, a no-op is refused; keywords `[] -> ['flying']`), SCP-4 (18 `scp_*` CardData keys and 8 SCP GameStateResponse keys deleted from every mode's state), MTG-6 (UB cuts, Duress declares its target, Multiversal Passage's trigger). MTG-17 reports Magic's recording unchanged by its own change.
- `[hearthstone]`: ENG-RNG (deal and first player), SCP-4 (deleted keys), HS-5 (every snapshot carries `mode_state`).
- `[pokemon]`: ENG-RNG (deal; 64 → 46 snapshots, winner changes), SCP-4, PKM-3 (Rare Candy no longer listed; 64 → 138 snapshots; one turn line per turn and seat).
- `[yugioh]`: SCP-4, YGO-3 (turn line, card text, Yugi's list).
- `[minecraft]`: ENG-RNG (deal), SCP-4, MC-3 (57 refused plays write no line; `minecraft_exposed_targets {}` and `mode_state` in all 136 snapshots).
- `[finance]`: ENG-RNG (deal), SCP-4, FIN-4 (23 refused plays write no line; the block prompt's `finance_combat`).
- `[depths]`: SCP-4, DEP-4 (`state.combat` → `None` at the end points), DEP-5 (7 inserted detection prompts; the recording now stops at turn 19; `tc_max`/`sc_max` follow the turn's cap).
- `[cats]`: SCP-4, CATS-4 (496 paths, each a card's `text`, now its rendered rules text).
- `[clankers]`: SCP-4 (deleted keys only).
- `[scp]`: SCP-4 (phase/step on the first turn, both seats' log lines, `scp.legal`, deleted keys).
- `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` passed → failed: ENG-RNG (the first player and the global shuffle start from another position) and DEP-4 (Sonar Jammer's drain now emits `DEPTHS_RESUPPLY` at event 389). DEP-5 reports it unchanged by its own change.

Test expectations the units changed on purpose, each with the expectation its report gives:

- MTG-5: `tests/test_engine_niche.py::test_exile_from_gy_cost_pays_and_exiles` (a person with 3 graveyard cards for a 2-card cost is now asked); `tests/test_mtg_engine_rules.py::test_cost_part_the_engine_cannot_read_is_kept_in_the_plan` and `::test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered` ("Sacrifice another creature" is now read; use "Collect evidence 4"); `tests/test_server_pending_choice_flow.py::test_session_human_pending_choice_unblocks_human_action_handler` and `::test_session_rejects_action_requests_while_waiting_for_choice` (no SPECIAL_ACTION placeholder; message "Choose first: Scry 2"); `tests/test_fae_but_mid_interceptors.py::test_card_brion_stoutarm` and `::test_card_gristle_glutton` skipped (strict xfail) → passed.
- MTG-17: `tests/test_mtg_priority_rules.py::test_paying_life_is_part_of_the_cost`, `::test_the_source_leaving_is_part_of_the_cost[Buried Treasure-...]`, `::test_tapping_another_creature_is_part_of_the_cost`, `::test_a_quoted_ability_is_the_cards_own_only_when_it_is_a_grantee`; `tests/test_fae_but_mid_interceptors.py::test_card_firdoch_core`, `::test_card_springleaf_drum`, `::test_card_great_forest_druid`, `::test_card_flamebraider`; `tests/test_any_color_mana.py::test_add_one_mana_of_any_color_produces_colorless`, `::test_add_two_in_any_combination_produces_two_colorless` (the any-colour line is now five labelled actions, the two-colour line 15; the `{C}` fallback is gone). `tests/test_mtg_mana_rules.py::test_auto_pay_does_not_spend_restricted_mana_from_a_land` is MISSING because it was renamed to `test_auto_pay_spends_restricted_mana_from_a_land_only_on_what_its_clause_admits` (new, passed).
- FIN-4: `tests/server/test_client_state_fixes.py::test_a_human_can_pass_a_finance_response_window` (Finance reports through `human_action_result`; the stand-in should store `tm.human_action_result = (True, "")`).
- DEP-5: `tests/test_mode_adapter_dead_llm.py::test_consecutive_timeouts_finish_match[depths-...]` and `::test_streak_resets_when_action_arrives[depths-...]` (they read `session._depths_consecutive_timeouts`, now `session._consecutive_timeouts`). DEP-5 gives the replacement row for `:116`, which keeps all four Depths ids; the file is SCP-4's, and the row is not applied here.

Ids deleted on purpose:

- SCP-4: the four `[scp-SCPModeAdapter-_scp_consecutive_timeouts-SCP_END_TURN-SCP]` ids of `tests/test_mode_adapter_dead_llm.py` (`test_consecutive_timeouts_finish_match`, `test_streak_resets_when_action_arrives`, `test_bot_vs_bot_broadcast_targets_all_seats`, `test_run_game_loop_records_per_turn_frame`).
- YGO-3: `tests/test_yugioh_summons.py` (whole file, 15 ids) and `tests/test_yugioh_cards.py::test_fusion_blue_eyes_ultimate`.
- MTG-6: `tests/ai/mtg/test_puzzles.py::test_sear_is_offered_with_nothing_to_target` (its premise, Sear with no target requirement, is gone).
- DEP-4: `tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call`, rewritten as `::test_a_depths_game_holds_a_depths_combat_manager` (new, passed).

New ids, 1192, every one passed but one, and each in the unit's own count: CATS-4 188, CLK-3 125, CORE-3 53, DEP-4 457, DEP-5 23, ENG-RNG 11, FIN-4 23, HS-4 37, HS-5 4, MC-3 9, MTG-17 39, MTG-5 33, MTG-6 77, PKM-3 43, SCP-4 39, YGO-3 31. The one not passed is `tests/cards/depths/test_depths_card_gains.py::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[Contingency Plan]`, DEP-4's strict xfail, which junit writes as skipped.

### The fault no report names: `test_tool_paths`

`tests/test_tool_paths.py::test_every_path_a_tool_names_exists` and `::test_a_spectator_mode_without_its_prompt_fails` passed at the base and fail at the merged head:

```
E   AssertionError: assert ['frontend/no.../ci_quick.sh'] == []
E     Left contains one more item: 'frontend/node_modules/.vite scripts/ci_quick.sh'
```

The test counts a path as existing when it is tracked or on disk (`repo_exists`, `tests/test_tool_paths.py:111-113`). FE-4's commit `540e5cf98` added a comment to `scripts/ci_quick.sh` (`:181-182`) that names `frontend/node_modules/.vite`; the base's `ci_quick.sh` does not name it (`git grep -n 'node_modules/.vite' 7851c1f6f -- scripts/ci_quick.sh` exits 1). The path is untracked and exists only where `frontend/node_modules` is installed or linked and Vite has run. FE-4's own `ci_quick.sh` change now keeps that cache out of `node_modules`, so a fresh checkout will not get it from `ci_quick`.

It is FE-4's alone, not a merge of two units:

- At the merged head, the suite ran before step 4 linked `frontend/node_modules`: 2 failed. After `ln -s <hd-bots>/frontend/node_modules frontend/node_modules`, the same file gives `3 passed`.
- A scratch checkout of `hd-w3/FE-4` (`a0c07c266`, no `node_modules`): `2 failed, 1 passed`. The same checkout at the base: `3 passed`. The checkout was removed afterwards (`<scratch>/hd/w3/_integrate/fe4_probe_tool_paths.txt`).
- FE-4's worktree links `frontend/node_modules` to `hd-bots`, whose `node_modules/.vite` exists, so FE-4's run (and every unit run) passed. FE-4's report runs `tests/test_tool_paths.py` with that link in place (its proof 6, `14 passed`) and does not name this.

The fix is FE-4's file: reword the comment at `scripts/ci_quick.sh:181-182` so it names no path, or add `frontend/node_modules/.vite scripts/ci_quick.sh` to `tests/fixtures/tool_paths_baseline.txt`. Not applied here.

### Cross-unit claims checked at the merged head

- MTG-17 said that at its head alone a text loyalty −N on a registered planeswalker counts twice, and that MTG-5's `20dab87d5` makes it count once on the merged head. MTG-17's probe at the merged head (`PYTHONPATH=. python3 <scratch>/hd/w3/MTG-17/text_loyalty_probe.py`): `text loyalty actions offered: []` / `no text -3 offered`. No text loyalty line is offered for Ral, so nothing counts twice.
- DEP-4 asked to check that MTG-5's cost parse does not raise on SUBS/ABYS abilities and Weapon attaches. At the merged head the only Depths ids that differ from the base are the five listed above (the recording, the event log, DEP-4's renamed test and DEP-5's two timeout ids), and all 457 of DEP-4's new ids have the outcome they had at DEP-4's head.
- CORE-3 said SCP-4's engine change might move `tests/ai/core/test_bench.py`'s SCP numbers. Every `test_bench.py` id passes at the merged head (no difference from the base).
- Breaks one unit named for another unit of this wave, now resolved at the merged head: FE-4 → MC-3 (`/new-game` writes no `blurb` or `accent`; `grep -n -iE 'accent|blurb' .claude/commands/new-game.md` finds only "sodium-accented" at `:261`); FE-4 → FIN-4 (the Finance storage calls are inside `try`, `SettingsPopover.tsx:30`, `:40`); ENG-RNG → FIN-4 (`src/engine/finance_turn.py` has no `random`).

## The client

From `hd-w3/_integrate/frontend`, with `node_modules` linked to `hd-bots/frontend/node_modules`:

- `npx tsc --noEmit`: exit 0, no output.
- `npx vitest run`: exit 0, `Test Files 65 passed (65)`, `Tests 565 passed (565)`. No failure, so the base was not run for comparison.
- `npm run build`: exit 0, `✓ built in 1.84s`.

## The server import

`python3 -c "import src.server.main"` from the merged root: exit 0.

## Addressed to this integration, not done

The run's brief forbids changing a source file except to resolve a merge conflict, and no merge conflicted. So none of these was applied; each stays for the coordinator or the next wave:

- Re-record the ten client-state recordings on the merged head (`python3 -m tests.server.snapshot_recorder <mode> --write`), asked by ENG-RNG, MTG-5, SCP-4, YGO-3, MC-3, MTG-6, CATS-4, PKM-3, DEP-4, FIN-4, DEP-5 and HS-5; and the Depths event-log fixture (`--write`), asked by ENG-RNG and DEP-4.
- DEP-5's replacement row at `tests/test_mode_adapter_dead_llm.py:116` (the two Depths ids above).
- SCP-4: `tests/test_mode_adapter_dead_llm.py:11`'s docstring still lists SCP.
- ENG-RNG: `tests/test_hearthstone_rng.py::_play_case`'s docstring (only the first-player shuffle in `mode_adapter.py` still draws from the global random) and `tests/test_pokemon_rng.py:4` ("seeded from one draw of the global random when that is None").
- MTG-17: `tests/test_any_color_mana.py`'s two flipped tests and its module docstring describe the deleted `{C}` fallback; rewrite them to the expectations above, or delete them.
- The 18 flipped test expectations above (MTG-5, MTG-17, FIN-4, DEP-5), each with the expectation its report gives.
- FE-4's `test_tool_paths` fault above.

## Breaks for others: next wave's intake, by owning unit

Each item names the unit whose report raised it, in brackets. Owners are the ones the reports name; where a report names none, the item sits under a "no unit named" heading. Paths and line numbers are as the reports give them, at each unit's own head.

### Every port unit (MTG-9, HS-9, PKM-8, YGO-10, SCP-6, CLK-B1, DEP-10, FIN-9, MC-11, CATS-6)

- [CORE-3] `state_digest` reads no card owner or controller: on a shared battlefield a Grunt of seat 0 and one of seat 1 give one digest. Put controllers in `facts`, or the beam merges positions that differ in who controls a card.
- [CORE-3] For the PLAN §5 budget table: replays match actions by `Action.id`, so a line that plays a card drawn in world 1 stops there in other worlds; 10% of Duel replays ended early this way.

### CATS-5 (or the later Cats unit that deletes the interceptor path)

- [CATS-4] Once `src/engine/cats.py`'s interceptor path goes, these are dead in `src/cards/cats/CATS/`: every `*_setup` function (commanders 5, sleek 5, fluffy 5, scrappy 4, sneaky 3, snacks 5, trinkets 6), the trigger builders (`_on_win_trigger`, `_on_lose_trigger`, `_on_enter_pile_trigger`, `_on_round_start_trigger`, `_on_round_end_trigger`, `_on_pile_cap_trigger`, `_pile_score_mod`, `_on_claim_trinket_pile`), the Mood rule functions and `_mood_setup_factory`, each file's `from src.engine import ...` block and `cats_mood_rule`. The `make_*_card` builders can then give way to `CardSpec` data, and `test_cats_first_set_effect_coverage` can go.
- [ENG-RNG] `cats.py:282-284`, `:411-413`, `:833-835` still build their own `random.Random` (CATS-4/5 named).
- [CATS-4] A literal purity check (`import src.engine.cats_core` with nothing else from `src`) needs a light `src/engine/__init__.py` or the core outside `src/engine/`.

### CATS-6

- [CATS-4] No puzzle position is known to move under the core's rules (inferred, not run). The `position` builder puts a deck's unnamed cards in the library in deck order, unshuffled.

### CATS-7 and the other Hard-bot units

- [CORE-3] The Duel fixture cannot separate Hard from Regular (no turn fills either budget; Hard vs Regular 0.52 [0.50, 0.55]). It is not a Hard benchmark.

### CATS-8 (and every board that adopts ActionLog)

- [CATS-4] `card_def.flavor` exists on every card; the Sneaky value is `CardSpec.sneaky`.
- [FE-4] ActionLog can now be mounted with `[]` before the state loads. `LOG_LINES_AT_REST` is exported from `ActionLog.tsx` but not from the kit's `index.ts` (FE-1's file).

### CATS-9 (the wiki)

- [CATS-4] The glossary needs "pile cards", "behind" and "As Counter". `tests/cards/cats/test_cats_cards_census.py::served_payload` builds the census payload; `src/wiki/cats.py` can take its card keys from it.

### CATS-10 (retune the decks)

- [CATS-4] The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare compare their own 0 under highest-wins, so as Counter they win only against a Pounce worth 0. Five of the six decks hold at least one.

### CLK-5

- [CLK-3] The core keys cards by name; MIRTH's two "Affection.exe" cards need different names.

### CLK-6

- [CLK-3] Automatic armor can destroy a host the same hit would leave alive (Thick Hide, Tungsten Carapace). Pinned by `tests/test_clankers_core.py::test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it`. CLK-6 decides armor's "may".

### CLK-7

- [CLK-3] The core's catalog lives in `src/cards/clankers/CLAN/data/`, whose package `__init__.py` imports the old `clan_*` modules and so `src.engine.clankers`. Deleting the old cards means rewriting `src/cards/clankers/CLAN/__init__.py` and `src/cards/clankers/__init__.py`.
- [CLK-3] `clankers-forge-discount-buys-the-foreman` stays xfailed (its loader runs the old engine).
- [ENG-RNG] `clankers_turn.py:505-518` on the global random (CLK-7), and `clankers.py:296-298` (ENG-RNG named CLK-3, which built a separate core and left `clankers.py` alone; the line is unchanged at the merged head).

### CLK-B1

- [CLK-3] `to_json(state)` is the port's `facts`; a `view` must hide the opponent's hand and both libraries, ids included (ids follow library order after the shuffle).

### DEP-6

- [DEP-4] Stalker Sub gains 1 Sonar on every dive or surface of itself, while its text says Crush-Dive. Sonar Jammer's drain is a proxy for its printed text.
- [DEP-4] Silent Service Doctrine gains on every `DEPTHS_BECOME_UNDETECTED` of its controller's Vessel, even one that was not detected.
- [DEP-4] Wire-Guided Spread checks its 2-band range after the cost is paid: an out-of-range target costs 1T and does nothing.
- [DEP-4] Glass-Sphere Observer's ability says "Draw and gain TC." and only gains.
- [DEP-4] The Vent default change alters unprinted ABYS tuple cards; their rendered text must follow `make_vent_setup`'s arguments.
- [DEP-4] `depths_intercept_once` (Decoy Buoy) is read by nothing; Magma Intake's granted dict uses key `effect`, so it grants nothing; Contingency Plan's and Final Surge's X are strict xfails.

### DEP-7

- [DEP-4] A person has no ability button (`depths.tsx` never reads `onActivateAbility`).
- [DEP-5] Every card plays as a Vessel, "Free" costs; `useDepthsGame.ts`'s `canIntercept` is no longer read by the board and can go.
- [DEP-5] `depths_mode.handle_action` should check that answer ids are strings: a hand-made request whose `attacker_id` is a list raises inside the game loop.

### DEP-8

- [DEP-4, DEP-5] A game holds two `DepthsCombatManager`s: `game.combat_manager` (touched only by `session.py:599`'s guarded read) and `depths_turn`'s own `_combat_mgr`.
- [DEP-5] The attacker and interceptor ownership checks live in `_volley` and `_read_interception`, not in `_validate_attacker` / `can_intercept`, which bots and the puzzle loader call.
- [ENG-RNG, DEP-5] `depths_turn.py:248`, `:252-254` on the global random; `src/ai/depths_adapter.py:435` builds `random.Random()` from OS entropy when no rng is passed.

### DEP-9

- [DEP-5] The phase label `PRECOMBAT_MAIN`; the standing sentences "Click one of your vessels…", "Click an enemy Vessel or the enemy Flagship to fire.", "Your turn — deploy / dive / engage.", "No active Doctrines."; the end screen; the move log lines kept from `_add_log`; the engine-worded attack refusals (`vessel is tapped`).

### DEP-10

- [DEP-4] The medium Maneuver activates Battery Reroute whenever payable and banks Sonar at 10, so skipped bodies are almost never affordable at Regroup.
- [DEP-4] `_ability_can_activate` treats an Exhaust ability as used only if `activations_this_turn > 0`; the engine refuses it by `once_per_game_used`.
- [DEP-4] `tests/ai/depths/puzzle_setup.py` offers `activate_ability` with `targets=()`, now refused "Needs a target" for a targeted ability, so no position can offer one.

### DEP-11

- [DEP-4] `depths_tournament_adapter.py:153-160` answers Regroup with the Maneuver policy, so tournament play differs from server play.

### FIN-5 and FIN-8

- [FIN-4] `FinanceGameView.tsx` renders `ChoiceModal` with `hand={[]}`, so the discard choice shows names and "cost · type" lines, not card faces.
- [FIN-4] `finance_combat` is sent only while a block is asked (FIN-3's suggestion to send declared attackers back to the attacker's board is not taken).

### FIN-6

- [FIN-4] `tests/test_finance_play_validation.py:73` is the last caller of `_cast_response_to_stack`; once it calls `_response_cost`, the wrapper can go.
- [FIN-4] Rebalancing Halt ("Target Trader cannot attack this turn") resolves with no target asked.

### FIN-7

- [FIN-4] The response path's cost (`_response_cost`) skips the QUERY_COST reduction the play path applies.
- [ENG-RNG] `fina/quant.py:1036-1041` on the global random.

### HS-6

- [HS-4] Hero-power cost reads stay at the printed cost: `hearthstone_legal_actions.py:259`, `hearthstone_adapter.py:1089`, `:1188`, `:1451`, `:1495`, `:1608`, `Game.use_hero_power` (`game.py:1097-1105`) and `HearthstoneModeAdapter.get_hero_power_cost`. Rift Conflagration's modifier does nothing until they price through `effective_cost` and spend through `spend_modifiers`; `test_hero_powers_stay_at_their_printed_cost_on_every_path` should then become "the next hero power after Rift Conflagration costs 0".
- [HS-4] A card that registers a `permanent` interceptor never reruns its setup when it enters the battlefield again (`pipeline/handlers/zone.py:531`): Ignis Ascendant loses its spell damage and spark trigger after a return and replay.
- [ENG-RNG] `mode_adapter.py:509-511`'s first-player shuffle is the last Hearthstone draw from the global random.

### HS-8

- [HS-4] The client marks a hand card playable by its printed cost (`useHSGame.ts:120-135`, `parseMana`).
- [HS-5] `useHSGame.canUseHeroPower` and `HSHeroPortrait` read `hero_power_cost || 2`, so a 0-cost hero power counts as 2.

### HS-14 or HS-3's owner

- [HS-4] `tests/hearthstone/unhappy/test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw` is flaky: it seeds the global `random`, but Nat Pagle draws from the state's RNG, unseeded there, so about 2% of runs fall outside 2..8.

### HS track (no unit named)

- [HS-4] Silence removes a minion's interceptors (`pipeline/handlers/misc.py:81-85`) but not the cost modifier its aura wrote, so a silenced Mana Wraith or Sorcerer's Apprentice keeps its modifier, even after it dies.

### MC-4 (with MC-9 and MC-10 where named)

- [MC-3] `mc.avatar_attack` still takes a bare `target_id`; two tests call it with no column (MC-4, MC-9).
- [MC-3] A blocker deals back `get_power` without the night/pack/lord bonuses an attacker gets (a rule question; MC-4, MC-10).
- [MC-3] `declare_attackers` and `declare_blockers` silently drop an illegal attacker or block when the rest is legal.
- [MC-3] `_run_human_turn` ends a turn without asking after 200 actions, refused ones included (`minecraft_turn.py:116`).

### MC-9

- [MC-3] The client still offers Explore on a level-3 biome and the day discount after it was used; the engine now says why it refuses.

### MC-12

- [MC-3] `exposed_grid_targets` and `mc_human_players` are read only by the legacy bot.

### MC-13

- [MC-3] The Minecraft log has no line for any bot move, and a block's line reads "Human acted.".
- [MC-3, FIN-4] A move answered after the game ends has its log line written after the loop's final broadcast, so the last pushed state lacks it (`base.py` `submit_human_action`, SRV-2's contract; FIN-4 sees the same for Finance and Depths and names SRV-3).

### MTG-6 (its next round, or the next owner of the real-set card files)

- [MTG-17] Cavern of Souls (`lost_caverns_ixalan.py:4946`), Secluded Courtyard (`foundations.py:11649`) and Eclipsed Realms (`lorwyn_eclipsed.py:6823`) must record `obj.state.chosen_type` as they enter; Pit of Offerings (`lost_caverns_ixalan.py:2137`) must exile its targets into `obj.state.exiled_with_source`. None is served.
- [MTG-6] Not served: Jackdaw Savior's death filter (`bloomburrow.py`) hears only a ZONE_CHANGE to a graveyard, and a destroy moves the card with none.

### MTG-6b

- [MTG-17] In the mana execution (`priority.py:4255-4275`), use `ability.restriction` / `ability.restriction_text` instead of `parse_spend_restriction(ability_line)`; the minimum is `source=source` at `:4261` and `:4273`. Until then hand-tapped Cavern / Secluded Courtyard / Eclipsed Realms mana admits no spell.
- [MTG-5, MTG-6] Three Steps Ahead and Insatiable Avarice need per-mode cast targets under Spree; Avarice is offered and its cast changes nothing (refused "nothing happened" in the recorded game). Three Steps Ahead's stored text differs from the printed card (MTG-6's reading of the printed card is from memory, unchecked).
- [MTG-6] Tersa Lightshatter and Cori Mountain Monastery need a land play from exile under a permission (`priority.py` `get_legal_actions`).

### MTG-7

- [MTG-17] With mana actions off the client list, auto-pay spends every served source's colours, Gene Pollinator's included.
- [MTG-17] Costs auto-pay pays beyond {T} (Starting Town's life, Gene Pollinator's taps) change state directly in `ManaSystem.pay_cost` with no TAP or LIFE_CHANGE event (with MTG-9).

### MTG-9

- [MTG-5] The human mulligan: `game._resolve_mulligans` calls the handler without awaiting it.
- [MTG-17] The auto-pay events above.

### MTG-11

- [MTG-6] `mtg-seam-rip-takes-squelcher` needs re-posing (Seam Rip's target is a pending choice; it now carries `after: [MTG-11]`). Boomerang Basics is never cast by the medium bot in 6 Izzet games. `mtg-sear-needs-a-target` has no `guarded` (p1's own Squelcher is a legal target).

### MTG-17 (named by MTG-5; open after this wave)

- [MTG-5] `mana.summoning_sick` asks "entered since the current turn began", which is wrong under CR 302.6 on the opponent's turn and after a change of control (Llanowar Elves that entered on A's turn are offered `mana:0` on B's turn; a Bear whose control A gained this turn can attack). MTG-17 made it read `is_creature` (its report, "The mana reader as built"); its report does not claim the CR 302.6 part. MTG-5's step 3.1 (`can_pay_activation` reading it) is undone for the same reason.

### Next owner of `src/engine/priority.py`

- [MTG-6] `_required_targets_exist` reads only a card's own `target_requirements`, so a `make_modal_resolve` spell whose every mode targets is offered with nothing to target. Offer it only when at least `min_modes` of its modes have their targets. Abrade, Archenemy's Charm and Get Out were cut for it and can come back; the census rule `modal_with_an_untargeted_mode` would then be relaxed.
- [MTG-6] Kicker and optional additional costs are never offered by the cast path (`priority.py`, `casting_costs.py`) and nothing sets `spell.state.kicked`: Burst Lightning (Mono-Red ×4) never deals 4.
- [MTG-6] Deceit (cut) needs the colours of mana spent kept on the spell (`priority.py` and `mana.py`).

### Next owner of `src/engine/stack.py` (no unit this wave)

- [MTG-6] Every permanent spell with no `resolve` gets the stack's text resolver (`SpellBuilder.cast_spell`, `_create_resolve_from_text`). Still hit: Doomsday Excruciator, Quantum Riddler, Nova Hellkite, Sentinel of the Nameless City, Unholy Annex, Vivien Reid. Root fix: only an instant or sorcery gets the text resolver.
- [MTG-6] A spell's resolve is not handed its X.

### Next owner of `src/cards/interceptor_helpers.py`

- [MTG-6] Helpers written in more than one set file this wave: `_permanent_spell_resolves_by_entering` (9 files), `_resolving` (4), `_mana_value` (4), `_target_ids`, `_optional_cost_on_cast`, `_may_discard_then`, `_left_battlefield`, `_exile_until_this_leaves`, `_discard_a_card` (2 each). MTG-6's report has the table naming the files.
- [MTG-6] `make_modal_resolve` keeps only the first pick of a mode requirement that takes two (`_target_handler`).
- [MTG-6] `make_additional_land_play` grants the extra land only from the next TURN_START.
- [MTG-6, MTG-17] `becomes_copy_of`: a copy does not take keywords its source prints only in text and keeps its own printed keywords; it does not copy triggered or static abilities (Superior Spider-Man, Mockingbird cut). Unserved callers: `outlaws_thunder_junction.py:3633`, `:6616`, `wilds_of_eldraine.py:5950`.
- [ENG-RNG] Global-random calls in card code: `interceptor_helpers.py:4391`, `:4846`, `avatar_tla.py:5235-5236`, `outlaws_thunder_junction.py:4492-4493`, `final_fantasy.py:4473`, `:4503`; MTG-6 adds Consult the Star Charts' random order and Tersa's random card.

### Next owner of `src/engine/mana.py`

- [MTG-6] Badgermole Cub needs an event when a creature is tapped for mana, by hand or by auto-pay (`ManaSystem.pay_cost`).
- [MTG-6] Zhao, the Moon Slayer (cut) needs `mana.mana_abilities` to ask the abilities query, so "loses all abilities" takes a land's text mana abilities.

### Next owner of `src/engine/casting_costs.py` (MTG-5's cost choices)

- [MTG-17] A hand-tapped "Tap an untapped permanent you control" taps the first eligible permanent, a land included, while auto-pay prefers one that makes no mana. Both read printed types for "Tap an untapped creature".

### MTG engine, no unit named

- [MTG-5] DESTROY and OBJECT_DESTROYED both put an indestructible creature in the graveyard. `Game.check_state_based_actions` (`game.py:454`) and `mode_adapter.py:424` do not read indestructible either (MTG-5 named ENG-RNG and MC-3; neither changed it).
- [MTG-5] A defender is never asked to block an attack on its planeswalker (`combat.py`, `_declare_blockers_step` matches `defending_player_id == player id`).
- [MTG-6] Sunspine Lynx: no "damage can't be prevented" (`pipeline/core.py`, the PREVENT phase).
- [MTG-6] Spider-Sense (cut): a triggered ability on the stack as a target (`targeting.py`).
- [MTG-6] Ward: `make_ward` emits COUNTER_SPELL_UNLESS_PAY, which `game.py`'s counter glue counters with no chance to pay.
- [MTG-6] A DISCARD event with an amount and no card discards nothing (`pipeline/handlers/draw.py`); 23 such payloads remain in the real-set files.
- [MTG-6] `parse_activation_cost` reads "Exile this card" but not "Exile this enchantment" (`activated.py`).
- [MTG-6] `turn_state`'s life-lost tally counts LIFE_CHANGE only, not damage to a player.
- [MTG-6] Activated-ability effects receive targets as `Target` objects on some paths and bare ids on others.
- [MTG-6] Waterbend's "tap artifacts and creatures to help" is not offered (`bending.py`).
- [ENG-RNG] `src/engine/lander.py`: `turn_data['_library_search_resolver']` has no setter, so the Lander stub always takes the first basic land.
- [MTG-17] `src/ai/engine.py` has 12 ruff F findings at the base and at the head.

### Custom-set owner and engine (no unit named)

- [MTG-5] Changeling cards do not count for a creature-type graveyard cost ("an Elf card"); no engine path reads changeling.

### PKM-4

- [PKM-3] A Pokémon Tool sent as `PKM_PLAY_CARD` answers "Unknown card type for PKM_PLAY_CARD" (`pkm.py`, `handle_action`).

### PKM-5

- [PKM-3] Rare Candy's pair rule needs a Stage 1 object somewhere in the game, and `evolve_pokemon` deletes the card it evolves with, so with no Wartortle left, Rare Candy with Squirtle and Blastoise ex is refused.

### PKM-6

- [PKM-3] `_check_and_log_kos` writes KO lines from the board, not from engine events. The bot's turn writes no log lines.

### PKM-8 (with PKM-9 where named)

- [PKM-3] `PokemonSeatBots` lives in `src.server`, which `src.ai.core.fork` cuts, so a fork of a served game has `pokemon_ai_handler = None` and a bot seat's card choices inside the fork use the non-bot fallback.
- [PKM-3] The legacy bot takes its retreat target from a context built at turn start (asked 15 times in 20 games to retreat to a Pokémon no longer on its Bench) and retries a refused Ultra Ball on each pass (PKM-8, PKM-9).
- [CORE-3] Fill `facts` with damage counters and attached Energy (PLAN §4.9 item 26).

### PKM track (no unit named)

- [PKM-3] The Codex referee and the puzzle loader leave a Trainer's target choice open for a non-bot seat, as at the base.

### SCP-5

- [SCP-4] `useSCPGame.ts:254` applies the HTTP answer's `new_state` whenever it arrives; End Turn's answer is the state before the bot's turn and can overwrite a newer pushed state. The client should ignore an answer older than a pushed state.
- [SCP-4] Pass the new SCP log icon keys to ActionLog's icons map: advance, contain, run, layer, free, trap, expose, breach, gain, win.

### SCP-6

- [CORE-3] `scp_digest` (`tests/test_scp_actions.py:138-139`) renumbers SCP facts in its own walk, so `active_player` is `#1` for either seat. Move SCP onto `GamePort.facts` and `state_digest(game, port.facts(game))`.
- [SCP-4] The puzzle loader sends a layer placed `new_cell` as a place-less play, which the engine now refuses (`puzzle_setup.py:365-366`); `play_card` now takes `target=('new',)`, so the fix is one line.
- [SCP-4] NEUTRALIZE_CHOOSER stays with the Foundation (SCP-3's open question, for SCP-6 or the owner).

### SCP-8 / YGO track

- [SCP-4] `/bot-game` still plays SCP through `run_turn` (`bot_game.py:612`, the generic loop): there the Insurgency's adapter still makes the Foundation's rez, and the end-of-turn discard is random. `/bot-game` seats now read their profile difficulty, so an easy or hard request plays that tier where it was always medium.

### SCP track

- [ENG-RNG] `scp.py:299-313` `game_rng` is on the global random.

### SRV-3 (wave 5) and the server files

- [YGO-3] `chain_links` stays in `src/server/models.py` and `frontend/src/types/game.ts`.
- [MC-3] `tests/test_minecraft_client_state.py:131` asserts `minecraft_exposed_targets == {}`; drop it when the field is deleted.
- [FIN-4] A reporting engine's move line is written after the engine's answer; when that move ends the game, `run_game_loop`'s final `broadcast_state` runs first, so the final pushed state lacks it (Finance and Depths).
- [DEP-5] `game.ts`'s `depths_combat` type (`:456-462`) lacks `power`, `detected`, `cost` and `interceptors`.
- [MC-3] The route answers a taken move with "Action processed", not the engine's message (`routes/match.py`; no unit named).
- [YGO-3] `GameSession.ygo_ai_strategy` (`src/server/session.py:212` at the merged head) has no reader or writer, and its comment is false. MTG-5 owned `session.py` this wave and left it.
- [YGO-3] Ruff F errors at the base, unchanged: `match.py` (3), `bot_game.py` (1).

### YGO-4 (and the owners of `yugioh_legal_actions.py`, YGO-4..7)

- [YGO-3] The docstring at `src/engine/yugioh_turn.py:779` names Extra Deck mechanics.
- [YGO-3] Marshmallon's battle-indestructible interceptor, now in every deck, does nothing until battle destruction emits YGO_DESTROY.
- [YGO-3] `legal_yugioh_actions` breaks ties between equal names by raw object id, so a change in the number of id draws reorders those choices.

### YGO-6, YGO-12, YGO-13

- [YGO-3] The rules sheet's Extra Deck line in `frontend/src/data/rulesSheets/yugioh.md` is wrong now (YGO-6 or YGO-13).
- [YGO-3] The client's Extra Deck counter and window are always 0 and empty (YGO-6 or YGO-12).

### YGO-7

- [ENG-RNG] `yugioh_turn.py:87`, `:94` on the global random.

### YGO-9

- [YGO-3] Polymerization (Kaiba), Black Illusion Ritual and Relinquished (Spellcaster) do nothing.

### YGO-11

- [YGO-3] `scripts/play/variant_tournament.py` and `scripts/play/beyond_kamigawa_wet_test.py` keep their own per-seat dispatchers; `variant_tournament.py`, `yugioh_codex_match.py`, `deck_builder.py` and `deck_quality.py` keep their own deck tables.

### T3 (W12)

- [FE-4] Twelve test files no longer need their own storage shim: `discoveryStore.test.ts`, `gameStore.test.ts`, `IntroScreens.test.tsx`, `EngineRack.test.tsx`, `EnginePicker.test.tsx`, `usePokemonGame.test.ts`, `PKMGameView.test.tsx`, `MCGameView.test.tsx`, `HSGameView.test.tsx`, `FrontDoor.test.tsx`, `SCPGameView.test.tsx`, `games/finance.test.tsx`. Keep the deliberately blocked or throwing stores in `gameStore.test.ts` and `IntroScreens.test.tsx`.
- [MTG-6] `tests/test_otj_interceptors.py` `KNOWN_FAILURES` still lists Bristly Bill, Spine Sower (`:448`); the card works and the census clears it through `OTJ_PROVED`.

### Next owner of `scripts/ci_quick.sh` (FE-4's change; found by this integration)

- [integration] `scripts/ci_quick.sh:181-182` names `frontend/node_modules/.vite`, so `tests/test_tool_paths.py`'s two path tests fail in any checkout without `frontend/node_modules/.vite` (see "The fault no report names" above). Reword the comment or add the line to `tests/fixtures/tool_paths_baseline.txt`.

### CORE-2's test

- [MC-3] `tests/ai/core/test_bench.py::test_the_same_run_twice_gives_the_same_json_but_for_timing` flakes under machine load.

### The recorder's owner / PLAY-1

- [FIN-4] The seeded Finance recording never reaches a person's Dark Pool, targeted Order or discard.
- [DEP-5] The Depths recording now reaches `MAX_POINTS = 80` at turn 19, so its `end` snapshot (game over at turn 20) is no longer recorded; about 8 more points for Depths would keep it.

### `/new-game` (no unit named)

- [MC-3] Stage 10b (`new-game.md:230-265`) still asks for `subtitle`/`stat`/`pickerStats` in `engineMeta.ts` META and never for `frontend/src/draft/<game>.ts`. A guess from the types, not run: following it fails tsc.

### Shared files with no unit this wave

- [ENG-RNG] `src/engine/types.py:1638-1641`: the `rng_seed` comment says it is for coin flips "used by tests"; it now seeds every shared-engine shuffle (PLAN §7 `types.py` list).
- [DEP-5] `GameState.depths_combat` (`types.py:1658-1662`) is declared and read by nothing (PLAN §7 `types.py` list).
- [MTG-5] `ActionValidator` (`priority.py`) is unused but exported by `src/engine/__init__.py` (`:93`, `:213`), for the first unit that edits that file.
- [SCP-4] `ARCHITECTURE.md:103` (the server supplies the bot Foundation's rez policy) and `:105` (`_serialize_scp_state`) are stale.
- [DEP-5] `prompts/ultra_ai/depths.md` says `DEPTHS_DECLARE_ATTACKERS` is an ENGAGEMENT action; it is now sent from Maneuver. Its agent exits when it is not the active seat, so it is not asked to defend.
- [DEP-5] `src/engine/depths_combat.py:27` imports `DETECTION_DIFFICULTY` unused (ruff F401, at the base too).
- [ENG-RNG, DEP-4] Every `Event` draws an id from `uuid4`, and queries build `Event`s, so in a seeded game one extra `get_power` / `has_ability` call shifts every later id and every id-ordered tie.

### For the coordinator

- [MTG-5] The brief's scope change holds: `combat.py`'s three functions were MTG-5's, and the human mulligan goes to MTG-9.
- [MTG-6] Two kept cards under 8 copies (Sunspine Lynx, Tersa Lightshatter, owner `engine`) and Insatiable Avarice kept with owner `MTG-6b` against the brief's letter; the coordinator decides.
- [CORE-3] Three departures from its brief's wording (the Duel fixture's 20 life and one shared list; Proof 4n reversing `__init__.py` with `fork.py`; Proof 4d's in-process check), each explained in its report.

## Not done by the units, for the intake

From each report's "not done" section. ENG-RNG, SCP-4, YGO-3, MC-3, CLK-3, HS-5 and FIN-4 (apart from the recording) left nothing undone.

- MTG-5: step 3.1 (`can_pay_activation` reading `mana.summoning_sick` instead of the flag) and its regression test, because `summoning_sick` gets CR 302.6 wrong for {T} abilities (see MTG-17 above). Its brief's "`tests/test_mtg_engine_rules.py` must pass unchanged" could not hold with step 5 (two tests named above).
- MTG-17: its proof 8 (`ci_quick` exit 0) cannot pass while the full suite has the base's 249 failures.
- MTG-6: Sunspine Lynx and Tersa Lightshatter kept under 8 copies; Insatiable Avarice kept with owner `MTG-6b`; Sear's `guarded` not added (p1's own Squelcher is a legal target); Waterbend paid in mana only; four cards never fired in its fire check.
- CATS-4: the purity check in the brief's exact form cannot pass while `src/engine/__init__.py` imports the pipeline; the 21 puzzle positions were not run on the core (the loader is CATS-6's).
- DEP-4: step 4 has no commit of its own (its deletions are in step 2's); Decoy Buoy's `depths_intercept_once`, Magma Intake, and Contingency Plan's and Final Surge's X are left for DEP-6.
- DEP-5: the `tests/test_mode_adapter_dead_llm.py:116` row (SCP-4's file) is left for the integration.
- HS-4: its planning probes import the deleted `_mana_cost`, so its head table comes from a behaviour probe; test 9 rebuilds a game after each human play.
- PKM-3: its brief's `probe_gate.py` calls the deleted `_execute_attack` and was not rerun; the property test runs 30 decisions a game, not 40.
- CORE-3: three departures from its brief's wording, each explained in its report.
- FE-4: no `/deslop` or review pass (both need a subagent, which the run allowed none of); the `glow` animation deleted against the brief's wording, since nothing uses it.

## How this was checked

- Worktree `hd-w3/_integrate`, sparse (`src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude`), branch `hd-w3-all` from `7851c1f6f`.
- Scratch, all under `<scratch>/hd/w3/_integrate/`: `notes.md` (merge log), `unit_files.tsv` (each unit's changed paths), `after.xml`, `after.pytest.log`, `after_direct.txt`, `suite_diff.out`, `attribute.py` and `attribute.out`, `fe4_probe_tool_paths.txt`, `tsc.out`, `vitest.out`, `build.out`.
- No source file was changed. The only file this report's commit adds is this one.

## Closing

Written 2026-12-13 by the wave's closer at `df26804b9`, then amended after the verifier at `4856945d5` ("After the verifier"); this section and one test docstring are the only changes after it. **Verdict: green.** Every test that fails here fails at the base, and every changed outcome is one a unit's report or this closing explains. FE-4's `test_tool_paths` fault is fixed at its cause, and the test now gives the same verdict on every machine. The 18 test expectations the units named are applied, each checked against the rule or the card's text and shown to fail with its unit's source change reversed, except two that hold at both commits. All ten client-state recordings and the Depths event log are re-recorded, after every difference in them was traced to a unit's report. No source change of a unit was found wrong. Suite: `249 failed, 15627 passed, 205 skipped, 162 xfailed` at `df26804b9` (base `249 failed, 14457 passed, 205 skipped, 163 xfailed`; merged head before this closing `280 failed, 15596 passed, 205 skipped, 162 xfailed`). The client type-checks, its 565 tests pass and it builds.

### What was fixed

| Fault | Fix | What proved it |
|---|---|---|
| `tests/test_tool_paths.py::test_every_path_a_tool_names_exists` and `::test_a_spectator_mode_without_its_prompt_fails` failed in any checkout without `frontend/node_modules`, because FE-4's comment at `scripts/ci_quick.sh:181-182` named the untracked path `frontend/node_modules/.vite` | The comment now says "the default .vite folder inside node_modules", which names no repo path (`ce682bc8a`). The baseline was left alone: listing the path there would hide the next one. | A sparse checkout of the merged head with no `frontend/` folder (`git worktree add --no-checkout`, then `sparse-checkout set src tests scripts prompts docs .claude .codex`): `2 failed, 1 passed` before the fix, `3 passed` after. With `node_modules` linked (this worktree): `3 passed`. |
| The class: the test counted a path as existing when git tracked it *or* the disk had it, so an installed or generated path passed on a machine that had it and failed on one that did not. FE-4's own run passed that way, because its worktree links `node_modules` to `hd-bots`. | `repo_exists` now asks git alone: a tracked file, or a folder holding one (`6383e67f9`). Tracked files still count when a sparse checkout leaves them off disk. | With the tightened test: base `7851c1f6f` `3 passed`; FE-4's head `a0c07c266` `2 failed, 1 passed`; this worktree with `node_modules` linked and the old comment `2 failed, 1 passed` (it passed before the tightening). At the merged head the tightened rule flags exactly the one `ci_quick.sh` line and nothing else, so no baseline line was needed. |

### Test expectations the units named, applied

Each was checked against the rule or the card's text and the unit's report. "Reversed" means the unit's source files reversed in this worktree (`git diff 7851c1f6f..HEAD -- <files> | git apply -R`, the tests run, `git checkout -- <files>`); each of those files equals the unit's own head at this head.

| Tests | New expectation, and the rule | Unit, commit | Reversed, it fails with |
|---|---|---|---|
| `tests/test_engine_niche.py::test_exile_from_gy_cost_pays_and_exiles` | With three graveyard cards for "Exile two cards from your graveyard", the activation pays nothing and asks (`exile_from_graveyard`, min = max = 2, the three cards as options); the answer exiles exactly the two chosen and stacks the ability. The player paying a cost chooses how (CR 601.2h, 602.2b). | MTG-5, `697f3b482` | `activated.py`, `combat.py`, `priority.py`, `session.py`: `nothing is paid before the choice, got [EXILE, EXILE, ACTIVATE]` |
| `tests/test_mtg_engine_rules.py::test_cost_part_the_engine_cannot_read_is_kept_in_the_plan`, `::test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered` | The unread cost part is now "Collect evidence 4" (MTG-5 reads "Sacrifice another creature"). The second test puts a mana-value-4 card in the graveyard, so the printed cost could be paid, and the ability is still not offered; the same set-up with "Exile a card from your graveyard" is offered. | MTG-5, `697f3b482` | They pass at both: "Collect evidence" is unread at the base and at the head. They are guards of MTG-16's rule (an unread part refuses the ability), moved to a part that is still unread. |
| `tests/test_server_pending_choice_flow.py::test_session_human_pending_choice_unblocks_human_action_handler` | `_get_human_action` returns `None` once the choice is answered, and the choice is gone: answering a choice is not a pass, so the same player gets priority again (CR 117.3c). | MTG-5, `697f3b482` | `assert PlayerAction(type=SPECIAL_ACTION, ...) is None` |
| `tests/test_server_pending_choice_flow.py::test_session_rejects_action_requests_while_waiting_for_choice` | `/action` during an open choice answers `"Choose first: Scry 2"`. | MTG-5, `697f3b482` | `'Waiting for pending choice; use /choice' == 'Choose first: Scry 2'` |
| `tests/test_mtg_priority_rules.py::test_paying_life_is_part_of_the_cost`, `::test_the_source_leaving_is_part_of_the_cost[Buried Treasure-...]`, `::test_tapping_another_creature_is_part_of_the_cost`, `::test_a_quoted_ability_is_the_cards_own_only_when_it_is_a_grantee` | "Add one mana of any color" is offered once per colour and adds the colour named (Starting Town's "{T}, Pay 1 life: Add {G}." adds G and costs a life; Buried Treasure's adds G and is sacrificed; Springleaf Drum offers five lines once a creature can be tapped, adds G and taps both; the granted line is five lines). A player chooses the colour as the ability resolves (CR 106.1, 605); colourless was the engine's stand-in. | MTG-17, `de3024232` | `mana.py` and MTG-17's five other files: the old single line is offered (`'{T}: Add one mana of any color.' != '{T}: Add {W}.'`), and `_produce` finds no `... Add {G}.` line (`StopIteration`) |
| `tests/test_fae_but_mid_interceptors.py::test_card_firdoch_core`, `::test_card_springleaf_drum`, `::test_card_great_forest_druid` | Each adds W, U, B, R and G over its five actions. The Drum gets five creatures to tap, one per action, since the land helper untaps only the Drum. The creature helper now taps for every offered action, as the land helper does. | MTG-17, `de3024232` | `expected to produce W, got ['C']` (each) |
| `tests/test_fae_but_mid_interceptors.py::test_card_flamebraider` | "Add two mana in any combination of colors" is 15 actions (a colour twice included); the RG action adds R and G, and both stay in the pool restricted to Elemental spells. That is the half of the printed restriction the engine reads: "or activate abilities of Elemental sources" is unread, so this mana pays no Elemental's activated ability (`_may_spend`, as at the base). | MTG-17, `de3024232` | `assert 1 == 15` |
| `tests/test_any_color_mana.py::test_add_one_mana_of_any_color_produces_colorless`, `::test_add_two_in_any_combination_produces_two_colorless` | Renamed `::test_add_one_mana_of_any_color_is_one_action_per_colour` (five actions `mana:0:W` to `mana:0:G`, each adds its colour to the pool) and `::test_add_two_in_any_combination_is_one_action_per_pair` (15 actions; `mana:0:RG` makes two MANA_PRODUCED of amount 1, R and G). The module docstring no longer describes the colourless fallback. | MTG-17, `de3024232` | `['mana:0'] == ['mana:0:W', ...]`; `assert 1 == 15` |
| `tests/server/test_client_state_fixes.py::test_a_human_can_pass_a_finance_response_window` | The test's stand-in for the engine stores `tm.human_action_result = (True, "")` as it reads the pass, as `_response_window` does, and the session returns `(True, "")`. | FIN-4, `7ede38d94` | `finance_turn.py`, `modes/finance.py`: `(True, 'Action accepted') == (True, '')` |
| `tests/test_mode_adapter_dead_llm.py::test_consecutive_timeouts_finish_match[depths-...]`, `::test_streak_resets_when_action_arrives[depths-...]` | DEP-5's row: the Depths adapter reads `session._consecutive_timeouts`, the shared loop's counter; the four Depths ids keep their names. | DEP-5, `cb677d911` | `depths_mode.py`: the same two ids fail |
| `tests/test_fae_but_mid_interceptors.py::test_card_brion_stoutarm`, `::test_card_gristle_glutton` | No change: they pass as written, now that MTG-5 removed their strict xfail and pays these costs by choice. | MTG-5 | (applied by MTG-5) |

Also applied, as the reports asked: SCP-4's line (`tests/test_mode_adapter_dead_llm.py`'s docstring no longer lists SCP, which plays its own turns), and ENG-RNG's two docstrings (`tests/test_hearthstone_rng.py::_play_case`, `tests/test_pokemon_rng.py:4`), in its wording (`cb677d911`, `7e225abba`).

### Ids the units removed

Each is covered by the test that replaced it, or its code is gone by the plan; none was restored.

| Id (MISSING) | Unit | What covers it |
|---|---|---|
| `tests/ai/mtg/test_puzzles.py::test_sear_is_offered_with_nothing_to_target` | MTG-6 | It asserted the bug (Sear offered with no target). `tests/cards/mtg/test_mtg_cards_lorwyn_eclipsed.py::test_sear_deals_4_to_a_creature_and_is_not_offered_without_one` asserts the fix and Sear's 4 damage. |
| `tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call` | DEP-4 | Rewritten as `::test_a_depths_game_holds_a_depths_combat_manager`: the same spy, now a Depths manager built once with no argument. The old test said it held only "until the server's MTG combat read is guarded (SRV-2, then DEP-4)". |
| `tests/test_mtg_mana_rules.py::test_auto_pay_does_not_spend_restricted_mana_from_a_land` | MTG-17 | Renamed `::test_auto_pay_spends_restricted_mana_from_a_land_only_on_what_its_clause_admits`, which keeps every old assertion (`{G}` with no spell refused, `{1}` paid, Cavern tapped) and adds the spell the clause admits. |
| The four `[scp-SCPModeAdapter-...]` ids of `tests/test_mode_adapter_dead_llm.py` | SCP-4 | `tests/test_scp_server_turns.py::test_bot_against_bot_pushes_to_both_seats_and_records_a_frame_per_turn` checks the broadcast and the per-turn frame on a real match. The timeout streak has nothing to guard: a person's SCP match is driven by its requests, with no engine wait to time out, and SRV-2 refuses an SCP Ultra seat. |
| `tests/test_yugioh_summons.py` (15 ids) and `tests/test_yugioh_cards.py::test_fusion_blue_eyes_ultimate` | YGO-3 | They tested `yugioh_summon.py` (Fusion, Synchro, Xyz, Link, Ritual, Pendulum), which PLAN §2.2 row 4 deletes with the legacy Extra Decks. `tests/test_yugioh_decks.py::test_every_offered_deck_is_legal` asserts every deck is legal with an empty Extra Deck. |
| This closing's renames: the two `tests/test_any_color_mana.py` ids and `test_the_source_leaving_is_part_of_the_cost[Buried Treasure-{T}, Sacrifice this artifact: Add one mana of any color.-...]` | MTG-17's expectations | Their new ids above (the parameter carries the line text, so the Buried Treasure id now ends `Add {G}.-added0-ZoneType.GRAVEYARD]`). |

### The recordings

Method, for each mode: record to scratch at the head (twice; byte-identical), diff the whole recording against the fixture with every differing path grouped. Then, in scratch copies of the head (`git archive`, then `git apply -R` of each unit's `src` diff, the recorder and the Depths-log test included), put back the source of the units whose reports name the mode, and record again. For every mode and the Depths log that records the old fixture exactly, so no difference comes from a unit no report names: not MTG-17 or HS-4 (each reports its mode unchanged), not CORE-3, CLK-3 or this closing. Then each named unit was kept alone, with the others put back, to check that its share is the one its report describes, and the head was checked to be the sum of those shares. Where two named units meet in one game, the head was also stepped one unit or one commit at a time. Only then was each mode written (`28080c6bd`, `df26804b9`); each written fixture equals the checked scratch recording.

| Mode | Snapshots | Each unit's share, kept alone; and the head |
|---|---|---|
| mtg | 160 → 160 | ENG-RNG: the deal (the human mulligans to 6: Stock Up, Duress, ...), from snapshot 0. MTG-5: 148 of 160 differ from point 6 (an answered choice keeps priority), and printed `flying` in `keywords`. MTG-6: the UB list (hand from snapshot 0: Requiting Hex). SCP-4: the deleted keys only. At the head the game is ENG-RNG's deal with MTG-6's list; MTG-5 then adds the keywords and, from point 40, keeps the human in the main phase after it answers Multiversal Passage's shockland choice. |
| hearthstone | 50 → 52 | ENG-RNG: the deal and the first player (the bot goes first; the human holds The Coin on turn 2). HS-5: `mode_state` on all 50 snapshots, nothing else. SCP-4: keys only. Head = ENG-RNG's game plus `mode_state` and the deleted keys, exactly. |
| pokemon | 64 → 42 | ENG-RNG: the deal (Pidgey → Charmander), 46 snapshots, the winner `#2` → `#3`. PKM-3: Rare Candy no longer listed (from snapshot 26), 138 snapshots, one turn line per turn and seat. SCP-4: keys only. On ENG-RNG's deal, PKM-3 stepped commit by commit changes play outside the log at one commit only, `07b19b95f` (its step 4, the `_retreat` fix): at point 13 the bot's Lapras keeps its three Water Energy, where before two were paid for a retreat that moved nothing; 46 → 42. |
| yugioh | 42 → 34 | YGO-3: Yugi's new list (a different game; Gamma The Magnet Warrior), `extra_deck_sizes` 0, one turn line per turn, card text. SCP-4: keys only. Head = YGO-3's game plus the deleted keys. |
| minecraft | 136 → 134 | ENG-RNG: the deal. MC-3: outside the log only `minecraft_exposed_targets {}` (272 paths) and `mode_state` (136); in the log 57 refused "Human crafted ..." lines and the game-ending "Human acted." are gone, nothing added. SCP-4: keys only. Head = ENG-RNG's game with MC-3's share, exactly (the same 57 and 1 lines). |
| finance | 150 → 162 | ENG-RNG: the deal, 144 snapshots. FIN-4: 23 refused "Human played ..." lines and the last "Human declared blockers." gone; `mode_state.finance_combat` at the 7 block prompts (14 snapshots). SCP-4: keys only. ENG-RNG's deal puts a Dark Pool Flash Order in the human's hand, which FIN-4's own run never met. Stepped commit by commit on that deal: step 1 the log only; step 3 `finance_combat`; step 4 the game from point 26, because the Order's target ("Choose an opposing Trader to deal 2 damage") is now asked before the bot acts, where it stayed open through the bot's turns (144 → 162); step 7 `finance_dark_pool` reads `"staged"` for the other seat and the feed says "Human staged a Dark Pool Order."; steps 2, 5 and 6 nothing. |
| depths | 164 → 162 | DEP-4: `state.combat` → `None` at the end points (4 paths). DEP-5: 7 detection prompts inserted, the recording stops at turn 19, `tc_max`/`sc_max` follow the turn's cap. SCP-4: keys only. At the head the end points are gone (DEP-5), and DEP-4's `combat: None` shows instead at DEP-5's 7 detection prompts, both viewers (14 paths), the only other combat points. |
| cats | 32 → 32 | CATS-4: 496 `text` paths, each a card's rendered rules text. SCP-4: the 8 state keys. Head = the two, exactly. |
| clankers | 50 → 50 | SCP-4 only: with it put back, the fixture records exactly. |
| scp | 32 → 32 | SCP-4 only: with it put back, the fixture records exactly. Outside the deleted keys: the log lines of both seats, `scp.legal` on all 32 snapshots, and phase/step `PRECOMBAT_MAIN`/`MAIN` on the person's first turn (10 snapshots), as its report lists. |
| Depths event log | 665 events, 29 turns → 651, 30 turns, same winner `#7` | ENG-RNG: the first player (`GAME_START` at event 2) and the shuffle, 649 events and 30 turns. DEP-4: Sonar Jammer's drain emits `DEPTHS_RESUPPLY` (one event at 389 on the old game). Head = ENG-RNG's game with two such events inserted (at 244 and 532), nothing else. |

### After the verifier

The verifier ran the suite at `7b94c4506` and matched the numbers below. It reversed each unit's source in scratch copies (FIN-4, MTG-5, MTG-17 and DEP-5 fail as the expectations table says), re-recorded every mode and the Depths log with the named units put back (each gave the old fixture), played SCP, Cats and Depths against the medium bot on its own server, and opened SCP in a browser. Its verdict: the closing holds. It returned two findings, both worst 1.

| Finding | Worst | What became of it | Proof |
|---|---|---|---|
| Flamebraider's expectation said its mana stays in the pool "restricted to Elemental spells, as printed". The card prints "Spend this mana only to cast Elemental spells or activate abilities of Elemental sources", and the engine reads only the first half, so this mana cannot pay an Elemental's activated ability. The test asserts only `restriction_text == 'Elemental spells'`, so it does not lock the gap in. | 1 | The wording is fixed: the expectations table above and the test's docstring now say which half the engine reads (`4856945d5`). The gap is not new: it is the same at the base, and MTG-17's report lists the activated-ability halves of Flamebraider, Eclipsed Realms and Secluded Courtyard as unread. It goes to wave 4 below. | `_may_spend` (`src/engine/mana.py:1014-1027`) refuses restricted mana for a cost with no card or one on the battlefield, which covers every activated ability; `parse_spend_restriction`'s docstring (`:1765-1767`) says the same. The test passes with the new docstring (`1 passed`). |
| The medium Depths bot took no REGROUP action in any of 56 Regroup phases in seeded bot-against-bot games. This is not a fault of the closing. | 1 | Listed, not fixed. DEP-4's report gives the same result (base 0 of 247, head 0 of 251) and files the cause for DEP-10: the medium Maneuver spends on Battery Reroute and banks Sonar at 10, so skipped bodies are never affordable at Regroup. PLAN §4.9 item 87, which went to DEP-4, is still true in play. It goes to wave 4 below. | The verifier's seeded games through `/bot-game`'s `start_bot_game` and `run_bot_game` (`rng_seed` 11): with global seed 1, 35 Regroup phases (the game ran twice, byte-identical); with global seed 2, 21. Recounted here from its event logs: no Regroup phase holds an event between its start and its end. |

### Final numbers

- **Python suite**, `run_suite.py` at `4856945d5`, after the verifier: `249 failed, 15627 passed, 205 skipped, 162 xfailed, 51 warnings in 403.92s`. Against the closer's run at `df26804b9` (`suite_diff.py <closer>/after.xml after.xml`): `16243 base ids, 16243 after, 0 differences`. The closer's run at `df26804b9`: `249 failed, 15627 passed, 205 skipped, 162 xfailed, 51 warnings in 331.99s`. Base `7851c1f6f`: `249 failed, 14457 passed, 205 skipped, 163 xfailed`. The merged head before this closing (`53a411eed`): `280 failed, 15596 passed, 205 skipped, 162 xfailed`.
- **suite_diff**, `suite_diff.py base.xml after.xml --deleted tests/test_yugioh_summons.py --direct base_direct.txt after_direct.txt`: `15074 base ids, 16243 after, 1208 differences`. **No id that passed at the base fails, and no base failure changed its outcome**: the 249 failures are the base's 249.
  - 2 CHANGED, skipped → passed: `test_fae_but_mid_interceptors::test_card_brion_stoutarm` and `::test_card_gristle_glutton` (MTG-5 removed their strict xfails; junit writes an xfail as skipped).
  - 11 MISSING: the 8 the units removed and the 3 this closing renamed, each in "Ids the units removed". `tests/test_yugioh_summons.py`'s 15 ids are set aside by `--deleted`.
  - 1,195 NEW: the integration's 1,192 and the 3 renamed ids. All passed but one, DEP-4's strict xfail `tests/cards/depths/test_depths_card_gains.py::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[Contingency Plan]`.
  - xfailed 163 → 162: Brion and the Glutton left, Contingency Plan joined.
  - Against the merged head before this closing (`suite_diff.py <_integrate>/after.xml after.xml`): 34 differences, all among the 31 ids the integration listed as passed → failure. 28 go failure → passed, and 3 go failure → renamed and passed. Nothing else changes.
  - The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing).
  - No test failed for time, so none needed a rerun alone.
- **Client**, from `frontend/`. No client file changed since `53a411eed`. Vitest and the build ran with a scratch `cacheDir` (configs that import the real ones, as `ci_quick.sh` writes them), `--minWorkers=1 --maxWorkers=2`, and the build into a scratch `--outDir`; `hd-bots/frontend/node_modules/.vite` kept its mtimes. `npx tsc --noEmit` exit 0, no output; `npx vitest run` `65 passed (65)` files, `565 passed (565)` tests; `npx vite build` exit 0, `built in 1.83s`. Again at `4856945d5`, after the verifier, the same way: tsc exit 0, no output; `65 passed (65)` files, `565 passed (565)` tests; build exit 0, `built in 1.94s`; the `.vite` mtimes unchanged.
- `python3 -c "import src.server.main"`: exit 0, at both commits.

### Still open for wave 4

The intake above ("Breaks for others") stands as filed, except what this closing settled: every item "Addressed to this integration" (the re-recordings, the 18 expectations, DEP-5's row, SCP-4's and ENG-RNG's docstrings, MTG-17's `test_any_color_mana.py`) and "Next owner of `scripts/ci_quick.sh`" (the `test_tool_paths` fault). From this closing's own work:

- **The recorded Finance game now reaches a person's Dark Pool Order.** ENG-RNG's deal gives the human a Dark Pool Flash Order, so FIN-4's target prompt and face-down staging are in the recording. The recorder's owner and PLAY-1 item ("never reaches a person's Dark Pool, targeted Order or discard") narrows to the discard at Market Close: the only choice type in the recording is `target`.
- **The recorded Pokémon game shows PKM-8's bot fault.** At point 13 the legacy bot's retreat is now refused before its cost (PKM-3 step 4), where it used to pay two Water Energy and move nothing. That is the stale retreat target filed for PKM-8 and PKM-9.
- **`test_tool_paths` no longer reads the disk.** A tool that names a generated or installed path (a build output, `node_modules`) now fails the test on every machine, not only where the path is missing. Such a path is reworded, or listed in `tests/fixtures/tool_paths_baseline.txt` by the unit that owns the baseline that wave (§4.3).
- **Two moved guards.** `test_mtg_engine_rules.py`'s unread-cost tests now use "Collect evidence 4", which no unit has read yet. When one does (MKM's Collect evidence as an activation cost), they flip again and need the next unread phrase.
- Pre-existing lint in two files this closing edited, left for their owners: `tests/test_engine_niche.py` has 9 ruff F findings (unused `CostStep` and `p2`), as at the base; `tests/test_any_color_mana.py` has 2 (an unused `Color`, one `p2`), down from 4.
- **The medium Depths bot does not act in REGROUP** (the verifier's finding above). PLAN §4.9 item 87 went to DEP-4, whose report finds the medium bot still takes no REGROUP action (0 of 251) and files the cause (Battery Reroute and banked Sonar) for DEP-10. DEP-10's row does not name it.
- **Restricted mana pays no activated ability** (the verifier's finding above). The "or activate an ability of ..." half of Flamebraider's, Eclipsed Realms' and Secluded Courtyard's restriction is unread, for the next owner of `mana.py`.
- The closer opened no game in a browser. The verifier opened one SCP match in a browser: the board rendered, Gain, Draw and End Turn worked, the bot's turn ran, and the console showed no error. The other nine games were not opened, as in waves 1 and 2.

How this was checked: no stash, reset, clean or rebase ran. Source was reversed in this worktree only for test runs (MTG-5's four files, MTG-17's six, FIN-4's two, DEP-5's `depths_mode.py`), each restored with `git checkout`. The counterfactual recordings ran in scratch copies of the head. The no-`node_modules` checkout was a sparse `git worktree` in scratch, removed afterwards. The scripts (`rec_all.sh`, `cf.sh`, `cf_plan.txt`, `cmpfix.py`, `share.py`, `recdiff.py`, `logdiff.py`), the recordings and the suite logs (`after.xml`, `after_direct.txt`, `suite_diff.out`) are in the scratch folder `hd/w3/_close/`, outside the repository, with `notes.md`. The runs after the verifier (`after.xml`, `after_direct.txt`, `suite_diff.out`, `vs_closer.out`, `client/`) are in `hd/w3/_close/final/`.
