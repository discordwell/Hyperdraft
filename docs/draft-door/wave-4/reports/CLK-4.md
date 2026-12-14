# CLK-4 report: ETHOS as data on the Clankers core, so the draw engine works

Branch `hd-w4/CLK-4`, base `360f486bf9d7b959676b83b138be66c6ae843623`. Brief: `docs/draft-door/wave-4/CLK-4.md`. `$S` below is the unit's scratch folder, `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w4/CLK-4`. Every scratch script named here is in it, with its output beside it.

## What a caller sees now

A player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8. A caller of `src/engine/clankers_core.py` sees:

- `new_game` deals `CLAN_ethos` (60 cards, Scrap Salvo included) with ETHOS-7 or SUBROUTINE-α as its Core, against itself or `CLAN_forge`. The catalog holds 82 cards.
- ETHOS-7 with 1 compute shows "Play Heuristic Loop (1)", enabled; a second Heuristic Loop that turn shows "(2)" and "Costs 2 compute, you have 0".
- The ETHOS draw cards draw. Over 600 random games the ten draw cards drew 10,234 cards (the table in proof 6).
- `pending` can be `Pending(seat, "choice")`, for the seat whose turn it is not as well (a Recursion Hook destroyed while blocking). `legal_actions` lists `choose` actions with labels such as "Scrap Apex Hulk from your hand", "Keep Heuristic Loop, then Patch on top; scrap Apex Hulk", "Ready Logic Buffer on Long-Memory Husk".
- Patch, Garbage Collector, Reroute Power and Scrap Salvo are offered once per legal target (or pair), or as one disabled play with the reason ("No transient card in your scrap heap", "Costs 3 scrap, you have 2").
- FORGE plays exactly as before: 50 seeded FORGE mirrors give the same chosen actions, offered actions and events as at the base (proof 4).

## Commits

```
09f1440f3fcc5c38334a921af823cd569083c907  step 1: waiting triggers in the core's state, and a choice asked while an effect resolves
3bdbe59881897914ec814c4f9d02acc2d1e07905  step 2: the core's vocabulary for ETHOS: moments, choices, checks and their words
20584bbf0adbb50dcd4c1499a1d536edaf54b823  steps 3 and 4: ETHOS as data on the core, with a behavior test per card
d797f04f003b5ad1dc0e283aa49c1f39458db406  step 5: fuzz ETHOS on the core, count what it draws, and pin its clone and replay
b149c7223807837524be8a47be56f8a8f484d7d4  fix: keep CLK-3's rendering test ids (proof 11)
```

