# CLK-6 report: BULWARK as data on the Clankers core, and armor that never weakens its host

Branch `hd-w6/CLK-6`, base `8ea9e5a8192226df999ba28d4fe82279396f83cb`. That commit adds only wave 6's briefs and plan to `910384974`, so its code is the brief's base (`git diff --stat 910384974 8ea9e5a81` lists only `docs/draft-door/`). Brief: `docs/draft-door/wave-6/CLK-6.md`. `$S` below is the unit's scratch folder, `<scratch>/hd/w6/CLK-6`. Every scratch script named here is in it, with its output beside it. `$S/base` is `git archive 8ea9e5a81 src tests data`.

## What a caller sees now

A player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8. A caller of `src/engine/clankers_core.py` sees this:

- **Armor never weakens its host.** An exhausted add-on keeps its bonuses and statics. Exhausted, it gives no armor and cannot pay a cost that exhausts it. The brief's four cases now end with the host on the floor at its full numbers (open items 1 and 2).
- **The BULWARK deck plays on the core.** `new_game` deals `CLAN_bulwark` (BULWARK-9, integrity 27) against itself and the other three decks. The catalog holds 151 cards, the whole CLAN set.
- **Every BULWARK card does what its rendered text says**, through `apply`: 35 card tests with the verb floor on.
- **The registry pairs 16 decks** (9 at the base), with no registry edit. The combat bot plays them with no error, and its attack solver declares only an enabled attacker.
- FORGE, ETHOS and MIRTH play as before except through row 51 (proof 4). One thing row 51 changes there is a fault of the base: activating ETHOS's Memory Buffer ("exhaust this") took its +2 integrity and could destroy its own damaged host in the same `apply` (the first difference in 4 of the 150 recorded games with an ETHOS seat, proof 4).

## Commits

```
d3fa27d8f3c0e64a23730c455f5d2ade363961e9  step 1: row 51 alone (an exhausted add-on keeps its bonuses and statics), the 10 tests it flips restated
30bec1894a1913dd011b9b04f8c0c7eae6e2eb6f  step 2: the vocabulary and its words for rows 52 to 70, on test-only cards
942ac83da54fcfb2a703f3f15c277c3d8be1c6f0  step 3: the 31 BULWARK cards as data, each with a behavior test (3.1 and 3.3 in one commit)
fa8048345590eb4731c76d2503efcc345d0be119  step 4: the fuzz, the fire census, the clone and replay; the attack solver's enabled check
f0392d6fad9d5ab1b3b5bf4072be41be6c9d91f0  step 4, follow-up: the docstring's rows 67 and 68 numbered as the brief; the 1,000-game fuzz unmarked
f9aae7b2b36f3e9b0b8511c3445b0096e8a2879c  step 4, second follow-up: the 1,000-game fuzz marked slow again on the suite box's reading
```

