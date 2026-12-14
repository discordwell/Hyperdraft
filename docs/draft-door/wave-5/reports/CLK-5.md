# CLK-5 report: MIRTH as data on the Clankers core, so the swarm deck plays as printed

Branch `hd-w5/CLK-5`, base `876b2401914e0e6478f44cd9dac55ba9a194e253`. That commit adds only wave 5's briefs to `ce560a848`, so its code is the brief's base. Brief: `docs/draft-door/wave-5/CLK-5.md`. `$S` below is the unit's scratch folder, `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w5/CLK-5`. Every scratch script named here is in it, with its output beside it.

## What a caller sees now

A player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8. A caller of `src/engine/clankers_core.py` sees the following:

- `new_game` deals `CLAN_mirth` (60 cards, MIRTHBOT-1) against itself, `CLAN_forge` or `CLAN_ethos`. The catalog holds 120 cards.
- On the board of the puzzle `clankers-mirth-keeps-three-synchronize`, Linked Crawler, Joyful Walker and Crowd Marcher have 2, 3 and 4 power, 9 in all. With Magenta Buzzer played as a fourth Synchronize chassis, the four have 1, 2, 3 and 3, still 9. Synchronize's reminder reads "While you control 2 or 3 chassis with Synchronize, this has +1 power."
- The attach payoffs work:
  - Wired Toolkit, Affection Spike and Speedlink draw.
  - Skitterswarm grows.
  - Affection-Bot, Tinkerblade and MIRTHBOT-1 gain scrap.
  - Charm Module gains scrap when its host attacks and is not blocked.
- Tinkerling, Quickforge Drudge and Curiosity Routine stop the game at `Pending(seat, "choice")`. The `choose` labels read "Attach nothing" (only with "you may") and "Attach Joybuzzer to Joyful Walker", one per solo part and chassis with room.
- Self-Mobile parts are a 1/1 plus their own bonuses when solo: a solo Scout Drone is 3/2 and a solo Magenta Coil is 4/2. A solo Joybuzzer Sleeve that attacked still deals 2.
- The add-on that the old engine also names "Affection.exe" is now "Affection Module".
- FORGE and ETHOS play exactly as before (proof 4).

## Commits

```
7c003e4960843a55001fb9345eaf3e4b9f219a27  step 1: the core's vocabulary for MIRTH, on test-only cards
7feeaa367281531c1e9ee3d0576d4bd1fd9ff55c  steps 2 and 3: MIRTH as data on the core, with a behavior test per card
cd95f634cebfea52757bb535cd9266c9618a7011  step 4: fuzz MIRTH on the core, count what fires and the window, pin its clone and replay
```

The commit of this report follows them and adds only this file. Steps 2 and 3 are one commit, because with `mirth.py` in `DATA_MODULES` the census test cannot pass until the 38 cards have their tests. CLK-4 did the same.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/engine/clankers_core.py` | 200 | 43 |
| `src/cards/clankers/CLAN/data/mirth.py` (new) | 149 | 0 |
| `tests/test_clankers_core.py` | 200 | 11 |
| `tests/test_clankers_core_mirth.py` (new) | 431 | 0 |
| `tests/cards/clankers/test_clankers_cards_mirth_cores.py` (new) | 62 | 0 |
| `tests/cards/clankers/test_clankers_cards_mirth_chassis.py` (new) | 225 | 0 |
| `tests/cards/clankers/test_clankers_cards_mirth_parts.py` (new) | 256 | 0 |
| `tests/cards/clankers/test_clankers_cards_mirth_play.py` (new) | 144 | 0 |
| this report (new) | | |

`git diff --stat 876b24019 HEAD` lists only these files. `tests/cards/clankers/core_setup.py` is unchanged: no MIRTH position needed an addition.

## The data shapes as built

**No state shape changed.** `State`, `Seat`, `Obj`, `Pending`, `Action` and `Result` have the same fields, and `to_json` the same keys. The public calls keep their names and signatures. One public read is new: `has_keyword(card, name)`. The private `_leave_floor(state, oid, to=SCRAP_HEAP)` gained `to`, so a chassis can leave the floor for its hand.

**New fields on the card records** (frozen, defaulted, so every existing record reads the same):

- `Condition.max_printed_cost`: the printed cost, never the price paid (row 47).
- `Condition.keyword`: a card with this keyword.
- `Condition.other`: not the effect's own card, for YOURS and ATTACH_PART.
- `Check.most`: an upper count, for IF_CONTROL.
- `Check.keyword`: count only cards with it (IF_CONTROL), or the keyword the host must have (IF_HOST_HAS).
- `Check.other`: the effect's own card does not count.

**New rules constants:** `SYNCHRONIZE_MIN = 2`, `SYNCHRONIZE_MAX = 3`, and `SYNCHRONIZE_WINDOW = Check(IF_CONTROL, CHASSIS, n=SYNCHRONIZE_MIN, most=SYNCHRONIZE_MAX, keyword=SYNCHRONIZE)`. The keyword's reminder, and every card that names the window, render their numbers from these.

**New event fields.** An attach by an effect writes an `effect` event with `attached` (the part's name) and `host`, then an `attach` event shaped like a player's attach. A chassis returned to its hand writes an `effect` event with `returned` and `solo` (the ids of the parts it left on the floor). A `choice` event can carry `do: "attach_part"`.

**The vocabulary added**, with the cards that use each:

| Kind | Name | Words | Cards |
|---|---|---|---|
| keyword | `synchronize` | "Synchronize." Reminder: "While you control 2 or 3 chassis with Synchronize, this has +1 power." | Linked Crawler, Joyful Walker, Magenta Buzzer, Crowd Marcher, Hum-Swarm Alpha |
| check | `control` (`n`, `most`, `keyword`, `other`) | "you control 2 or 3 chassis with Synchronize", "you control 3 or more chassis", "you control another chassis" | Affinity Coil, Iron Cluster, Hum-Swarm Alpha (the window); Swarm Beacon, Affection Spike, Speedlink (3 or more); Whirring Initiate (another) |
| check | `host_has` (`keyword`) | "While its host has Synchronize" | Hum-Lance, Tinker's Frame |
| condition | `keyword`, `other` | "your (other) chassis with Synchronize" | Affinity Coil, Iron Cluster, Swarm Surge; Hum-Swarm Alpha (other) |
| condition | `max_printed_cost` | "a chassis with printed cost 2 or less" | Mass-Production Line |
| applies | `entered` | "it" (the chassis that entered) | Mass-Production Line, Affection.exe |
| moment | `part_attached` | "Whenever a part is attached to one of your chassis" | MIRTHBOT-1 |
| moment | `attached_to_this`, no kind | "Whenever a part is attached to this" (with a kind it still says "a weapon": Smelter Frame) | Skitterswarm, Affection-Bot |
| moment | `host_unblocked` | "Whenever its host attacks and isn't blocked" | Charm Module |
| moment | `play_chassis` | "Whenever you play your first chassis each turn" / "Whenever you play a chassis" | Affection.exe |
| verb, choice | `attach_part` (`may`, `condition`) | "you may attach a solo part of yours to a chassis of yours with room for it"; "attach a solo weapon of yours … , if you can"; "another solo part" | Tinkerling, Quickforge Drudge, Curiosity Routine |
| verb | `power_and_integrity` | "+1/+1" | Skitterswarm, Swarm Surge |
| verb, target on the floor | `return_to_hand` with `Target((CHASSIS,))` | "Return a target chassis of yours to your hand." | Recall to Workshop |
| bonus to yours, until end of turn | `power` / `power_and_integrity` with `applies=yours` | "Your chassis get +1 power until end of turn." | Joybomb, Swarm Surge |
| counter on it | `add_counter` with `applies=entered` | "put a +1 integrity counter on it" | Affection.exe |

The cards also use these existing verbs:

- CLK-3's `gain_scrap`: MIRTHBOT-1, Affection-Bot, Tinkerblade, Charm Module.
- CLK-3's `draw`: Wired Toolkit, Whirring Initiate, Affection Spike, Speedlink.
- A `power` or `integrity` bonus until end of turn: Helping Claw and Conga Constructor (on a chassis entering), Mass-Production Line.
- Statics: Hum-Lance, Tinker's Frame, Affinity Coil, Iron Cluster, Hum-Swarm Alpha, Swarm Beacon.
- Reclaim: Glee Plating.
- CLK-4's Self-Mobile: Scout Drone, Joybuzzer, Stinger Pack, Magenta Coil, Spark Whip, Tickle-Saw, Curiosity Routine, Affection Module, Joybuzzer Sleeve.

## Proofs

Run from the worktree root with `PYTHONPATH=.`, at `cd95f634c` unless a line says otherwise.

### 1. The core and the cards

`python3 -m pytest -q -p no:cacheprovider -rA tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/test_clankers_core_mirth.py tests/cards/clankers/`, twice (`$S/proof1.run{1,2}.out`):

```
316 passed in 281.70s (0:04:41)
316 passed in 294.98s (0:04:54)
$ cmp proof1.run1.sorted proof1.run2.sorted     # the sorted PASSED/FAILED lines of each run
same outcomes in both runs
```

### 2. The open items: reproduced at the base, right on the core

`$S/repro_base.out`, at `876b24019`, runs the brief's three probes from `$S` (`probe_core.py`, `probe_old.py` and `census.py`, copied from `hd/w5/_plan/clk5/`):

```
$ PYTHONPATH=. python3 probe_core.py
1. solo Self-Mobile add-on before the attack: power 2 integrity 1
   after it attacked (exhausted): True | damage events: [('Probe Sleeve', 'ETHOS-7', 2)] | p2 integrity 18