and the commit of this report. Steps 3 and 4 are one commit: with `ethos.py` in `DATA_MODULES` the census test cannot pass until the 34 cards have their tests.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/engine/clankers_core.py` | 633 | 84 |
| `src/cards/clankers/CLAN/data/ethos.py` (new) | 149 | 0 |
| `tests/test_clankers_core.py` | 211 | 16 |
| `tests/test_clankers_core_ethos.py` (new) | 531 | 0 |
| `tests/cards/clankers/core_setup.py` | 23 | 2 |
| `tests/cards/clankers/test_clankers_cards_ethos_chassis.py` (new) | 175 | 0 |
| `tests/cards/clankers/test_clankers_cards_ethos_parts.py` (new) | 336 | 0 |
| `tests/cards/clankers/test_clankers_cards_ethos_play.py` (new) | 196 | 0 |
| this report (new) | | |

`git diff --stat 360f486bf HEAD` lists only these files.

## The data shapes as built

**Waiting triggers**: `State.waiting: list[dict]`, each `{"source": object id, "effect": index in all_effects of its card, "info": JSON values}`. `info` holds what CLK-3's triggers carried (`host`, `chassis`, `part`, `victim`, `targets`), Iron Spire's `modes` (moved out of the per-apply context), `transient` for a play-a-transient trigger and `prevented` for an absorb trigger. Empty at every decision except a choice. `_Ctx` keeps events, notes, the queue mark, this step's damage sources and the Core's cause.

**Waiting choice**: `State.choice: dict | None` = `{"seat", "source", "effect", "info", "seen", "play"}`. `seen` is the cards a scry looks at (top first). `play` is `{"next", "targets"}` when the choice stopped a Transient mid-play; it is `None` otherwise. The stopped Transient stays `RESOLVING` until the answer.

**The `choose` action**: `Action(id="choose <source>[ m<modes>][ ><targets>]", label, kind="choose", source=<asking object>, targets=<chosen cards, top first for a scry>, modes=(1,)/(0,) for a yes-or-no)`. Ids come from `_aid`, so they are stable. The plainest option comes first: keep your hand, keep your top card, a scry that keeps everything as it is.

**Other new state**: `Seat.add_ons_locked: bool` (row 30), `Seat.discounts: list[{"card","kind","n","floor"}]` (row 31), `State.once: list[[object id, effect index]]` (row 27). `clone`, `to_json` and `digest` carry all of them.

**New record**: `Check(test, kind="", n=1)`, read when an effect resolves or while a static applies. Tests: `played` (n or more of a kind played this turn), `played_none`, `in_heap` (n or more of a kind in your scrap heap), `host_damage` (its host has n or more damage).

**New Effect fields**: `then`, `then_n` (what a done "may" does: draw or gain compute), `check`, `instead` (with a check: the number when it holds), `once_each_turn`.

**The vocabulary added**, with the cards that use each:

| Kind | Name | Words | Cards |
|---|---|---|---|
| moment | `play_transient` | "Whenever you play a transient" / "your first transient each turn" / "Once each turn, when you play a transient" | Subroutine Core, Recursive Sentinel, Containment Scribe, Heuristic Lance, Decoder Spike, Heuristic Layer, Subroutine Dampener |
| moment | `start_of_boot` | "At the start of your Boot" | Compute Trickle, Cooldown Harness |
| moment | `start_of_reassemble` | "At the start of your Reassemble" | SUBROUTINE-α, Loop Engine |
| moment | `end_of_your_turn` (step `turn_end`) | "At the end of your turn" | Reticulate (Recursive Observatory) |
| moment | `this_attached` | "Whenever this is attached to a chassis" | Logic Lance |
| moment | `absorbs` | "Whenever this prevents damage" | Soft-Cycle Ridge |
| verb, choice | `scry` | "scry N" | Containment Scribe, Logic Lance, Diagnostic Sweep |
| verb, choice | `scrap_from_hand` + `then` | "you may put a card from your hand into your scrap heap. If you do, …" | Heuristic Sentry (draw a card), SUBROUTINE-α (gain 2 compute) |
| verb, choice | `may_scrap_top` + `then` | "you may put the top card of your library into your scrap heap. If it is a transient, draw a card" | Memory Blade |
| verb, choice or target | `return_to_hand` | "return a (target) transient card from your scrap heap to your hand" | Recursion Hook (pick), Garbage Collector, Memory Buffer (target) |
| verb, choice | `ready_add_on` | "ready an exhausted add-on of yours" | Cooldown Harness |
| verb | `remove_damage` | "remove all damage from a target chassis of yours" | Patch |
| verb | `gain_compute` | "gain N compute" | Compute Trickle (and SUBROUTINE-α's `then`) |
| verb | `deal_weapon_damage` | "… deals damage equal to the number of weapons attached to it to …" | Reroute Power |
| verb | `lock_add_ons` | "your opponent's add-ons don't ready at their next Boot" | Containment Lance |
| verb | `next_discount` | "The next transient you play this turn costs 2 less (min 0)" | Subroutine Cascade |
| price | `scrap_cost` | "As you play this, pay 3 scrap." | Scrap Salvo |
| static | `own_bonuses` | "While this is solo, it is a 1/1 plus its own bonuses." (Self-Mobile's reminder) | Cipher Rotor |
| check | `played` | "if you played a transient this turn" | Loop Engine |
| check | `played_none` | "if you played no transients this turn" | Reticulate |
| check | `in_heap` + `instead` | "If 3 or more transients are in your scrap heap, draw 3 cards instead." | Heuristic Loop |
| check | `host_damage` | "While its host has 4 or more damage" | Patient Frame |
| keyword | Reticulate | "Reticulate." | Recursive Observatory |
| keyword | Self-Mobile | "Self-Mobile." | Cipher Rotor |
| temporary bonus | power on a part, integrity on a host | "this gets +1 power", "its host gets +1 integrity" (until end of turn) | Heuristic Lance; Subroutine Dampener |

CLK-3's verbs used by ETHOS cards: `discount` with "first each turn" (ETHOS-7), `draw` (Heuristic Loop, Subroutine Cascade, Decoder Spike, Heuristic Layer, Loop Engine, Recursive Tape, Soft-Cycle Ridge), `deal_damage` (Scrap Salvo), Reclaim (Long-Memory Husk 2, Subroutine Driver 1), Armor (Containment Lattice 2, Logic Buffer 3, Soft-Cycle Ridge 2). `reminder_text` also renders scry's meaning when a card's text says "scry".

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

### 1. The core and the cards

`python3 -m pytest -q -p no:cacheprovider -rA tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/cards/clankers/`, twice at `b149c7223` (`$S/proof1.final.{1,2}.out`):

```
226 passed in 106.31s (0:01:46)
226 passed in 109.28s (0:01:49)
same outcomes in both runs: 226 ids
```

### 2. The open items: reproduced on the old engine at the base, right on the core

`PYTHONPATH=. python3 $S/repro_base.py` at the base (`$S/repro_base.out`):

```
== 1. ETHOS-7, 1 compute, Heuristic Loop (printed 2; first Transient costs 1) ==
play_refusal: Costs 2 compute, you have 1
== 2. Heuristic Loop played with 5 compute (text: draw 2) ==
hand 8 -> 7 (a draw of 2 would leave 9 ) | events ['CLANKERS_COMPUTE_SPEND', 'DRAW']
== 2. Subroutine Cascade played with 5 compute (text: draw 3) ==
hand 8 -> 7 (a draw of 3 would leave 10 ) | events ['CLANKERS_COMPUTE_SPEND', 'DRAW']
== 2. Decoder Spike on the floor, then Patch (text: draw a card) ==
hand 8 -> 7 (a draw would leave 8 )
== 2. Heuristic Layer on the floor, then Patch (text: draw a card) ==
hand 8 -> 7 (a draw would leave 8 )
== 2. Heuristic Sentry played (text: may scrap a card from hand to draw) ==
hand 8 -> 7 | scrap heap 0 -> 0
== 3. Targeted ETHOS transients played with no target ==
Patch, no target: Bulwark Frame damage 1 -> 1 | Long-Memory Husk damage 3 -> 0 (took the most damaged)
Garbage Collector, no target: heap before ['Bulwark Frame', 'Diagnostic Sweep', 'Heuristic Loop']
  returned to hand: ['Diagnostic Sweep'] | heap after ['Bulwark Frame', 'Heuristic Loop', 'Garbage Collector'] (took the first transient)
Reroute Power, no target: weapons on Loop Engine 1 | B's Core 22 -> 21 | B's Bulwark Frame damage 0 | events ['CLANKERS_COMPUTE_SPEND', 'CLANKERS_WORKSHOP_DAMAGE']
Scrap Salvo, no target, 3 scrap: B's Core 22 -> 19 | B's Bulwark Frame damage 0 | scrap after 0 | events ['CLANKERS_COMPUTE_SPEND', 'CLANKERS_SCRAP_SPEND', 'CLANKERS_WORKSHOP_DAMAGE']
== 4. The old engine chooses for the player ==
SUBROUTINE-α: hand ['Heuristic Lance', 'Reroute Power', 'Containment Scribe', 'Logic Buffer', 'Heuristic Sentry', 'Subroutine Cascade', 'Heuristic Layer'] | filter True
  heap after ['Heuristic Lance'] (the first card of the hand) | compute 4 -> 6
Heuristic Sentry: hand ['Decoder Spike', 'Memory Buffer', 'Logic Buffer', 'Heuristic Loop', 'Logic Lance', 'Heuristic Loop', 'Loop Engine'] | filter True
  heap after ['Decoder Spike'] (the first card of the hand, no choice) | returned ['ZONE_CHANGE', 'DRAW']
