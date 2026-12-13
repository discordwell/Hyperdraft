# CLK-3 report: the Clankers core, with the vanilla cards and FORGE as data

Branch `hd-w3/CLK-3`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. Brief: `docs/draft-door/wave-3/CLK-3.md`. `$S` below is the unit's scratch folder, `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w3/CLK-3`; every probe script named here is in it, with its output beside it (`<name>.out`).

## What a caller sees now

A player sees nothing yet: the server, the bot and the client still run the old engine (CLK-7, CLK-8). A caller has `src/engine/clankers_core.py`:

- `new_game(seed, seats)` deals a game from `Random(seed)` alone (seat 1's 60 cards shuffled, then seat 2's; 7 each, seat 1 first) and runs it to the first decision. One seed deals one game whatever the seat ids.
- `pending(state)` is `Pending(seat, kind)` with kind `refill`, `main`, `attack` or `block`, or `None` once the game is over.
- `legal_actions(state, seat)` lists every action that seat can take, and the ones it cannot, each with its reason ("Costs 3 compute, you have 2", "Only in Reassemble", "No chassis card in your scrap heap", "No room: Carbon-Steel Drudge has 1 free weapon slot, Modular Railgun needs 2"). It changes nothing.
- `apply(state, action)` takes exactly an enabled action of that list (matched by id) and runs the game to the next decision, returning `Result(ok, reason, events, notes)`; anything else is refused with its reason and changes nothing. A part played onto a chassis without room lands solo, and the note says so: "Modular Railgun landed solo: Carbon-Steel Drudge has 1 free weapon slot, Modular Railgun needs 2".
- A card costs what the list shows: FORGE-Δ with 3 compute plays Ironclad Foreman at 3; Tungsten Walker with 5 scrap under FORGE-Δ costs 1.
- What a FORGE card says happens: Ironclad Foreman gains 2 scrap, Plant Foreman draws, Big Swing asks for its two targets and deals the damage, armor absorbs, Reclaim pays solo and in a cascade, a solo part dealt lethal damage leaves the floor.
- `clone`, `to_json`, `digest`, `outcome`, `price`, `effective_power`, `effective_integrity`, `rules_text`, `reminder_text`. Each card's rules text is rendered from the effect records the resolver runs; no data module holds a rules-text string.

## Commits

```
ee9073f3c0e27f5c670f77d6750d848fa42f3101 feat(clankers): a rules-as-data core with the turn and the 19 cards with no ability
f6f6d7589b5a760daf536b034ed7f73510efebd2 feat(clankers): FORGE as data on the core, its prices, costs, targets, armor and text
4a48b7fc4f04aa8e523d773e8b26e781f3d14464 test(clankers): a behavior test per ported card, registered for the wiki, and the census
570d4a2953ce86fd8d11ec4dd5e785be730e4277 test(clankers): fuzz the core, count what fires, and pin the clone and the deal
a9fbe4ef05a63bdc527cc1b1660a23ea9eebc3fd fix(clankers): a Core can hold a static bonus; seat ids must be strings
99e45a4f90ff84275874e8ed12f702002f9e1bdc fix(clankers): one action's steps keep their triggers in step order
5733f3f4f15e07aa16b1e4064e5c987ecd310bae test(clankers): to_json holds only JSON values, and digest reads the RNG too
```

and the commit of this report. Step 1's commit holds the whole resolver (written with the data shapes before any card), with only `common.py` in the catalog; step 2 adds `forge.py` and its tests.

## Files added (lines)

All new; `git diff --stat 7851c1f6f..HEAD` lists only these and this report.

| File | Lines |
|---|---|
| `src/engine/clankers_core.py` | 1,457 |
| `src/cards/clankers/CLAN/data/__init__.py` | 6 (a docstring) |
| `src/cards/clankers/CLAN/data/common.py` | 47 |
| `src/cards/clankers/CLAN/data/forge.py` | 136 |
| `tests/test_clankers_core.py` | 945 |
| `tests/cards/clankers/__init__.py` | 1 |
| `tests/cards/clankers/core_setup.py` | 160 |
| `tests/cards/clankers/test_clankers_cards_common.py` | 128 |
| `tests/cards/clankers/test_clankers_cards_forge_chassis.py` | 135 |
| `tests/cards/clankers/test_clankers_cards_forge_parts.py` | 197 |
| `tests/cards/clankers/test_clankers_cards_forge_play.py` | 109 |

## The data shapes as built