The report's commit follows them and adds only this file. Step 1's commit message says 12 tests are restated; it is 10 (below).

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/ai/clankers/combat.py` | 7 | 6 |
| `src/cards/clankers/CLAN/data/bulwark.py` (new) | 154 | 0 |
| `src/engine/clankers_core.py` | 408 | 67 |
| `tests/ai/clankers/test_combat.py` | 33 | 10 |
| `tests/cards/clankers/test_clankers_cards_bulwark_chassis.py` (new) | 158 | 0 |
| `tests/cards/clankers/test_clankers_cards_bulwark_cores.py` (new) | 51 | 0 |
| `tests/cards/clankers/test_clankers_cards_bulwark_parts.py` (new) | 295 | 0 |
| `tests/cards/clankers/test_clankers_cards_bulwark_play.py` (new) | 150 | 0 |
| `tests/cards/clankers/test_clankers_cards_ethos_parts.py` | 2 | 2 |
| `tests/cards/clankers/test_clankers_cards_forge_parts.py` | 1 | 1 |
| `tests/cards/clankers/test_clankers_cards_mirth_parts.py` | 2 | 2 |
| `tests/test_clankers_core.py` | 287 | 15 |
| `tests/test_clankers_core_bulwark.py` (new) | 596 | 0 |
| `tests/test_clankers_core_ethos.py` | 4 | 2 |
| `tests/test_clankers_core_mirth.py` | 5 | 4 |
| this report (new) | | |

`git diff 8ea9e5a81 HEAD -- tests/cards/clankers/core_setup.py` prints nothing: no position needed an addition.

## The armor decision as built: row 51, the brief's default

Armor stays automatic, and exhausting no longer takes an add-on's bonuses. `_stats` gives an attached add-on's power and integrity bonuses, its bonus until end of turn, and its HOST and YOURS statics whether it is ready or exhausted. A weapon still gives no integrity (MIRTH's Self-Mobile weapons print one for their solo numbers). The evidence is the brief's, reproduced (open items 1 and 2), and nothing I found argues for a "may": armor that takes nothing cannot hurt its host, so there is no question to ask a player during damage.

My flip run, the Clankers core, card and AI tests (not slow) with `_stats` changed (`$S/step1.flips.out`), failed 12 tests. Ten are row 51's flips, each restated:

| Test | Old expectation | New expectation |
|---|---|---|
| `tests/test_clankers_core.py::test_armor_prevents_and_exhausts_and_readies_at_its_controllers_boot` | Heavy Assembly with an exhausted Tungsten Carapace reads 5/6 | reads 6/10 |
| `tests/test_clankers_core.py::test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it` | renamed `test_armor_never_leaves_its_host_weaker_than_without_it`: Thick Hide's 2/6 Prototype blocking 5 is destroyed | it lives with 3 damage and reads 2/6 |
| `tests/test_clankers_core_ethos.py::test_row_34_an_exhausted_part_triggers_but_an_exhausted_add_on_gives_no_static` | renamed `test_row_34_an_exhausted_part_triggers_and_an_exhausted_add_on_keeps_its_static`: power 3 | power 5, integrity 11 |
| `tests/test_clankers_core_mirth.py::test_row_39_an_exhausted_add_on_gives_no_static_to_yours` | renamed `test_row_39_an_exhausted_add_on_gives_its_static_to_yours`: power 2 after the Coil attacked | power 3 |
| `tests/cards/clankers/test_clankers_cards_ethos_parts.py::test_logic_buffer_prevents_3_and_exhausts` | host integrity 6 after the Buffer fired | 9 |
| `tests/cards/clankers/test_clankers_cards_forge_parts.py::test_thick_hide_prevents_2_and_exhausts` | host integrity 6 | 9 |
| `tests/cards/clankers/test_clankers_cards_mirth_parts.py::test_affinity_coil_gives_synchronize_chassis_1_power_solo_ready_and_in_the_window_only` | [2, 3] after the solo Coil attacked | [3, 4] |
| `tests/ai/clankers/test_combat.py::test_armor_that_exhausts_can_destroy_its_host_as_the_core_does` | renamed `test_armor_that_exhausts_leaves_its_host_alive_as_the_core_does`: Prototype and Thick Hide destroyed | nothing destroyed, 3 damage, model equals core |
| `tests/ai/clankers/test_combat.py::test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5` | renamed `test_armor_takes_nothing_from_its_host_thick_hides_host_blocks_a_5`: `Armor(…, 2, 3)`, no block, the block a chump | `Armor(…, 2, 0)`; the solver blocks (rule 4: 3 marked against 5 to the Core), chump 0, gain 0, cost 3 |
| `tests/ai/clankers/test_combat.py::test_marked_damage_counts_and_a_cascade_takes_the_parts` | the Bulwark Frame with 2 damage takes 5 of Apex Hulk's 7 past its Lattice and dies | with the exhausted Lattice's +2 kept, 7 damage on 8 integrity lives; the position now has 3 damage marked, so the cascade the test is about still happens |

The other two, `test_scout_drone_is_a_3_2_solo_and_gives_2_power_attached` and `test_magenta_coil_is_a_4_2_solo`, failed only because my first draft also gave weapons their integrity bonus. That was my mistake, fixed before the commit (a weapon gives power only, as at the base), and both pass unchanged. So 10 tests are restated, 5 of them renamed.

The block solver's choice in the second combat test: with `loss` 0, blocking Heavy Assembly with the 2/6 Prototype keeps 5 off the Core and marks 3 on a blocker that lives, so rule 4 ranks it first. The model reads armor's `loss` from the core's own `effective_integrity` on a clone (`combat.py` `_armor`), so it follows row 51 with no model edit, and the differential passes on its FORGE and ETHOS positions (proof 10).

## The data shapes as built

**No state shape changed.** `State`, `Seat`, `Obj`, `Pending`, `Action` and `Result` have the same fields; `to_json` has the same keys. The public calls keep their names and signatures. New lasting state lives in `state.temps` as `Temp` records, which `clone`, `to_json` and `digest` already carry and CLK-B1's port view already shows (`temps`). None of it is hidden information. The new `Temp` values:

| `stat` | On | `n` | `until` | Made by |
|---|---|---|---|---|
| `host_shield` | the part that prevents | damage left to prevent | `end_of_combat` | Heavy Watchpost, Counterweight Sleeve |
| `cant_attack` | the marked unit | the last turn it lasts through | `turn` (dropped at that turn's Cleanup) | Stunner Arm |
| `extra_tick` | the opponent's Core | extra ticks | `next_tick` | Burnout Protocol |
| `boot_compute` | your Core | compute | `next_boot` | Public Telemetry |

**New fields on the card records** (frozen, defaulted, so every existing record reads the same): `Condition.on_this` (an add-on attached to the effect's own card), `Condition.min_power` (effective power, read on the floor by the attack tax; a card alone never matches), `Check.exhausted` (count only exhausted cards), `Cost.exhaust_host`. New values: `Target.whose = THEIRS` ("theirs"), `Condition.kind = PART` ("part": a weapon or an add-on). `Effect.then` now also works on a verb that asks nothing ("gain 1 scrap and ...").

**The vocabulary added**, with the cards that use each:

| Kind | Name | Words | Cards |
|---|---|---|---|
| moment | `host_blocks` | "Whenever its host blocks" | Riot Baton, Counterweight Sleeve, Spotter Rig, Heavy Watchpost |
| moment | `unblocked` | "Whenever this attacks and isn't blocked" | Mortar Lieutenant |
| moment | `chassis_destroyed` (`other`) | "Whenever another chassis of yours is destroyed" | Counterweight Walker |
| verb | `core_integrity` | "your Core gains 1 integrity (up to its printed integrity)" | BULWARK-9 (as `then`), Containment Sergeant, Sentinel Cannon |
| verb | `host_shield` | "prevent the next N damage that would be dealt to its host this combat" | Heavy Watchpost, Counterweight Sleeve |
| verb | `cant_attack` | static: "Its host can't attack."; with a target: "... can't attack until the end of your opponent's next turn" | Heavy Watchpost, Stunner Arm |
| verb | `attack_tax` | "Your opponent pays 1 compute for each chassis with 4 or more power they attack with." | Containment Baffle |
| verb | `damage_core` | "deal N damage to your opponent's Core" | Mortar Lieutenant, Riot Mortar |
| verb | `scrap_their_top` | "put the top card of your opponent's library into their scrap heap" | Burnout Cannon |
| verb | `extra_tick` | "The next deathclock tick deals its damage to your opponent's Core once more." | Burnout Protocol |
| verb | `play_only_if` (PRICE) | "Play this only if the deathclock has started." | Burnout Protocol |
| verb | `boot_compute` | "gain 1 compute at your next Boot" | Public Telemetry |
| verb | `damage_source` | "deal 1 damage to the unit that dealt it" | Riot Plating |
| verb, choice | `may_exhaust` (`then`) | "you may exhaust a ready add-on of yours. If you do, its host deals +1 combat damage this combat" | Containment Whip |
| verb, choice | `ready_add_on` with `n` 2 | "Ready up to 2 exhausted add-ons of yours." | Repair Subroutine |
| verb, choice | `ready_add_on` with `on_this` | "ready an exhausted add-on attached to this" | Bastion Frame |
| check | `control` with `exhausted` | "you control 3 or more exhausted add-ons" | BULWARK-9, Foreman's Watch (3), Containment Sergeant (2) |
| check | `host_parts` (`kind`, `n`, `exhausted`) | "3 or more add-ons attached to its host are exhausted" | Containment Lining |
| check | `deathclock` | "the deathclock has started" | Burnout Protocol |
| cost | `exhaust_host` | "exhaust its host" | Stunner Arm, Workshop Wrench |
| condition | kind `part` | "The first part you play each turn" | Shared Bus |
| condition | `min_power` | "with 4 or more power" | Containment Baffle |
| target | `whose=theirs` | "a target chassis of your opponent's" | Stunner Arm |
| words | `add_counter` with `n` over 1 | "put two +1 integrity counters on this" | Counterweight Walker |
| words | `attach_part` activated | no ", if you can" (the activation is refused with no pair) | Auxiliary Bench |

Existing verbs the cards also use: `gain_scrap` (BULWARK-9), `draw` (Foreman's Watch, Spotter Rig), a `power` bonus until end of turn on the part (Riot Baton), `ready_add_on` (Ready-Up Engineer, Workshop Sprinkler, Workshop Wrench), `ready_self` (Coolant Cradle), `put_onto_floor` with an add-on target in the scrap heap (Containment Recall), a PRICE discount (Shared Bus), Reclaim (Containment Pike), Armor (Reactive Shielding, Riot Plating, Bunker Cradle, Containment Lining).

**What CLK-B1's port reads that is new** (none renamed, none removed):

- Disabled `declare_attacker` actions, with reasons "Can't attack: Heavy Watchpost", "Can't attack this turn: Stunner Arm" and "Costs 2 compute to attack (Containment Baffle), you have 1". A taxed attack's label reads "Attack with Heavy Assembly, paying 1 compute". Combat is skipped when no declaration is enabled.
- New event kinds: `attack_tax` {seat, obj, paid, cards}, `extra_tick` {seat, card, damage}, `integrity` {seat, gained, card}; a `compute` event with the card at a Boot.
- New fields on existing events: a `prevent` with `by: "host_shield"` carries `obj` and `card` (the part), as armor's does; `effect` events of the new verbs carry `host`, `target`, `through_turn`, `scrapped` with `from`, `on`, `exhausted`; `ready_add_on` writes one `effect` event per add-on readied.
- New choices, each a `choose` action at a `choice`: `may_exhaust` ("Exhaust nothing", then "Exhaust Reactive Shielding on Workshop Prototype" or "Exhaust Vault Bracer (solo)"), `ready_add_on` with 2 ("Ready Bunker Cradle on Vault Chassis and Reactive Shielding (solo)"), the Bench's `attach_part`.
- The `absorbs` trigger's info gains `dealt_by` (the source of the damage the armor prevented).

## Proofs

Run from the worktree root with `PYTHONPATH=.`, on this Mac, at `fa8048345`, `f0392d6fa` or `f9aae7b2b` unless a line says otherwise. The three differ only by the docstring's rows 67 and 68 and the `slow` marker on one test.

### 1. The core and the cards

`python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/test_clankers_core_mirth.py tests/test_clankers_core_bulwark.py tests/cards/clankers/`, twice (`$S/proof1.run{1,2}.out`; slow tests included):

```
409 passed in 467.64s (0:07:47)
409 passed in 417.00s (0:06:56)
$ cmp proof1.run1.sorted proof1.run2.sorted
same outcomes in both runs
```

### 2. The open items

`$S/probe_core.py` is the brief writer's probe. At the base (`$S/base`, `$S/probe_core.base.out`):

```
1. Workshop Prototype blocks Heavy Assembly (5 power)
   with Vault Bracer: before (2, 6) | prevented [] | on the floor after: True
   with Thick Hide: before (2, 6) | prevented [('Thick Hide', 2)] | on the floor after: False
