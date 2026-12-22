# DC-2a report: unreferenced definitions in the real MTG sets

Branch `hd-w1/DC-2a`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Code head `cb635a3b4c81f6b64509cbf152539e2103c053f5`; this report is the one commit after it.

## What changed for a player or caller

Nothing. No card, card text, wiring or test changed. Ten of the 15 set modules lost 143 top-level functions that nothing names, 3,535 lines net.

## Method

1. Reran a copy of `deadsyms.py` at the base, so the shared `deadsyms.json` stayed as it was. Result: 527 unreferenced definitions in `src` (the census at `c86569bdf` had 511). 126 of them, 2,777 lines, are in these 15 files.
2. For each name, `git grep -w -F` over `src tests scripts frontend/src prompts .claude data` (working tree) and `.codex` (HEAD). Every line that names it had to be a top-level `def` line. `getattr`, `globals()`, `inspect.getmembers` and `f"..._resolve"`-style lookups in `src`, `tests` and `scripts` were searched separately. None builds a set-module function name at run time; the AST tests (`test_phase5b_*_sweep.py`) look only at setups a card names.
3. Deleted each definition, and any comment glued to its first line, then reran the census. Deleting a definition can leave its callees unreferenced, so this repeated until nothing more went (fixed point). That added 17 definitions, for 143 in all.
4. Checked each file with `verify_ast.py`: the top-level statements after the change equal the base's with whole `def`s removed and three `from … import` lists shortened. Nothing else changed.
5. Removed what the deletions left empty: four section headers with nothing under them, a card comment restored to the code it labels, and three imported names (`_first_target` in Duskmourn, `Optional` in Lorwyn Eclipsed, `create_modal_choice` in Outlaws). Only the deleted code used these names. Ruff F401/F811/F821/F841 shows no new finding in any of the ten files.

The scratch tools are in the unit's scratch folder (`deadsyms.py`, `prune.py`, `prune_loop.sh`, `verify_ast.py`, `emptyheads.py`, `check.sh`). They are not committed.

## Commits

| Commit | File | Definitions | Lines removed (net) |
|---|---|---:|---:|
| `49f24a1ff` | `aetherdrift.py` | 3 | 66 |
| `34225484c` | `bloomburrow.py` | 34 | 758 |
| `750f9768a` | `duskmourn.py` | 19 (+1 import name) | 438 |
| `74e23a055` | `final_fantasy.py` | 9 | 71 |
| `9182d0607` | `foundations.py` | 32 (+1 empty header) | 750 |
| `9535f0363` | `lorwyn_eclipsed.py` | 3 (+1 import name) | 39 |
| `842f150e6` | `lost_caverns_ixalan.py` | 1 | 5 |
| `c8ce8cf6e` | `murders_karlov_manor.py` | 5 (+1 empty header) | 105 |
| `7676294aa` | `outlaws_thunder_junction.py` | 34 (+3 empty headers, +1 import name) | 1,262 |
| `cb635a3b4` | `tarkir_dragonstorm.py` | 3 | 41 |
| **total** | 10 files | **143** | **3,535** (3,537 removed, 2 changed import lines) |

`avatar_tla`, `edge_of_eternities`, `spider_man`, `the_big_score` and `wilds_of_eldraine` have no unreferenced definition. Nothing was kept: every name the census listed is gone. At first `prune.py` kept `_murder_execute` and `_scorching_dragonfire_execute`, because each is defined in both Duskmourn and Foundations. I fixed that rule in the tool, and both went.

97 of the 143 are old `_x_execute(choice, selected, state)` resolvers. The brief counted 80; the census at this base and the fixed point found 17 more. 131 `_execute` functions remain in the 15 files. Each has a live caller: for example, `aetherdrift.py` calls `_rides_end_execute` from `rides_end_resolve`, and `wilds_of_eldraine.py` installs `_monstrous_rage_execute` as a choice handler.

## Per set file: what was deleted (def lines)