**Card** (frozen): `name`, `kind` (`core`, `chassis`, `weapon`, `add_on`, `transient`, `structure`), `archetype`, `cost`, `power`, `integrity` (a chassis's printed numbers), `weapon_slots`, `add_on_slots`, `power_bonus`, `integrity_bonus` (parts), `slot_cost` (weapons), `core_integrity` (a Core), `keywords: tuple[Keyword]`, `effects: tuple[Effect]`. No text field; no callable anywhere inside.

**Keyword** (frozen): `name`, `n`. Each keyword stands for effects (`_keyword_effects`), which the resolver runs and `reminder_text` renders: Reclaim N is `Effect(destroyed, gain_scrap, N)`; Modular is an activated `move_self` (Reassemble, pay 1 compute, needs attached, a target chassis of yours with room); Armor N is `Effect(host_damaged, armor, N)`.

**Effect** (frozen): `when`, `do`, `n`, `applies` (`self`, `host`, `yours`, `target`), `per` (`scrap`, `attached_weapon`), `condition: Condition`, `targets: tuple[Target]`, `cost: Cost`, `duration` (`end_of_turn`, `end_of_combat`), `floor` (a discount's minimum), `counter`, `exhausted` (enters exhausted), `may` (Iron Spire's choice), `needs` (`attached`, `exhausted`).
**Condition** (frozen): `kind`, `min_printed_integrity`, `first_each_turn`. **Cost** (frozen): `compute`, `scrap`, `exhaust_self`, `phase`. **Target** (frozen): `kinds`, `whose` (`yours`, `any`), `zone` (`floor`, `hand`, `scrap_heap`; a Core is offered with `floor`), `room_for_source`.

**State** (plain dataclasses): `State(seats, order, objects, rng, turn, active, phase, attackers, blocks, temps, deathclock, next_id, result)`; `Seat(id, core, integrity, compute, scrap, library, hand, floor, scrap_heap, played)` (`played` counts cards played this turn by kind); `Obj(id, card, owner, zone, damage, exhausted, host, parts, counters)`; `Temp(obj, stat, n, until, source)` (frozen); `Outcome(winner, cause, turns)` (frozen). Object ids are `o1`, `o2`, ... from `next_id`, given in library order after both shuffles, then each seat's Core. The state holds no event history.

**Action** (frozen), field for field `src.ai.core.port.Action`: `id`, `label`, `kind`, `source`, `targets`, `modes`, `placement`, `x`, `disabled_reason`. Kinds: `take_refill`, `decline_refill`, `play`, `attach`, `activate`, `end_phase`, `declare_attacker`, `confirm_attack`, `declare_blocker`, `confirm_blocks`. The id is the kind and the object ids (`play o12 @o5`, `play o14 >o3,o40`, `activate o5 m0 >o40`). `modes` holds Iron Spire's choice ((1,) keep a chassis, (0,) scrap it) and an activation's ability index.

**Result** (frozen): `ok`, `reason`, `events` (plain dicts, each with a `kind`), `notes`.

**Rules constants**: `HAND_SIZE` 7, `DECK_SIZE` 60, `COMPUTE_BASE` 3, `COMPUTE_CAP` 10, `SCRAP_CAP` 10, `MAX_STRUCTURES` 3, `NO_COMBAT_TURNS` 2, `DEATHCLOCK_LIBRARY` 5, `DEATHCLOCK_FIRST_DAMAGE` 2, `DEATHCLOCK_GROWTH` 2, `SOLO_POWER` 1, `SOLO_INTEGRITY` 1.

**The vocabulary**, with the cards that use it:

| When | Do | Cards |
|---|---|---|
| static | power (self, per attached weapon) | Foundryman |
| static | power (yours, chassis with printed integrity 5 or more) | Compounding Buttress |
| static | integrity (host) | Forge-Cannon |
| static | integrity (host, per attached weapon) | Lugnut Cradle |
| price | discount (yours, condition, floor) | FORGE-Δ (chassis, printed integrity 5+, min 1), Heavy Forge (weapons, min 1), the test-only ETHOS-7 shape (first transient each turn, min 0) |
| price | discount (self, per scrap, min 0) | Tungsten Walker |
| enters | gain_scrap | Ironclad Foreman |
| enters | scrap_top (may: a chassis to the floor) | Iron Spire |
| chassis_enters | draw (printed integrity 5+) | Plant Foreman |
| chassis_enters | shield | Reinforced Bay |
| attached_to_this | add_counter (integrity; weapons) | Smelter Frame |
| host_attacks | combat_damage | Anvil Drone |
| host_attacks | power (host, until end of combat) | Foundry Bracer |
| destroyed | gain_scrap | Reclaim: Heavy Spike 2, Brace Plate 2, Sacrificial Plating 3 |
| host_destroys | gain_scrap | Salvage Cleaver |
| activated | put_onto_floor (a chassis card in your scrap heap, exhausted; Reassemble, 2 scrap) | Salvager-7 |
| activated | deal_damage (a chassis on either floor; 1 compute, exhaust this) | Recoil Mount |
| activated | ready_self (needs exhausted; Reassemble, 2 scrap) | Reactor Shell |
| activated | move_self (Modular: needs attached; Reassemble, 1 compute; a chassis of yours with room) | Modular Railgun, Apex Coilgun |
| resolves | gain_scrap | Forge Stoke |
| resolves | power (target, until end of turn) | Hammer-On |
| resolves | put_onto_floor (a chassis card in your hand, exhausted) | Iron Audit |
| resolves | deal_power_damage (a chassis of yours; a chassis or Core) | Big Swing |
| host_damaged | armor | Armor: Thick Hide 2, Tungsten Carapace 3 |

Counters: `integrity` (+1 integrity each; Smelter Frame) and `shield` (prevents the next 1 damage each; Reinforced Bay). Conditions: card kind, printed integrity, first of its kind this turn. Durations: until end of turn (removed at Cleanup), until end of combat (removed when combat ends).

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

### 1. The core and the cards

`python3 -m pytest -q -p no:cacheprovider -rA tests/test_clankers_core.py tests/cards/clankers/`, twice:

```
125 passed in 56.45s
125 passed in 59.72s
same outcomes in both runs:      125 ids
```

### 2. The open items: reproduced on the old engine at the base, right on the core

Base reproductions: `PYTHONPATH=. python3 $S/repro_base.py` at the base (output `$S/repro_base.out`):

```
== item 76: FORGE-Δ, 3 compute, Ironclad Foreman (printed 4) ==
compute 3 | play_card sources offered: ['BUZZSAW MK-III', 'Bolt-Driver Mk-II']
Ironclad Foreman offered: False
play_refusal: Costs 4 compute, you have 3
== item 76b: Tungsten Walker with 5 scrap under FORGE-Δ (text says 1) ==
Tungsten Walker paid 6
Heavy Forge on the floor: BUZZSAW MK-III (printed 3) paid 2
== item 77: solo Decoder Spike chump-blocks Apex Hulk ==
spike zone after combat: CLANKERS_ASSEMBLY_FLOOR | damage_marked 7 | effective integrity 1
== item 78: Salvager-7 in Assemble with 0 scrap ==
phase assemble | scrap 0
legal_now activations: [('Salvager-7', 0)]
activate_ability -> ['CLANKERS_ACTIVATE'] | scrap after 0
== item 80: one rng_seed, two player ids ==
first 5 cards dealt, seed 7, id seat-a: ['Bolt-Driver Mk-II', 'Plant Foreman', 'Ironclad Foreman', 'Carbon-Steel Drudge', 'Apex Hulk']
first 5 cards dealt, seed 7, id seat-b: ['Apex Hulk', 'Ironclad Foreman', 'Reactor Shell', 'Modular Railgun', 'Tungsten Carapace']
same deal: False
== item 81: Modular Railgun (slot cost 2) onto Carbon-Steel Drudge (1 weapon slot) ==
events: ['CLANKERS_COMPUTE_SPEND', 'ZONE_CHANGE']
railgun zone CLANKERS_ASSEMBLY_FLOOR | attached_to None | compute paid 4
== breaks 7 and 8 ==
Big Swing with no target: paid 4 | zone CLANKERS_SCRAP_HEAP | integrity before {...: 25, ...: 25} after {...: 25, ...: 25} | events ['CLANKERS_COMPUTE_SPEND']
Ironclad Foreman played: scrap 0
Plant Foreman then Heavy Assembly: hand 8 -> 7 (a draw would leave it at 8 )
```

Item 76 uses `puzzle_setup.build` on `clankers-forge-discount-buys-the-foreman` and its `legal_now`; item 77 runs `test_puzzles._fight` on the chump position; item 78 is that position with Salvager-7 on the floor.

The core's tests, all passing at the head (proof 1's run):