2. Heavy Assembly with Tungsten Carapace (+1/+4, Armor 3) blocks Apex Hulk (7 power)
   before (6, 10) | prevented [('Tungsten Carapace', 3)] | damage 4 | after (5, 6)
3. Vault Chassis (2/7) with a +0/+4 Armor 4 add-on, 8 damage marked, blocks Sparkbot (2 power)
   before: integrity 11, damage 8
   prevented [('Probe Cradle', 2)] | Vault Chassis on the floor after: False (with the armor not used it would hold 10 damage of 11)
4. Vault Chassis with an add-on giving its host +1 power and Armor 2 blocks Sparkbot
   host power before 3, after its add-on's armor fired 2
5. CLAN_bulwark on the core
   cards of CLAN_bulwark not in the catalog: 25 names, 50 of 60 cards; Core in catalog: False
   new_game raises ValueError: 'BULWARK-9' is not a Core
   registry pairings: 9: decks ['CLAN_ethos', 'CLAN_forge', 'CLAN_mirth']
```

At the head (`$S/probe_core.head.out`):

```
   with Thick Hide: before (2, 6) | prevented [('Thick Hide', 2)] | on the floor after: True
   before (6, 10) | prevented [('Tungsten Carapace', 3)] | damage 4 | after (6, 10)
   prevented [('Probe Cradle', 2)] | Vault Chassis on the floor after: True (...)
   host power before 3, after its add-on's armor fired 3
   cards of CLAN_bulwark not in the catalog: 0 names, 0 of 60 cards; Core in catalog: True
   new_game dealt it
   registry pairings: 16: decks ['CLAN_bulwark', 'CLAN_ethos', 'CLAN_forge', 'CLAN_mirth']