- **aetherdrift**: `_lightning_strike_execute` (25), `_bounce_off_execute` (20), `_gallant_strike_execute` (15).
- **bloomburrow**: 19 `_execute` resolvers (`_pawpatch_formation`, `_fell`, `_feed_the_cycle`, `_repel_calamity`, `_nocturnal_hunger`, `_playful_shove`, `_flame_lash`, `_blooming_blast`, `_sonar_strike`, `_take_out_the_trash`, `_rabid_gnaw`, `_giant_growth`, `_calamitous_tide`, `_run_away_together`, `_conduct_electricity`, `_shore_up`, `_mabels_mettle`, `_might_of_the_meek`, `_savor`). `_rabid_gnaw_legacy_resolve` (38) and `_giant_growth_legacy` (26), legacy stubs labelled "unused after Phase 5b". `_get_spell_info` (9), which only those stubs called. The resolve factories `_blb_destroy_targets`, `_blb_bounce_targets`, `_blb_caster_life_change`, `_blb_counter_targets` and `_blb_grant_keywords_to_targets`. The filters `lizards_mice_otters_raccoons_you_control`, `birds_frogs_otters_rats_you_control`, `_other_bats_you_control`, `_other_rats_you_control` and `_attacking_creatures_you_control`. `downwind_ambusher_setup` and `hivespine_wolverine_setup`: their cards use `downwind_ambusher_etb_setup` and `hivespine_wolverine_modal_setup`. 678 def lines.
- **duskmourn**: 16 `_execute` resolvers (`_exorcise`, `_jump_scare`, `_unnerving_grasp`, `_vanish_from_sight`, `_come_back_wrong`, `_final_vengeance`, `_give_in_to_violence`, `_murder`, `_winters_intervention`, `_withering_torment`, `_betrayers_bargain`, `_impossible_inferno`, `_scorching_dragonfire`, `_turn_inside_out`, `_violent_urge`, `_horrid_vigor`), plus `_dsk_first_target_obj`, `_dsk_first_target_id` and `_make_simple_etb_react`. 399 def lines.
- **final_fantasy**: the setups `sandworm`, `sazh_katzroy`, `hope_estheim`, `ignis_scientia`, `yuna_hope_of_spira`, `zidane_tantalus_thief`, `lion_heart`, `zell_dincht` and `sin_spiras_punishment`. Each was a `return []` placeholder; the cards use the `*_ff_setup` versions. 53 def lines.
- **foundations**: 28 `_execute` resolvers (`_negate`, `_shock`, `_burst_lightning`, `_essence_scatter`, `_unsummon`, `_heros_downfall`, `_murder`, `_disenchant`, `_naturalize`, `_lightning_bolt`, `_scorching_dragonfire`, `_angelic_edict`, `_giant_growth`, `_bake_into_a_pie`, `_deadly_riposte`, `_into_the_roil`, `_moment_of_triumph`, `_dive_down`, `_fleeting_distraction`, `_an_offer_you_cant_refuse`, `_flashfreeze`, `_tribute_to_hunger`, `_devout_decree`, `_deathmark`, `_incinerating_blast`, `_make_your_move`, `_elspeths_smite`, `_reckless_rage`). `naturalize_resolve`, with its section header: the set has no Naturalize card. `_first_target_obj`. `goblin_chieftain_setup`: the set has no Goblin Chieftain card. `vampire_neonate_setup`. 678 def lines.
- **lorwyn_eclipsed**: `_count_subtype_you_control` (10), `_faerie_token_event` (12), `_elf_token_event` (11).
- **lost_caverns_ixalan**: `_cave_in_your_graveyard` (2), an always-True filter.
- **murders_karlov_manor**: `yarus_roar_setup` (33; the card uses `yarus_setup`), `incinerator_of_guilty_setup` (5; the card uses `incinerator_of_the_guilty_setup`), `aurelia_the_law_above_full_setup` (33; the card uses `aurelia_the_law_above_setup`), `_clue_event` (12), `_surveil_land_setup_factory` (10).
- **outlaws_thunder_junction**: 17 `_execute` resolvers (`_bovine_intervention`, `_eriettes_lullaby`, `_steer_clear`, `_take_up_the_shield`, `_failed_fording`, `_take_the_fall`, `_this_town`, `_consuming_ashes`, `_deserts_due`, `_shoot_the_sheriff`, `_skulduggery`, `_hell_to_pay`, `_quick_draw`, `_scorching_shot`, `_thunder_salvo`, `_gold_rush`, `_slick_sequence`). The pre-spree resolvers `rustler_rampage_resolve`, `requisition_raid_resolve`, `metamorphic_blast_resolve`, `unfortunate_accident_resolve` and `explosive_derailment_resolve`: each card now uses `make_spree_resolve(_*_MODES)`. The 12 per-mode `_*_execute` helpers that only those resolvers called. 1,184 def lines.
- **tarkir_dragonstorm**: `_coordinated_maneuver_mode_0_execute` (18) and `_mode_1_execute` (13). `coordinated_maneuver_resolve` (4), a `return []` whose docstring said the engine "may look it up by name". Nothing does; the card uses `make_modal_resolve`.