| Item | Test ids (`tests/test_clankers_core.py` unless named) |
|---|---|
| 76 | `test_item_76_forge_delta_plays_ironclad_foreman_with_3_compute`, `test_item_76_heavy_forge_and_tungsten_walker_discounts`, `test_the_first_transient_each_turn_discount_is_spent_by_the_play_not_by_asking` (the ETHOS-7 shape), `test_a_core_discount_reads_printed_integrity` |
| 77 | `test_item_77_a_solo_part_dealt_lethal_combat_damage_goes_to_the_scrap_heap`; `tests/cards/clankers/test_clankers_cards_forge_parts.py::test_heavy_spike_reclaims_2_when_destroyed_solo`; the fuzz invariant (no unit on a floor with damage at its integrity) in `test_fuzz_20_random_games_hold_the_invariants` and `test_fuzz_400_random_games_hold_the_invariants_and_every_effect_fires` |
| 78 | `test_item_78_salvager_7_checks_its_whole_cost_before_it_acts` (disabled "Only in Reassemble", "Costs 2 scrap, you have 1", "No chassis card in your scrap heap"; enabled once per chassis in the heap; the chassis enters exhausted with 0 damage and 2 scrap is spent) |
| 80 | `test_item_80_one_seed_deals_the_same_game_whatever_the_seat_ids`, `test_one_seed_plays_the_same_game_under_any_hash_seed` |
| 81 | `test_item_81_a_part_played_onto_a_chassis_without_room_lands_solo_and_says_so` (Bolt-Driver Mk-II onto Embankment), `test_item_81_modular_railgun_on_carbon_steel_drudge_lands_solo_and_says_so` |
| breaks 7, 8 | `tests/cards/clankers/test_clankers_cards_forge_play.py::test_big_swing_deals_a_chassis_effective_power_to_a_chassis`, `::test_big_swing_can_hit_the_opposing_core`; `test_clankers_cards_forge_chassis.py::test_ironclad_foreman_gains_2_scrap_when_it_enters`, `::test_plant_foreman_draws_for_a_heavy_chassis_itself_included` |

### 3. The census

