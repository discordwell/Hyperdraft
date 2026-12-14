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
