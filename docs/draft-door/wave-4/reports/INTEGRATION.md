# Wave 4 integration

Goal of the wave (PLAN §4.5 to §4.7): the foundations (the bot ladder on SCP, an honest `ci_quick`, zone gating, one server loop with a result and a log, the client kit, the wiki shell, each game's puzzle file) and each game's rule fixes and dead code, as units with disjoint files. This report covers the 18 units that passed independent verification, merged into one branch.

Branch `hd-w4-all`, base `360f486bf9d7b959676b83b138be66c6ae843623`. Merged head before this report: `25d9bbbf672fe0278781feb017fedfc1f6a9472c`. Written 2026-12-14. `<scratch>` below is the run's scratch folder, outside the repository.

**Verdict: not green.** Two things fail at the merged head:

1. **A fault of the merge, MTG-6b with MTG-18.** Three ids that MTG-18 added fail: `tests/test_phase5b_spell_copy.py::test_three_steps_ahead_counter_mode`, `::test_three_steps_ahead_copy_mode_makes_a_token_copy` and `tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py::test_three_steps_ahead_counters_copies_and_loots_as_printed`. They pass at MTG-18's head. They answer Three Steps Ahead's Spree prompt with `{'index': i}` and expect the mode's target to be asked at resolution; MTG-6b's cast path takes an option's id and asks a mode's target at cast. No report names these three ids failing.
2. **The suite command, as written, stops at collection.** CATS-5 deleted the old Cats engine; `tests/ai/cats/test_puzzles.py` still imports it, and CATS-6, which moves that loader onto the core, is left out. Plain `pytest` ends `Interrupted: 1 error during collection`. CATS-5's report names this. The suite was run a second time past the collection error to compare every id.

Every other suite difference is one a unit's report names, with its reason. No merge had a conflict. Nothing was fixed here. The client type-checks, its 639 tests pass, and it builds. `src.server.main` imports.

## What merged

18 merges, one `--no-ff` merge commit each, in this order. No merge had a conflict. Before merging, each unit's changed paths were listed (`git diff --name-status -M 360f486bf hd-w4/<unit>`, rename sources included): 281 paths, none changed by two units.

| # | Unit | Unit head | Files, lines (+/−) | Merge commit |
|---|---|---|---|---|
| 1 | T4 | `0f3e3b8ca` | 7, +410/−25 | `e5dab3102` |
| 2 | SCP-6 | `8eda210fd` | 21, +2325/−53 | `2641ed1c8` |
| 3 | MTG-19 | `a53be681b` | 9, +1258/−59 | `92f614698` |
| 4 | HS-6 | `23bc93adb` | 25, +1649/−764 | `811d1c64f` |
| 5 | CATS-5 | `214be291a` | 31, +2279/−6349 | `8d34f787d` |
| 6 | PLAY-1 | `f698bd44a` | 7, +1347/−0 | `50dda0664` |
| 7 | DEP-6 | `8569bf174` | 23, +2098/−727 | `d23748a25` |
| 8 | MTG-6b | `671c96133` | 13, +1869/−756 | `6b9b18599` |
| 9 | MTG-18 | `03a6dd589` | 27, +1944/−1222 | `9f83ef9bd` |
| 10 | MTG-7 | `b32c3740f` | 13, +1811/−219 | `ba47fe254` |
| 11 | DEP-7 | `7c3e686e1` | 9, +1737/−214 | `f00f20d8d` |
| 12 | DEP-13 | `e38814018` | 4, +511/−83 | `670c2e5f1` |
| 13 | PKM-4 | `939f04612` | 23, +2471/−644 | `23866144a` |
| 14 | YGO-4 | `c60531a23` | 11, +1260/−347 | `a13d6b228` |
| 15 | FIN-6 | `a27349713` | 24, +2602/−1083 | `6578d9031` |
| 16 | FIN-5 | `7eb33717c` | 12, +1693/−147 | `e1fb3be5b` |
| 17 | MC-4 | `1627637e2` | 13, +1083/−94 | `8d37fd7fe` |
| 18 | CLK-4 | `b372da0db` | 9, +2697/−102 | `25d9bbbf6` |

Merged diff from the base: `281 files changed, 31044 insertions(+), 12888 deletions(-)`.

## Left out

- **CATS-6** (`hd-w4/CATS-6`, `186867b2d`): not merged, as the coordinator directed (it did not pass its verification). Its own report says the Regular bot's paired share against random-legal is 0.943 [0.920, 0.964] after round 3, under the 0.95 bar. Without it, `tests/ai/cats/test_puzzles.py` cannot import (it reads the Cats engine CATS-5 deleted), which stops a plain pytest run at collection and fails `tests/test_suite_census.py::test_every_test_file_collects_a_test_and_none_skips_itself`.

## The Python suite

On the Linux suite box, with the run's tools (`SUITE_TOOLS=<scratch>/hd/base4`). The base files were made the same way at `aeefe21f6`, which differs from `360f486bf` only under `docs/`.

**Run 1, the command as given** (`remote_suite.sh <merged worktree> <scratch>/hd/w4/_integrate after`, head `25d9bbbf6`):

```
ERROR tests/ai/cats/test_puzzles.py
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
3 warnings, 1 error in 77.39s (0:01:17)
pytest exit 2
```

Kept in `<scratch>/hd/w4/_integrate/run1_interrupted/`. CATS-5's report names this stop; it ran its own suite the same way as run 2.

**Run 2, past the collection error.** A copy of `remote_suite.sh` whose only change exports `PYTEST_ADDOPTS=--continue-on-collection-errors` on the box (`<scratch>/hd/w4/_integrate/tools/remote_suite_cce.sh`; the base had no collection error, so the flag changes nothing there). Same head.

```
base:  253 failed, 15612 passed, 216 skipped, 162 xfailed, 50 warnings in 470.46s
after: 273 failed, 16436 passed, 216 skipped, 158 xfailed, 50 warnings, 1 error in 1027.43s
$ python3 suite_diff.py base.xml after.xml \
    --deleted tests/test_cats_engine_patches.py tests/test_cats_p1_punchlist.py tests/test_cats_p1p2_mechanics.py tests/test_cats_trick_setup.py \
    --direct base_direct.txt after_direct.txt
16243 base ids, 17084 after, 1226 differences
```

The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing). The `--deleted` files are the four test files CATS-5 deleted; no other unit deleted a test file. The full list is `<scratch>/hd/w4/_integrate/suite_diff.txt`, grouped by unit in `classified.txt` (`tools/classify.py`: a difference in a test file a unit changed goes to that unit, and the cross-file ones to the unit whose report names them).

The failure count: 253 + 19 changed to failure − 2 changed from failure + 3 new failures = 273. The xfail count: 162 − 5 xfails now passing (PKM-4 1, DEP-6 1, FIN-6 3) + 1 new strict xfail (MTG-6b) = 158.

### Each difference, by the unit that explains it