`test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered` passes (in proof 1's run, and alone: `1 passed in 1.23s`). The 48 cards and their test ids (files `tests/cards/clankers/test_clankers_cards_<file>.py`; `$S/census_list.out`):

| Card | Module | Tests |
|---|---|---|
| Heavy Assembly | common | common::test_heavy_assembly_is_a_5_6 |
| Carbon-Steel Drudge | common | common::test_carbon_steel_drudge_is_a_2_6 |
| Apex Hulk | common | common::test_apex_hulk_is_a_7_7 |
| Buzzsaw Arm | common | common::test_buzzsaw_arm_gives_2_power |
| BUZZSAW MK-III | common | common::test_buzzsaw_mk_iii_gives_4_power |
| Bolt-Driver Mk-II | common | common::test_bolt_driver_mk_ii_gives_3_power |
| Reinforced Plating | common | common::test_reinforced_plating_gives_2_integrity |
| Bulwark Brace | common | common::test_bulwark_brace_gives_4_integrity |
| Bulwark Frame | common | common::test_bulwark_frame_is_a_3_6 |
| Endurance Frame | common | common::test_endurance_frame_is_a_4_7 |
| Sparkbot | common | common::test_sparkbot_is_a_2_1 |
| Vault Chassis | common | common::test_vault_chassis_is_a_2_7 |
| Sentinel Crane | common | common::test_sentinel_crane_is_a_3_8 |
| Embankment | common | common::test_embankment_is_a_1_5_with_no_weapon_slot |
| Workshop Prototype | common | common::test_workshop_prototype_is_a_2_3 |
| Standard Issue Blaster | common | common::test_standard_issue_blaster_gives_1_power |
| Riveter Mk-I | common | common::test_riveter_mk_i_gives_2_power |
| Spare Coilgun | common | common::test_spare_coilgun_gives_3_power |
| Vault Bracer | common | common::test_vault_bracer_gives_3_integrity |
| FORGE-Δ | forge | forge_chassis::test_forge_delta_takes_1_off_a_chassis_with_printed_integrity_5_or_more |
| Ironclad Foreman | forge | forge_chassis::test_ironclad_foreman_gains_2_scrap_when_it_enters, forge_chassis::test_ironclad_foreman_gains_2_scrap_when_salvager_7_brings_it_back |
| Smelter Frame | forge | forge_chassis::test_smelter_frame_grows_1_integrity_per_weapon_attached |
| Tungsten Walker | forge | forge_chassis::test_tungsten_walker_costs_1_less_per_scrap_and_keeps_the_scrap |
| Iron Spire | forge | forge_chassis::test_iron_spire_keeps_a_chassis_from_the_top_when_its_player_chose_to, forge_chassis::test_iron_spire_scraps_the_top_card_otherwise |
| Foundryman | forge | forge_chassis::test_foundryman_gets_1_power_per_weapon_attached |
| Salvager-7 | forge | forge_chassis::test_salvager_7_returns_a_chassis_from_the_scrap_heap_exhausted |
| Plant Foreman | forge | forge_chassis::test_plant_foreman_draws_for_a_heavy_chassis_itself_included |
| Modular Railgun | forge | forge_parts::test_modular_railgun_moves_to_another_chassis_in_reassemble |
| Forge-Cannon | forge | forge_parts::test_forge_cannon_gives_its_host_1_integrity |
| Heavy Spike | forge | forge_parts::test_heavy_spike_reclaims_2_in_its_hosts_cascade, forge_parts::test_heavy_spike_reclaims_2_when_destroyed_solo |
| Anvil Drone | forge | forge_parts::test_anvil_drone_adds_1_combat_damage_to_the_blocker, forge_parts::test_anvil_drone_adds_1_combat_damage_to_the_core |
| Recoil Mount | forge | forge_parts::test_recoil_mount_deals_1_damage_to_a_chassis |
| Salvage Cleaver | forge | forge_parts::test_salvage_cleaver_counts_a_big_swing_kill_and_not_a_solo_part, forge_parts::test_salvage_cleaver_gains_2_scrap_when_its_host_destroys_a_blocking_chassis |
| Apex Coilgun | forge | forge_parts::test_apex_coilgun_moves_to_another_chassis_and_counts_as_attached_there |
| Sacrificial Plating | forge | forge_parts::test_sacrificial_plating_reclaims_3_in_its_hosts_cascade |
| Thick Hide | forge | forge_parts::test_thick_hide_prevents_2_and_exhausts |
| Tungsten Carapace | forge | forge_parts::test_tungsten_carapace_prevents_3_and_exhausts |
| Lugnut Cradle | forge | forge_parts::test_lugnut_cradle_gives_1_integrity_per_weapon_on_its_host |
| Brace Plate | forge | forge_parts::test_brace_plate_reclaims_2_in_its_hosts_cascade |
| Foundry Bracer | forge | forge_parts::test_foundry_bracer_gives_its_attacking_host_1_power_this_combat |
| Reactor Shell | forge | forge_parts::test_reactor_shell_readies_itself_after_it_attacked_solo |
| Forge Stoke | forge | forge_play::test_forge_stoke_gains_2_scrap |
| Hammer-On | forge | forge_play::test_hammer_on_gives_a_chassis_of_yours_3_power_until_end_of_turn |
| Iron Audit | forge | forge_play::test_iron_audit_puts_a_chassis_from_hand_onto_the_floor_exhausted |
| Big Swing | forge | forge_play::test_big_swing_can_hit_the_opposing_core, forge_play::test_big_swing_deals_a_chassis_effective_power_to_a_chassis |
| Compounding Buttress | forge | forge_play::test_compounding_buttress_gives_heavy_chassis_1_power |
| Reinforced Bay | forge | forge_play::test_reinforced_bay_shields_each_chassis_that_enters_from_its_next_1_damage |
| Heavy Forge | forge | forge_play::test_heavy_forge_takes_1_off_your_weapons_down_to_1 |

54 registrations, 48 cards. The planted fault (`PYTHONPATH=. python3 $S/planted.py`, which patches `rules_text` in its own process to print Ironclad Foreman's "gain 2 scrap" as "gain 3 scrap"):

```
real text: []
FAULT: Ironclad Foreman (src.cards.clankers.CLAN.data.forge): tests/cards/clankers/test_clankers_cards_forge_chassis.py::test_ironclad_foreman_gains_2_scrap_when_it_enters was written for other text (its text_sha is 1ae8e6285c34ec5c1be44521fbee2e6ca65658a2e9851d4eedba3111c97838a4; the printed text's is 736ab973c500a67a894c619b7a517cff7cd9abcabac9a90fa5f9ca7ef5148b19)
FAULT: Ironclad Foreman (src.cards.clankers.CLAN.data.forge): tests/cards/clankers/test_clankers_cards_forge_chassis.py::test_ironclad_foreman_gains_2_scrap_when_it_enters covers 'When this enters your floor, gain 2 scrap.', which is not a sentence of its text
FAULT: Ironclad Foreman (...): ...::test_ironclad_foreman_gains_2_scrap_when_salvager_7_brings_it_back was written for other text (...)
FAULT: Ironclad Foreman (...): ...::test_ironclad_foreman_gains_2_scrap_when_salvager_7_brings_it_back covers 'When this enters your floor, gain 2 scrap.', which is not a sentence of its text
FAULT: Ironclad Foreman (src.cards.clankers.CLAN.data.forge): no test covers 'When this enters your floor, gain 3 scrap.'
```

### 4. The fuzz and the fire census

`PYTHONPATH=. python3 $S/fuzz_report.py` (the test module's own `play_random` with every check on; `$S/fuzz_report.out`):

| Decks | Games | Turns median | Turns max | Actions median | Actions max | Draws | Wall s |
|---|---|---|---|---|---|---|---|
| CLAN_forge mirror | 200 | 11 | 25 | 93.5 | 241 | 0 (0%) | 19.9 |
| every ported card (47 + 13 chassis, both seats) | 200 | 12 | 26 | 107 | 270 | 0 (0%) | 21.9 |

400 games, every check on, 41.8 s here (54.6 s inside pytest), so `test_fuzz_400_random_games_hold_the_invariants_and_every_effect_fires` is marked `slow` and `test_fuzz_20_random_games_hold_the_invariants` is unmarked. No game came near the 5,000-action cap. Draws need the deathclock to empty both Cores on one tick; random play ends every game in combat first.

Fire counts per card with an effect (effect events, discounts used by a play, static bonuses in a damage event's numbers, armor preventions):

| Card | Fires | Card | Fires | Card | Fires |
|---|---|---|---|---|---|
| FORGE-Δ | 3,928 | Forge-Cannon | 156 | Foundry Bracer | 414 |
| Ironclad Foreman | 515 | Heavy Spike | 113 | Reactor Shell | 2 |
| Smelter Frame | 353 | Anvil Drone | 360 | Forge Stoke | 371 |
| Tungsten Walker | 223 | Recoil Mount | 206 | Hammer-On | 162 |
| Iron Spire | 487 | Salvage Cleaver | 83 | Iron Audit | 109 |
| Foundryman | 229 | Apex Coilgun | 48 | Big Swing | 313 |
| Salvager-7 | 191 | Sacrificial Plating | 153 | Compounding Buttress | 1,030 |
| Plant Foreman | 1,289 | Thick Hide | 128 | Reinforced Bay | 381 |
| Modular Railgun | 132 | Tungsten Carapace | 255 | Heavy Forge | 253 |
| | | Lugnut Cradle | 149 | Brace Plate | 37 |

Every card with an effect fires; the test's `NEVER_FIRES` is empty. Reactor Shell fires, against the brief's expectation: a Reactor Shell played solo is a 1/1 that can attack, which exhausts it, and Reassemble's "pay 2 scrap: ready this" then readies it (2 times in 400 games). Nothing among the 48 cards exhausts it while attached.

Apply time over the 42,510 applies of the fuzz: mean 0.080 ms, p95 0.185 ms (max 5.7 ms, one outlier on this shared machine).

### 5. The clone

`test_clone_is_a_full_independent_copy_and_fast` (seed 5, a FORGE mirror played by a seeded random policy that never attacks, so it reaches turn 12), at the first main decision of turns 4, 8 and 12: `digest(clone(s)) == digest(s)`; no list, dict, set, `Random` or mutable record reachable from the clone is reachable from the original; two turns of actions on the clone leave `digest(s)` unchanged; `pickle` round-trips to an equal digest. Median of 20 clones (`-s` output, `$S/clone_determinism.out`):

```
clone median seconds by turn: {4: 0.0001408749958500266, 8: 0.00014172960072755814, 12: 0.00013762491289526224}
```

0.14 ms at turns 4, 8 and 12, against the 15 ms line.

### 6. Determinism

`test_one_seed_plays_the_same_game_under_any_hash_seed` plays seed 11 with `random.Random(11)` choosing in two subprocesses:

```
replays: [{'log': '388f68bef0ef2027d61db14a59e9e8fc391c01d699c7c63cc75a1799e16b20b6', 'actions': 190, 'digest': 'e75106924addd53572cae91baaad70e7654d53024f30c369f71b5f26f890d203'}, {'log': '388f68bef0ef2027d61db14a59e9e8fc391c01d699c7c63cc75a1799e16b20b6', 'actions': 190, 'digest': 'e75106924addd53572cae91baaad70e7654d53024f30c369f71b5f26f890d203'}]
```

(PYTHONHASHSEED=1, then 2; `log` is the sha256 of the list of (action id, event kinds).) `test_a_game_never_calls_the_global_random` plays seed 3 to its end with `random.random`, `randint`, `randrange`, `choice`, `choices`, `shuffle`, `sample`, `uniform`, `getrandbits`, `seed` and `gauss` patched to raise.

### 7. The rendered text

`PYTHONPATH=. python3 $S/text_table.py` (`$S/text_table.out`). The reason column names why each differs.

| Card | Old printed text | Core's rendered text | Why it differs |
|---|---|---|---|
| Heavy Assembly | Vanilla heavyweight. | (none) | design note dropped |
| Carbon-Steel Drudge | This is unaffected by armor-skip effects from Transients you don't control. | (none) | a clause no card backs (no card skips armor) |
| Apex Hulk | Vanilla apex — turn-7 lockout body. | (none) | design note dropped |
| Buzzsaw Arm | Vanilla. Slot cost: 1. | (none) | design note dropped; slot cost is a number |
| BUZZSAW MK-III | Slot cost: 1. | (none) | slot cost is a number |
| Bolt-Driver Mk-II | Slot cost: 1. | (none) | slot cost is a number |
| Reinforced Plating | Vanilla. | (none) | design note dropped |
| Bulwark Brace | Vanilla. | (none) | design note dropped |
| Bulwark Frame | A patient tank with deep add-on stacking. | (none) | flavor printed as rules (CLK-9 owns flavor) |
| Endurance Frame | A patient bulk-tank for the late game. | (none) | flavor printed as rules |
| Sparkbot | A small, eager bot. It buzzes when it sees you. | (none) | flavor printed as rules |
| Vault Chassis | Vanilla wall. | (none) | design note dropped |
| Sentinel Crane | Vanilla high-end wall. | (none) | design note dropped |
| Embankment | Vanilla; cannot equip weapons. | (none) | design note dropped; 0 weapon slots is a number |
| Workshop Prototype | Vanilla 2-drop usable in any deck. | (none) | design note dropped |
| Standard Issue Blaster | Vanilla. | (none) | design note dropped |
| Riveter Mk-I | Vanilla. | (none) | design note dropped |
| Spare Coilgun | Vanilla. | (none) | design note dropped |
| Vault Bracer | Vanilla. | (none) | design note dropped |
| FORGE-Δ | Your Chassis with integrity ≥5 cost 1 less Compute (min 1). | Your chassis with printed integrity 5 or more cost 1 less (min 1). | rule made exact ("printed", row 22); "Compute" is the only cost |
| Ironclad Foreman | When this enters the floor, gain 2 scrap. | When this enters your floor, gain 2 scrap. | "your floor": each seat has its own |
| Smelter Frame | When you attach a weapon to Smelter Frame, this gets +1 integrity. | Whenever a weapon is attached to this, put a +1 integrity counter on this. | the card table's rule (each weapon, stacking, while it stays on the floor) made exact as a counter, which leaves with the card |
| Tungsten Walker | Costs 1 less for each scrap in your pool when played. | This costs 1 less for each scrap in your pool (min 0). | the card table's floor (min 0) |
| Iron Spire | When this enters the floor, scrap a card from the top of your library; if it was a Chassis, you may put it onto the Assembly Floor. | When this enters your floor, put the top card of your library into your scrap heap. If it is a chassis, you may put it onto your floor instead. | rule made exact ("instead": the chassis never touches the heap) |
| Foundryman | Attached weapons on Foundryman have +1 power_bonus. | This has +1 power for each weapon attached to it. | code word fixed ("power_bonus") |
| Salvager-7 | Pay 2 scrap, Reassemble: return a destroyed Chassis from your scrap heap to the Assembly Floor exhausted. | Reassemble, pay 2 scrap: put a target chassis card from your scrap heap onto your floor, exhausted. | the card table's rule ("destroyed" dropped: any chassis in the heap), and a target |
| Plant Foreman | When a chassis you control with integrity ≥5 enters the floor, draw a card. | Whenever a chassis with printed integrity 5 or more enters your floor, draw a card. | rule made exact ("printed"); it counts itself |
| Modular Railgun | Modular (1 Compute, Reassemble phase: move this to another chassis you control with an open weapon slot). Slot cost: 2. | Modular. | reminder text moved to `reminder_text`; slot cost is a number |
| Forge-Cannon | Slot cost: 2. When attached, host has +1 integrity. | Its host has +1 integrity. | slot cost is a number |
| Heavy Spike | Reclaim 2. | Reclaim 2. | same |
| Anvil Drone | When attached, host's first attack each turn deals +1 damage. | Whenever its host attacks, its host deals +1 combat damage this combat. | the card table's rule (a host attacks at most once a turn; the bonus is combat damage to its blocker or the Core) |
| Recoil Mount | Pay 1 Compute, exhaust: deal 1 damage to a chassis. | Pay 1 compute, exhaust this: deal 1 damage to a target chassis. | a target |
| Salvage Cleaver | When the host destroys a chassis, gain 2 scrap. | Whenever its host destroys a chassis, gain 2 scrap. | wording |
| Apex Coilgun | Slot cost: 2. Modular. | Modular. | slot cost is a number |
| Sacrificial Plating | Reclaim 3 (when this is destroyed, gain 3 scrap). | Reclaim 3. | reminder text moved to `reminder_text` |
| Thick Hide | Armor 2 (exhaust to absorb up to 2 damage to host). | Armor 2. | reminder text moved to `reminder_text` |
| Tungsten Carapace | Armor 3. | Armor 3. | same |
| Lugnut Cradle | Host has +1 integrity for each weapon attached. | Its host has +1 integrity for each weapon attached to it. | wording |
| Brace Plate | Reclaim 2. | Reclaim 2. | same |
| Foundry Bracer | When host attacks, this gets +1 power until end of combat. | Whenever its host attacks, its host gets +1 power until end of combat. | rule made exact (the power is the host's) |
| Reactor Shell | Pay 2 scrap, Reassemble: ready this add-on. | Reassemble, pay 2 scrap: ready this. | wording (costs in one order) |
| Forge Stoke | Gain 2 scrap. | Gain 2 scrap. | same |
| Hammer-On | Target chassis you control gets +3 power until end of turn. | A target chassis of yours gets +3 power until end of turn. | wording |
| Iron Audit | Scrap a chassis from your hand; put it onto the Assembly Floor exhausted. | Put a target chassis card from your hand onto your floor, exhausted. | the card table's rule (the chassis goes straight to the floor) |
| Big Swing | Target chassis you control deals damage equal to its effective power to a chassis or Core (does not use combat). | A target chassis of yours deals damage equal to its effective power to a target chassis or Core. | two targets; "(does not use combat)" dropped: the text says "damage", not "combat damage", and nothing attacks or exhausts (Anvil Drone's bonus is to combat damage only) |
| Compounding Buttress | Your chassis with integrity ≥5 have +1 power. | Your chassis with printed integrity 5 or more have +1 power. | rule made exact ("printed", row 22) |
| Reinforced Bay | Your chassis enter the floor with 1 damage marked prevented. | Whenever a chassis enters your floor, prevent the next 1 damage that would be dealt to it. | the card table's rule |
| Heavy Forge | Your Weapons cost 1 less Compute (min 1). | Your weapons cost 1 less (min 1). | wording |

The keyword reminders, from `reminder_text`: Reclaim N "When this is destroyed, gain N scrap."; Modular "Reassemble, pay 1 compute: move this from its chassis to another target chassis of yours with room for it."; Armor N "When damage would be dealt to its host while this is ready, prevent up to N of it and exhaust this."

`numbers_check.py` compares every number of the 48 records with the old definitions (cost, power, integrity, slots, bonuses, slot cost, Core integrity, armor): `48 cards checked against CLAN_CARDS, 0 differ`.

### 8. Structure

`test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` (reads the imports of the core and both data modules with `ast`, and checks `DATA_MODULES` itself) and `test_no_two_ported_cards_share_a_name` pass. Each check fails once on a planted case (`$S/planted.py`, `$S/planted.out`):

```
callable: ['Planted: holds a callable <function <lambda> at 0x10a32b880>']
text field: ["Planted: field 'text'"]
text value: ["Planted: holds the string 'When this enters your floor, gain 2 scrap.'"]
imports 'import random\nrandom.shuffle(x)': ['planted.py: uses random.shuffle']
imports 'from random import shuffle': ['planted.py: from random import shuffle']
imports 'import uuid': ['planted.py: imports uuid']
imports 'from src.engine.clankers import death_cascade': ['planted.py: imports src.engine.clankers.death_cascade', 'planted.py: imports src.engine.clankers']
imports 'import src.engine.clankers_turn': ['planted.py: imports src.engine.clankers_turn']
imports 'from src.cards.clankers.CLAN.clan_forge import FORGE_CARDS': ['planted.py: imports src.cards.clankers.CLAN.clan_forge']
imports 'from src.ai.core import port': ['planted.py: imports src.ai.core.port', 'planted.py: imports src.ai.core']
imports 'from src.server.modes import clankers': ['planted.py: imports src.server.modes.clankers', 'planted.py: imports src.server.modes']
imports 'from src.wiki import testing': ['planted.py: imports src.wiki.testing', 'planted.py: imports src.wiki']
imports 'from random import Random\nimport random as r\nr.Random(1)': []
duplicate: ["'Twin' is in m.one and m.two"]
```

### 9. The suite's own checks

At the head `5733f3f4f`:

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_mtg_keywords_apply_once.py tests/test_eventtype_references.py
14 passed in 39.23s
$ scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 clankers
400 passed, 44 skipped, 2 xfailed in 48.16s
==> Frontend unchanged — skipping vitest and the build.
ci_quick: clankers passed.          (exit 0)
$ python3 -c "import src.server.main"
exit 0
$ ruff check --select F --output-format concise <the 11 new Python files>
All checks passed!
```

`ci_quick` picks up `tests/cards/clankers/test_clankers_cards_*.py` through `tests/conftest.py`'s `cards/clankers/**` rule.

### 10. Nothing else moved

Step 0's command, `python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/ai/clankers/ tests/server/test_client_state_snapshots.py`:

```
base: 320 passed, 44 skipped, 2 xfailed in 46.18s
head: 462 passed, 44 skipped, 2 xfailed in 123.60s
diff of the sorted outcome lines, the head's new test_clankers_core.py lines left out: none
  ("same outcomes: 353 outcome lines of the base")
XFAIL tests/ai/clankers/test_puzzles.py::test_expected_action_is_legal[clankers-forge-discount-buys-the-foreman] - needs CLK-3
XFAIL tests/ai/clankers/test_puzzles.py::test_expected_action_applies_on_the_real_game[clankers-forge-discount-buys-the-foreman] - needs CLK-3
```

The 142 more passes are `tests/test_clankers_core.py`'s 71 tests, collected twice because both `tests/test_clan*.py` and `tests/test_clankers*.py` name the file (the base runs its Clankers files twice the same way). `test_client_state_matches_recording[clankers]` passes as at the base: no recording changes. `git diff --stat 7851c1f6f..5733f3f4f`: `11 files changed, 3321 insertions(+)`, all added (`git diff --diff-filter=MDR` lists none).

### 11. suite_diff

The run's own commands at `5733f3f4f` (`$S/after.head`):

```
$ python3 .../hd/base3/run_suite.py <worktree> $S after
249 failed, 14582 passed, 205 skipped, 163 xfailed, 51 warnings in 374.19s (0:06:14)    (base: 249 failed, 14457 passed, 205 skipped, 163 xfailed)
$ python3 .../hd/base3/suite_diff.py base.xml $S/after.xml --deleted --direct base_direct.txt $S/after_direct.txt
NEW      tests.cards.clankers.test_clankers_cards_common::test_apex_hulk_is_a_7_7: passed
... (125 NEW lines, every one "passed")
15074 base ids, 15199 after, 125 differences
```

Every difference is a new id of this unit, passed: the 71 tests of `tests/test_clankers_core.py` (the `slow` 400-game fuzz among them, since the suite runs slow tests) and the 54 of `tests/cards/clankers/`. No base id changed outcome, so nothing needed a rerun for flakiness. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing). The full list is `$S/suite_diff.txt`. suite_diff exits 1 because it counts new ids as differences.

## Rules and cards built otherwise than written, and why

- **Iron Spire entering by another way** (Iron Audit, Salvager-7, another Iron Spire): no play chose its mode, so it keeps a chassis it finds (the "may" defaults to yes, as the old code always did). Its own play offers both modes.
- **Big Swing's two targets differ**, and either Core may be the second (the text says "a target chassis or Core"). A chassis swinging at itself is not offered.
- **Prevention order**: a chassis's shield counters prevent first, then each ready Armor add-on on it in object-id order, each only while damage is left. Armor absorbs only damage above 0.
- **Who destroys** (Salvage Cleaver): the source of the last damage above 0 dealt to the chassis in the step that destroys it. A chassis that dies with no such damage (its integrity fell, for example when an add-on exhausted after absorbing a whole hit) is destroyed by no one. Recoil Mount's damage comes from the weapon, so it never credits its host; Big Swing's comes from the swinging chassis, as the card table says.
- **Smelter Frame's** "+1 integrity while it stays on the floor (stacks)" is a +1 integrity counter per weapon attached. The effect is the same; counters reset when it leaves the floor, and the wiki's verb floor can see them.
- **Anvil Drone's** text says "+1 combat damage", not "1 more combat damage": the wiki's verb floor reads the number after "deals" as the damage dealt, and the host deals its power plus 1.
- **An add-on's static ability** (Lugnut Cradle) gives nothing while the add-on is exhausted, as its printed bonuses do (row 12). Weapons keep their bonus and their statics when exhausted (Recoil Mount exhausts itself).
- **A game ends at once**: when a step brings a Core to 0, lethal units are still destroyed (with their events), then the result is set, and triggers still waiting (a Reclaim from that combat) do not resolve.
- **Fire census of statics**: a static counts as fired when a unit whose power or integrity it changed deals or takes damage; a discount when a play pays its price with it.
- **One action's steps** (a part played onto a chassis enters, then attaches) queue their triggers in step order; what a trigger causes resolves before triggers already waiting. No ported card has two such steps; a test-only card pins it.
- **new_game** takes exactly 60 cards per seat, no Core among them, and string seat ids. The owner of a card is its controller: no card among the 48 changes control.
- **`legal_actions` lists one disabled play** for a card the seat cannot afford (not one per host), with the price first and then a missing target as the reason.
- **Deathclock damage events** name each seat's Core as their source.
- Rows 1 to 22 are built as written otherwise; row 21's armor is automatic, and the case where it destroys a host is pinned (below).

## What the core does for each Ultra prompt claim (open item 7)

- **Deathclock on both turns**: once started (the first Allocate with a library at 5 or fewer cards, no damage), it hits both Cores at every Allocate of either seat, 2, 4, 8, 16, ... (`test_the_deathclock_starts_without_damage_then_ticks_on_both_seats_allocates`); both at 0 is a draw.
- **Scrap from kills**: none. Scrap comes only from card effects (Ironclad Foreman, Forge Stoke, Reclaim, Salvage Cleaver among the 48).
- **Optional refill**: a `refill` decision (take or decline) whenever the active seat holds fewer than 7 cards and its library is not empty.
- **Human blocks**: the defender has a `block` decision whenever it has a ready chassis or solo part; it declares blockers one at a time and confirms. The server wiring is CLK-7's.
- **End-of-turn triggers**: no ported card has one; Cleanup ends "until end of turn" bonuses. The vocabulary has no turn-end trigger yet (ETHOS and BULWARK, CLK-4 and CLK-6).
- **Armor**: absorbs automatically, up to N of each damage to its host while ready, then exhausts and gives no bonus until its controller's Boot.
- **Reclaim**: gains N scrap when the part is destroyed, solo or in its host's cascade. **Reticulate** is an ETHOS keyword, not ported (CLK-4).
- **The dropped effects**: targets are part of the action (Big Swing, Hammer-On, Iron Audit, Recoil Mount, Salvager-7, Modular); enter, attach, host-attack, destroyed and host-destroys triggers resolve; draws from effects happen (Plant Foreman).

## Old-engine faults met that the brief does not name

Reproduced at the base with `PYTHONPATH=. python3 $S/old_faults.py` (`$S/old_faults.out`):

- **Salvage Cleaver can never trigger**: its filter compares the chassis-destroyed marker's `kill_credited_to` with its host's object id, but `ClankersCombatManager` fills that field with a player id (`kill_credit[blk_id] = attacker_player_id`, `clankers_combat.py:749`). Output: `kill_credited_to f6bc5547 | host 8081352d | Cleaver's filter accepts the marker: False`. The core credits the destroying chassis (`test_salvage_cleaver_gains_2_scrap_when_its_host_destroys_a_blocking_chassis`).
- **Anvil Drone's +1 never reaches an unblocked hit**: its filter takes only `CLANKERS_COMBAT_DAMAGE`, and unblocked damage is `CLANKERS_WORKSHOP_DAMAGE` (`_route_workshop_damage`). Output: `Anvil Drone's filter accepts its host's unblocked hit: False`. The core adds it to the Core (`test_anvil_drone_adds_1_combat_damage_to_the_core`).

Both are moot on the old engine today, since its dispatcher passes neither event to cards; CLK-7 deletes it.

## Breaks for others

- **CLK-6 (armor)**: automatic armor can destroy a host that the same hit without armor would leave alive, because exhausting Thick Hide (+0/+3, Armor 2) or Tungsten Carapace (+1/+4, Armor 3) drops more integrity than it prevents: a Workshop Prototype with Thick Hide (2/6) blocking a 5-power attacker takes 3 and is then a 2/3 with 3 damage. Pinned as the rule is coded: `tests/test_clankers_core.py::test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it`. CLK-6 decides armor's "may".
- **CLK-7 (the switch)**: the core's catalog lives in `src/cards/clankers/CLAN/data/`, inside the package whose `__init__.py` imports the old `clan_*` modules and so `src.engine.clankers`. Loading the catalog therefore loads the old engine as a side effect (the core's own imports do not, proof 8). When CLK-7 deletes the old cards it must rewrite `src/cards/clankers/CLAN/__init__.py` and `src/cards/clankers/__init__.py`.
- **CLK-7**: `clankers-forge-discount-buys-the-foreman` stays xfailed, since its loader runs the old engine; on the core the same position offers Ironclad Foreman at 3 (`test_item_76_forge_delta_plays_ironclad_foreman_with_3_compute`).
- **CLK-5**: the core keys cards by name; MIRTH's two "Affection.exe" cards need different names (`test_no_two_ported_cards_share_a_name` fails otherwise).
- **CLK-B1**: `to_json(state)` is the port's `facts`; `digest` already hashes it with the RNG. A `view` must hide the opponent's hand and both libraries, ids included: ids are given in library order after the shuffle.

## What the brief asked that I did not do

Nothing. Two choices the brief left open are listed above (Iron Spire's mode on other entries, Big Swing's distinct targets).