## Proofs

`$S` is the unit's scratch folder (`<scratchpad>/hd/w1/DC-2a`), and `$B` is the coordinator's `<scratchpad>/hd/base`.

1. **suite_diff at the code head `cb635a3b4`: zero differences.** Passed.
   ```
   python3 $B/run_suite.py <worktree> $S after && git -C <worktree> rev-parse HEAD > $S/after.head
   pytest exit 1          # 253 failed, 12141 passed, 24 skipped: the same counts as base.pytest.log
   direct files 26
   python3 $B/suite_diff.py $B/base.xml $S/after.xml --deleted --direct $B/base_direct.txt $S/after_direct.txt
   12418 base ids, 12418 after, 0 differences
   diff $B/base_direct.txt $S/after_direct.txt  ->  identical (26 files)
   ```
   No test id differed, so none needed a rerun.
2. **Both imports load after each commit.** Passed. Each commit's `src` and `data` were exported with `git archive <c> src data` into a scratch folder, then both imports ran there. A spot check confirmed the imported module came from the export: at `842f150e6`, `foundations` had no `_negate_execute` and `outlaws` still had `_bovine_intervention_execute`.
   ```
   49f24a1ff aetherdrift            | import src.cards: OK | import src.server.main: OK
   34225484c bloomburrow            | import src.cards: OK | import src.server.main: OK
   750f9768a duskmourn              | import src.cards: OK | import src.server.main: OK
   74e23a055 final_fantasy          | import src.cards: OK | import src.server.main: OK
   9182d0607 foundations            | import src.cards: OK | import src.server.main: OK
   9535f0363 lorwyn_eclipsed        | import src.cards: OK | import src.server.main: OK
   842f150e6 lost_caverns_ixalan    | import src.cards: OK | import src.server.main: OK
   c8ce8cf6e murders_karlov_manor   | import src.cards: OK | import src.server.main: OK
   7676294aa outlaws_thunder_junction | import src.cards: OK | import src.server.main: OK
   cb635a3b4 tarkir_dragonstorm     | import src.cards: OK | import src.server.main: OK
   ```
   `import src.cards` loads all 15 set modules: checked with `sys.modules`. The wave-2 import line also passes at head: `python3 -c "import src.cards, src.cards.custom, src.cards.hearthstone, src.cards.pokemon, src.cards.yugioh"` prints OK.
3. **Census at head: nothing unreferenced left in the 15 files, and nothing new orphaned anywhere else.** Passed.
   ```
   python3 $S/deadsyms.py <worktree>      ->  unreferenced 401 / 5072 lines (base: 527 / 7849)
   unreferenced left in the 15 files: []
   base census (run on the clean base checkout) vs head: new at head: []; gone at head: 126, all in these files
   ```
4. **Only whole definitions changed.** Passed. `python3 $S/verify_ast.py <base file> <head file>` printed `OK` for each of the ten files, for example `OK: 34 top-level defs removed (1184 def lines), 1 from-imports trimmed, every other statement identical` (outlaws). With the patience algorithm, `git diff --numstat` gives 2 insertions and 3,537 deletions. The two insertions are the shortened import lines in `lorwyn_eclipsed` and `outlaws_thunder_junction`.
5. **No new static finding.** Passed. `ruff check --isolated --select F401,F811,F821,F841` reports no finding at head that it did not report at base, in any of the ten files, with line numbers normalised.

## Tests deleted

None.

## Not done

Nothing the brief asked for.

## Breaks for others

- `engine_gaps.md:173-205` names the nine deleted Final Fantasy placeholder setups, and `.orphan_reports/*.json` and `.missing_reports/foundations.json` name some others. They were text references only. DC-1 deletes the report folders. `engine_gaps.md` is due to be replaced (`docs/draft-door/games/mtg.md`, unit 14).
- Vampire Neonate (FDN) has no ability wired, at the base and now. The deleted `vampire_neonate_setup` registered its `{2}, {T}` drain, but `VAMPIRE_NEONATE` never named it. Its source is at `7fdc571e6:src/cards/foundations.py:8375` (MTG-4 / MTG-6, which wire the cards that stay).
- Outside this census, ruff F811 finds 37 top-level setup functions in these files that a second `def` of the same name shadows before anything uses them: final_fantasy 25, murders_karlov_manor 10, duskmourn 1 (`possessed_goat_setup`), outlaws_thunder_junction 1 (`blood_hustler_setup`). The first definition of each is dead too. The census counts names as text, so it cannot see them, and the brief scoped this unit to its census. Left for a later subtraction unit.