| Kind | Count | Ids | Unit, reason |
|---|---:|---|---|
| NEW, passed | 1023 | T4 2, SCP-6 69, MTG-19 25, HS-6 42, CATS-5 24, PLAY-1 23, DEP-6 386, MTG-6b 42, MTG-18 25, MTG-7 18, DEP-7 19, DEP-13 9, PKM-4 53, YGO-4 37, FIN-6 132, FIN-5 3, MC-4 13, CLK-4 101 | each unit's added tests; every count equals the unit's report |
| NEW, skipped | 1 | `tests.test_mtg_cast_path_w4::test_insatiable_avarice_search_mode_puts_the_card_searched_on_top` | MTG-6b: a strict xfail naming `library_search.py`'s shuffle-after-top fault (the XML records xfail as skipped) |
| NEW, error | 1 | `::tests.ai.cats.test_puzzles` | CATS-5: the loader imports the deleted engine (CATS-6 left out) |
| NEW, failure | 3 | `test_phase5b_spell_copy::test_three_steps_ahead_counter_mode`, `::test_three_steps_ahead_copy_mode_makes_a_token_copy`, `test_mtg_cards_outlaws_thunder_junction::test_three_steps_ahead_counters_copies_and_loots_as_printed` | **no report: fault of the merge, MTG-6b × MTG-18** (below) |
| MISSING | 157 | `tests.ai.cats.test_puzzles::*` (144); 13 ids deleted inside kept Cats files | CATS-5 (the 144: the import error; the 13: deleted, each with its covering test in CATS-5's table) |
| MISSING | 6 | 4 `test_mtg_deck_census::test_a_modal_spell_whose_every_mode_targets_is_untargeted[...]`, `test_warp_casting::test_one_warp_per_card_definition`, `::test_warp_cast_marks_card_def_used` | MTG-6b: renamed (the new names are among its NEW) |
| MISSING | 2 | `test_phase5b_spell_copy::test_three_steps_ahead_pump_mode`, `::test_three_steps_ahead_copy_mode_emits_stack_copy` | MTG-18: deleted with the modes the printed card does not have |
| MISSING | 1 | `test_hearthstone_cost::test_hero_powers_stay_at_their_printed_cost_on_every_path` | HS-6: replaced by `test_hearthstone_play::test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path` |
| MISSING | 1 | `test_yugioh::test_special_summon` | YGO-4: deleted with the action |
| MISSING | 5 | `test_finance_card_bugs::test_bug4_dma_etb_sets_upgrade_flag`, `::test_bug17_rebalancing_halt_undeclares_attacker`, `test_finance_interceptors::test_direct_market_access_registers_alpha_query_static`, `test_finance_hf_pending_choice::test_sub_penny_intercept_no_attackers_short_circuits`, `test_finance_human_prompts::test_a_targeted_card_takes_the_target_sent_with_it[Pre-Market Raid]` | FIN-6: each pinned a break or a deleted name |
| CHANGED failure → passed | 2 | `test_client_state_matches_recording[clankers]`, `[minecraft]` | T4: package `uuid4` draws no longer shift the game's ids on Linux |
| CHANGED skipped → passed | 5 | `test_depths_card_gains::...[Contingency Plan]`; `test_finance_dark_pool_orders::...[Crossed Market]`, `[Payment for Order Flow]`, `::test_fired_dark_pool_order_goes_to_its_owners_graveyard`; `tests.ai.pokemon.test_puzzles::test_expected_action_is_legal[pokemon-promote-one-prize]` | DEP-6 (1), FIN-6 (3), PKM-4 (1): strict xfails now passing, marks removed or kept as the reports say |
| CHANGED passed → failure | 1 | `test_client_state_matches_recording[depths]` | T4 (cap 132), DEP-6, DEP-7: changed on purpose; the integration re-records |
| CHANGED passed → failure | 1 | `test_client_state_matches_recording[finance]` | T4 (cap 123, the discard), FIN-5, FIN-6: changed on purpose |
| CHANGED passed → failure | 1 | `test_client_state_matches_recording[hearthstone]` | HS-6: the coin toss draws from the game's RNG |
| CHANGED passed → failure | 1 | `test_client_state_matches_recording[mtg]` | MTG-7: log lines, no `mana:` actions for the person, option labels |
| CHANGED passed → failure | 1 | `test_client_state_matches_recording[yugioh]` | YGO-4: battle through the pipeline, the position lock |
| CHANGED passed → failure | 1 | `test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture` | DEP-6: the event log changed on purpose (Sonar Jammer, detect payload) |
| CHANGED passed → failure | 1 | `test_depths_rules::test_combat_reads_the_one_detection_table` | DEP-6: the unused `DETECTION_DIFFICULTY` import dropped (brief step 3.9) |
| CHANGED passed → failure | 1 | `test_suite_census::test_every_test_file_collects_a_test_and_none_skips_itself` | CATS-5: `tests/ai/cats/test_puzzles.py collects no test` |
| CHANGED passed → failure | 3 | `test_phase5b_altcost::test_spree_opens_mode_prompt_on_cast`, `::test_spree_single_mode_pay_and_targets`, `::test_spree_multi_mode_pay` | MTG-6b: Spree answered by option id, a mode's target asked at cast |
| CHANGED passed → failure | 4 | `test_phase5b_opponent_choice::test_rush_of_dread_{sac_mode_opens_opponent_prompt,sac_destroys_half_rounded_up,sac_no_creatures_noop,discard_mode}` | MTG-6b: same cause |
| CHANGED passed → failure | 1 | `test_fae_but_mid_interceptors::test_card_springleaf_drum` | MTG-6b: a hand-tapped "tap an untapped creature" cost asks which creature |
| CHANGED passed → failure | 2 | `test_phase5b_spell_copy::test_three_steps_ahead_draw_mode`, `::test_three_steps_ahead_all_modes` | MTG-6b names both flips (fail at its head); MTG-18 rewrote them to the printed modes with `{'index': i}` answers, so they still fail. Same class as the merge fault below |
| CHANGED passed → failure | 1 | `test_scp_actions::test_fork_is_independent_and_cheap` | flaky, named by SCP-6, PLAY-1, DEP-6, MTG-6b, MTG-18, PKM-4, YGO-4, FIN-6, FIN-5 and MC-4: a 15 ms wall-clock bound; the box measured `15.33` ms. Here at the merged head it passed twice (`{4: 3.4, 8: 3.4, 12: 3.33}` and `{4: 3.23, 8: 3.42, 12: 3.57}` ms) |

Not a difference on the box: `test_client_state_matches_recording[cats]` and `[pokemon]` fail there at the base and still fail (T4 fixes their Linux cause; CATS-5 and PKM-4 then change those games on purpose). On this Mac, `tests/server` at the merged head gives `7 failed, 48 passed`: the recordings of mtg, hearthstone, pokemon, yugioh, finance (`assert 80 == 123`), depths (`assert 80 == 132`) and cats (`recorder failed for cats`), each named above or by CATS-5 and PKM-4. Clankers, Minecraft and SCP pass.

### The fault of the merge: MTG-6b × MTG-18

The three new ids pass at MTG-18's head and do not exist at MTG-6b's head. A scratch worktree at MTG-18's head, then the same with only MTG-6b merged in:

```
MTG-18 head (03a6dd589):  tests/test_phase5b_spell_copy.py tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py -> 16 passed
+ merge hd-w4/MTG-6b:     5 failed, 11 passed
  test_three_steps_ahead_counter_mode, ::test_three_steps_ahead_copy_mode_makes_a_token_copy,
  ::test_three_steps_ahead_draw_mode, ::test_three_steps_ahead_all_modes,
  test_mtg_cards_outlaws_thunder_junction::test_three_steps_ahead_counters_copies_and_loots_as_printed
```

The failing lines at the merged head:

```
test_phase5b_spell_copy.py:220: AssertionError: PendingChoice(choice_type='spree', ... prompt='Three Steps Ahead: choose one or more modes' ...)
test_phase5b_spell_copy.py:295: AssertionError: Invalid choice: f242c8ee
mtg_card_kit.py:208: choice 'Three Steps Ahead: choose one or more modes' refused [{'index': 0}, {'index': 1}, {'index': 2}]: Invalid choice: {'index': 0}
```

Cause: MTG-18's tests send `{'index': i}` (`test_phase5b_spell_copy.py:123`, `test_mtg_cards_outlaws_thunder_junction.py:68`) and answer the counter target after `resolve_top`. MTG-6b's cast path (commit `97ba74157`) takes an option's id (`["0"]`, `["0", "1", "2"]`) and asks each chosen mode's target at cast, before payment. MTG-6b's report gives the new answers for the two older ids; the same change fits the three new ones. Both reports asked the integration to check Three Steps Ahead with cast-time targets end to end; this is that check failing in the tests. A guess, not run: the card's corrected modes (MTG-18) declare `targets_required`, so once the tests answer by id and give the counter target at cast, they should pass. The fix belongs to the owner of `tests/test_phase5b_spell_copy.py` and the Outlaws card test, and is not made here.

### Local runs at the merged head (this Mac)

To place faults before the box finished: the MTG units' files (`test_phase5b_spell_copy.py`, `tests/cards/mtg`, `test_mtg_{resolution,cast_path,engine_rules,session}_w4.py`, `test_ward.py`, `test_mtg_deck_census.py`, `test_spree.py`, `test_phase5b_otj_spree_final.py`, `test_warp_casting.py`): `5 failed, 277 passed, 1 xfailed`, the five above. SCP, the walk and `tests/ai/core`: `355 passed`. Depths (`tests/test_depths*.py tests/cards/depths tests/ai/depths`): `2 failed, 1081 passed`, the two DEP-6 ids above. Finance, Pokémon and Hearthstone: `1721 passed`. Yu-Gi-Oh!, Minecraft, Cats and the census: `1 failed, 949 passed, 1 xfailed, 1 error`, the Cats census and import error. Clankers: `387 passed, 2 xfailed`.

## The client

From `frontend/` at the merged head, with `node_modules` linked to `hd-bots`':

- `npx tsc --noEmit`: exit 0, no output.
- `npx vitest run`: `Test Files 70 passed (70)`, `Tests 639 passed (639)`, exit 0. No failure, so the base was not run.
- `npm run build` (`tsc && vite build`): exit 0, `✓ built in 1.48s`.

`python3 -c "import src.server.main"` from the merged root: exit 0.

## Not done here

The run's brief allows no source change except to resolve a conflict, and there was none. So these, which the units' reports hand to "the integration", are left for the next wave and listed first in the intake below: the seven recordings and the Depths event log are not re-recorded; CATS-5's recorder patch is not applied; the census entries are not deleted; the MTG end-to-end checks the reports ask for (Badgermole Cub with auto-pay and hand-tapped mana, Sunspine Lynx against prevention, Three Steps Ahead with cast-time targets, a Spree cast through ChoiceModal) were not run, except that the Three Steps Ahead tests above show that pair failing.

## Breaks for others, by owning unit (the next wave's intake)

Gathered from every merged unit's "Breaks for others" section. Each line ends with the unit that reported it. Where a later unit in this wave already did what an earlier one asked, the line says so; that is what its report says, not a check run here.

### The wave's integration (left undone here: the brief allows no source or fixture change)

- Re-record the client-state recordings on the merged head: `depths` (T4, DEP-6, DEP-7), `finance` (T4, FIN-5, FIN-6), `hearthstone` (HS-6), `mtg` (MTG-7), `pokemon` (PKM-4; 42 to 116 snapshots), `yugioh` (YGO-4), and `cats` after applying CATS-5's recorder patch (its report, "The recorder patch"; the `_hand_ids` and `_cats_candidates` hunks may need applying by hand beside T4's recorder edits). T4's end guard then shows whether Depths' 132-point and Finance's 123-point caps still reach game over. (T4, HS-6, CATS-5, DEP-6, DEP-7, MTG-7, PKM-4, YGO-4, FIN-5, FIN-6)
- Re-record `tests/test_depths_event_log_unchanged.py`'s fixture. (DEP-6)
- `tests/test_depths_rules.py::test_combat_reads_the_one_detection_table`: assert `not hasattr(depths_combat, "DETECTION_DIFFICULTY")` or delete it. (DEP-6)
- The Three Steps Ahead tests MTG-18 wrote answer the Spree prompt with `{'index': i}` and expect no target asked at cast; after MTG-6b they must answer by option id and answer the mode's target at cast. Five ids fail at the merged head (see "Faults of the merge"). (MTG-6b, MTG-18)
- MTG-6b's flips in files no wave-4 unit owns: `tests/test_phase5b_altcost.py` (3), `tests/test_phase5b_opponent_choice.py` (4), `tests/test_fae_but_mid_interceptors.py::test_card_springleaf_drum`; MTG-6b's report gives each new expectation. (MTG-6b)
- `tests/test_mtg_deck_census.py`: delete the `KNOWN_GAPS` entries of Badgermole Cub and Sunspine Lynx once the end-to-end checks below pass; Three Steps Ahead's entry reason is stale. (MTG-19, MTG-18)
- End-to-end checks not run here: an auto-paid Llanowar Elves with Badgermole Cub adds the extra {G} (MTG-19's auto-pay TAP), and so does a hand-tapped one (MTG-6b's `TAP {object_id, for_mana: True}`); damage while Sunspine Lynx is on the battlefield gets past a prevention effect such as Anti-Venom's (MTG-19's PREVENT rule); Three Steps Ahead's printed modes cast with cast-time Spree targets; one Spree cast through ChoiceModal with MTG-6b's `id`/`label` options. (MTG-19, MTG-6b, MTG-18, MTG-7)
- `tests/ai/cats/puzzle_setup.py` and `test_puzzles.py` import the deleted Cats engine; CATS-6 (left out) carries the loader onto the core. Until it lands, plain pytest stops at collection and `tests/test_suite_census.py::test_every_test_file_collects_a_test_and_none_skips_itself` fails. (CATS-5)