```

| Item | Test ids passing at the head (proof 1) |
|---|---|
| 1, automatic armor can destroy its host | `tests/test_clankers_core.py::test_armor_never_leaves_its_host_weaker_than_without_it`; `tests/test_clankers_core_bulwark.py::test_row_51_armor_never_leaves_its_host_weaker_than_without_it`; `tests/ai/clankers/test_combat.py::test_armor_that_exhausts_leaves_its_host_alive_as_the_core_does` |
| 2, a host weaker than printed; Lining's static off when its armor fires | `tests/test_clankers_core.py::test_armor_prevents_and_exhausts_and_readies_at_its_controllers_boot` (6/10); `tests/test_clankers_core_bulwark.py::test_row_51_an_exhausted_add_on_keeps_its_statics_but_gives_no_armor`, `::test_row_52_its_host_count_includes_the_lining_itself`; `bulwark_parts::test_containment_lining_its_own_armor_meets_its_condition`, `bulwark_parts::test_bunker_cradle_prevents_a_small_hit_and_its_damaged_host_lives` (case 3) |
| 3, three ETHOS armor cards, Scrap Salvo, `scrap_cost` | nothing to reproduce. Row 51 covers Containment Lattice, Logic Buffer and Soft-Cycle Ridge: their card tests pass, Logic Buffer's with its number restated. Scrap Salvo stays in `ethos.py` |
| 4, Riot Mortar's "instead of power" | `bulwark_parts::test_riot_mortar_deals_2_to_the_core_on_top_of_its_hosts_hit`; `bulwark_parts::test_riot_mortars_host_hits_for_4_or_more_so_a_replacement_by_2_would_only_lower_it` (the old `power_bonus` is 3; every chassis in the catalog prints power 1 or more, so the host hits for 4 or more and the printed replacement lowers it to 2) |
| 5, BULWARK cannot be dealt | `tests/test_clankers_core.py::test_bulwark_is_dealt_on_the_core_against_every_deck` (also `registry.pairings()` at 16); the census at 151 (`test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered`) |

### 3. The tests bite

`python3 $S/planted.py` (`$S/planted.out`), with everything committed. Each fault is a scripted edit of the core; the named tests run, `git checkout -- src/engine/clankers_core.py` restores the file, and they run again:

```
=== planted: (a) row 51 undone: an exhausted add-on drops its bonuses again
FAILED tests/test_clankers_core.py::test_armor_never_leaves_its_host_weaker_than_without_it
FAILED tests/cards/clankers/test_clankers_cards_bulwark_parts.py::test_containment_lining_its_own_armor_meets_its_condition
2 failed in 0.73s
--- restored: clean
2 passed in 1.74s
=== planted: (b) the host-blocks moment queues nothing
FAILED tests/cards/clankers/test_clankers_cards_bulwark_parts.py::test_spotter_rig_draws_when_its_host_blocks_and_not_when_it_blocks_solo
FAILED tests/cards/clankers/test_clankers_cards_bulwark_parts.py::test_riot_baton_hits_1_harder_when_its_host_blocks_this_turn
2 failed in 0.56s
--- restored: clean
2 passed in 0.54s
=== planted: (c) the Baffle's tax is not checked before the declaration
FAILED tests/test_clankers_core_bulwark.py::test_row_58_a_declaration_is_disabled_for_want_of_compute_and_combat_skips_if_none_can_attack
1 failed in 0.53s
--- restored: clean
1 passed in 0.41s
=== planted: (d) the Burnout mark is not used up by the tick
FAILED tests/test_clankers_core_bulwark.py::test_row_62_disabled_before_the_deathclock_then_the_next_tick_doubles_on_the_opponent_only
1 failed in 0.45s
--- restored: clean
1 passed in 0.41s
=== planted: (e) Containment Recall's add-on enters ready
FAILED tests/cards/clankers/test_clankers_cards_bulwark_play.py::test_containment_recall_puts_an_add_on_from_the_scrap_heap_onto_the_floor_solo_and_exhausted
1 failed in 0.45s
--- restored: clean
1 passed in 0.38s
```

### 4. FORGE, ETHOS and MIRTH change only through row 51

`PYTHONPATH=<tree> python3 $S/record.py <pairing> <out>` is the brief writer's recorder: for seeds 0 to 49 both seats choose with `random.Random(seed).choice` over the enabled actions, and each step writes the chosen id, every offered action and the events; each game writes the final `to_json` and outcome.

- (a) `$S/step1rev` is the step-1 head with only the `_stats` lines put back from the base. Its records equal the base's for all six pairings: `cmp` printed nothing for forge, ethos, cross, mirth, mirth_forge and mirth_ethos.
- (b) `python3 $S/compare.py <base> <step 1>` (`$S/rec/cmp.<pairing>.step1.out`): forge 10 of 50 games differ, ethos 23, cross 16, mirth 9, mirth_forge 5, mirth_ethos 19 (the brief writer's run: 10, 23, 16, 9). Each first difference is at a block confirm or an unblocked attack confirm (the combat damage step, with `damage`, `prevent` and `destroyed` events), or at an activation of a part that exhausts: Memory Buffer's "exhaust this" cost, which at the base took its +2 integrity and destroyed its own damaged host in the same `apply` (`activate`, `effect`, `destroyed`): 1 ethos game (seed 42), 2 cross (seeds 43, 47) and 1 mirth_ethos (seed 18).
- (c) `tests/ai/clankers/test_combat.py::test_the_model_resolves_every_combat_as_the_core_does` passes at the head (proof 10).
- Step 2 and the head: the six records at the step-2 commit and at the head equal step 1's byte for byte (`$S/proof4.head.out`: "forge: head = step1" and so on for all six). No FORGE, ETHOS or MIRTH card uses what steps 2 to 4 add, and no state field or `to_json` key was added, so the final states are byte-equal too.
- The existing fuzzes pass with `NEVER_FIRES`, `ETHOS_NEVER_FIRES` and `MIRTH_NEVER_FIRES` unchanged (empty): proof 1, slow ones included.

### 5. The census

`test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered` passes with 151 cards. `PYTHONPATH=. python3 $S/census_list.py` (`$S/census_list.out`): "census: 151 cards, 175 registrations; faults at the head: []". `cores`, `chassis`, `parts` and `play` are `tests/cards/clankers/test_clankers_cards_bulwark_<file>.py`:

| Card | Tests |
|---|---|
| BULWARK-9 | cores::test_bulwark_9_gains_1_scrap_and_1_integrity_with_3_exhausted_add_ons_solo_or_attached, cores::test_bulwark_9_does_nothing_with_2_and_stops_at_27 |
| Bastion Frame | chassis::test_bastion_frame_readies_an_add_on_attached_to_it_for_1_scrap |
| Containment Sergeant | chassis::test_containment_sergeant_heals_the_core_1_with_2_exhausted_add_ons_up_to_its_printed_integrity |
| Ready-Up Engineer | chassis::test_ready_up_engineer_readies_an_add_on_a_lock_kept_exhausted |
| Counterweight Walker | chassis::test_counterweight_walker_grows_2_for_each_other_chassis_of_yours_destroyed |
| Mortar Lieutenant | chassis::test_mortar_lieutenant_deals_1_more_to_the_core_after_its_unblocked_hit |
| Foreman's Watch | chassis::test_foremans_watch_draws_with_3_exhausted_add_ons_and_not_with_2 |
| Riot Baton | parts::test_riot_baton_hits_1_harder_when_its_host_blocks_this_turn |
| Containment Whip | parts::test_containment_whip_exhausts_an_add_on_for_1_more_combat_damage, parts::test_containment_whip_may_exhaust_nothing_and_asks_nothing_with_no_ready_add_on |
| Riot Mortar | parts::test_riot_mortar_deals_2_to_the_core_on_top_of_its_hosts_hit |
| Stunner Arm | parts::test_stunner_arm_stops_a_chassis_attacking_through_its_controllers_next_turn |
| Sentinel Cannon | parts::test_sentinel_cannon_heals_its_core_1_when_its_host_destroys_a_chassis |
| Heavy Watchpost | parts::test_heavy_watchpost_keeps_its_host_home_and_shields_it_2_when_it_blocks |
| Burnout Cannon | parts::test_burnout_cannon_puts_the_defenders_top_card_into_its_scrap_heap |
| Containment Pike | parts::test_containment_pike_reclaims_2_when_destroyed_with_its_host |
| Workshop Wrench | parts::test_workshop_wrench_exhausts_its_host_to_ready_an_add_on |
| Reactive Shielding | parts::test_reactive_shielding_prevents_3_and_its_host_keeps_its_numbers |
| Riot Plating | parts::test_riot_plating_deals_1_back_to_the_unit_whose_damage_it_prevented, parts::test_riot_plating_deals_nothing_back_to_a_transient |
| Bunker Cradle | parts::test_bunker_cradle_prevents_a_small_hit_and_its_damaged_host_lives |
| Counterweight Sleeve | parts::test_counterweight_sleeve_prevents_1_of_the_blocked_hit_before_armor |
| Coolant Cradle | parts::test_coolant_cradle_readies_itself_for_1_scrap_in_reassemble_only_while_exhausted |
| Containment Lining | parts::test_containment_lining_its_own_armor_meets_its_condition |
| Spotter Rig | parts::test_spotter_rig_draws_when_its_host_blocks_and_not_when_it_blocks_solo |
| Burnout Protocol | play::test_burnout_protocol_doubles_the_next_tick_on_the_opponent_only_once_the_deathclock_runs |
| Repair Subroutine | play::test_repair_subroutine_readies_2_and_asks_which_2_of_3 |
| Containment Recall | play::test_containment_recall_puts_an_add_on_from_the_scrap_heap_onto_the_floor_solo_and_exhausted |
| Containment Baffle | play::test_containment_baffle_taxes_an_attacker_with_4_or_more_power_and_stops_one_it_cannot_pay |
| Workshop Sprinkler | play::test_workshop_sprinkler_readies_an_add_on_at_the_end_of_the_turn |
| Shared Bus | play::test_shared_bus_takes_1_off_the_first_part_each_turn_weapon_or_add_on |
| Public Telemetry | play::test_public_telemetry_gives_1_compute_at_the_next_boot_above_the_cap |
| Auxiliary Bench | play::test_auxiliary_bench_attaches_a_solo_part_for_1_scrap_and_refuses_with_no_pair |

The planted fault: the same script patches `rules_text` in its own process so that Spotter Rig says "draw two cards":

```
FAULT: Spotter Rig (src.cards.clankers.CLAN.data.bulwark): tests/cards/clankers/test_clankers_cards_bulwark_parts.py::test_spotter_rig_draws_when_its_host_blocks_and_not_when_it_blocks_solo was written for other text (its text_sha is 389a968a0dba010084d2b5a17920686588a253d18b2e963450c3ce02e7e04530; the printed text's is fb8c0d2f0ce028f332340054ed630349f85190ed5891690442db8e50f744eff2)
FAULT: Spotter Rig (src.cards.clankers.CLAN.data.bulwark): tests/cards/clankers/test_clankers_cards_bulwark_parts.py::test_spotter_rig_draws_when_its_host_blocks_and_not_when_it_blocks_solo covers 'Whenever its host blocks, draw a card.', which is not a sentence of its text
FAULT: Spotter Rig (src.cards.clankers.CLAN.data.bulwark): no test covers 'Whenever its host blocks, draw two cards.'
```

### 6. The fuzz and the censuses

`PYTHONPATH=. python3 $S/fuzz_report.py 200` (`$S/fuzz_report.out`) runs the test module's `bulwark_fuzz` one pairing at a time with every check on: every invariant of `invariant_faults` after every apply, three disabled actions refused per step, `legal_actions` leaving the digest unchanged, and row 51's invariant after every apply (on a clone, exhausting each ready add-on lowers no unit's effective power or integrity).

| Pairing | Games | Turns median | Turns max | Actions median | Actions max | Draws | Wall s | Row-51 faults |
|---|---|---|---|---|---|---|---|---|
| bulwark mirror (BULWARK-9 both) | 200 | 19.5 | 51 | 174.0 | 515 | 0 | 231.9 | 0 |
| bulwark v forge | 200 | 12.0 | 34 | 107.5 | 345 | 0 | 23.8 | 0 |
| bulwark v ethos | 200 | 16.5 | 37 | 153.0 | 367 | 0 | 34.2 | 0 |
| bulwark v mirth | 200 | 16.0 | 48 | 133.5 | 422 | 0 | 32.6 | 0 |
| BULWARK every card (BULWARK-9 both) | 200 | 17.5 | 39 | 157.0 | 421 | 0 | 53.1 | 0 |

No game came near the 5,000-action cap. The mirror's wall time is mostly row 51's invariant: two floors full of add-ons. The every-card deck (`bulwark_every_card_deck()`) is the 30 non-Core cards of `bulwark.py` and the nine BULWARK cards in `common.py` and `ethos.py` once each, plus 11 chassis (Vault Chassis, Bastion Frame, Heavy Assembly, Workshop Prototype, Foreman's Watch, Containment Sergeant) and 10 feeders (Reactive Shielding, Bunker Cradle, Containment Lining, Riot Plating, Repair Subroutine, Forge Stoke).

Fire count per BULWARK card. A fire is an effect event, a discount a play used, a static bonus in a damage event's numbers, a prevention, an attack tax paid or an extra tick.

| Card | Fires | Card | Fires | Card | Fires |
|---|---|---|---|---|---|
| BULWARK-9 | 333 | Stunner Arm | 1,458 | Coolant Cradle | 15 |
| Bastion Frame | 94 | Sentinel Cannon | 190 | Containment Lining | 1,661 |
| Containment Sergeant | 444 | Heavy Watchpost | 1,208 | Spotter Rig | 381 |
| Ready-Up Engineer | 14 | Burnout Cannon | 347 | Burnout Protocol | 11 |
| Counterweight Walker | 522 | Containment Pike | 56 | Repair Subroutine | 132 |
| Mortar Lieutenant | 225 | Workshop Wrench | 18 | Containment Recall | 266 |
| Foreman's Watch | 126 | Reactive Shielding | 2,283 | Containment Baffle | 2,197 |
| Riot Baton | 550 | Riot Plating | 2,840 | Workshop Sprinkler | 669 |
| Containment Whip | 1,526 | Bunker Cradle | 1,791 | Shared Bus | 326 |
| Riot Mortar | 452 | Counterweight Sleeve | 857 | Public Telemetry | 512 |
| | | | | Auxiliary Bench | 28 |

Every one of the 31 fires; `BULWARK_NEVER_FIRES` is empty.

- **Armor**, preventions and damage prevented per armor card of all four decks: Reactive Shielding 2,283 and 5,302; Riot Plating 1,779 and 3,160; Bunker Cradle 1,791 and 4,976; Containment Lining 1,656 and 2,897; Tungsten Carapace (FORGE) 88 and 192; Containment Lattice (ETHOS) 458 and 784; Logic Buffer (ETHOS) 369 and 803. Thick Hide and Soft-Cycle Ridge are in none of these decks (0); CLK-3's every-card fuzz and CLK-4's ETHOS every-card fuzz still fire them (proof 1).
- **Choices asked, by verb:** `may_exhaust` 1,001, `ready_add_on` 343, `attach_part` 18, and from the ETHOS seat `scry` 848, `scrap_from_hand` 145, `may_scrap_top` 86, `return_to_hand` 29.
- **Attacks offered disabled, by reason:** "Can't attack" (Heavy Watchpost) 3,949; "Can't attack this turn" (Stunner Arm) 3,362; "Costs 1 compute to attack" 3,812; "Costs 2 compute to attack" 1,030.
- **The attack tax** took 2,197 compute. **Burnout:** 5 extra ticks dealt (Burnout Protocol was played 6 times; random play reaches the deathclock late).
- **Turn ends with 3 or more exhausted add-ons:** 368 of 16,441.
- **Time per `apply`** over 156,538 applies: mean 0.245 ms, p95 0.877 ms, max 104.4 ms, on this Mac under a load average of 7 to 35. CLK-5's MIRTH reading was 0.166 ms and 0.382 ms. The difference is not split between the load and the new reads (the attack refusals scan both floors per ready unit).

The 1,000-game test is `test_bulwark_fuzz_1000_random_games_hold_the_invariants_every_effect_fires_and_armor_never_weakens`. It took 178.6 s and 181.0 s in proof 1's two runs on this Mac, so `f0392d6fa` took its `slow` marker off. The whole-suite run on the suite box at `f0392d6fa` then read it at 386.5 s, over §4.2's five minutes, so `f9aae7b2b` marks it `slow` again. On the box the ETHOS 600-game fuzz (unmarked since CLK-4) read 144.8 s and the MIRTH 800-game fuzz (marked) 189.6 s. `test_bulwark_fuzz_50_random_games_hold_the_invariants` is the 10-per-pairing version.

### 7. The clone and determinism

`test_clone_of_a_bulwark_game_is_a_full_independent_copy_and_fast` plays seed 5 of a `CLAN_bulwark` mirror with a policy that never attacks. At the first main decision of turns 4, 8 and 12 it runs CLK-3's four checks (`clone_checks`: the digest is equal, no mutable object is shared, two turns stepped on the copy leave the original's digest, a pickle round trip gives an equal digest). Then it plays seeded random mirrors from seed 7 until a Repair Subroutine or Containment Whip choice waits, and runs the same checks there. `-s` output:

```
bulwark clone median seconds: {4: 0.000585, 8: 0.000506, 12: 0.000234, 'choice': 0.000468} at turn 7 choice of Containment Whip
```

That is 0.5 ms at turn 8, against the 15 ms line, under a load average near 20 (CLK-5 read 0.09 ms here unloaded).

`test_one_seed_plays_the_same_bulwark_game_under_any_hash_seed` replays seed 11 of a `CLAN_bulwark` mirror in two subprocesses, under PYTHONHASHSEED=1 and then 2:

```
[{'log': '3dea0e0145e7ed0fbdd8470cd3db1dc880911b298b48a53e49660e6cab6699e7', 'actions': 179, 'digest': '3c35dbdce79d559b36cd8eb44793e2e1e98033a4fab554d9c5153852a6cd66e3'},
 {'log': '3dea0e0145e7ed0fbdd8470cd3db1dc880911b298b48a53e49660e6cab6699e7', 'actions': 179, 'digest': '3c35dbdce79d559b36cd8eb44793e2e1e98033a4fab554d9c5153852a6cd66e3'}]
```

`test_a_game_never_calls_the_global_random` now also plays a `CLAN_bulwark` mirror to its end with the global `random` patched to raise.

### 8. The rendered text

`PYTHONPATH=. python3 $S/text_table.py` (`$S/text_table.out`), with the reason for each difference:

| Card | Old printed text | Core's rendered text | Why they differ |
|---|---|---|---|
| BULWARK-9 | At end of your turn, if you control 3+ exhausted add-ons, gain 1 scrap and gain 1 workshop integrity (max 27). | At the end of your turn, if you control 3 or more exhausted add-ons, gain 1 scrap and your Core gains 1 integrity (up to its printed integrity). | Row 53: "(max 27)" is the Core's printed integrity, said as such; "workshop integrity" is the Core's integrity; one sentence through `then`. |
| Bastion Frame | If an add-on attached to Bastion Frame would be exhausted, you may pay 1 scrap; if you do, don't exhaust it. | Pay 1 scrap: ready an exhausted add-on attached to this. | Row 67: the printed "may" would ask inside the damage step; as an ability it keeps the job and the cost. |
| Containment Sergeant | At end of your turn, if you control 2+ exhausted add-ons, gain 1 workshop integrity (max 27). | At the end of your turn, if you control 2 or more exhausted add-ons, your Core gains 1 integrity (up to its printed integrity). | Row 53, as BULWARK-9; a Sergeant under another Core stops at that Core's number. |
| Ready-Up Engineer | At the start of your Boot phase, ready an additional exhausted add-on you control. | At the start of your Boot, ready an exhausted add-on of yours. | "an additional" dropped: Boot readied the rest, so it matters under a lock; "Boot phase" is "Boot". |
| Counterweight Walker | When a chassis you control is destroyed, this gets +2 integrity (permanent). | Whenever another chassis of yours is destroyed, put two +1 integrity counters on this. | Row 63: "another" (the Walker's own death gets nothing); "+2 integrity (permanent)" is two +1 integrity counters, which stay while it is on the floor. |
| Mortar Lieutenant | When this attacks unblocked, deal 1 additional workshop damage to defending Core. | Whenever this attacks and isn't blocked, deal 1 damage to your opponent's Core. | Row 59: "additional workshop damage to defending Core" is damage to your opponent's Core. |
| Foreman's Watch | At end of your turn, if you control 3+ exhausted add-ons, draw a card. | At the end of your turn, if you control 3 or more exhausted add-ons, draw a card. | Words only ("3+", "end of your turn"). |
| Riot Baton | When host blocks, this gets +1 power until end of turn. | Whenever its host blocks, this gets +1 power until end of turn. | Words only. |
| Containment Whip | When host attacks, you may exhaust an add-on you control; if you do, deal 1 extra damage. | Whenever its host attacks, you may exhaust a ready add-on of yours. If you do, its host deals +1 combat damage this combat. | "a ready add-on": exhausting an exhausted one does nothing; "1 extra damage" is CLK-3's combat-damage bonus. |
| Riot Mortar | When host attacks unblocked, deal 2 workshop damage instead of host's effective power. | Whenever its host attacks and isn't blocked, deal 2 damage to your opponent's Core. | Row 60: the printed replacement only lowers the hit (open item 4). |
| Stunner Arm | Pay 1 Compute, exhaust host: target opponent's chassis cannot attack next turn. | Pay 1 compute, exhaust its host: a target chassis of your opponent's can't attack until the end of your opponent's next turn. | Row 56: "next turn" said exactly. |
| Sentinel Cannon | When host destroys a chassis, gain 1 workshop integrity (max 27). | Whenever its host destroys a chassis, your Core gains 1 integrity (up to its printed integrity). | Row 53, as BULWARK-9. |
| Heavy Watchpost | Host cannot attack. When host blocks, host has armor 2 for that combat. | Its host can't attack. Whenever its host blocks, prevent the next 2 damage that would be dealt to its host this combat. | Row 55: "armor 2 for that combat" is a prevention of the next 2 this combat. |
| Burnout Cannon | When host attacks unblocked, the defending player loses 1 from their library (mill 1). | Whenever its host attacks and isn't blocked, put the top card of your opponent's library into their scrap heap. | Row 61: the design note "(mill 1)" goes; plain words. |
| Containment Pike | Reclaim 2 (when this is destroyed, gain 2 scrap). | Reclaim 2. | The reminder is the keyword's reminder text. |
| Workshop Wrench | Pay 1 Compute, exhaust host: ready one exhausted add-on you control. | Pay 1 compute, exhaust its host: ready an exhausted add-on of yours. | Words only. |
| Reactive Shielding | Armor 3 (exhaust to absorb up to 3 damage to host). | Armor 3. | The reminder is the keyword's reminder text. |
| Riot Plating | Armor 2. When this absorbs damage, deal 1 damage to the attacker. | Armor 2. Whenever this prevents damage, deal 1 damage to the unit that dealt it. | Row 70: "the attacker" is the unit that dealt it; "absorbs" is "prevents". |
| Bunker Cradle | Armor 4 (exhaust to absorb up to 4 damage to host). | Armor 4. | The reminder is the keyword's reminder text. |
| Counterweight Sleeve | When host blocks, this gets +1 integrity until end of combat. | Whenever its host blocks, prevent the next 1 damage that would be dealt to its host this combat. | Row 55: the printed +1 integrity until end of combat does nothing (damage stays; rule 29 destroys the host when it ends). |
| Coolant Cradle | Pay 1 scrap, Reassemble: ready this add-on. | Reassemble, pay 1 scrap: ready this. | Words only; the cost in the core's order. |
| Containment Lining | Armor 2. While 3+ add-ons attached to host are exhausted, host has +1 power. | Armor 2. While 3 or more add-ons attached to its host are exhausted, its host has +1 power. | Words only. |
| Spotter Rig | When host blocks, draw a card. | Whenever its host blocks, draw a card. | Words only. |
| Burnout Protocol | If the deathclock is active, the opponent takes double containment-failure damage at end of turn. | Play this only if the deathclock has started. The next deathclock tick deals its damage to your opponent's Core once more. | Row 62: the core's tick is at the start of a turn, so "at end of turn" would never fire; the play is offered only once the deathclock has started. |
| Repair Subroutine | Ready up to 2 exhausted add-ons you control. | Ready up to 2 exhausted add-ons of yours. | Words only. |
| Containment Recall | Return a destroyed add-on from your scrap heap to the Assembly Floor exhausted and unattached. | Put a target add-on card from your scrap heap onto your floor, exhausted. | Row 69: any add-on card in your scrap heap; it enters solo. |
| Containment Baffle | Opposing chassis with effective power >=4 must pay 1 extra Compute to attack from the Assembly Floor. | Your opponent pays 1 compute for each chassis with 4 or more power they attack with. | Row 58: a tax checked before the declaration, not a soft one taken after. |
| Workshop Sprinkler | At end of your turn, ready an additional exhausted add-on you control. | At the end of your turn, ready an exhausted add-on of yours. | "an additional" dropped. |
| Shared Bus | The first part you play each turn costs 1 less Compute (min 0). | The first part you play each turn costs 1 less (min 0). | "Compute" dropped: a price is compute. |
| Public Telemetry | At end of your turn, if you played 0 Transients this turn, gain 1 Compute next turn (above your cap, that turn only). | At the end of your turn, if you played no transients this turn, gain 1 compute at your next Boot. | Row 64: "next turn (above your cap, that turn only)" is at your next Boot, above the cap. |
| Auxiliary Bench | Pay 1 scrap, Reassemble: put a solo Weapon or Add-On you control onto a chassis you control with an open slot. (Free Modular for one part.) | Reassemble, pay 1 scrap: attach a solo part of yours to a chassis of yours with room for it. | Row 68: the design note "(Free Modular for one part.)" goes; an activated attach, refused with no pair. |

### 9. Structure

`test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` and `test_no_two_ported_cards_share_a_name` pass over the five data modules, `bulwark.py` among them (proof 1). `bulwark.py` imports only from `src.engine.clankers_core`. The numbers check (`PYTHONPATH=. python3 $S/numbers_check.py`, `$S/numbers_check.out`): "31 cards, 341 numbers checked, 0 differ" (cost, power, integrity, both slot counts, both bonuses, slot cost, Core integrity, armor, Reclaim N against the old definitions).

### 10. The AI tests

`python3 -m pytest -q -p no:cacheprovider tests/ai/clankers/`, twice (`$S/proof10.run{1,2}.out`), with BULWARK in the registry:

```
194 passed, 7 skipped, 2 xfailed in 16.49s
194 passed, 7 skipped, 2 xfailed in 19.64s
same outcomes in both runs
```

`test_registry.py::test_five_pairs_of_combat_against_random_have_no_error_and_replay_exactly` is among them: its pair 3 is `CLAN_forge` against `CLAN_bulwark`. Ids whose expectation changed: step 1's two combat tests (renamed, table above) and `test_marked_damage_counts_and_a_cascade_takes_the_parts` (position restated). New in step 4: `test_the_attack_solver_declares_only_an_enabled_attacker`. It fails with the solver's line reverted (`git diff HEAD -- src/ai/clankers/combat.py | git apply -R`):

```
E           AssertionError: Action(id='declare_attacker o123', label='Attack with Heavy Assembly', ..., disabled_reason="Can't attack: Heavy Watchpost", ...)
E            +  where False = Result(ok=False, reason="Can't attack: Heavy Watchpost", events=()).ok
FAILED tests/ai/clankers/test_combat.py::test_the_attack_solver_declares_only_an_enabled_attacker
```

and passes with it restored (`2 passed`, with the global-random test).

### 11. The suite's own checks

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_eventtype_references.py
14 passed in 48.06s
$ python3 -c "import src.server.main"
exit 0
$ ruff check --select F --output-format concise <the 15 changed or added Python files>
All checks passed!
$ scripts/ci_quick.sh --base 8ea9e5a8192226df999ba28d4fe82279396f83cb clankers
746 passed, 51 skipped, 2 deselected, 2 xfailed in 275.80s (0:04:35)
==> Frontend unchanged — skipping vitest and the build.
ci_quick: clankers passed.
ci_quick exit 0
(it stayed in the clankers domain, no escalation: --plan prints "domain: clankers"; run at f0392d6fa, where the 1,000-game fuzz was unmarked and so ran inside it)
```

### 12. Nothing else moved

Step 0's command, `python3 -m pytest -q -p no:cacheprovider -m "not slow" -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py`, on this Mac (`$S/step0.{base,head}.out`):

```
base (8ea9e5a81): 870 passed, 51 skipped, 4 deselected, 2 xfailed in 1591.32s (0:26:31)
head (f0392d6fa): 1022 passed, 51 skipped, 4 deselected, 2 xfailed in 638.43s (0:10:38)
$ comm -23 step0.base.outcomes step0.head.outcomes      # base outcome lines not at the head
PASSED tests/ai/clankers/test_combat.py::test_armor_that_exhausts_can_destroy_its_host_as_the_core_does
PASSED tests/ai/clankers/test_combat.py::test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5
PASSED tests/test_clankers_core.py::test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it  (x2)
PASSED tests/test_clankers_core_ethos.py::test_row_34_an_exhausted_part_triggers_but_an_exhausted_add_on_gives_no_static  (x2)
PASSED tests/test_clankers_core_mirth.py::test_row_39_an_exhausted_add_on_gives_no_static_to_yours  (x2)
```

Those are exactly step 1's five renamed tests (the files matched by both `test_clan*` and `test_clankers*` are collected twice, at the base as at the head). Every other base id has the same outcome at the head; the 152 more passes are this unit's new and renamed tests, every one passing. The four deselected are CLK-3's and CLK-5's slow fuzzes, each collected twice.

`test_client_state_matches_recording[clankers]` passes at both: no recording changed, and no code the server or the recorder runs changed. `git diff --stat 8ea9e5a81 HEAD` lists only the files under "Files you own" (the table above, and this report).

### 13. suite_diff

The run's own commands at `f9aae7b2b36f3e9b0b8511c3445b0096e8a2879c` (`$S/after.head`), on the wave's Linux suite box; the XML's timestamp is the run's start:

```
$ SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/CLK-6 $S after
250 failed, 19987 passed, 223 skipped, 156 xfailed, 50 warnings in 2842.63s (0:47:22)
     (base: 249 failed, 19894 passed, 223 skipped, 156 xfailed)
$ python3 <scratch>/hd/base6/suite_diff.py base.xml $S/after.xml --deleted --direct base_direct.txt $S/after_direct.txt
MISSING  tests.ai.clankers.test_combat::test_armor_that_exhausts_can_destroy_its_host_as_the_core_does (was passed)
MISSING  tests.ai.clankers.test_combat::test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5 (was passed)
CHANGED  tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure
MISSING  tests.test_clankers_core::test_automatic_armor_can_destroy_a_host_the_same_hit_would_leave_alive_without_it (was passed)
MISSING  tests.test_clankers_core_ethos::test_row_34_an_exhausted_part_triggers_but_an_exhausted_add_on_gives_no_static (was passed)
MISSING  tests.test_clankers_core_mirth::test_row_39_an_exhausted_add_on_gives_no_static_to_yours (was passed)
NEW ... (99 lines, every one "passed")
20522 base ids, 20616 after, 105 differences
$ diff base_direct.txt $S/after_direct.txt
(no output: the 17 direct-run files exit as at the base)
```

The 105 differences:

- **5 MISSING are step 1's renamed tests**, each passing under its new name (the table under "The armor decision"): `test_armor_never_leaves_its_host_weaker_than_without_it`, `test_row_34_an_exhausted_part_triggers_and_an_exhausted_add_on_keeps_its_static`, `test_row_39_an_exhausted_add_on_gives_its_static_to_yours`, `test_armor_that_exhausts_leaves_its_host_alive_as_the_core_does`, `test_armor_takes_nothing_from_its_host_thick_hides_host_blocks_a_5`.
- **99 NEW, every one passed:** those five renamed ids and this unit's new tests. By file: `test_clankers_core` 32 (the 26 `RENDERED_BULWARK` rows, the renamed armor test, the BULWARK deal, the two BULWARK fuzzes, the replay and the clone test), `test_clankers_core_bulwark` 27, `test_clankers_cards_bulwark_parts` 19, `_play` 8, `_chassis` 6, `_cores` 2, `tests.ai.clankers.test_combat` 3 (the two renamed and the solver's regression test), `test_clankers_core_ethos` 1 and `test_clankers_core_mirth` 1 (renamed). The `slow` 1,000-game fuzz ran in this whole-suite run and passed in 387.8 s.
- **1 CHANGED, `tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists`, is not this unit's.** It failed on the box at both heads I ran (`f0392d6fa` and `f9aae7b2b`), and CATS-9's notes record the same failure at its own head on the same day. It passed twice at the base and twice at the head here (`$S/flaky.{base,head}.out`: "1 passed" each, the base run read-only in the base checkout, whose HEAD is `8ea9e5a81`). The test runs the system `python3 -m pytest` in a subprocess, with `cwd="/app"` whenever `/app` exists (`src/server/auto_repair.py:434-439`), so it reads the machine it runs on; this unit changes no file it reads. I list it as the box's, not as flaky by the two-runs-of-one-commit rule (on the box it failed at every head run since the base's).