2. Bulwark Frame power with a ready solo Probe Coil: 4
   with the Probe Coil exhausted: 4
3. Whenever a weapon is attached to this, gain 1 scrap.
   Smelter Frame: Whenever a weapon is attached to this, put a +1 integrity counter on this.
$ PYTHONPATH=. python3 probe_old.py
== Synchronize: power of each Synchronize chassis with 1, 2, 3, 4 on the floor (old text: 'two or more') ==
1 on the floor: [('Linked Crawler', 1)]
2 on the floor: [('Linked Crawler', 2), ('Joyful Walker', 3)]
3 on the floor: [('Linked Crawler', 2), ('Joyful Walker', 3), ('Crowd Marcher', 4)]
4 on the floor: [('Linked Crawler', 1), ('Joyful Walker', 2), ('Crowd Marcher', 3), ('Magenta Buzzer', 3)]
== Whirring Initiate enters with another chassis on the floor (text: draw a card) ==
hand 8 -> 7 (a draw would leave 8 ) | events ['CLANKERS_COMPUTE_SPEND', 'ZONE_CHANGE']
== Wired Toolkit played onto a chassis (text: when this attaches, draw a card) ==
hand 8 -> 7 | events ['CLANKERS_COMPUTE_SPEND', 'ZONE_CHANGE', 'CLANKERS_ATTACH_PART', 'CLANKERS_PART_ATTACHED', 'CLANKERS_SCRAP_GAIN', 'DRAW'] | scrap 0 -> 1
== Tinkerling enters with a solo Joybuzzer and a Joyful Walker on the floor (text: you may attach) ==
Joybuzzer attached to: None | walker 14c0d570 | events ['CLANKERS_COMPUTE_SPEND', 'ZONE_CHANGE']
== The Affection.exe name ==
[('Affection.exe', 'Affection.exe'), ('Affection.exe Add-On', 'Affection.exe')]
$ PYTHONPATH=. python3 census.py | grep "names shared"
names shared inside MIRTH: ['Affection.exe']
```

The core's tests, all passing at the head (proof 1's runs). `chassis`, `parts`, `play` and `cores` are `tests/cards/clankers/test_clankers_cards_mirth_<file>.py`.

| Item | Test ids |
|---|---|
| 1, two cards named Affection.exe | `tests/test_clankers_core.py::test_no_two_ported_cards_share_a_name`; `parts::test_affection_module_is_named_like_no_card_of_the_old_set`; `parts::test_affection_module_is_a_2_2_solo_and_gives_1_1_attached` |
| 2, a solo Self-Mobile add-on exhausted (row 40) | `parts::test_joybuzzer_sleeve_attacks_solo_and_deals_2_though_exhausted`; `tests/test_clankers_core_mirth.py::test_row_40_a_solo_self_mobile_add_on_keeps_its_own_bonuses_when_exhausted` |
| 3, an exhausted add-on's static to yours (row 39) | `tests/test_clankers_core_mirth.py::test_row_39_an_exhausted_add_on_gives_no_static_to_yours`; `parts::test_affinity_coil_gives_synchronize_chassis_1_power_solo_ready_and_in_the_window_only` |
| 4, `ATTACHED_TO_THIS` with no kind said "a weapon" | `tests/test_clankers_core.py::test_an_effect_renders_as_its_rules_text[attached_to_this-a-part]`; Smelter Frame's `text_sha` is unchanged (`test_clankers_cards_forge_chassis.py::test_smelter_frame_grows_1_integrity_per_weapon_attached` passes as at the base) |
| 5, Synchronize off at 4 | `chassis::test_linked_crawler_three_synchronize_chassis_make_9_power_and_a_fourth_adds_nothing`, `tests/test_clankers_core_mirth.py::test_row_37_synchronize_gives_1_power_with_2_or_3_synchronize_chassis_and_none_with_1_or_4` |
| 5, Whirring Initiate's draw | `chassis::test_whirring_initiate_draws_with_another_chassis_and_not_alone` |
| 5, Wired Toolkit's draw | `parts::test_wired_toolkit_draws_a_card_when_attached` |
| 5, Tinkerling attaches | `chassis::test_tinkerling_asks_which_solo_part_to_attach_where`, `chassis::test_tinkerling_may_attach_nothing_and_asks_nothing_with_no_solo_part` |

The fire census (proof 6) counts Whirring Initiate 134 times, Wired Toolkit 1,056 and Tinkerling 42.

For CLK-7: the claim of the puzzle `clankers-mirth-keeps-three-synchronize` holds on the core. Its board is `chassis::test_linked_crawler_three_synchronize_chassis_make_9_power_and_a_fourth_adds_nothing` (`puzzle_board()` there): 9 power with three Synchronize chassis, and 9 with Magenta Buzzer as the fourth. Its `after: [CLK-5]` mark is CLK-7's to move.

### 3. The tests bite

`bash $S/planted.sh` (`$S/planted.out`). With everything committed, each fault is a scripted edit of `src/engine/clankers_core.py`. The named tests run, then `git checkout -- src/engine/clankers_core.py` restores the file and they run again.

```
=== (a) planted: the window's upper end is ignored
FAILED tests/cards/clankers/test_clankers_cards_mirth_chassis.py::test_linked_crawler_three_synchronize_chassis_make_9_power_and_a_fourth_adds_nothing
FAILED tests/cards/clankers/test_clankers_cards_mirth_parts.py::test_affinity_coil_gives_synchronize_chassis_1_power_solo_ready_and_in_the_window_only
FAILED tests/test_clankers_core_mirth.py::test_row_37_synchronize_gives_1_power_with_2_or_3_synchronize_chassis_and_none_with_1_or_4
3 failed in 1.13s
--- restored: 0 changed files
3 passed in 0.86s
=== (b) planted: the part-attached moment queues nothing from the Core
FAILED tests/cards/clankers/test_clankers_cards_mirth_cores.py::test_mirthbot_1_gains_1_scrap_for_each_part_attached_to_one_of_its_chassis_without_asking
1 failed in 0.86s
--- restored: 0 changed files
1 passed in 0.72s
=== (c) planted: an attach choice attaches its last pair without asking
FAILED tests/cards/clankers/test_clankers_cards_mirth_chassis.py::test_tinkerling_asks_which_solo_part_to_attach_where
1 failed in 0.88s
--- restored: 0 changed files
1 passed in 0.67s
=== (d) planted: the bounce puts the chassis's parts into the scrap heap
FAILED tests/cards/clankers/test_clankers_cards_mirth_play.py::test_recall_to_workshop_returns_a_chassis_fresh_and_leaves_its_parts_solo
1 failed in 0.95s
--- restored: 0 changed files
1 passed in 0.78s
```

### 4. FORGE and ETHOS play as before

`PYTHONPATH=<tree> python3 $S/record.py <forge|ethos|cross> <out>` is CLK-4's `forge_record.py` with the pairing as an argument. For seeds 0 to 49 it lets both seats choose with `random.Random(seed).choice` over the enabled actions. For each step it writes the chosen action id, every offered action's id and label, and the events. For each game it writes the final state (CLK-4's `to_json` keys) and the RNG. The base files come from `git archive 876b24019 src` (`PYTHONPATH=$S/base`): forge 4,869 steps, ethos 7,142, cross (`CLAN_ethos` v `CLAN_forge`) 5,380. At step 1 (`7c003e496`) and again at the head (`$S/proof4.out`):

```
$ cmp forge.base.json forge.head.json
(no output: identical)
$ cmp ethos.base.json ethos.head.json
(no output: identical)
$ cmp cross.base.json cross.head.json
(no output: identical)
```

CLK-3's 400-game fuzz and CLK-4's 600-game ETHOS fuzz pass with `NEVER_FIRES` and `ETHOS_NEVER_FIRES` unchanged (empty) (proof 1).

### 5. The census

`test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered` passes with 120 cards and 141 registrations. `PYTHONPATH=. python3 $S/census_list.py` (`$S/census_list.out`) lists the 38 MIRTH cards and their tests:

| Card | Tests |
|---|---|
| MIRTHBOT-1 | cores::test_mirthbot_1_gains_1_scrap_for_each_part_attached_to_one_of_its_chassis_without_asking, cores::test_mirthbot_1_stops_at_the_scrap_cap |
| Affection.exe | cores::test_affection_exe_puts_a_counter_on_the_first_chassis_played_each_turn |
| Linked Crawler | chassis::test_linked_crawler_three_synchronize_chassis_make_9_power_and_a_fourth_adds_nothing |
| Skitterswarm | chassis::test_skitterswarm_grows_1_1_for_each_part_attached_until_end_of_turn |
| Joyful Walker | chassis::test_joyful_walker_gets_1_power_once_a_second_synchronize_chassis_enters |
| Whirring Initiate | chassis::test_whirring_initiate_draws_with_another_chassis_and_not_alone |
| Magenta Buzzer | chassis::test_magenta_buzzer_hits_for_4_beside_a_second_synchronize_chassis |
| Affection-Bot | chassis::test_affection_bot_gains_1_scrap_for_any_part_attached |
| Crowd Marcher | chassis::test_crowd_marcher_gets_its_bonus_back_when_the_fourth_synchronize_chassis_dies |
| Tinkerling | chassis::test_tinkerling_asks_which_solo_part_to_attach_where, chassis::test_tinkerling_may_attach_nothing_and_asks_nothing_with_no_solo_part |
| Hum-Swarm Alpha | chassis::test_hum_swarm_alpha_gives_the_others_1_integrity_with_2_or_3_and_nothing_at_4 |
| Quickforge Drudge | chassis::test_quickforge_drudge_asks_with_several_pairs_and_offers_no_nothing, chassis::test_quickforge_drudge_attaches_the_one_weapon_it_can_without_asking |
| Conga Constructor | chassis::test_conga_constructor_gets_1_integrity_per_chassis_entering_itself_included |
| Scout Drone | parts::test_scout_drone_is_a_3_2_solo_and_gives_2_power_attached |
| Joybuzzer | parts::test_joybuzzer_is_a_2_1_solo |
| Tinkerblade | parts::test_tinkerblade_gains_1_scrap_when_attached_not_when_played_solo |
| Hum-Lance | parts::test_hum_lance_gives_a_synchronize_host_3_power_another_2_and_is_a_1_1_solo |
| Stinger Pack | parts::test_stinger_pack_is_a_2_1_solo |
| Magenta Coil | parts::test_magenta_coil_is_a_4_2_solo |
| Helping Claw | parts::test_helping_claw_gives_its_host_1_power_per_chassis_entering_and_itself_solo |
| Spark Whip | parts::test_spark_whip_is_a_3_1_solo |
| Tickle-Saw | parts::test_tickle_saw_is_a_4_1_solo |
| Affection Spike | parts::test_affection_spike_draws_with_3_chassis_and_not_with_2 |
| Wired Toolkit | parts::test_wired_toolkit_draws_a_card_when_attached |
| Curiosity Routine | parts::test_curiosity_routine_attached_asks_to_attach_another_solo_part |
| Affection Module | parts::test_affection_module_is_a_2_2_solo_and_gives_1_1_attached |
| Charm Module | parts::test_charm_module_gains_1_scrap_when_its_host_is_not_blocked |
| Tinker's Frame | parts::test_tinkers_frame_gives_a_synchronize_host_1_2_and_another_1_1 |
| Joybuzzer Sleeve | parts::test_joybuzzer_sleeve_attacks_solo_and_deals_2_though_exhausted |
| Glee Plating | parts::test_glee_plating_reclaims_1_when_destroyed_with_its_host |
| Affinity Coil | parts::test_affinity_coil_gives_synchronize_chassis_1_power_solo_ready_and_in_the_window_only |
| Speedlink | parts::test_speedlink_draws_when_attached_from_solo_with_3_chassis |
| Joybomb | play::test_joybomb_gives_each_chassis_on_the_floor_1_power_until_end_of_turn |
| Recall to Workshop | play::test_recall_to_workshop_is_offered_per_chassis_of_yours_and_disabled_with_none, play::test_recall_to_workshop_returns_a_chassis_fresh_and_leaves_its_parts_solo |
| Swarm Surge | play::test_swarm_surge_gives_each_synchronize_chassis_1_1_even_at_4 |
| Iron Cluster | play::test_iron_cluster_gives_synchronize_chassis_1_integrity_in_the_window_only, play::test_iron_cluster_switching_off_at_4_destroys_a_chassis_it_kept_alive |
| Mass-Production Line | play::test_mass_production_line_gives_a_cheap_chassis_1_power_as_it_enters |
| Swarm Beacon | play::test_swarm_beacon_gives_chassis_1_power_from_the_third_chassis_and_not_solo_parts |

The planted fault: the same script patches `rules_text` in its own process, so that Wired Toolkit says "draw two cards":

```
census faults at the head: []
FAULT: Wired Toolkit (src.cards.clankers.CLAN.data.mirth): tests/cards/clankers/test_clankers_cards_mirth_parts.py::test_wired_toolkit_draws_a_card_when_attached was written for other text (its text_sha is f51ce78e…861a; the printed text's is 6fc8525e…ed23)
FAULT: Wired Toolkit (…): …::test_wired_toolkit_draws_a_card_when_attached covers 'Whenever this is attached to a chassis, draw a card.', which is not a sentence of its text
FAULT: Wired Toolkit (src.cards.clankers.CLAN.data.mirth): no test covers 'Whenever this is attached to a chassis, draw two cards.'
```

### 6. The fuzz and the censuses

`PYTHONPATH=. python3 $S/fuzz_report.py 200` (`$S/fuzz_report.out`) is CLK-4's script on the test module's own `play_random`, with every check on. That means every invariant after every apply, three disabled actions refused per step, and `legal_actions` leaving the digest unchanged.

| Decks | Games | Turns median | Turns max | Actions median | Actions max | Draws (no winner) | Wall s |
|---|---|---|---|---|---|---|---|
| CLAN_mirth mirror (MIRTHBOT-1 both) | 200 | 13 | 34 | 118.5 | 310 | 0 | 29.7 |
| CLAN_mirth v CLAN_forge (MIRTHBOT-1 v FORGE-Δ) | 200 | 12 | 26 | 101.5 | 238 | 0 | 26.6 |
| CLAN_mirth v CLAN_ethos (MIRTHBOT-1 v ETHOS-7) | 200 | 12 | 30 | 113 | 274 | 0 | 39.0 |
| MIRTH every card (Affection.exe v MIRTHBOT-1) | 200 | 13.5 | 37 | 132 | 349 | 0 | 37.8 |

No game came near the 5,000-action cap. The every-card deck is the 36 non-Core cards of `mirth.py` and Sparkbot once each, plus 16 chassis (Synchronize chassis, Workshop Prototype, Bulwark Frame) and 7 feeders (Joybuzzer, Wired Toolkit, Stinger Pack, Joybomb, Swarm Surge). It is built in `mirth_every_card_deck()`.

Fire count per MIRTH card. A fire is an effect event, a discount a play used, a static or Self-Mobile bonus in a damage event's numbers, or an armor prevention.

| Card | Fires | Card | Fires | Card | Fires |
|---|---|---|---|---|---|
| MIRTHBOT-1 | 5,980 | Conga Constructor | 514 | Affection Module | 64 |
| Affection.exe | 1,093 | Scout Drone | 608 | Charm Module | 47 |
| Linked Crawler | 1,194 | Joybuzzer | 334 | Tinker's Frame | 627 |
| Skitterswarm | 768 | Tinkerblade | 116 | Joybuzzer Sleeve | 38 |
| Joyful Walker | 1,159 | Hum-Lance | 879 | Glee Plating | 54 |
| Whirring Initiate | 134 | Stinger Pack | 336 | Affinity Coil | 1,913 |
| Magenta Buzzer | 841 | Magenta Coil | 69 | Speedlink | 63 |
| Affection-Bot | 96 | Helping Claw | 574 | Joybomb | 1,218 |
| Crowd Marcher | 1,161 | Spark Whip | 52 | Recall to Workshop | 132 |
| Tinkerling | 42 | Tickle-Saw | 39 | Swarm Surge | 1,802 |
| Hum-Swarm Alpha | 1,838 | Affection Spike | 67 | Iron Cluster | 1,348 |
| Quickforge Drudge | 30 | Wired Toolkit | 1,056 | Mass-Production Line | 524 |
| | | Curiosity Routine | 43 | Swarm Beacon | 668 |

Every one of the 38 fires. `MIRTH_NEVER_FIRES` is empty.

- Choices asked, by verb:
  - `attach_part` 105 (Tinkerling 61, Curiosity Routine 31, Quickforge Drudge 13);
  - `scry` 447, `scrap_from_hand` 112, `may_scrap_top` 46 and `return_to_hand` 32, all from the ETHOS seat of `CLAN_mirth` v `CLAN_ethos`.
- Attaches made by effects: 93 (Tinkerling 42, Quickforge Drudge 30, Curiosity Routine 21). The Drudge attaches without asking whenever it has one pair, so it attaches more often than it asks.
- The window census counts each seat that has Synchronize chassis on its floor, once after every apply:

  | Synchronize chassis on the floor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Seat-applies | 46,549 | 37,332 | 22,383 | 9,668 | 3,586 | 1,062 | 395 | 32 | 11 | 16 |

  The window was on (2 or 3) 59,715 times and off at 4 or more 14,770 times. Random play does not hold the count at 3. That is CLK-B2's cap to teach.
- Apply time over the 99,646 applies: mean 0.166 ms, p95 0.382 ms, max 191.7 ms. The max is one outlier on this loaded Mac. ETHOS games measured 0.066 ms mean and 0.155 ms p95 in CLK-4's report. The extra time is the Synchronize count, read for every static that names the window each time numbers are read.

The test is `test_mirth_fuzz_800_random_games_hold_the_invariants_every_effect_fires_and_the_window_shuts_at_4`, marked `slow`. `test_mirth_fuzz_40_random_games_hold_the_invariants` runs unmarked.

### 7. The clone and determinism

`test_clone_of_a_mirth_game_is_a_full_independent_copy_and_fast` plays seed 5 of a `CLAN_mirth` mirror with a seeded policy that never attacks. At the first main decision of turns 4, 8 and 12 it runs CLK-3's four checks (`clone_checks`). The checks are:

- the digest is equal;
- no mutable object is shared;
- two turns stepped on the copy leave the original's digest unchanged;
- a pickle round trip gives an equal digest.

`CLAN_mirth` holds no card that asks a choice. So the test then plays seed 7 of the MIRTH every-card mirror until an attach choice waits, and runs the same checks there. The `-s` output:

```
mirth clone median seconds: {4: 9.03e-05, 8: 8.95e-05, 12: 9.00e-05, 'attach choice': 9.36e-05} at turn 20 choice of Curiosity Routine
```

That is 0.09 ms at turn 8, against the 15 ms line.

`test_one_seed_plays_the_same_mirth_game_under_any_hash_seed` replays seed 11 of a `CLAN_mirth` mirror in two subprocesses, under PYTHONHASHSEED=1 and then 2:

```
[{'log': '82e90b47a99d1e9f89c3afca5f80394743da9b43e07bc458db12cf6b4905a437', 'actions': 86, 'digest': 'f56510fe19e5be96137bcace38283ea0bcae5b8e132bff70115a396c383d8a19'},
 {'log': '82e90b47a99d1e9f89c3afca5f80394743da9b43e07bc458db12cf6b4905a437', 'actions': 86, 'digest': 'f56510fe19e5be96137bcace38283ea0bcae5b8e132bff70115a396c383d8a19'}]
```

`test_a_game_never_calls_the_global_random` now also plays a `CLAN_mirth` mirror to its end with the global `random` patched to raise.

### 8. The rendered text

`PYTHONPATH=. python3 $S/text_table.py` (`$S/text_table.out`):

| Card | Old printed text | Core's rendered text | Why it differs |
|---|---|---|---|
| MIRTHBOT-1 | When a part attaches to one of your chassis, you may gain 1 scrap. | Whenever a part is attached to one of your chassis, gain 1 scrap. | "may" dropped: gaining scrap never asks (row 49); "attaches" made exact |
| Affection.exe | The first chassis you play each turn enters with +1 integrity. | Whenever you play your first chassis each turn, put a +1 integrity counter on it. | "enters with +1 integrity" made exact as a counter on the chassis played, which stays while it is on the floor (row 43) |
| Linked Crawler | Synchronize (if you control two or more chassis with Synchronize, each of them has +1 power). | Synchronize. | "two or more" was false: the bonus is on at 2 or 3 and off at 4 (rows 37, 38); the reminder moved to `reminder_text` |
| Skitterswarm | When a part attaches to Skitterswarm, this chassis gets +1/+1 until end of turn. | Whenever a part is attached to this, this gets +1/+1 until end of turn. | "this chassis" is "this"; "attaches to Skitterswarm" made exact (row 42b) |
| Joyful Walker | Synchronize (if you control two or more chassis with Synchronize, each of them has +1 power). | Synchronize. | "two or more" was false: the bonus is on at 2 or 3 and off at 4 (rows 37, 38); the reminder moved to `reminder_text` |
| Whirring Initiate | When this enters the floor, draw a card if you control another chassis. | When this enters your floor, if you control another chassis, draw a card. | the condition said first, as the core says every check |
| Magenta Buzzer | Synchronize (if you control two or more chassis with Synchronize, each of them has +1 power). | Synchronize. | "two or more" was false: the bonus is on at 2 or 3 and off at 4 (rows 37, 38); the reminder moved to `reminder_text` |
| Affection-Bot | When a part attaches to Affection-Bot, gain 1 scrap. | Whenever a part is attached to this, gain 1 scrap. | "attaches to Affection-Bot" made exact (row 42b) |
| Crowd Marcher | Synchronize. (Synchronize lord chain is inert at 4+ Synchronize chassis — over-coupling penalty.) | Synchronize. | the design note ("lord chain is inert at 4+...") dropped; the window is Synchronize's own rule |
| Tinkerling | When this enters the floor, you may attach a part on the Assembly Floor you control to a chassis you control with an open matching slot. | When this enters your floor, you may attach a solo part of yours to a chassis of yours with room for it. | "on the Assembly Floor you control ... with an open matching slot" said as "solo ... of yours ... with room for it" (row 44) |
| Hum-Swarm Alpha | Synchronize. Other Synchronize chassis you control have +1 integrity. | Synchronize. While you control 2 or 3 chassis with Synchronize, your other chassis with Synchronize have +1 integrity. | its bonus names the window that gates it (row 38) |
| Quickforge Drudge | When this enters the floor, attach a Weapon you control to a chassis you control if you can. | When this enters your floor, attach a solo weapon of yours to a chassis of yours with room for it, if you can. | "a Weapon you control" is a solo weapon of yours, to a chassis with room (row 44) |
| Conga Constructor | When a chassis you control enters the floor, Conga Constructor gets +1 integrity until end of turn. | Whenever a chassis enters your floor, this gets +1 integrity until end of turn. | "When a chassis you control enters the floor" is "Whenever a chassis enters your floor" |
| Scout Drone | Self-Mobile. While unattached, Scout Drone is a 3/2 instead of a 1/1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Joybuzzer | Self-Mobile. While unattached, Joybuzzer is a 2/1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Tinkerblade | When this attaches, gain 1 scrap. | Whenever this is attached to a chassis, gain 1 scrap. | "attaches" made exact: to a chassis |
| Hum-Lance | If host has Synchronize, this is +3 / +0 instead. | While its host has Synchronize, its host has +1 power. | "+3 / +0 instead" said as the 1 more it gives (one number per sentence; the face shows +2) |
| Stinger Pack | Self-Mobile. While unattached, Stinger Pack is a 2/1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Magenta Coil | Self-Mobile. While unattached, Magenta Coil is a 4/2. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Helping Claw | When you play another chassis, this gets +1 power until end of turn (anywhere). | Whenever a chassis enters your floor, this gets +1 power until end of turn. | the code's moment (a chassis entering) said; "(anywhere)" dropped: to its host while attached, to itself solo (row 29) |
| Spark Whip | Self-Mobile. While unattached, Spark Whip is a 3/1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Tickle-Saw | Self-Mobile. While unattached, Tickle-Saw is a 4/1. Slot cost: 1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows; "Slot cost: 1." is a number on the face |
| Affection Spike | When this attaches, draw a card if you control 3+ chassis. | Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card. | "attaches" made exact; "3+" in words, the condition first |
| Wired Toolkit | When this attaches, draw a card. | Whenever this is attached to a chassis, draw a card. | "attaches" made exact: to a chassis |
| Curiosity Routine | Self-Mobile. When this attaches, you may attach another part you control to a chassis. | Self-Mobile. Whenever this is attached to a chassis, you may attach another solo part of yours to a chassis of yours with room for it. | "another part you control to a chassis" said as the attach choice's words (row 44) |
| Affection Module | Self-Mobile. While unattached, Affection.exe is a 2/2. | Self-Mobile. | renamed (row 50); the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Charm Module | When host attacks unblocked, gain 1 scrap. | Whenever its host attacks and isn't blocked, gain 1 scrap. | "attacks unblocked" said as "attacks and isn't blocked" (row 42c) |
| Tinker's Frame | If host has Synchronize, this is +1 / +2 instead. | While its host has Synchronize, its host has +1 integrity. | "+1 / +2 instead" said as the 1 more integrity it gives |
| Joybuzzer Sleeve | Self-Mobile. While unattached, Joybuzzer Sleeve is a 2/1. | Self-Mobile. | the solo numbers follow from Self-Mobile's reminder and the bonuses the face shows |
| Glee Plating | Reclaim 1 (when this is destroyed, gain 1 scrap). | Reclaim 1. | reminder text moved to `reminder_text` |
| Affinity Coil | Synchronize chassis you control have +1 power. | While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 power. | its bonus names the window that gates it (row 38) |
| Speedlink | When this attaches, draw a card if you control 3+ chassis. | Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card. | "attaches" made exact; "3+" in words, the condition first |
| Joybomb | Each chassis you control gets +1 power until end of turn. | Your chassis get +1 power until end of turn. | "Each chassis you control" is "Your chassis" (row 46) |
| Recall to Workshop | Return a chassis you control to your hand. (Useful with on-attach triggers.) | Return a target chassis of yours to your hand. | a target; the design note "(Useful with on-attach triggers.)" dropped (row 45) |
| Swarm Surge | Each chassis you control with Synchronize gets +1/+1 until end of turn. | Your chassis with Synchronize get +1/+1 until end of turn. | "Each chassis you control with Synchronize" is "Your chassis with Synchronize" |
| Iron Cluster | Each Synchronize chassis you control has +1 integrity. | While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 integrity. | its bonus names the window that gates it (row 38) |
| Mass-Production Line | Your chassis with Compute cost ≤2 enter the floor with +1/+0 (this turn). | Whenever a chassis with printed cost 2 or less enters your floor, it gets +1 power until end of turn. | "Compute cost ≤2" and "(this turn)" in words, as a trigger (row 47) |
| Swarm Beacon | Your chassis have +1 power if you control 3 or more chassis. | While you control 3 or more chassis, your chassis have +1 power. | the condition first, as a static's check |

Reminders, from `reminder_text`:

- Synchronize: "While you control 2 or 3 chassis with Synchronize, this has +1 power."
- Self-Mobile: "While this is solo, it is a 1/1 plus its own bonuses."
- Reclaim 1: "When this is destroyed, gain 1 scrap."

Numbers: `PYTHONPATH=. python3 $S/numbers_check.py` (`$S/numbers_check.out`) compares the 38 records with the old definitions in `MIRTH_CARDS`. It checks cost, power, integrity, slots, bonuses, slot cost, Core integrity, armor, Reclaim N and the keyword list. Affection Module is checked against the old "Affection.exe Add-On" entry:

```
38 cards checked against MIRTH_CARDS, 0 differ
keywords: 38 cards checked, 0 differ
```

### 9. Structure

`test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` and `test_no_two_ported_cards_share_a_name` pass over the four data modules, `mirth.py` among them (proof 1). `mirth.py` imports only from `src.engine.clankers_core`.

### 10. The suite's own checks

`$S/proof10_11.out`:

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_eventtype_references.py
13 passed in 80.69s (0:01:20)
$ python3 -c "import src.server.main"
exit 0
$ ruff check --select F --output-format concise <the 8 changed or added Python files>
All checks passed!
$ scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 clankers
591 passed, 44 skipped, 2 xfailed in 422.05s (0:07:02)
==> Frontend unchanged — skipping vitest and the build.
ci_quick: clankers passed.            (it stayed in the clankers domain, no escalation)
```

### 11. CLK-B1's calls still work

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py -k "clone or replay or global_random or to_json"
5 passed, 122 deselected in 0.87s
$ git diff ce560a848 HEAD -- tests/cards/clankers/core_setup.py | wc -l
       0
```

### 12. Nothing else moved

Step 0's command, `python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py`, on this Mac (`$S/step0_tests.{base,head}.out`):

```
base (876b24019): 675 passed, 44 skipped, 2 xfailed in 291.48s
head (cd95f634c): 811 passed, 44 skipped, 2 xfailed in 654.30s
base outcome lines not the same at head: 0
```

The 136 more passes are the new tests. `tests/test_clankers_core*.py` are collected twice, because both `test_clan*` and `test_clankers*` match them, as at the base. `test_client_state_matches_recording[clankers]` passes at both. No recording changed, and no code the server or the recorder runs changed.

All 102 of CLK-3's and CLK-4's ids in `tests/test_clankers_core.py` are collected under their base names: `comm -23` of the base and head id lists (`$S/{base,head}_core_ids.txt`) is empty. The new `RENDERED` rows carry their own ids (`RENDERED_MIRTH`), because several share a `when` and a `do` with an earlier row and a repeated id would rename the earlier rows.

CLK-3 and CLK-4 test bodies that changed:

- the census count, from 82 to 120;
- `play_random`, which gained a `watch` callback;
- the hash-seed replay's script, which knows a `mirth` deck;
- `test_a_game_never_calls_the_global_random`, which plays a MIRTH game too;
- the `RENDERED` parametrization and `test_every_verb_and_trigger_has_a_rendering_check`, which read `ALL_RENDERED`.

`every_card_deck` and `ethos_every_card_deck` are unchanged.

### 13. suite_diff

The run's own commands at `cd95f634cebfea52757bb535cd9266c9618a7011` (`$S/after.head`), on the wave's Linux suite box:

```
$ SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> $S after
249 failed, 16783 passed, 216 skipped, 158 xfailed, 50 warnings in 1143.47s (0:19:03)
     (base: 249 failed, 16693 passed, 216 skipped, 158 xfailed)
$ python3 <scratch>/hd/base5/suite_diff.py base.xml $S/after.xml --deleted --direct base_direct.txt $S/after_direct.txt
NEW      tests.test_clankers_core::test_mirth_fuzz_800_random_games_hold_the_invariants_every_effect_fires_and_the_window_shuts_at_4: passed
... (90 NEW lines, every one "passed")
17316 base ids, 17406 after, 90 differences
```

All 90 differences are new ids of this unit, and every one passes. By file:

- `test_clankers_core`: 25. They are the 20 `RENDERED_MIRTH` rows, the Synchronize keyword row, the two MIRTH fuzz tests, the MIRTH replay and the MIRTH clone test.
- `test_clankers_core_mirth`: 21.
- `test_clankers_cards_mirth_chassis`: 13; `_cores`: 3; `_parts`: 20; `_play`: 8.

The suite runs `slow` tests, so the 800-game MIRTH fuzz ran there and passed. No base id changed outcome, so no rerun for flakiness was needed. The 17 direct-run files exit as at the base: `diff base_direct.txt after_direct.txt` prints nothing. suite_diff exits 1 because it counts new ids as differences. The full list is `$S/suite_diff.txt`. No test was deleted. CLK-3's and CLK-4's ids keep their names (proof 12). The ones with new bodies are listed there: the census count, `play_random`, the replay script, the global-random test and the `RENDERED` parametrization.

The ten recordings match at the base and at the head on this Mac as well (proof 12, `test_client_state_matches_recording[clankers]` among them).

## Rules and cards built otherwise than written, and why

The defaults of rows 39, 40, 45, 49 and 50 are kept as the brief and the checker set them:

- 39: an exhausted add-on gives "yours" no static (row 34's sentence stands).
- 40: a solo Self-Mobile add-on keeps its own bonuses when exhausted.
- 45: a returned chassis's parts stay on the floor, solo, ready or exhausted as they were.
- 49: MIRTHBOT-1 gains its scrap without asking.
- 50: the add-on is named "Affection Module". The name is in no CLAN file (`grep -rn "Affection Module" src/ docs/sets/` at the base finds nothing).

Built otherwise, or made exact where the brief left the shape to me:

- **Row 37's words.** The window reads "2 or 3 chassis with Synchronize" in every text, and the gated cards say "your chassis with Synchronize". The brief's two forms ("Synchronize chassis", "chassis with Synchronize") are one phrase here, so a reader meets one wording.
- **Row 38's gate is a `Check`.** It is the same `SYNCHRONIZE_WINDOW` record on Synchronize's own effect and on Affinity Coil, Iron Cluster and Hum-Swarm Alpha. So a static's text says "While you control 2 or 3 chassis with Synchronize, …", as CLK-4's Patient Frame says its check.
- **Row 42c, the timing, as the brief asked me to choose.** "Whenever its host attacks and isn't blocked" queues once the combat damage is dealt, as one step. It is ahead of what that damage destroyed, which the state check queues after it. Charm Module's scrap does not touch the damage, so before or after cannot differ for it. BULWARK's "attacks unblocked" cards may need the other order (see CLK-6 below).
- **Row 43 is a trigger.** Affection.exe reads "Whenever you play your first chassis each turn, put a +1 integrity counter on it." The moment `play_chassis` queues after the chassis entered and its own enter triggers queued. The counter lands in the same `apply`, before any decision, so no player choice can fall between the entering and the counter. A chassis put onto the floor by an effect (Iron Audit, Salvager-7) is not played, and it does not use up "first" (`test_row_43_…`).
- **Row 44's "Attach nothing".** It is offered only when at least one pair exists. With none, nothing is asked and nothing is written. That is row 23's "none does nothing"; a lone "Attach nothing" would be a chooser with one choice.
- **Row 45 reuses `return_to_hand`** with a target on the floor, in place of a new bounce verb. Its words are CLK-4's ("return a target … to your hand"), and the target's zone decides where the card comes from. The resolver resets the chassis through `_leave_floor(…, to=HAND)`.
- **Row 46.** A bonus to "yours" until end of turn reaches each unit on its controller's floor that matches the condition. The two cards name chassis (Joybomb: any chassis; Swarm Surge: chassis with Synchronize).
- **Row 48 is a `Check` (`host_has`)**, not a `Condition`, for the same reason as row 38. Hum-Lance reads "While its host has Synchronize, its host has +1 power."
- **+1/+1 is one verb, `power_and_integrity`.** So Skitterswarm and Swarm Surge read "+1/+1" in one sentence, not two, and write one effect event.
- **Hum-Lance and Tinker's Frame** say the bonus they add, not the total: "its host has +1 power" on top of the +2 the face shows. The old "+3 / +0 instead" put two numbers for one stat on a card.
- **`add_counter` now needs its object on the floor**, for "this" as well as for "it". At the base a counter could land on a card that had left the floor. FORGE plays as before (proof 4).
- Everything else in rows 37 to 49 and in "The cards" is built as written, Swarm Beacon's "chassis, not solo parts" among it.

## Old-engine faults met that the brief does not name

`PYTHONPATH=. python3 $S/probe_old_more.py` (`$S/probe_old_more.out`), with the brief's `probe_old.py` helpers:

- **Affection Spike's draw is returned and never applied** (Wired Toolkit's class). With 3 chassis on the floor, the hand goes from 8 to 7, and the events end in an unapplied `DRAW`. On the core: `parts::test_affection_spike_draws_with_3_chassis_and_not_with_2`.
- **Quickforge Drudge attaches nothing** (Tinkerling's class). A solo Joybuzzer stays solo: `Joybuzzer attached to: None`. On the core: `chassis::test_quickforge_drudge_attaches_the_one_weapon_it_can_without_asking`.
- **Conga Constructor gets no integrity.** It is 3 after it entered and 3 after a Sparkbot entered (printed 3). On the core: `chassis::test_conga_constructor_gets_1_integrity_per_chassis_entering_itself_included`.
- **Mass-Production Line gives nothing.** A Sparkbot that entered after it has power 2 (printed 2). On the core: `play::test_mass_production_line_gives_a_cheap_chassis_1_power_as_it_enters`.

The same probe shows Skitterswarm, Affection-Bot and Joybomb working on the old engine. CLK-7 deletes the old engine, so none of these is fixed there.

## Breaks for others

- **CLK-B1 (the port, this wave).**
  - An attach choice is `Pending(seat, "choice")` with `choose` actions whose `targets` are `(part, chassis)`. "Attach nothing" has no targets.
  - Row 38 ties units together. A Synchronize chassis that dies can drop another's gated integrity in the same state check, and a fourth Synchronize chassis entering can destroy damaged ones. So a block solver that treats each attacker and blocker pair alone is not exact for MIRTH.
  - `host_unblocked` triggers resolve after the combat damage.
  - MIRTH's `apply` costs 0.166 ms mean and 0.382 ms p95, about 2.5 times ETHOS's (proof 6).
  - No state field was added.
- **CLK-6 (BULWARK).** It can reuse the following:
  - the `control` and `host_has` checks;
  - `Condition.keyword`, `.other` and `.max_printed_cost`;
  - `attach_part`;
  - `return_to_hand` with a floor target;
  - `applies=entered`;
  - the `host_unblocked` moment, which queues after the damage. Riot Mortar's "deal 2 workshop damage instead of host's effective power" is a replacement, not this trigger: CLK-6 decides its shape.

  CLK-6's armor decision applies to every armor card.
- **CLK-7 (the server).**
  - The attach choices are asked as CLK-4's are, of the seat whose card asks.
  - New event fields: `attached` and `host` on an attach by an effect; `returned` and `solo` on a returned chassis.
  - The puzzle `clankers-mirth-keeps-three-synchronize` holds on the core (proof 2); its `after: [CLK-5]` mark is CLK-7's to move.
  - The old engine still names its add-on "Affection.exe" until CLK-7 switches the server.
- **CLK-8 (the client).** Draw an attach choice from the `choose` labels. It lists one option per solo part and chassis with room (six in `test_row_44_an_attach_choice_asks_one_option_per_pair_with_attach_nothing_first`). Two chassis of one name give two options with the same label, as CLK-4's ready-an-add-on choice can.
- **CLK-9 (faces and art).** Affection Module's art is today's `frontend/public/clankers-art/CLAN/affectionexe_add_on.png`. Serve it under the new name.
- **CLK-11 (the wiki).** Synchronize's glossary entry is `reminder_text` of a Synchronize card. The manual's rows 37 to 50 are in `clankers_core.py`'s module docstring.
- **CLK-12 (decks).** These MIRTH cards are ported and in no deck: the Core Affection.exe, and Whirring Initiate, Affection-Bot, Tinkerling, Quickforge Drudge, Conga Constructor, Tinkerblade, Magenta Coil, Helping Claw, Spark Whip, Tickle-Saw, Affection Spike, Curiosity Routine, Affection Module, Charm Module, Joybuzzer Sleeve, Glee Plating, Speedlink, Recall to Workshop, Mass-Production Line and Swarm Beacon.
- **CLK-B2 (the bot).** The Synchronize count cap is `core.SYNCHRONIZE_MAX`. Random play stood at 4 or more Synchronize chassis in 14,770 seat-applies, against 59,715 inside the window (proof 6). The bot should hold at 3.

## What the brief asked that I did not do

- **Proof 7's attach choice comes from another game.** The brief asked for the clone checks "once at a waiting attach choice" of a seeded `CLAN_mirth` mirror. `CLAN_mirth` holds no card that asks a choice. So that check runs at a waiting Curiosity Routine choice in a seeded MIRTH every-card mirror, in the same test.
- **`core_setup.py` gained nothing.** No MIRTH position needed an addition.