### Coordinator (no owner named)

- `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` (15 ms wall-clock bound) and `tests/ai/scp/test_fork.py` (15 ms at turn 8) fail on a loaded suite box and pass on the Mac. Measure against an in-process baseline or keep the bound local-only. (SCP-6, PLAY-1, DEP-6, MTG-6b, MTG-18, PKM-4, YGO-4, FIN-6, FIN-5, MC-4)
- `tests/test_depths_event_log_unchanged.py` keeps its own copy of the old `seed_ids` (`:48-55`); the fix is the recorder's two id streams. (T4)
- Clankers deals by `hash(player_id)` (`src/engine/clankers.py:295-300`), so a game depends on its seat ids. (T4)
- `src/ai/core` budget: on SCP a Hard turn is 13.7 s at p95 on the box (PLAN 1.4 target 3 s); `renumber` rebuilds its id regex (`_literal_pattern`) on every `state_digest`. (SCP-6)
- The server fields CATS-8's board needs (running score, attached Trinkets, Attention marks, per-pile claim previews) are in `src/server/modes/cats.py`, not CATS-8's file. (CATS-5)
- `src/engine/types.py`: the 12 `EventType.CATS_*` and 4 `ZoneType.CATS_PILE_*` members are unused; its comments at `:644`, `:861`, `:933` point at `src/engine/cats.py`, now only the shell adapter (PLAN 7). `ARCHITECTURE.md:7` ("The games share one event-driven engine core") is false for Cats. (CATS-5)
- `src/engine/library_search.py`: "search, shuffle, then put on top" puts the card on top and then shuffles, so Insatiable Avarice loses it (a strict xfail names it). (MTG-6b)
- `src/engine/turn.py:420-428`: Magic's cleanup builds a card-less `DISCARD` to hand size and never emits it, so the maximum hand size is not enforced (CR 514.1). (MTG-19)
- Some module-level state outlives a `Game` in one interpreter (a card's own `characteristics` object is passed to `create_object`). (DEP-6)
- The verifier's `hd/w3/_close/verify/bvb.py` is missing from scratch; DEP-13's rebuilt `hd/w4/DEP-13/bvb.py` is there. (DEP-13)
- `test_bench`'s same-run flake: cause not found; the test now names its first differing game and field. (T4)
- PLAN 4.2 "Recordings": optional sentence, "The corpus test compares each file's JSON with a fresh walk, so it fails on any change to what the person is sent, the bot's play included." (PLAY-1)
- Unserved cards: Ego Drain's `discard_to_exile` is unread (`wilds_of_eldraine.py:6369`); seven Bloomburrow cards read `turn_data['life_lost_turn_<turn>_<player>']`, which nothing writes (Star Charter, Starlit Soothsayer, Flamecache Gecko, Frilled Sparkshooter, Cindering Cutthroat, Fireglass Mentor, Lunar Convocation). (MTG-19) Nova Hellkite's enters trigger and Mightform Harmonizer's landfall return `[]` and are not in `KNOWN_GAPS`; a Treasure from Monument to Endurance is offered no action. (MTG-7) Unserved X spells read X by their own workarounds. (MTG-18) Custom-set `COUNTER_SPELL_UNLESS_PAY` emitters and their tests remain. (MTG-18)

### Next owner of `src/engine/game.py` (HS-6 held it this wave)

- `_counter_spell_handler` (`game.py:764`) reads `stack_item.card_id`, which a `TriggeredStackItem` lacks: a `COUNTER`/`COUNTER_SPELL` while a trigger is on the stack raises `AttributeError` and ends the Magic game loop (It'll Quench Ya! in MTG-7's seed 20261213). (MTG-7)
- `Game.check_state_based_actions` destroys an indestructible creature on lethal damage; once it skips indestructible, remove `"lethal_damage"` from `EventPipeline._NOT_DESTRUCTION`. (MTG-19)

### Recorder (`tests/server/snapshot_recorder.py`; T4 held it this wave)

- It answers a choice with its first `min_choices` options, so Winternight Stories' discard is refused 18 times in the Magic recording. (MTG-7)
- Its Depths human sends `DEPTHS_DEPLOY_VESSEL` for every hand card; `DEPTHS_PLAY_CARD` would cover every card type. (DEP-7)

### SCP
- SCP-7: the threat ignores the events in the Insurgency's hand (breach rush and mill under-counted); the Foundation bot's caution, with the `safe_cells`/`rezzed_walls` attempt and its numbers. (SCP-6)
- SCP-8: a sentry inside the legacy Insurgency's own run still trashes the oldest breaker (`scp.py:1014`) until the legacy bot goes. (SCP-6) Do not seat a person as the Insurgency before the generic `battlefield` list stops naming the Foundation's face-down cards. (PLAY-1)
- SRV-3 or SCP-5: the generic `battlefield` and `graveyard` lists are 74 KB of a 94 KB late SCP state and no SCP client file reads them. (PLAY-1)
- SCP-5 or T3: SCP-4's walk test may be cut to the checks PLAY-1's walk does not cover. (PLAY-1)
- Board units adding `tests/play/test_walk_<game>.py` for a game whose loop runs in `/start`'s task: turn off `run_game_session`'s replay archive in that game's `WALK.running()`, and settle until `waits_on_person` or `is_finished`. (PLAY-1)

### Magic
- MTG-7's successor on the log: an `OBJECT_DESTROYED` refused for an indestructible permanent is in `state.event_log` with status `PREVENTED`; a log built from events should skip it. Auto-pay's `TAP` and `LIFE_CHANGE` now reach the log. (MTG-19)
- MTG-7's successor on the client: `counter_unless_paid` is a new choice type (`pay`/`decline`); kicker prompts still use `shockland` with `True`/`False`. (MTG-18) A Spree mode's target is a plain `target` choice with no overlay metadata; `tap` choices (waterbend help, min 0; hand-tapped Pollinator); new offers `PLAY_LAND` and `CAST_SPELL` from exile. (MTG-6b)
- MTG-9: the cast path asks `spree`, `target` and `tap` choices mid-action, which the port's `apply` must answer. (MTG-6b) While a person's own choice is open, `get_client_state` still sends the priority list (with SRV-3). (MTG-7)
- MTG-11: the bot answers Spree with the first castable mode and first legal targets; no bot played a land from exile or waterbended. (MTG-6b) The medium bot casts Burst Lightning without kicker mana and did not cast Vivien Reid. (MTG-18)
- MTG-14: the kit's `ActionLog` is not mounted; the sidebar still shows `GameLog`. (MTG-7)
- MTG-20: the cast-path kicker and optional additional costs; Hired Claw can read `life_lost_this_turn` and Sapling Nursery can register "Exile this enchantment". (MTG-19, MTG-6b, MTG-18)
- Done inside this wave, by the later unit's report: the hand path's mana tap carries `for_mana: True` (asked by MTG-19, built by MTG-6b); warp's per-definition "used" flag is deleted (asked by MTG-7, deleted by MTG-6b); the text resolver's discards ask the discarding player (MTG-19, for MTG-18's information). MTG-7's "Insatiable Avarice is offered and refused" is MTG-6b's subject: its cast half passes, its "put on top" half is the `library_search.py` fault above.
- Not served, met in passing: Sentinel of the Nameless City's Map is created without `is_token` and with no ability (`lost_caverns_ixalan.py`). (MTG-18)

### Hearthstone
- HS-7: Freezing Trap's "costs (2) more" is undone on return (`hunter.py:400-406`); a Secret can be played twice and past five; Execute and the other `create_choice_and_resolve` cards do nothing for a person; a minion burned by the full-hand rule fires no leave watchers (cost auras keep their modifier; or the owner of `interceptor_helpers.py`); a resurrected minion keeps its buffs; `make_cant_attack` minions are offered an attack that is used while prevented. (HS-6)
- HS-8: the board reads `hero_power_cost || 2` and sends no spell target, so a targeted spell from the board is refused "Choose a target". (HS-6)
- HS-9: end and start of turn are still async (`apply_hearthstone_action` for `HS_END_TURN`, `HS_ATTUNE_CARD`). (HS-6)

### Cats
- CATS-6 (left out): the puzzle loader (above); `check()`'s not-your-turn reason names a seat number (`cats_core.py:642-643`). (CATS-5)
- CATS-7: the legacy rung wraps `CatsAIAdapter(difficulty, seat).choose(state)`; Easy draws from the global `random`. (CATS-5)
- CATS-8: the new log icon keys (`trick`, `claim`, `attention`, `score`, `peek`, `shuffle`, `end`). (CATS-5)
- CATS-9: stale comments naming the old engine at `frontend/src/draft/cats.ts:22` and `src/cards/cats/__init__.py:4`. (CATS-5)
- CATS-10: `decks.py:1-6` says 4 decks and names the deleted `scripts/play/cats_tournament.py`. (CATS-5)

### Depths
- DEP-8: the turn manager passes no X to `cast_spell` (`depths_turn.py:1083-1087`); the defence context still prices an attacker Iron Discipline protects (`:715-745`). (DEP-6, DEP-7) `activate_ability` checks only the number of targets. (DEP-7) `DepthsAIAdapter.__init__` builds `random.Random()` from OS entropy when no RNG is passed. (DEP-13)
- DEP-9: the request mapping for X; a band's deploy price is `depths.deploy_cost(obj, band)`. (DEP-6) `ReplayView.tsx:326` and `SpectatorGameBody.tsx:390` pass a `canIntercept` the board no longer reads; the fire hint shows when the Vessel cannot fire; hand faces are over 8 words. (DEP-7)
- DEP-10: the medium bot aims every Action at the strongest opposing Vessel, Flagship included, and repeats a refused Crush-Depth Charges to its cap; the bot never uses Scan, the band surcharge or the loops. (DEP-6) The Maneuver keeps only the body's cost, so Black Demon X-7 is short at Regroup while the Sonar reserve is above 0; saving starts from turn 1; `_medium_pick_activate` targets only damage abilities; no firing band or attack order; measure what DEP-6's engine changes do to the medium bot. (DEP-13)
- DEP-11: the ABYS Vent loop; Deep Strike's strength. (DEP-6)
- DEP-6b: Echo Repeater and Loaded Tubes grant Homing through `_temp_keywords_eot` (read by nothing); Strike Group Bonsai taps both Drones; seven stubs; Periscope Sweep and Reload at Dock write `tapped`/`damage` directly. (DEP-6)
- DEP-12 / sheet owner: "Damage never heals." is false for Damage Control, Reload at Dock, Refit Run (none served). (DEP-6)
- DEP-6 / DEP-10: `_medium_pick_surface` reads `bottom_crawler` as before. (DEP-13)
- SRV-3: `game.ts` lacks `DEPTHS_CAST_SPELL`, `DEPTHS_ATTACH`, `depths_cost.either`/`.x` and a type for `mode_state.depths_cards`. `session.py` reads `card_def.depths_cost`, which no card has (`:2254-2260`, `:2304-2310`). (DEP-7)

### Pokémon
- PKM-5: the puzzle loader meets the new open choices (Nest Ball, Ultra Ball, Rare Candy, a Tool's holder, Super Rod). (PKM-4)
- PKM-6: an answered choice writes no log line. (PKM-4)
- PKM-7: deck-search options draw as rows, not faces; a move sent while the engine waits on the person's choice answers "No pending action expected" ("Choose first: <prompt>" would read better). (PKM-4)
- PKM-8: a bot's choice inside a fork falls to the choice's default; map these choices to `choice` and `promote`. (PKM-4)
- PKM-9: delete the legacy bot and the `make_choice` routing. (PKM-4)

### Yu-Gi-Oh!
- SRV-3, YGO-5, MTG-9: `YGO_SPECIAL_SUMMON` maps to an action the engine refuses but is answered "Action accepted" (`modes/ygo.py:154-155`, `:183-184`, `session.py:67`, `models.py:74`, `game.ts:42`). (YGO-4)
- YGO-5: the change-position refusal text also shows for a monster summoned or attacking this turn; tributes are not checked to be the player's own monsters on the field. (YGO-4)
- YGO-6: `revive_from_graveyard` removes only from the owner's graveyard; `make_ygo_battle_damage_trigger` reads `attacker_id` before `source`. (YGO-4)
- YGO-8, YGO-9: a battle-damage change such as Kuriboh's needs a hook before the battle's `YGO_LP_CHANGE`. (YGO-4)
- YGO-9: Giant Germ burns on effect destruction; Lava Golem is summoned to its owner's side; Sangan's and Witch of the Black Forest's filters read a missing `from_zone` as "from the field". (YGO-4)
- YGO-10, YGO-11: Wave-Motion Cannon is never activated or set by the legacy bot. YGO-11: the legacy bot can no longer switch a just-summoned monster to Defense. (YGO-4)
- Beyond Kamigawa: Kitsune Diviner searches twice when attacked face-down; Reconstruct's `PHASE_CHANGE` interceptor checks no zone (acts from deck and graveyard). (YGO-4)

### Finance
- FIN-7: item 107 is settled by FIN-6; Dark Pool Architect's and Dark Flow Aggregator's "you may" is not asked of a person; Information Ratio Enforcer pays {2} for the person without asking. (FIN-6)
- FIN-8: the ability button sends `ability_id`, the server reads `ability_index` (FIN-5, FIN-6); the play reason guesses from the printed cost; the hand is below the first screen; tile names are cut; no Finance element carries `data-card`. (FIN-5)
- FIN-10: the legacy bot reads `fin_dma_entered_`, which nothing writes (`finance_adapter.py:505`). (FIN-6)
- FIN-11: the `?` sheet's "Written Off (exile)" names a zone no code uses. (FIN-5)
- FIN-12: no attack bonus for a granted Alpha Strike; Ticker Tape Derivative does nothing in High Frequency; Payment for Order Flow gives 3. (FIN-6)
- No Finance unit named: the end screen reads "MARKET DOMINANCE"/"BANKRUPTCY" with no winner, cause or Rematch (`FinanceGameView.tsx:114-133`). (FIN-5) The next editor of `finance_combat.declare_attackers`: its comment names `_count_attacking_traders()`, now `rules.count_attacking_traders`. (FIN-6)

### Minecraft
- MC-9: the legal-actions module can list attacks and blocks with `attacker_refusal` and `blocker_refusal`; a declaration is legal only whole. (MC-4)
- MC-11: `execute_action` declares a person's attack with `auto_block=True` (`minecraft_turn.py:229`), so a second person or Ultra seat is never asked to block; the port's `facts` should carry `turn_data["mc_blocked_this_turn"]`. (MC-4)
- MC-12: the legacy `chump_anything` preset pairs blockers without `can_block` and `resolve_combat` trusts its map. (MC-4)
- MC-13: `modes/mc.py`'s `client_fields` docstring says `attack` is dealt "when it attacks"; it is now dealt when it blocks too. (MC-4)

### Clankers
- CLK-5 (MIRTH): a solo Self-Mobile add-on keeps its bonuses when exhausted; MIRTH's two "Affection.exe" need distinct names. (CLK-4)
- CLK-6 (BULWARK): Containment Lattice, Logic Buffer and Soft-Cycle Ridge use automatic armor; Scrap Salvo is already ported; `scrap_cost` is there. (CLK-4)
- CLK-B1 (the port): map `Pending(seat, "choice")`; `to_json` holds `waiting`, `choice`, `once`, `add_ons_locked`, `discounts`; `view` must hide a scry's `choice["seen"]`; `redeal` keeps scry-returned cards on top in order. (CLK-4)
- CLK-7 (the server): a choice can be asked of the defending seat; new event kinds `choice`, `compute`, `pay_scrap`, `locked`; the old engine's chassis carry no keywords (Long-Memory Husk has no Reclaim). (CLK-4)
- CLK-8 (the client): draw a choice from the `choose` actions' labels; a scry can offer up to 16 options. (CLK-4)
- CLK-11 (the wiki): glossary entries are in `reminder_text`; the manual's rows 23-36 are in `clankers_core.py`'s docstring. (CLK-4)
- CLK-12: eight ported cards are in no deck. (CLK-4)
- Clankers track: `scripts/play/clankers_tournament.py:6` says it mirrors the deleted `cats_tournament.py`. (CATS-5)

### Other
- H-1 (W9): requirements are unpinned; the box and the Mac differ (fastapi 0.168.0 vs 0.135.2, starlette 1.10.0 vs 0.52.1, pydantic 2.14.4 vs 2.13.4, httpx 0.29.0 vs 0.28.0). (T4)
- SRV-3 (W5): no client path sends `PlayerActionRequest.attackers`/`.blockers` or `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` now; they can go. (MTG-7)

## Closing

Written 2026-12-14 by the wave's closer at `e0877e74c`, then amended after the verifier at `e7755c92a` ("After the verifier": two pre-existing server faults fixed with regression tests, the SCP fork tests given back §5's 15 ms in CPU time, and CATS-6's reading of the Cats bar measured on run seed 1 and written into PLAN.md); this section is the only change after `e7755c92a`. **Verdict: green.** Every test that fails here fails at the base, and every changed outcome is one a unit's report or this closing explains. CATS-6 is merged, as the coordinator decided, so a plain pytest run collects again. The merge fault (Three Steps Ahead's tests) is settled by the rule: targets are chosen as a spell is cast, so MTG-6b's cast path is right and the tests now say so. Two of the verifiers' findings were real source defects and are fixed with regression tests (a bot's Rebalancing Halt, Pick Your Poison's sacrifice); the other two were missing checks and now exist. The SCP fork tests no longer depend on the machine's load, and the Depths event log no longer depends on what a package draws from `uuid4`. Seven client-state recordings and the Depths event log are re-recorded, after every difference in them was traced to a unit's report. Suite: `249 failed, 16693 passed, 216 skipped, 158 xfailed` at `e7755c92a`, after the verifier (`249 failed, 16691 passed` at `e0877e74c`; base `253 failed, 15612 passed, 216 skipped, 162 xfailed`; merged head before this closing `273 failed, 16436 passed, 216 skipped, 158 xfailed, 1 error`). The client type-checks, its 639 tests pass and it builds.

### CATS-6, by the coordinator's decision

CATS-6's Regular bot scored 0.943 [0.920, 0.964] against random-legal over 200 pairs on run seed 1, under the 0.95 bar. Its builder measured a search that reads the hidden cards at 0.960 and 0.954 on the tuning seeds, so 0.95 is about what perfect information reaches in Cats. The coordinator accepted the unit as it stands. `a8cc62a59` writes the decision into PLAN.md in the plan's own form: CATS-6's row and CATS-7's row in §4.7, CATS-6's row in §4.11, and a new row in §5. The bar's number stays 0.95 for every game. For Cats alone it is read against the measured ceiling: a rung meets it when its 95% interval reaches 0.95 and its share is within 0.02 of the hidden-card search's share on the same seeds. Over the 320 distinct tuning games both played, the hidden-card search lost 13 and Regular 19 (0.959 against 0.941). CATS-7's Hard must still beat Regular head to head, and since CATS-6's honest one-ply search did not beat Regular (0.9225 against 0.925 on the same 200 games), CATS-7 needs another source of strength and reports it if the game has none.

`hd-w4/CATS-6` (`186867b2d`) merged with `--no-ff` as `a19ce6cc5`. None of its 15 paths is changed by another unit, and the merge had no conflict. After it, `tests/ai/cats/test_puzzles.py` collects 178 tests, `tests/ai/cats` with `tests/test_suite_census.py` gives `237 passed`, and `pytest --collect-only` over the whole tree exits 0 with `17308 tests collected` and no error. Every one of the 144 base ids of `test_puzzles.py` that the integration listed as MISSING is collected again.

### What was fixed

| Fault | Fix | What proved it |
|---|---|---|
| The merge fault, MTG-6b × MTG-18: `test_phase5b_spell_copy::test_three_steps_ahead_counter_mode`, `::test_three_steps_ahead_copy_mode_makes_a_token_copy`, `::test_three_steps_ahead_draw_mode`, `::test_three_steps_ahead_all_modes` and `tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py::test_three_steps_ahead_counters_copies_and_loots_as_printed` answered Spree by index and gave a mode's target after resolution | The printed card (OTJ 75) has two modes that say "target" ("Counter target spell", "a copy of target artifact or creature you control"), and targets are chosen as the spell is cast, after its modes and before its costs are paid (CR 601.2c). MTG-18's own report says the same of the base's cast path. So MTG-6b's cast path is right and the card already agrees with it (`targets_required` and `legal_targets_filter` per mode). The five tests answer by option id, choose each mode's target at cast, and check that nothing is paid before the target (`b815a7d39`). The card test discards a spare card, so its play shows the two draws as the verb floor requires. No cast-path case was found wrong. | The five pass; the MTG units' files give `282 passed, 1 xfailed`. With MTG-6b's seven source files reversed, all five fail (`Invalid choice: 0`, `1` or `2`: the id sent). |
| A bot's Rebalancing Halt tapped its own strongest untapped Trader when the opponent had none (FIN-6's verifier) | `_rebalancing_halt_resolve`'s bot pick: an opposing Trader first, as before; with none, its own tapped Trader, else its weakest (`8f5cca2c5`) | Two regression tests in `tests/test_finance_card_fires.py`, one through the real turn loop: both fail before the fix (the 5-power Trader was tapped; the untapped one was picked over the tapped one) and pass after. |
| Pick Your Poison's sacrifice did not move an indestructible permanent in a Magic game (MTG-19's verifier) | The class: a sacrifice is not destruction, and `EventPipeline._indestructible_survives` reads it from `reason`. Two cards marked it with a key of their own: Pick Your Poison (`'sacrificed': True`) and Fae but Mid's Nettlevine Blight (`'sacrifice': True`). Both now send `reason: 'sacrifice'`, the engine's one convention, rather than the core learning two more keys (`4f4178fec`) | `tests/test_mtg_engine_rules_w4.py::test_a_cards_sacrifice_moves_an_indestructible_creature` runs each card's own handler on an indestructible creature: it stayed on the battlefield before, it is in the graveyard after. MKM, Fae but Mid and census files: `437 passed`. |
| `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` held a 15 ms wall-clock bound that the loaded suite box missed (15.33 ms). `tests/ai/scp/test_fork.py` held the same bound at turn 8; the integration's coordinator item names both | Each now times a fork beside a deep copy of the same game, best of 7, taken in turn so load slows both alike, and asserts the fork costs no more at turn 8 (`fork_and_deep_copy_ms`, `8cc8ade75`) | At load average 38, five runs of both tests passed: fork 3.9-4.4 ms against a deep copy's 6.0-6.8 ms at turn 8. With a slow fork planted through a pytest plugin, both tests fail: the fork plus 5 ms (10-13 ms against 6 ms), and a fork that deep-copies first (10-12 ms against 6 ms). Both passed in the suite run on the box. |
| `tests/test_depths_event_log_unchanged.py` kept its own one-stream `seed_ids`, so a package's `uuid4` draws could shift every id (T4) | It uses the recorder's `seed_ids`: the game's code draws from one seeded stream, every other caller from another (`097272fcf`). New test `::test_a_package_that_draws_ids_does_not_move_the_recorded_game` records in a child with 6 outside draws after seeding and compares with a plain recording | The two streams change nothing on this Mac: the head's log with old and new seeding is the same game (711 events, 32 turns, winner `#7`). With 6 outside draws the old seeding moves it (712 events) and the new one does not, so the new test fails with the old seeding. |

Two findings asked for checks, not fixes. **FIN-6:** Exposure Manager and Signal Processing Rig, whose Liquidity gain is now uncapped, had no fire test. Each now has one through the turn loop with Liquidity at 5 of 5 after the refill: Theta Decay Trader sheds a Leverage counter at the Pre-Market and Exposure Manager takes the owner to 6 of 5; the Rig, attached and leading in Traders, gives 6 of 5 and heals its host (`bd629997f`). With the gain capped at the maximum, both fail. **DEP-7:** the Weapon test now plays Forward Torpedo Tube through `_play_from_hand(aim="mine")` and checks the answer, the host, the cost paid (1T), the one log line "Human attached Forward Torpedo Tube to Coastal Raider." and the host's new ability (`a7cf84fd5`). With DEP-7's `depths_mode.py` reversed it fails.

### Test expectations the units named, applied

Each was checked against the rule or the card's text and the unit's report. "Reversed" means the unit's source files reversed in this worktree (`git diff 360f486bf..hd-w4/<unit> -- <files> | git apply -R`, the tests run, `git checkout -- <files>`); each of those files equals the unit's own head here.

| Tests | New expectation, and the rule | Unit, commit | Reversed, it fails with |
|---|---|---|---|
| The five Three Steps Ahead ids above | Modes by option id; each targeted mode's target asked at cast, before payment (CR 601.2c) | MTG-6b `97ba74157`, MTG-18 | `Invalid choice: <the id sent>` (all five) |
| `tests/test_phase5b_altcost.py::test_spree_opens_mode_prompt_on_cast` | A creature is on the battlefield: a mode that takes a target is offered only when it has one (CR 601.2c), so with none no prompt opens | MTG-6b | It passes at both: with a creature present the old path also offers mode 0 only. It guards the prompt's options. |
| `::test_spree_single_mode_pay_and_targets` | `["0"]`; a `target` choice opens before anything is paid; after the answer the spell is on the stack, paid, and resolving untaps the bait | MTG-6b | `submit_choice failed: Invalid choice: 0` |
| `::test_spree_multi_mode_pay` | `["0", "1"]`; the untap's and the 2 damage's targets asked at cast in printed order, nothing paid before them; then the pool is spent, and the spell untaps the bait and deals 2 to the opponent. The test's own Spree card sent `target_id`, a key the DAMAGE handler does not read; it now sends `target` (the old test never resolved the spell) | MTG-6b | `Invalid choice: 0` |
| `tests/test_phase5b_opponent_choice.py::test_rush_of_dread_{sac_mode_opens_opponent_prompt,sac_destroys_half_rounded_up,sac_no_creatures_noop,discard_mode}` | Rush of Dread's three modes each say "Target opponent". The mode by option id; the opponent chosen at cast, and only the opponent is offered; resolving opens the opponent's sacrifice or discard prompt as before | MTG-6b | All four: `Invalid choice: 0` (or `1`, the discard mode) |
| `tests/test_fae_but_mid_interceptors.py::test_card_springleaf_drum` | "Tap an untapped creature you control" is paid by the player's choice (CR 601.2h, 602.2b): with two or more able, each activation asks a `tap` choice listing the untapped creatures and adds its colour once answered; with one left, it taps that one and asks nothing. W, U, B, R, G each once | MTG-6b `bd21bb7f3` | `assert [Event(...)] == []`: the activation pays at once and asks nothing |
| `tests/test_depths_rules.py::test_combat_reads_the_one_detection_table` | Combat holds no `DETECTION_DIFFICULTY` of its own, and a change to the engine's table is what combat charges | DEP-6 `f964d0a9a` | `assert not hasattr(depths_combat, 'DETECTION_DIFFICULTY')` |

### Ids the units removed

Each is covered by the test that replaced it, or its code is gone by the plan; none was restored. Every covering test passes here (33 ids, `covering_ids.txt` in scratch).

| Id (MISSING) | Unit | What covers it |
|---|---|---|
| `tests.ai.cats.test_puzzles::*` (144) | CATS-5, CATS-6 | Not removed: the import error hid them. With CATS-6 merged all 144 are collected again. |
| `test_cats_smoke::` 8 ids, `test_cats_softlock::` 2, `test_cats_draws::test_every_draw_the_engine_returns_has_drawn`, `test_cats_first_set::test_cats_first_set_effect_coverage`, `test_cats_decks::test_tournament_runner_produces_results` | CATS-5 | CATS-5's table: `test_cats_core.py` tests of scoring, winner, tie-break, rules, draws and refills; the two bot tests moved inside `test_cats_smoke.py`; the census's behaviour-test check. Three tested only deleted code (a count of setup functions, the tournament, the old engine's draw key). |
| `test_mtg_deck_census::test_a_modal_spell_whose_every_mode_targets_is_untargeted[...]` (4) | MTG-6b | `::test_a_modal_spell_that_declares_each_modes_targets_has_no_target_gap[...]`, the same four cards under the relaxed rule |
| `test_warp_casting::test_warp_cast_marks_card_def_used`, `::test_one_warp_per_card_definition` | MTG-6b | `::test_warp_cast_marks_the_spell_warped`, `::test_another_copy_of_a_warped_card_can_be_warped` (the per-definition flag was the bug MTG-7 reported) |
| `test_phase5b_spell_copy::test_three_steps_ahead_pump_mode`, `::test_three_steps_ahead_copy_mode_emits_stack_copy` | MTG-18 | The modes they tested are not on the printed card; `::test_three_steps_ahead_registers_three_modes` asserts the three printed ones |
| `test_hearthstone_cost::test_hero_powers_stay_at_their_printed_cost_on_every_path` | HS-6 | It asserted the bug: Rift Conflagration prints "Your next Hero Power this turn costs (0)". `test_hearthstone_play::test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path` and `::test_with_no_rift_conflagration_the_hero_power_costs_2_on_every_path` cover every path both ways |
| `test_yugioh::test_special_summon` | YGO-4 | The action is deleted; `test_yugioh_battle::test_a_special_summon_request_moves_no_card` |
| `test_finance_card_bugs::test_bug4_dma_etb_sets_upgrade_flag`, `test_finance_interceptors::test_direct_market_access_registers_alpha_query_static` | FIN-6 | The flag and the interceptor are gone; `test_finance_card_bugs::test_bug4_dma_upgrades_alpha_bonus_to_plus4`, `::test_bug4_dma_bonus_is_four_with_two_in_play_and_none_for_the_opponent`, `test_finance_interceptors::test_direct_market_access_makes_a_lone_attackers_bonus_four` |
| `test_finance_card_bugs::test_bug17_rebalancing_halt_undeclares_attacker` | FIN-6 | Halt is retexted "Tap target Trader. Draw a card." (§4.11); `::test_bug17_rebalancing_halt_taps_its_target_and_draws`, `test_finance_card_fires::test_rebalancing_halts_target_cannot_attack_that_turn` |
| `test_finance_hf_pending_choice::test_sub_penny_intercept_no_attackers_short_circuits` | FIN-6 | Attacking is no longer the filter; `::test_sub_penny_intercept_no_opposing_traders_short_circuits`, `test_finance_card_fires::test_sub_penny_intercept_shrinks_an_opposing_trader_until_market_close` |
| `test_finance_human_prompts::test_a_targeted_card_takes_the_target_sent_with_it[Pre-Market Raid]` | FIN-6 | It cannot be played that way now; `test_finance_card_fires::test_pre_market_raid_is_cast_only_in_response_in_the_opponents_trading_session` |

### The recordings

Method, for each mode and the Depths log: record to scratch at the head (twice; byte-identical) and compare with the fixture, every differing path grouped. Then, in scratch copies of the head (`git archive`, then `git apply -R` of each named unit's diff of `src`, the recorder and the Depths-log test), put back the source of the units whose reports name the mode, and this closing's own source changes, and record again. For every changed mode and the Depths log that gives the old fixture exactly, so no difference comes from a unit no report names. With only this closing's changes reversed, all eleven recordings equal the head's, so this closing moves none. Each named unit was then kept alone, with the others put back; every such share equals the recording the unit itself made at its own head (in its scratch folder) and describes in its report. Where two named units meet in one game, the head was also stepped one unit at a time. Only then was each mode written (`c2377b1ff`, `e0877e74c`); each written fixture equals the checked scratch recording. Minecraft, Clankers and SCP record their fixtures exactly and were not written.

CATS-5's recorder patch (its report, "The recorder patch") went in first (`097057a83`): its five hunks applied with line offsets beside T4's edits, and `ruff check --select F` passes.

| Mode | Snapshots | Each unit's share, kept alone; and the head |
|---|---|---|
| mtg | 160 → 160 | MTG-7 alone: the head. Log lines (step 3), no `mana:` actions for the person, so the decision points move and the 80 points end at turn 7 (step 4), Multiversal Passage's options with `id`/`label` (step 5). MTG-6b, MTG-18 and MTG-19 report the recording unchanged. |
| hearthstone | 52 → 56 | HS-6 alone: the head. The coin toss draws from the game's RNG, so the bot's play-choice noise reads another global stream from point 15; the human still wins on turn 12. |
| pokemon | 42 → 116 | PKM-4 alone: the head (its round-2 recording). The person's open choices are waited on (Switch, then Nest Ball, which the recorder answers with none, so the game runs longer). |
| yugioh | 34 → 36 | YGO-4 alone: the head. |
| finance | 162 → 196 | T4 alone: 170 (the cap of 123 reaches game over at point 82; the discard choice at point 84). FIN-6 alone: 162, from snapshot 54. FIN-5 alone: 162, only `mode_state.finance_attachments`. The head is T4 with FIN-6 (FIN-6's game from snapshot 54, as alone, now played to game over) plus FIN-5's `finance_attachments` and nothing else. |
| depths | 162 → 180 | T4 alone: 180 (the cap of 132; game over at point 88). DEP-6 alone: 162, card text (316 paths), `players.#2.sc` and the jammed attack price (16). DEP-7 alone: 162, `depths_cost.tc`/`.sc` on hand and battlefield cards and `mode_state.depths_cards`. The head is T4 with DEP-6 (the same three kinds of change as alone, no other) plus DEP-7's paths and nothing else. DEP-13 reports the recording unchanged. |
| cats | 32 → 28 | CATS-5 with its recorder patch: the head (its `cats.after.json`). CATS-6 alone records the old fixture. |
| Depths event log | 651 events, 30 turns → 711, 32 turns, same winner `#7` | DEP-6 alone: the head (event 194's detect payload gains `object_id` and `until`; the Sonar Jammer drain's `DEPTHS_RESUPPLY` is gone, and the game differs from there). DEP-7 alone records the old fixture; DEP-13 reports it unchanged. |

T4 asked whether a Depths game still reaches game over under its 132-point cap after DEP-6, DEP-7 and DEP-13. It does: the head's recording ends at point 88 (turn 20, `is_game_over` true, winner `#4`), the same point as T4's own recording, and T4's end guard passes. Finance ends at point 95 of 123 (turn 30, game over). Magic stays at 80 points with no end, as T4 reports (its game needs 287).

### After the verifier

The verifier ran the suite on the box at `6f8194c66` and matched the closer's numbers (its XML against the closer's: 0 differences). It reversed MTG-6b's source (12 of 13 changed expectations fail, as the table above says) and the closing's two source fixes (their 3 regression tests fail), checked the changed expectations against the cards' and the rules' text, classified every re-recorded difference and rebuilt the old fixtures with the named units put back, replayed seeded SCP, Cats and Depths games twice to the same bytes, played 4 Magic, 9 Hearthstone, 1 Finance and 1 Cats game on its own server, and played a card in a Cats match in a browser (0 console errors). Its verdict: the closing holds. It returned four findings, all worst 1; two were there at the base.

| Finding | Worst | What became of it | Proof |
|---|---|---|---|
| §5's Cats reading (a rung's share within 0.02 of the hidden-card search's on the same seeds) was not shown for CATS-6: that search never ran on run seed 1, where CATS-6 measured 0.943, and §4.7's CATS-6 row said the bar was "met" | 1 | Measured. On run seed 1's 400 games the hidden-card search scored 0.964 [0.945, 0.980] (385 won, 14 lost, 1 drawn) against Regular's 0.943 [0.920, 0.964] (376, 22, 2): 0.021 behind, half a game past the 0.02. So CATS-6 does not meet that reading; it stands by the coordinator's decision, which accepted it as it stands. §4.7's CATS-6 row and §5's row now say so (`1f9a5aa98`); the decision and the bar are unchanged | CATS-6's own probe (`r3_ceiling.py`: at each decision, 30 rollouts per legal action from the true state, Regular play after, against random-legal), run as `bench.run(registry, "mc", "random", 200, run_seed=1)` at this head in 467 CPU-seconds. Its 400 game seeds equal those of CATS-6's `regular_vs_random.r3.json` |
| The SCP fork tests no longer checked §5's absolute 15 ms: a game whose state grows makes the deep copy grow too, so a fork over 15 ms would pass beside it | 1 | Fixed (`a62d690b4`). `fork_cost` also takes the fork's CPU time in its own thread (`time.thread_time`), best of 7, and both tests assert it is at most 15 ms (§5) besides the deep-copy check. CPU time leaves out the time the machine gives other work, which is what failed the old wall-clock bound on the box | A plugin that makes the fork cost 20 ms of CPU and the deep copy 22 ms, as a grown game would: both tests fail on the bound (`24.0 <= 15`), while the relative check passes (24.2 ms against 27.9 ms); the closer's version of both tests passes the same plant (`5 passed`). Unplanted, five runs at load average 12: the fork's CPU time at turn 8 is 3.45-3.73 ms. Both passed in the suite run on the box below |
| At the base already: in Hearthstone Riftclash, answering Cinder Lance's "Choose an enemy minion" choice returned HTTP 500 from `POST /choice` (`PydanticSerializationError: Unable to serialize unknown type: <class 'function'>`); the effect still applied | 1 | Fixed at the cause (`0c88e5764`). When the chosen minion dies, Cinder Lance adds a Cinder Charge, and that `ADD_TO_HAND` payload holds the Charge's card definition, functions included; the route sent every payload as it was. It now sends each payload through `pydantic_core.to_jsonable_python`, whose fallback names a value JSON cannot carry. A payload JSON could carry is sent as before. Any choice whose events carry a card definition failed the same way | New `tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes` answers a real Riftclash session's Cinder Lance choice through the route and serializes the answer: it fails with `match.py` reversed (`PydanticSerializationError`) and passes. On a server of this head (a scratch port): 3 Riftclash games, the Cinder Lance answer twice `200` with its `ADD_TO_HAND`, no 5xx, all three ended |
| At the base already: Magic's `declare_blockers` choice offered blocks the engine refuses ("Gran-Gran blocks Nova Hellkite", refused "Nova Hellkite has flying") | 1 | Fixed (`e7755c92a`). `_declare_blockers` offers only a blocker and attacker pair that `combat._block_refusal` takes; menace, a rule about the whole block, stays in the validator. With no pair to offer the person is not asked: before, a person with no creature able to block got a choice with no options (four times in one of the verifier's games). MTG-5's `tests/test_mtg_seat_choices.py::test_a_ground_creature_named_to_block_a_flyer_is_refused_and_the_choice_stays_open` relied on the refused offer; it is replaced by `::test_a_ground_creature_is_offered_no_block_of_a_flyer_and_an_answer_naming_one_is_refused` (a flyer and a ground attacker: only "Ground Bear blocks Brute" is offered, an answer naming the flyer is refused and the choice stays open) and `::test_with_no_block_to_offer_the_person_is_not_asked` | Both new tests fail with `session.py` reversed and pass. All eleven recordings equal their fixtures at this head, so the change moves no recording. On a server of this head: 6 Magic games ended, with no refused answer and no 5xx |

### Final numbers

- **After the verifier**, the same command at `e7755c92a`: `249 failed, 16693 passed, 216 skipped, 158 xfailed, 50 warnings in 926.38s`. `suite_diff.py` against the base, with the same arguments as below: `16243 base ids, 17316 after, 1155 differences`, the 1,151 below and four more: 1 MISSING, MTG-5's `test_mtg_seat_choices::test_a_ground_creature_named_to_block_a_flyer_is_refused_and_the_choice_stays_open`, replaced ("After the verifier"), and 3 NEW, all passed (`tests/server/test_choice_route.py`'s test and the two block tests that replace it). No id that passed at the base fails, no NEW id fails, and the 17 direct-run files exit as at the base. Against the closer's run at `e0877e74c`: `17314 base ids, 17316 after, 4 differences`, those four. Against the merged head before this closing: `17084 base ids, 17316 after, 260 differences`: 24 failure → passed, 2 MISSING (the collection error and the replaced test), 234 NEW, all passed. The SCP fork tests passed on the box with the CPU bound. Client at `e7755c92a`, the same way as below: `npx tsc --noEmit` exit 0, no output; `70 passed (70)` files, `639 passed (639)` tests; build exit 0, `built in 1.64s`; the `.vite` mtimes unchanged; `import src.server.main` exit 0. No client file changed after the verifier.
- **Python suite**, the command as written (`remote_suite.sh`, plain pytest, no `--continue-on-collection-errors`) at `e0877e74c`: `249 failed, 16691 passed, 216 skipped, 158 xfailed, 50 warnings in 935.00s`. Base `aeefe21f6` (same box, same script): `253 failed, 15612 passed, 216 skipped, 162 xfailed`. The merged head before this closing (`25d9bbbf6`, past its collection error): `273 failed, 16436 passed, 216 skipped, 158 xfailed, 1 error`.
- **suite_diff**, `suite_diff.py base.xml after.xml --deleted tests/test_cats_engine_patches.py tests/test_cats_p1_punchlist.py tests/test_cats_p1p2_mechanics.py tests/test_cats_trick_setup.py --direct base_direct.txt after_direct.txt`: `16243 base ids, 17314 after, 1151 differences`. **No id that passed at the base fails, and no NEW id fails**: the 249 failures are 249 of the base's 253.
  - 4 CHANGED, failure → passed: `test_client_state_matches_recording[cats]`, `[clankers]`, `[minecraft]` and `[pokemon]`, which fail on the box at the base. T4's two id streams fixed the box's cause (clankers and minecraft already passed at the merged head); cats and pokemon now pass with their re-recordings. All ten recordings pass on both machines.
  - 5 CHANGED, skipped → passed: the strict xfails whose marks the units removed (PKM-4 1, DEP-6 1, FIN-6 3); junit writes an xfail as skipped.
  - 28 MISSING: the ids in "Ids the units removed" (13 CATS-5, 6 MTG-6b, 2 MTG-18, 1 HS-6, 1 YGO-4, 5 FIN-6). CATS-5's four deleted files are set aside by `--deleted`.
  - 1,114 NEW: 1,113 passed (the integration's 1,023, its 3 merge-fault ids, CATS-6's 81 and this closing's 6) and 1 skipped, MTG-6b's strict xfail naming `library_search.py`'s shuffle-after-top fault.
  - xfailed 162 → 158: five left (above), one joined (MTG-6b's).
  - The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing).
  - Against the merged head before this closing (`suite_diff.py <_integrate>/after.xml after.xml`): `17084 base ids, 17314 after, 256 differences`. 24 go failure → passed: the 19 the integration listed as passed → failure, its 3 merge-fault ids, and the cats and pokemon recordings. 1 MISSING: the collection error of `tests.ai.cats.test_puzzles`. 231 NEW, all passed: `test_puzzles.py`'s 144 base ids, collected again, CATS-6's 81 and this closing's 6. Nothing else changes.
  - No test failed for time. The SCP fork tests passed on the loaded box with their new measure.
- **Client**, from `frontend/` at `e0877e74c`, with a scratch `cacheDir` (configs that import the real ones, as `ci_quick.sh` writes them), `--minWorkers=1 --maxWorkers=2`, and the build into a scratch `--outDir`: `npx tsc --noEmit` exit 0, no output; `npx vitest run` `70 passed (70)` files, `639 passed (639)` tests; `tsc && vite build` exit 0, `built in 1.68s`. `hd-bots/frontend/node_modules/.vite` kept its mtimes. No client file changed in this closing.
- `python3 -c "import src.server.main"`: exit 0.

### Still open for wave 5

The integration's intake ("Breaks for others") stands as filed, except what this closing settled: the recordings and the Depths event log, CATS-5's recorder patch, the Three Steps Ahead tests, MTG-6b's flips, DEP-6's expectation, CATS-6's puzzle loader, `test_suite_census`, and two coordinator items (the SCP fork bound and the Depths log's id stream). From this closing's own work:

- **The MTG end-to-end checks were not run here,** and the `KNOWN_GAPS` entries they gate stay: an auto-paid and a hand-tapped Llanowar Elves with Badgermole Cub in play add the extra {G}; damage while Sunspine Lynx is on the battlefield passes a prevention effect; one Spree cast through ChoiceModal with MTG-6b's `id`/`label` options. PLAN §4.11 puts them on the merged head; this closing's brief did not. The next Magic unit runs them and deletes Badgermole Cub's and Sunspine Lynx's entries. (Three Steps Ahead's stale entry is already gone.)
- **Theta Decay Trader sheds two Leverage counters at each Pre-Market, not one.** Its handler lowers the count and also emits `COUNTER_REMOVED`, which the counters handler lowers again (`src/cards/finance/fina/derivatives.py:302`, `src/engine/pipeline/handlers/counters.py:47-49`). The same pattern is at `:757` (Basis Trade Analyst, unserved), `:1283` (The Black-Scholes Model) and `:1580` (Theta Decay Collar). Theta Decay Trader, Black-Scholes and the Collar are each in two served FINA decks. Found while writing Exposure Manager's fire test, which therefore does not assert Theta's count. For the Finance track (FIN-7 or FIN-12), with a regression test; the fix changes how the Finance recording plays only if the recorded game meets one of them.
- **Signal Processing Rig's Arbitrage gain bypasses `rules.arbitrage`,** so it does not count in `fin_arb_triggers_`, which Machine Learning Optimizer reads. Machine Learning Optimizer is in no served deck. Finance track.
- **`test_bench`'s same-run flake** (T4) stays open. PLAN §4.10 item 4 gave it to T4, and no later row names it; T3 (W12) holds the test files. T4 ruled out `uuid4` values, memory layout and earlier-run state, threads, clocks, the global `random`, swallowed exceptions and signal timers; it never reproduced at the base or at MC-3's head. The test now names its first differing game and field. MC-3's failing case was its game 7, where the second run cast one more Black Market (T4's report names the decks). T4's verifier reran the file 3 times under 4 spinners: `22 passed` each.
- **CATS-7** inherits §5's reading of the bar and its warning: the honest one-ply search over Regular's rollouts did not beat Regular.
- The closer opened no game in a browser. The verifier opened a Cats match in one and played a card with the Play button; the trick resolved and the console showed no error. The other nine games were not opened.
- Every open item from the units' records and this closing that PLAN's waves 5 and later do not name, one line each with its finder, is in the run's scratch file `hd/w4/wave-4-open-items.md`, for the wave-5 plan.

How this was checked: no stash, reset, clean or rebase ran. Source was reversed in this worktree only for test runs (MTG-6b's seven files, DEP-6's `depths_combat.py`, DEP-7's `depths_mode.py`; after the verifier, `routes/match.py` and `session.py`, and the two SCP fork test files to run the closer's version under the plant), each restored with `git checkout`. The slow-fork plants are pytest plugins in scratch. The server of this head ran on a scratch port with its working folder in scratch and was stopped by its pid; the servers on 8130 and 5273 were left alone. The counterfactual recordings ran in scratch copies of the head. The scripts (`rec_all.sh`, `cf.sh`, `cmpfix.py`, `recdiff.py`, the probes), the recordings, the client logs and the suite files are in the scratch folder `hd/w4/_close/`, outside the repository, with `notes.md`. The runs after the verifier (the Cats probe, the plants, the server games, the recordings, the client logs and the suite files) are in `hd/w4/_close/mend/`.