The first run, at `f0392d6fa` (`$S/suite_f0392/`), gave the same 105 differences. Its `ssh` never returned after the box finished (the XML's timestamp is that run's start, 15:17Z; the local session sat for 11 hours with 0.03 s of CPU), so I stopped that `ssh` by its process id and fetched the box's result folder for the label with the script's own `rsync`. That run also read the 1,000-game fuzz at 386.5 s, which is why `f9aae7b2b` marks it `slow` and the suite ran again at the final commit.

The ten recordings pass at the base and at the head on the box (10 of 10 in each XML), and `test_client_state_matches_recording[clankers]` passes at both here (proof 12); this unit changed nothing the server or the recorder runs.

## Rules and cards built otherwise than written, and why

The defaults of rows 51, 55, 60, 62, 66 and 67 are kept as the brief set them:

- 51: armor stays automatic and an exhausted add-on keeps its bonuses (above).
- 55: Heavy Watchpost's "armor 2 for that combat" and Counterweight Sleeve's "+1 integrity until end of combat" are "prevent the next N damage that would be dealt to its host this combat". The Sleeve's printed bonus would do nothing: damage stays, the bonus ends at end of combat, and the state check then destroys a host the bonus kept alive (rule 29).
- 60: Riot Mortar deals its 2 on top of its host's hit. The printed replacement only lowers the hit (open item 4).
- 62: Burnout Protocol is playable only once the deathclock has started, and its mark makes the next tick deal its damage to the opponent's Core once more. The old card waits for a tick at end of turn, which the core never has.
- 66: Repair Subroutine readies all exhausted add-ons without asking when 2 or fewer are exhausted, and offers one option per pair with 3 or more; no option readies fewer.
- 67: Bastion Frame is "Pay 1 scrap: ready an exhausted add-on attached to this", in either main phase.