== 5. Containment Lance's lock readies nothing at the defender's Boot ==
after B's Boot with the lock set: Bulwark Frame (chassis) tapped True | Containment Lattice (add-on) tapped True | lock now {'72722166': False}
```

Items 4 and 5 call the old code directly: item 4 calls SUBROUTINE-α's passive interceptor and Heuristic Sentry's enter interceptor with a hand-built event; item 5 calls `ClankersTurnManager._phase_boot` with `clankers_clan_ethos_skip_ready_next_boot` set by hand. The phase and turn-end triggers of item 2 (Loop Engine, Recursive Observatory, Compute Trickle, Cooldown Harness, SUBROUTINE-α) were not run on the old engine through a pipeline. On the core they are proved by the tests below and by the draw census.

The core's tests, all passing at the head (proof 1's run). Files are `tests/cards/clankers/test_clankers_cards_ethos_<file>.py` unless named.

| Item | Test ids |
|---|---|
| 1 | `chassis::test_ethos_7_plays_heuristic_loop_with_1_compute_and_a_second_one_costs_2`; `tests/test_clankers_core_ethos.py::test_row_28_the_first_transient_as_a_trigger_reads_a_count_of_1_and_the_price_a_count_of_0` |
| 2 | `play::test_heuristic_loop_draws_2`, `play::test_heuristic_loop_draws_3_with_3_transients_in_the_scrap_heap`, `play::test_subroutine_cascade_draws_3_and_makes_the_next_transient_2_cheaper`, `parts::test_decoder_spike_draws_for_the_first_transient_each_turn_only`, `parts::test_decoder_spike_draws_solo_too`, `parts::test_heuristic_layer_draws_for_one_transient_a_turn`, `chassis::test_loop_engine_draws_at_the_start_of_reassemble_after_a_transient`, `play::test_recursive_observatory_draws_at_the_end_of_a_turn_with_no_transient`, `chassis::test_heuristic_sentry_asks_which_card_to_scrap_and_draws_for_it`, `parts::test_memory_blade_scraps_a_transient_off_the_top_and_draws`, `parts::test_recursive_tape_draws_2_when_its_host_is_destroyed`, `parts::test_soft_cycle_ridge_prevents_2_and_draws_a_card`; the draw census in `tests/test_clankers_core.py::test_ethos_fuzz_600_random_games_hold_the_invariants_every_effect_fires_and_the_draw_cards_draw` |
| 3 | `play::test_patch_removes_all_damage_from_a_target_chassis_of_yours`, `play::test_garbage_collector_returns_the_target_transient`, `play::test_reroute_power_deals_the_weapon_count_from_a_chassis_of_yours_to_a_target`, `play::test_reroute_power_can_hit_a_core_and_is_disabled_with_no_chassis_of_yours`, `play::test_scrap_salvo_pays_3_scrap_and_deals_3_damage_to_its_target`, `play::test_scrap_salvo_is_disabled_without_3_scrap_and_can_hit_a_core` |
| 4 | `tests/test_clankers_core_ethos.py::test_a_choice_stops_the_queue_and_answering_it_resolves_the_waiting_trigger_next`, `::test_options_for_cards_in_a_hand_are_one_per_name`, `::test_a_choice_is_asked_of_the_defending_seat_during_combat_damage`; `chassis::test_subroutine_alpha_asks_at_the_start_of_reassemble_and_pays_2_compute_for_a_scrapped_card`, `chassis::test_heuristic_sentry_asks_which_card_to_scrap_and_draws_for_it`, `parts::test_recursion_hook_asks_its_owner_which_transient_to_return_when_destroyed_blocking`, `parts::test_cooldown_harness_readies_a_locked_add_on_its_owner_picks`, `parts::test_memory_blade_draws_nothing_for_another_kind_and_may_be_declined` |
| 5 | `parts::test_containment_lance_keeps_the_defenders_add_ons_exhausted_at_its_next_boot_only`, `tests/test_clankers_core_ethos.py::test_row_30_the_lock_keeps_add_ons_exhausted_at_the_next_boot_and_readies_the_rest` |

### 3. The tests bite

`bash $S/planted.sh` (`$S/planted.out`): with everything committed, each fault is planted by a scripted edit of `src/engine/clankers_core.py`, the named tests run, then `git checkout -- src/engine/clankers_core.py` restores the file and the tests run again.

```
=== (a) planted                       # _resolve_transient no longer queues the play-a-transient moment
FAILED ...ethos_parts.py::test_decoder_spike_draws_for_the_first_transient_each_turn_only
FAILED ...ethos_parts.py::test_decoder_spike_draws_solo_too
FAILED ...ethos_parts.py::test_heuristic_layer_draws_for_one_transient_a_turn
FAILED ...ethos_chassis.py::test_subroutine_core_gets_1_power_per_transient_until_end_of_turn
4 failed in 0.44s
--- restored: 0 changed files
4 passed in 0.38s
=== (b) planted                       # _price reads only the card's own discount, not the Core's
FAILED ...ethos_chassis.py::test_ethos_7_plays_heuristic_loop_with_1_compute_and_a_second_one_costs_2
1 failed in 0.41s
--- restored: 0 changed files
1 passed in 0.36s
=== (c) planted                       # Reassemble ends into Cleanup, and Cleanup into the turn-end step
FAILED ...ethos_play.py::test_recursive_observatory_draws_at_the_end_of_a_turn_with_no_transient
FAILED tests/test_clankers_core_ethos.py::test_row_25_the_end_of_turn_reads_this_turns_plays_before_cleanup_resets_them
2 failed in 0.47s
--- restored: 0 changed files
2 passed in 0.36s
=== (d) planted                       # a Transient's draw draws nothing
FAILED ...ethos_play.py::test_heuristic_loop_draws_2
FAILED ...ethos_play.py::test_heuristic_loop_draws_3_with_3_transients_in_the_scrap_heap
2 failed in 0.43s
verb floor faults: ["Heuristic Loop: 'Draw 2 cards.' says 'draw N', but no play shows 2 cards going from a library to its owner's hand, or a hand growing by 2"]
--- restored: 0 changed files
2 passed in 0.32s
verb floor faults: []
```

In (d) the test's own assertion fails before its verb floor runs, so `$S/floor_d.py` runs the floor alone over Heuristic Loop's play window: it fails with the fault and passes once the file is restored.

### 4. FORGE plays as before

`PYTHONPATH=<tree> python3 $S/forge_record.py <out>` plays seeds 0 to 49 of a `CLAN_forge` mirror on the core. Both seats choose with `random.Random(seed).choice` over the enabled actions. For each step it writes the chosen action id, every offered action id and the events; for each game, the final state and the RNG. Base from `git archive 360f486bf src` (`PYTHONPATH=$S/base`): `forge.base.json`, 50 games, 4,869 steps. At the head, `cmp $S/forge.base.json $S/forge.head.json` prints nothing. No event kind CLK-3 writes has a new field. The final state is compared on CLK-3's `to_json` keys only, because the state now has fields (`waiting`, `choice`, `once`, a seat's `add_ons_locked` and `discounts`) that are empty in every FORGE game. CLK-3's 400-game fuzz passes with `NEVER_FIRES` empty for its cards (proof 1).

### 5. The census

`test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered` passes with 82 cards and 98 registrations. `PYTHONPATH=. python3 $S/census_list.py` (`$S/census_list.out`) lists the 34 ETHOS cards and their tests:

| Card | Tests |
|---|---|
| ETHOS-7 | chassis::test_ethos_7_plays_heuristic_loop_with_1_compute_and_a_second_one_costs_2 |
| SUBROUTINE-α | chassis::test_subroutine_alpha_asks_at_the_start_of_reassemble_and_pays_2_compute_for_a_scrapped_card, chassis::test_subroutine_alpha_declined_keeps_the_hand_and_the_compute_and_asks_only_its_own_seat |
| Subroutine Core | chassis::test_subroutine_core_gets_1_power_per_transient_until_end_of_turn |
| Loop Engine | chassis::test_loop_engine_draws_at_the_start_of_reassemble_after_a_transient, chassis::test_loop_engine_draws_nothing_after_a_turn_without_a_transient |
| Heuristic Sentry | chassis::test_heuristic_sentry_asks_when_it_enters_by_another_way_and_may_be_declined, chassis::test_heuristic_sentry_asks_which_card_to_scrap_and_draws_for_it |
| Long-Memory Husk | chassis::test_long_memory_husk_reclaims_2_when_destroyed |
| Recursive Sentinel | chassis::test_recursive_sentinel_gets_1_power_per_transient_until_end_of_turn |
| Containment Scribe | chassis::test_containment_scribe_scries_1_after_each_transient |
| Logic Lance | parts::test_logic_lance_scries_1_when_played_onto_a_chassis, parts::test_logic_lance_scries_when_attached_from_solo_and_not_when_played_solo |
| Memory Blade | parts::test_memory_blade_draws_nothing_for_another_kind_and_may_be_declined, parts::test_memory_blade_scraps_a_transient_off_the_top_and_draws |
| Recursion Hook | parts::test_recursion_hook_asks_its_owner_which_transient_to_return_when_destroyed_blocking |
| Subroutine Driver | parts::test_subroutine_driver_reclaims_1_when_destroyed_solo |
| Heuristic Lance | parts::test_heuristic_lance_gives_its_host_1_more_power_per_transient_until_end_of_turn |
| Decoder Spike | parts::test_decoder_spike_draws_for_the_first_transient_each_turn_only, parts::test_decoder_spike_draws_solo_too |
| Cipher Rotor | parts::test_cipher_rotor_is_a_4_1_solo_and_gives_3_power_attached |
| Containment Lance | parts::test_containment_lance_keeps_the_defenders_add_ons_exhausted_at_its_next_boot_only |
| Containment Lattice | parts::test_containment_lattice_prevents_2_and_exhausts |
| Heuristic Layer | parts::test_heuristic_layer_draws_for_one_transient_a_turn |
| Logic Buffer | parts::test_logic_buffer_prevents_3_and_exhausts |
| Subroutine Dampener | parts::test_subroutine_dampener_gives_its_host_1_integrity_until_end_of_turn_and_nothing_solo |
| Recursive Tape | parts::test_recursive_tape_draws_2_when_its_host_is_destroyed |
| Soft-Cycle Ridge | parts::test_soft_cycle_ridge_prevents_2_and_draws_a_card |
| Cooldown Harness | parts::test_cooldown_harness_readies_a_locked_add_on_its_owner_picks, parts::test_cooldown_harness_readies_itself_without_asking_when_it_is_the_only_one |
| Patient Frame | parts::test_patient_frame_gives_2_power_to_a_host_with_4_or_more_damage |
| Memory Buffer | parts::test_memory_buffer_returns_a_target_transient_in_either_main_phase |
| Heuristic Loop | play::test_heuristic_loop_draws_2, play::test_heuristic_loop_draws_3_with_3_transients_in_the_scrap_heap |
| Reroute Power | play::test_reroute_power_can_hit_a_core_and_is_disabled_with_no_chassis_of_yours, play::test_reroute_power_deals_the_weapon_count_from_a_chassis_of_yours_to_a_target |
| Garbage Collector | play::test_garbage_collector_returns_the_target_transient |
| Diagnostic Sweep | play::test_diagnostic_sweep_keeps_the_cards_chosen_in_the_order_chosen |
| Subroutine Cascade | play::test_subroutine_cascade_draws_3_and_makes_the_next_transient_2_cheaper |
| Patch | play::test_patch_removes_all_damage_from_a_target_chassis_of_yours |
| Scrap Salvo | play::test_scrap_salvo_is_disabled_without_3_scrap_and_can_hit_a_core, play::test_scrap_salvo_pays_3_scrap_and_deals_3_damage_to_its_target |
| Recursive Observatory | play::test_recursive_observatory_draws_at_the_end_of_a_turn_with_no_transient |
| Compute Trickle | play::test_compute_trickle_gains_1_compute_at_the_start_of_its_owners_boot_above_the_cap |

The planted fault: the same script patches `rules_text` in its own process so that Heuristic Loop says "Draw 4 cards.":

```
census faults at the head: []
FAULT: Heuristic Loop (src.cards.clankers.CLAN.data.ethos): tests/cards/clankers/test_clankers_cards_ethos_play.py::test_heuristic_loop_draws_2 was written for other text (its text_sha is 8dec9676…1753; the printed text's is d6e9df1f…dcc0)
FAULT: Heuristic Loop (...): ...::test_heuristic_loop_draws_2 covers 'Draw 2 cards.', which is not a sentence of its text
FAULT: Heuristic Loop (...): ...::test_heuristic_loop_draws_3_with_3_transients_in_the_scrap_heap was written for other text (...)
FAULT: Heuristic Loop (src.cards.clankers.CLAN.data.ethos): no test covers 'Draw 4 cards.'
```

### 6. The fuzz and the draw census

`PYTHONPATH=. python3 $S/fuzz_report.py 200` (`$S/fuzz_report.out`) uses the test module's own `play_random` with every check on. That means every invariant after every apply, three disabled actions refused per step, and `legal_actions` leaving the digest unchanged.

| Decks | Games | Turns median | Turns max | Actions median | Actions max | Draws (no winner) | Wall s |
|---|---|---|---|---|---|---|---|
| CLAN_ethos mirror (ETHOS-7 both) | 200 | 14 | 27 | 135 | 284 | 0 | 23.2 |
| CLAN_ethos v CLAN_forge (ETHOS-7 v FORGE-Δ) | 200 | 12 | 22 | 103 | 215 | 0 | 17.5 |
| ETHOS every card (SUBROUTINE-α v ETHOS-7) | 200 | 14 | 29 | 132 | 302 | 0 | 22.0 |

No game came near the 5,000-action cap. CLK-3's report gave its FORGE mirror medians as 11 turns and 93.5 actions: ETHOS games run about 3 turns longer, as `clankers.md` foresaw once draws fire.

Fire count per ETHOS card. A fire is an effect event, a discount a play used, a static in a damage event's numbers, or an armor prevention.

| Card | Fires | Card | Fires | Card | Fires |
|---|---|---|---|---|---|
| ETHOS-7 | 3,600 | Recursion Hook | 149 | Recursive Tape | 48 |
| SUBROUTINE-α | 1,020 | Subroutine Driver | 54 | Soft-Cycle Ridge | 281 |
| Subroutine Core | 2,069 | Heuristic Lance | 2,125 | Cooldown Harness | 7 |
| Loop Engine | 779 | Decoder Spike | 1,214 | Patient Frame | 78 |
| Heuristic Sentry | 396 | Cipher Rotor | 48 | Memory Buffer | 740 |
| Long-Memory Husk | 134 | Containment Lance | 271 | Heuristic Loop | 1,553 |
| Recursive Sentinel | 1,841 | Containment Lattice | 960 | Reroute Power | 755 |
| Containment Scribe | 991 | Heuristic Layer | 1,143 | Garbage Collector | 1,167 |
| Logic Lance | 415 | Logic Buffer | 805 | Diagnostic Sweep | 1,047 |
| Memory Blade | 188 | Subroutine Dampener | 597 | Subroutine Cascade | 1,735 |
| | | | | Patch | 417 |
| | | | | Scrap Salvo | 128 |
| | | | | Recursive Observatory | 506 |
| | | | | Compute Trickle | 1,331 |

Every ETHOS card with an effect fires. `ETHOS_NEVER_FIRES` is empty: the brief's guess, Cooldown Harness, fires 7 times, because both seats of the every-card mirror hold Containment Lance.

Cards drawn per draw card (from its `draw` events): Heuristic Loop 4,010; Subroutine Cascade 1,890; Decoder Spike 1,214; Heuristic Layer 1,142; Loop Engine 779; Recursive Observatory 505; Heuristic Sentry 396; Soft-Cycle Ridge 137; Recursive Tape 96; Memory Blade 65. Each is above 0. Plant Foreman (FORGE) drew 315 in the ETHOS v FORGE games.

Choices asked, by verb: scry 2,453 (Containment Scribe 991, Diagnostic Sweep 1,047, Logic Lance 415); scrap_from_hand 1,798 (SUBROUTINE-α 1,302, Heuristic Sentry 496); may_scrap_top 343 (Memory Blade); return_to_hand 138 (Recursion Hook); ready_add_on 2 (Cooldown Harness).

Mean cards drawn by effects per `CLAN_ethos` mirror game: 24.9 (both seats together).

Apply time over the 77,134 applies: mean 0.066 ms, p95 0.155 ms, max 1.0 ms.

The test is `test_ethos_fuzz_600_random_games_hold_the_invariants_every_effect_fires_and_the_draw_cards_draw`, marked `slow`. It runs about 65 s here, and `test_ethos_fuzz_30_random_games_hold_the_invariants` runs unmarked.

### 7. The clone and determinism

`test_clone_of_an_ethos_game_is_a_full_independent_copy_and_fast` plays seed 5 of a `CLAN_ethos` mirror with a seeded policy that never attacks. At the first main decision of turns 4, 8 and 12, and then at the next waiting choice (turn 13, Containment Scribe `o11`'s scry), it runs CLK-3's four checks. The checks: the digest is equal; no mutable object is shared; two turns stepped on the copy leave the original's digest unchanged; a pickle round trip gives an equal digest. The `-s` output (`$S/proof7_9.out`):

```
ethos clone median seconds: {4: 7.47e-05, 8: 7.44e-05, 12: 7.52e-05, 'choice': 7.70e-05}
```

That is 0.075 ms at turn 8, against the 15 ms line.

`test_one_seed_plays_the_same_ethos_game_under_any_hash_seed` replays seed 11 in two subprocesses, under PYTHONHASHSEED=1 and then 2:

```
[{'log': 'cdff8cafd506252c40e7f4a4c1729567d46263e9f71af5ab42c89bf1d6e1a60f', 'actions': 60, 'digest': 'aed2f1d4416391a06a2c8e193fd004fa87bb2d632d14bd4f43ca125d5647fac1'},
 {'log': 'cdff8cafd506252c40e7f4a4c1729567d46263e9f71af5ab42c89bf1d6e1a60f', 'actions': 60, 'digest': 'aed2f1d4416391a06a2c8e193fd004fa87bb2d632d14bd4f43ca125d5647fac1'}]
```

CLK-3's FORGE replay gives the same log hash and action count as in CLK-3's report (`388f68be…`, 190). Its final digest changed (`1bd89634…`), because `to_json` now holds the new state fields. `test_a_game_never_calls_the_global_random` now also plays an ETHOS mirror to its end with the global `random` patched to raise.

### 8. The rendered text

`PYTHONPATH=. python3 $S/text_table.py` (`$S/text_table.out`):

| Card | Old printed text | Core's rendered text | Why it differs |
|---|---|---|---|
| ETHOS-7 | The first Transient you play each turn costs 1 less Compute (min 0). | The first transient you play each turn costs 1 less (min 0). | "Compute" is the only cost; same rule |
| SUBROUTINE-α | At the start of your Reassemble phase, you may scrap a card from your hand. If you do, gain 2 Compute this turn only. | At the start of your Reassemble, you may put a card from your hand into your scrap heap. If you do, gain 2 compute. | "scrap a card" said as where it goes; "this turn only" dropped: all compute resets at Boot |
| Subroutine Core | When you play a Transient, this gets +1 power until end of turn. | Whenever you play a transient, this gets +1 power until end of turn. | "whenever": it triggers on each transient |
| Loop Engine | At the start of your Reassemble phase, if you played a Transient this turn, draw a card. | At the start of your Reassemble, if you played a transient this turn, draw a card. | wording |
| Heuristic Sentry | When this enters the floor, you may scrap a card from your hand to draw a card. | When this enters your floor, you may put a card from your hand into your scrap heap. If you do, draw a card. | the choice made exact: "may", then "if you do" |
| Long-Memory Husk | Reclaim 2 (when this is destroyed, gain 2 scrap). | Reclaim 2. | reminder text moved to `reminder_text` |
| Recursive Sentinel | When a Transient you control resolves, Recursive Sentinel gets +1 power until end of turn. | Whenever you play a transient, this gets +1 power until end of turn. | "a Transient resolves" and "you play a transient" are one moment (row 24) |
| Containment Scribe | When you play a Transient, scry 1 (look at the top card of your library; you may scrap it). | Whenever you play a transient, scry 1. | reminder text moved to `reminder_text` |
| Logic Lance | When this attaches, scry 1. | Whenever this is attached to a chassis, scry 1. | "attaches" made exact: to a chassis, played onto one or attached from solo |
| Memory Blade | When host attacks, you may scrap the top card of your library; if it was a Transient, draw a card. | Whenever its host attacks, you may put the top card of your library into your scrap heap. If it is a transient, draw a card. | two sentences; wording |
| Recursion Hook | When this is destroyed, return a Transient from your scrap heap to your hand. | When this is destroyed, return a transient card from your scrap heap to your hand. | "card": it is a card in the heap |
| Subroutine Driver | Reclaim 1 (when this is destroyed, gain 1 scrap). | Reclaim 1. | reminder text moved to `reminder_text` |
| Heuristic Lance | When you play a Transient, this gets +1 power until end of turn. | Whenever you play a transient, this gets +1 power until end of turn. | "whenever" |
| Decoder Spike | When you play your first Transient each turn, draw a card. | Whenever you play your first transient each turn, draw a card. | "whenever" |
| Cipher Rotor | Self-Mobile. While unattached, Cipher Rotor is a 4/1 instead of a 1/1. | Self-Mobile. | the 4/1 follows from Self-Mobile's reminder and its +3, which the face shows |
| Containment Lance | When host attacks, the defender cannot ready exhausted add-ons next Boot. | Whenever its host attacks, your opponent's add-ons don't ready at their next Boot. | plain words |
| Containment Lattice | Armor 2 (exhaust to absorb up to 2 damage to host). | Armor 2. | reminder text moved to `reminder_text` |
| Heuristic Layer | When you play a Transient, draw a card. (Once per turn.) | Once each turn, when you play a transient, draw a card. | "(Once per turn.)" folded into the trigger |
| Logic Buffer | Armor 3. | Armor 3. | same |
| Subroutine Dampener | When a Transient you control resolves, host gets +1 integrity until end of turn. | Whenever you play a transient, its host gets +1 integrity until end of turn. | one moment (row 24) |
| Recursive Tape | When this is destroyed, draw 2 cards. | When this is destroyed, draw 2 cards. | same |
| Soft-Cycle Ridge | Armor 2. When this absorbs damage, draw a card. | Armor 2. Whenever this prevents damage, draw a card. | "absorbs" said as armor's own word, "prevents" |
| Cooldown Harness | At the start of your Boot phase, ready an additional exhausted add-on you control. | At the start of your Boot, ready an exhausted add-on of yours. | "additional" dropped: Boot readies every add-on except under a lock |
| Patient Frame | While host has 4+ damage marked, it has +2 power. | While its host has 4 or more damage, its host has +2 power. | "4+ damage marked" in words |
| Memory Buffer | Pay 2 Compute, exhaust this: return a Transient from your scrap heap to your hand. | Pay 2 compute, exhaust this: return a target transient card from your scrap heap to your hand. | a target |
| Heuristic Loop | Draw 2 cards. If 3+ Transients are in your scrap heap, draw 1 more. | Draw 2 cards. If 3 or more transients are in your scrap heap, draw 3 cards instead. | "1 more" said as the total: one number per sentence, so the verb floor checks each (proof 3 d) |
| Reroute Power | Target chassis deals damage equal to its attached-weapon-count to a chassis or Core. | A target chassis of yours deals damage equal to the number of weapons attached to it to a target chassis or Core. | two targets, the first yours; "attached-weapon-count" in words |
| Garbage Collector | Return a Transient from your scrap heap to your hand. | Return a target transient card from your scrap heap to your hand. | a target |
| Diagnostic Sweep | Scry 3 (look at top 3, scrap any, rest on top in any order). | Scry 3. | reminder text moved to `reminder_text` |
| Subroutine Cascade | Draw 3 cards; the next Transient you play this turn costs 2 less Compute (min 0). | Draw 3 cards. The next transient you play this turn costs 2 less (min 0). | two sentences |
| Patch | Target chassis you control regains all damage marked (heal full). | Remove all damage from a target chassis of yours. | said as what happens |
| Scrap Salvo | Pay 3 scrap: deal 3 damage to a chassis or Core. | As you play this, pay 3 scrap. Deal 3 damage to a target chassis or Core. | the scrap is part of the play (row 32); a target |
| Recursive Observatory | Reticulate (at end of turn, if you played no Transients this turn, draw a card). | Reticulate. | reminder text moved to `reminder_text` |
| Compute Trickle | At the start of your Boot phase, gain 1 Compute (above your cap, this turn only). | At the start of your Boot, gain 1 compute. | the parenthesis dropped: no gain is capped, and compute resets at Boot |

Reminders from `reminder_text`:
- Reticulate: "At the end of your turn, if you played no transients this turn, draw a card."
- Self-Mobile: "While this is solo, it is a 1/1 plus its own bonuses."
- Scry 1: "To scry 1, look at the top card of your library. You may put it into your scrap heap."
- Scry 3: "To scry 3, look at the top 3 cards of your library. Put any of them into your scrap heap and the rest back on top in any order."
- Reclaim and Armor read as CLK-3's do.

Numbers: `PYTHONPATH=. python3 $S/numbers_check.py` compares cost, power, integrity, slots, bonuses, slot cost, Core integrity, armor and Reclaim N with `CLAN_CARDS` and prints `34 cards checked against CLAN_CARDS, 0 differ`. Reclaim N is read from the old text, because the old Long-Memory Husk has no keyword entry (see "Old-engine faults").

### 9. Structure

`test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` and `test_no_two_ported_cards_share_a_name` pass over the three data modules, `ethos.py` among them (proof 1; `$S/proof7_9.out`: `9 passed`).

### 10. The suite's own checks

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_mtg_keywords_apply_once.py tests/test_eventtype_references.py
14 passed in 43.51s
$ scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 clankers
501 passed, 44 skipped, 2 xfailed in 110.37s (0:01:50)
==> Frontend unchanged — skipping vitest and the build.
ci_quick: clankers passed.            (exit 0; it stayed in the clankers domain, no escalation)
$ python3 -c "import src.server.main"
exit 0
$ ruff check --select F --output-format concise <the 8 changed or added Python files>
All checks passed!
```

### 11. Nothing else moved

Step 0's command, `python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py`, on this Mac (`$S/step0_tests.{base,head}.out`):

```
base (360f486bf): 516 passed, 44 skipped, 2 xfailed in 123.67s
head (b149c7223): 674 passed, 44 skipped, 2 xfailed in 246.40s
base outcome lines not the same at head: 0
```

The 158 more passes are the new tests. `tests/test_clankers_core*.py` are collected twice, because both `test_clan*` and `test_clankers*` match them, as at the base. `test_client_state_matches_recording[clankers]` passes at both (no recording changes), and so do the other nine modes on this Mac. `tests/test_build_yard.py` reads nothing this unit changed (`grep -c clank tests/test_build_yard.py` is 0), so it was not run.

One CLK-3 id was renamed and then restored. The first head added a second `(resolves, draw)` row to `RENDERED`, so pytest renamed CLK-3's `test_an_effect_renders_as_its_rules_text[resolves-draw]` to `[resolves-draw0]`. Commit `b149c7223` suffixes rows that have a check with `-if`. All 71 of CLK-3's ids in `tests/test_clankers_core.py` are collected under their base names: `comm -23` of the base and head id lists is empty.

CLK-3 test bodies changed:
- the census count (48 to 82);
- `every_card_deck` (it now takes the cards of `common` and `forge` only);
- the 400-game fuzz's fire check (it keeps to the cards of `common` and `forge`, which play in its decks);
- the hash-seed replay (it moved into a helper that takes the deck);
- the global-random test (it plays an ETHOS game too);
- `invariant_faults` and `play_random`, which gained checks and a parameter;
- the `RENDERED` ids expression.

### 12. suite_diff

The run's own commands at `b149c7223807837524be8a47be56f8a8f484d7d4` (`$S/after.head`), on the wave's Linux suite box:

```
$ SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> $S after
253 failed, 15713 passed, 216 skipped, 162 xfailed, 50 warnings in 986.06s (0:16:26)
     (base: 253 failed, 15612 passed, 216 skipped, 162 xfailed)
$ python3 <scratch>/hd/base4/suite_diff.py base.xml $S/after.xml --deleted --direct base_direct.txt $S/after_direct.txt
NEW      tests.test_clankers_core::test_ethos_fuzz_600_random_games_hold_the_invariants_every_effect_fires_and_the_draw_cards_draw: passed
... (101 NEW lines, every one "passed")
16243 base ids, 16344 after, 101 differences
```

All 101 differences are new ids of this unit, and every one passes. By file: `test_clankers_core` 31 (25 new `RENDERED` rows, 2 keyword rows, the two ETHOS fuzz tests, the ETHOS replay and the ETHOS clone test), `test_clankers_core_ethos` 26, `test_clankers_cards_ethos_chassis` 11, `_parts` 21 and `_play` 12. The suite runs `slow` tests, so the 600-game ETHOS fuzz ran and passed. No base id changed outcome, so no rerun for flakiness was needed. The 17 direct-run files exit as at the base: `diff base_direct.txt after_direct.txt` prints nothing. suite_diff exits 1 because it counts new ids as differences. The full list is `$S/suite_diff.txt`. No test was deleted.

The box cannot show a change in `tests/server/test_client_state_snapshots.py` (four modes fail there at the base) or in `tests/test_build_yard.py` (skipped there). The snapshot test was run on this Mac at the base and at the head (proof 11), and all ten modes pass at both. `test_build_yard.py` reads nothing this unit changed.

## Rules and cards built otherwise than written, and why

- **Rule 23, where a choice can be asked.** Only an effect resolving asks. With its target already part of the action (Garbage Collector, Memory Buffer), the verb acts without asking. Waiting with a choice, nothing is checked unless a Core is at 0: then the full state check runs and the game ends at once (row 36). A Transient stopped mid-play goes to its owner's scrap heap when the game ends that way.
- **Rule 24, the Core too.** The play-a-transient moment also runs its controller's Core, as the phase moments do. No Core has such a trigger today.
- **Rule 26, Self-Mobile exhausted.** A solo Self-Mobile part is a 1/1 plus its bonuses, ready or exhausted: row 12's "an exhausted add-on gives nothing" is about what it gives a host. A Cipher Rotor that attacked (exhausted) still deals 4.
- **Rule 27, once each turn.** The count is taken when the effect triggers, not when it resolves, and it also resets when the object leaves the floor (its id stays the same in every zone).
- **Rule 33, scry's event.** A scry writes its effect event whenever it looked at a card, even when it keeps them all in order. The look is its effect, and CLK-B1's view must hide the cards. The event names the scrapped cards and gives only a count of the kept ones.
- **Rule 35, CLK-3's verbs.** Subroutine Dampener solo uses CLK-3's `integrity` verb, which writes its event before it acts. So a solo Dampener counts as fired though it does nothing (row 35 leaves CLK-3's verbs as they are).
- **Heuristic Loop's words.** "If 3 or more transients are in your scrap heap, draw 3 cards instead." keeps "cards", unlike the brief's example "draw 3 instead". The verb floor then checks the 3 of the second sentence as well as the 2 of the first, each in its own test.
- **Heuristic Lance's words** are "this gets +1 power until end of turn", like Subroutine Core's. Its power is what it gives its host (row 29). The text is rendered per effect, so it cannot say "gives" only for a part.
- **Scrap Salvo's play label** shows both costs: "Play Scrap Salvo (2 + 3 scrap)". A play's scrap is paid with its compute and written as a `pay_scrap` event after the `play` event. No CLK-3 event kind gained a field.
- **A transient's targets** go only to its effects that take targets. Subroutine Cascade's discount and Heuristic Loop's draw never see a target. `legal_actions` builds a Transient's targets from its first effect that has targets. Every FORGE transient has one effect, so this changes nothing for FORGE.
- **Action targets in the scrap heap are one per object**, as CLK-3's Salvager-7 offers them (Garbage Collector, Memory Buffer). Only the options of a choice merge by name (row 23). Merging targets too would change FORGE's offered actions (proof 4).
- Everything else in rows 23 to 36 and in "The cards" is built as written. That includes Reroute Power's first target (a chassis of yours), Patch's target (any chassis of yours), and Scrap Salvo in `ethos.py` with archetype `neutral`.

## Old-engine faults met that the brief does not name

- **A chassis carries no keywords on the old engine.** `make_chassis` sets `clankers_keywords = []` (`src/engine/clankers.py:1287`), so Long-Memory Husk is "Reclaim 2" in its text and code but has no Reclaim keyword. The server's card registry sends that empty list (`src/server/services/game_registry.py:257`). Command: `PYTHONPATH=. python3 -c "from src.cards.clankers.CLAN import CLAN_CARDS as C; print(C['Long-Memory Husk'].clankers_keywords, C['Long-Memory Husk'].text)"` prints `[] Reclaim 2 (when this is destroyed, gain 2 scrap).` (`$S/old_faults.out`). The core gives it `Keyword(RECLAIM, 2)` (`chassis::test_long_memory_husk_reclaims_2_when_destroyed`). CLK-7 deletes the old engine.

## Breaks for others

- **CLK-5 (MIRTH)**: Self-Mobile exists (`Keyword(SELF_MOBILE)`, verb `own_bonuses`). A solo Self-Mobile add-on keeps its own bonuses when exhausted (rule 26 above). If a MIRTH card wants otherwise, CLK-5 decides. MIRTH's two "Affection.exe" still need distinct names (CLK-3).
- **CLK-6 (BULWARK)**: Containment Lattice, Logic Buffer and Soft-Cycle Ridge use CLK-3's automatic armor, so CLK-6's decision on armor's "may" applies to them. Soft-Cycle Ridge's draw rides on the `absorbs` moment. Scrap Salvo is already ported (`ethos.py`, archetype `neutral`); porting it again fails `test_no_two_ported_cards_share_a_name`. The `scrap_cost` verb is there for BULWARK's other scrap-cost plays.
- **CLK-B1 (the port)**: map `Pending(seat, "choice")` to the port's `choice`, and the `choose` actions field for field. `to_json` (its `facts`) now holds `waiting`, `choice`, `once`, and per seat `add_ons_locked` and `discounts`. `view` must hide a scry's `choice["seen"]` and the choose labels that name them from the other seat. `redeal` must keep on top, in order, the cards a seat put back after a scry. A choice can belong to the seat whose turn it is not.
- **CLK-7 (the server)**: a choice can be asked of the defending seat (Recursion Hook destroyed while blocking), as blocks are. New event kinds: `choice`, `compute`, `pay_scrap`, `locked`. The Ultra prompt's lines on end-of-turn triggers and Reticulate are rows 25 and Reticulate's reminder.
- **CLK-8 (the client)**: draw a choice from the `choose` actions' labels; a scry can offer up to 16 options.
- **CLK-11 (the wiki)**: glossary entries for Reticulate, Self-Mobile and scry are in `reminder_text`. The manual's rows 23 to 36 are in `clankers_core.py`'s module docstring.
- **CLK-12**: SUBROUTINE-α, Subroutine Driver, Cipher Rotor, Subroutine Dampener, Recursive Tape, Soft-Cycle Ridge, Cooldown Harness and Patient Frame are ported and in no deck.

## What the brief asked that I did not do

- The old engine's phase and turn-end triggers (open item 2's last sentence) were not run through a pipeline. The brief marked this optional, and the core's tests and the draw census prove these cards on the core.
- Steps 3 and 4 are one commit, not two (the reason is under "Commits").