Built otherwise, or made exact where the brief left the shape to me:

- **Lasting state is in `Temp` records, not new fields.** The brief asked for a seat field for Public Telemetry and for Burnout's mark, and a mark carried by `clone`, `to_json` and `digest` for Stunner Arm. Temps already are all three, and the port's view already shows them. Each table row above holds what the brief asked a field to hold. A new field would have added a `to_json` key, and then the records of step 2 could not equal step 1's byte for byte (proof 4) though no FORGE, ETHOS or MIRTH game changed.
- **Row 53's words** are "your Core gains 1 integrity (up to its printed integrity)": the effect does not know which Core it is under, and a Sergeant under another Core stops at that Core's number. BULWARK-9's two effects are one sentence through `then` ("gain 1 scrap and your Core gains 1 integrity ..."), so the text says its condition once.
- **Row 55's prevention is held by the part** and applies to damage dealt to its host, as row 29 gives a part's bonus to its host. So its `prevent` event names the part (`obj`, `card`), as armor's does, which `combat.core_result` needs.
- **Row 56's reasons** are "Can't attack: Heavy Watchpost" and "Can't attack this turn: Stunner Arm". Stunner Arm reads "until the end of your opponent's next turn", which is the target's controller's, since the target is your opponent's. A second mark through the same turn writes no event (row 35).
- **Row 58:** a taxed declaration's label says the tax ("Attack with Heavy Assembly, paying 1 compute"), and an `attack_tax` event follows the declaration. A Structure on the defending floor with the tax, rather than the name Containment Baffle, is what the core reads, so the reason names the cards.
- **Row 59's "defending Core" is "your opponent's Core"**, which is the same Core and reads the same outside combat.
- **Row 62's extra tick** writes an `extra_tick` event, and its damage names Burnout Protocol as its cause, so an end screen can say what dealt the last of it.
- **Row 63: a card destroyed in the same step is not queued at all**, rather than queued to do nothing, so no `effect` event says Counterweight Walker grew when it did not.
- **Counterweight Walker's "+2 integrity (permanent)" reads "put two +1 integrity counters on this".** The core's counters each add 1 (`COUNTER_INTEGRITY`), and the verb floor reads the count ("a +2 integrity counter" would read as one).
- **Row 66's event:** one `effect` event per add-on readied, so a pick of two writes two events of the shape a pick of one writes.
- **Rows 67 and 68's refusal is general:** an activated ability whose verb asks a choice and has no target is refused with the reason when the choice would have no option ("No exhausted add-on attached to this", "No exhausted add-on of yours", "No solo part of yours has a chassis of yours with room"). It covers Bastion Frame and Workshop Wrench as well as Auxiliary Bench. No FORGE, ETHOS or MIRTH ability has that shape.
- **Containment Whip's "Exhaust nothing"** is offered only when a ready add-on exists, as row 44's "Attach nothing"; with none, nothing is asked.
- **Riot Plating's "the attacker" is "the unit that dealt it"** (row 70), so its 1 also answers Big Swing's unit and is nothing for a Transient.
- **Row 51's fuzz invariant is "never lowers"**, not "changes no": Containment Lining's +1 power switches on when exhausting its host's third add-on meets its condition, which is the card working.
- **The card tests for Riot Mortar and Mortar Lieutenant** open their play window at a test-only weapon's choice that the game asks between the combat damage and the Mortar's trigger. The verb floor reads one window, and the host's own hit and the Mortar's 2 land in one `apply`, so no other window shows a Core losing exactly 2 (or 1).
- Everything else in rows 52 to 70 and in "The cards" is built as written.

## Old-engine faults met that the brief does not name

None. I did not run the old engine beyond what the brief's open items name.

## Breaks for others

- **CLK-7 (the server).** New choices to ask of the seat whose card asks: Containment Whip's `may_exhaust` (asked of the attacker at its attack confirm), Repair Subroutine's pair with 3 or more exhausted, Bastion Frame's, Workshop Wrench's, Ready-Up Engineer's and Workshop Sprinkler's `ready_add_on`, Auxiliary Bench's `attach_part`. A disabled attack carries its reason. New events for log lines: `attack_tax`, `extra_tick`, `integrity`, a Boot `compute` with its card, a `prevent` by `host_shield`, and the `effect` events of the new verbs. The server's bot-versus-bot loop must skip disabled declarations as the solver now does.
- **CLK-B2 (the bot).**
  - BULWARK is in the registry.
  - The combat model does not know the host-blocks triggers (Riot Baton's +1, the combat prevention, Spotter Rig's draw), Riot Plating's 1 damage back, the attack tax, "can't attack", Mortar Lieutenant's and Riot Mortar's Core damage, or Containment Whip's +1. The attack chooser still plans a unit that cannot attack; the solver now passes it.
  - Armor's `loss` is 0 for every card. The exhausted-add-on payoffs (BULWARK-9, Containment Sergeant, Foreman's Watch, Containment Lining) reward ending a turn with 3 or more exhausted: random play did in 368 of 16,441 turn ends.
  - The port's chance census does not know the new verbs that touch a library: Spotter Rig's draw at a block confirm, Foreman's Watch's end-of-turn draw, Burnout Cannon's scrap of the opponent's top card (port.py `_LIBRARY_VERBS` and its moments); the port's `combat_skipped` reads ready units, not enabled declarations.
  - `apply` costs 0.245 ms mean, 0.877 ms p95 over BULWARK games on this loaded Mac (proof 6).
- **CLK-8 (the client).** Disabled attacks with their reasons; the taxed attack's label; the Containment Whip, Repair Subroutine and Bastion Frame choices (one label per object; two add-ons of one name on one chassis give two equal labels); the Bench's attach labels as CLK-5's.
- **CLK-9 (faces and art).** BULWARK's 31 cards need art and faces; armor N is a number on the face (Reactive Shielding 3, Riot Plating 2, Bunker Cradle 4, Containment Lining 2).
- **CLK-11 (the wiki).** Rows 51 to 70 are in the core's module docstring, with row 34's last sentence and row 39 restated. Armor's reminder text is unchanged ("When damage would be dealt to its host while this is ready, prevent up to N of it and exhaust this.").
- **CLK-12 (decks).** Containment Pike, Workshop Wrench, Shared Bus, Public Telemetry and Auxiliary Bench are ported and in no deck. BULWARK's strength under row 51 is untested by any bot (random play only). Burnout Protocol was played 6 times in 1,000 random games: the deathclock starts late.

## What the brief asked that I did not do

- **Lasting state as `Temp` records, not seat or object fields** (above): the brief's "a seat field" for Public Telemetry and Burnout, and its mark on the unit, are held by `Temp` records with the same carriage.
- **Step 1.2's scratch run** was the brief writer's `run_row34.sh`; its `row34.diff` in the probe folder is empty and its outputs end at 13%, so I ran my own (`$S/step1.flips.out`).
- Nothing else.
