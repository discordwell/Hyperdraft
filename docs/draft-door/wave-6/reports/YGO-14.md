# YGO-14 report: Yu-Gi-Oh! cards a person meets wrong in the served decks

Branch `hd-w6/YGO-14`, cut from `8ea9e5a81` (hd-bots; docs-only over the brief's `910384974`). Every
line below was run in `<worktrees>/hd-w6/YGO-14` with `PYTHONPATH=.`, under `nice -n 10`. Scratch
files are in `<scratch>/hd/w6/YGO-14/` (`notes.md`, the probe, the census, the recordings, the
tables).

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `95f2b7193` | 1 | `YgoActivation`; Armed Dragon LV5 and LV7 and Tribe-Infecting Virus take the picked discard; `_first_monster_in_hand` and `_discard_random_from_hand` deleted; LV7's text names the opponent's monsters |
| `40bc34dfc` | 2 | every `what` in 8 words or fewer; the declarations test (proof 4) |
| `7dc114214` | 3 | Book of Moon, Enemy Controller, Snatch Steal, Call of the Haunted, Sword of Dark Destruction, Interdimensional Matter Transporter |
| `bb4365af4` | 4 | Brain Control returns the monster at the End Phase and needs a free zone; Stamping Destruction needs a Dragon |
| `23b2349ea` | 5 | the live-session test of a person's pick |
| `7e3f24648` | 3 (found in review) | a monster Interdimensional Matter Transporter banished comes back to its owner |
| `908e51a4b` | 1 (test) | the no-pick test split into a guard that holds at the base and a test of `options[0]` |
| `48f03a5fd` | - | `has_monster_room` reads `free_monster_slot` (one rule for a free slot) |
| this report's commit | - | this file only |

## Files changed (base `8ea9e5a81` to `48f03a5fd`, lines added / removed)

| File | + | - |
|---|---|---|
| `src/cards/yugioh/ygo_starter.py` | 317 | 5 |
| `src/cards/yugioh/ygo_classic.py` | 125 | 5 |
| `src/cards/yugioh/ygo_optimized.py` | 198 | 210 |
| `tests/cards/yugioh/ygo_card_rig.py` (new) | 35 | 0 |
| `tests/cards/yugioh/test_ygo14_costs.py` (new) | 175 | 0 |
| `tests/cards/yugioh/test_ygo14_declarations.py` (new) | 60 | 0 |
| `tests/cards/yugioh/test_ygo14_targeted.py` (new) | 380 | 0 |
| `tests/cards/yugioh/test_ygo14_control.py` (new) | 103 | 0 |
| `tests/cards/yugioh/test_ygo14_server.py` (new) | 33 | 0 |
| `docs/draft-door/wave-6/reports/YGO-14.md` (new) | this file | 0 |

## As built

### The activation rule

`YgoActivation` sits in `ygo_starter.py`, with the docstring and field comments of the contract
word for word: `options(state, player_id, card) -> list[list[str]]` and
`refusal(state, player_id, card, targets) -> str | None`, both module functions. Beside it, in the
same file (they belong in `yugioh_helpers.py`, YGO-6's this wave; named under "Breaks"):

- `activation_picks(state, player_id, card, targets)`: the picks a card resolves with (`targets`,
  or `options(...)[0]` when none came), or `None` when its own `refusal` refuses them.
- `hand_options(state, player_id, card, card_type=None)`: one pick per hand card, by name and then
  hand slot.
- `discard_for_cost(state, player_id, card_id)`: `YGO_SEND_TO_GY {card_id, from_zone: hand_<pid>,
  reason: 'cost', player}`.
- `picked_ignition_effect(obj, effect)`: `make_ygo_ignition_effect`'s filter (the monster's
  `YGO_ACTIVATE_MONSTER_EFFECT` by `monster_id`; the legacy MTG `ACTIVATE` is not heard),
  `duration='until_leaves'`, and a handler that calls `effect(obj, state, player_id, picks)` with
  the activation's picks, or does nothing on a refused list.

| Card | `options` | Every reason `refusal` returns |
|---|---|---|
| Armed Dragon LV5, LV7 | `[[id]]` per monster in the hand, by name then slot | "{name} needs a monster in your hand." (no option; 9 words) · "{name} discards a monster from your hand." (a pick that is not one monster of the hand; 9) |
| Tribe-Infecting Virus | `[[id]]` per card in the hand, by name then slot | "Tribe-Infecting Virus needs a card in your hand." (8) · "Tribe-Infecting Virus discards a card from your hand." (8) |
| Enemy Controller | `[[theirs]]` per face-up monster the opponent controls (by name then slot), then `[[yours, theirs]]` per pair (yours: any monster you control) | "Enemy Controller needs a face-up monster your opponent controls." (9) · with 2 picks not an option: "Enemy Controller tributes 1 of yours to take 1 of theirs." (9) · any other refused list: "Enemy Controller targets a face-up monster your opponent controls." (9) |

`refusal` takes an empty `targets` whenever `options` is not empty. The effects:

- **Armed Dragon LV5**: discard the pick; destroy the strongest face-up monster the opponent
  controls whose current ATK (`get_ygo_atk`) is at most the discarded monster's printed ATK; ties
  by name, then slot. **LV7**: every such monster, the opponent's only (its text now says "your
  opponent controls", as its code and the real card do; LV5's text says it too).
- **Tribe-Infecting Virus**: discard the pick; declare the Type the opponent's face-up monsters
  hold most, ties by name (the base took whichever Type a `set` of strings gave first, so with a
  monster of two Types, such as Breaker the Magical Warrior, the string hash chose); destroy every
  face-up monster of that Type, both sides.
- **Enemy Controller** (`resolve`): one pick turns a face-up monster from Attack to Defense
  Position or back (`YGO_POSITION_CHANGE`); two picks tribute the first through
  `YGO_SEND_TO_GY` (reason `tribute`; emitted through `state._pipeline` before the control
  change, so the zone it frees is free) and take control of the second until the End Phase.

### Targets (`YgoTarget`), with words (a word is a token with a letter, PLAN §3.2)

| Card | `what` | Words | `legal` |
|---|---|---|---|
| Book of Moon (new) | a face-up monster on the field | 6 | `_face_up_monster_on_field` |
| Snatch Steal (new) | a face-up monster your opponent controls, with room | 8 | `_opponents_face_up_monster_with_room` |
| Brain Control (changed) | a face-up monster your opponent controls, with room | 8 | `_opponents_face_up_monster_with_room` |
| Call of the Haunted (new) | a monster in your Graveyard, with room | 7 | `own_graveyard_monster_with_room` |
| Sword of Dark Destruction (new) | a face-up DARK monster on the field | 7 | `face_up_dark_monster_on_field` |
| Interdimensional Matter Transporter (new) | a face-up monster you control | 5 | `_own_face_up_monster` |
| Stamping Destruction (changed) | a Spell or Trap; you need a Dragon | 8 | `_spell_or_trap_while_you_control_a_dragon` |
| Monster Reborn (words) | a monster in either Graveyard, with room | 7 (was 10) | unchanged |
| Premature Burial (words) | a monster in your Graveyard, with room | 7 (was 10) | `own_graveyard_monster_with_room` (moved to `ygo_starter.py`, the same rule) |

The rest are unchanged and within 8: Mystical Space Typhoon 7, Nobleman of Crossout 6, Ring of
Destruction 6, Magic Cylinder, Sakuretsu Armor and Dimensional Prison 8, Bottomless Trap Hole 7,
Lava Golem 4. "with room" replaces "with room on your field" everywhere, so that Brain Control's
and Snatch Steal's fit 8; the brief's "a Spell or Trap, while you control a Dragon" reads 9 words.

### Links, control and the End Phase returns, and why a fork keeps them

- **A link lives on the card's own state** (`ObjectState` attributes, pickled with the object):
  an Equip's `equipped_to` (set by the turn manager after `resolve`), Snatch Steal's
  `control_from` (who controlled the monster), Call of the Haunted's `haunted`.
- **A watch in the card's setup** (a REACT interceptor, `duration='forever'`, its closures holding
  only the card's own `GameObject`) acts on the first pipeline event after either side leaves the
  field, and cuts the link at once so it acts once. `equip_link(obj, on_equip_leaves)`: the
  monster left, so the Equip goes to its owner's Graveyard (`YGO_SEND_TO_GY`, reason
  `unequipped`); the Equip left, so `on_equip_leaves` runs (Snatch Steal: `give_back`). Call of
  the Haunted's watch: Call left while its monster is still on the field, so `YGO_DESTROY` of that
  monster; the monster left first, so the link ends.
- **Control** moves the monster into a free slot of the taker's Monster Zone, in its position
  (`put_in_monster_zone`). `give_back(state, monster, taker, to_player)` moves it back to a free
  slot of `to_player`'s zone, or to its owner's Graveyard with none free, and does nothing once
  the taker no longer controls it on the field.
- **An End Phase return** is one interceptor, `uses_remaining=1`, registered by the resolve
  (`at_next_end_phase`): filter `is_end_phase` (`PHASE_CHANGE` with `phase == 'end'`), handler a
  `functools.partial` of a module function over ids only (`_give_back_at_end_phase(monster,
  taker, before)` for Brain Control and Enemy Controller; `_return_from_banishment(monster,
  owner)` for Interdimensional Matter Transporter). Nothing in it holds a game object, so a
  cloudpickle round trip carries it to the copy by value; the watches' closures hold the card's
  object, which the round trip re-binds to the copy's (the core's `closure_census` on a fork made
  between the activations and the End Phase reads `(0, n)`, n > 0; the fork test).
- **Snatch Steal's gift** is its own REACT interceptor: in a Standby Phase whose `player` is the
  equipped monster's owner, while Snatch Steal is on the field and the monster on the field, the
  owner gains 1000 through `emit_lp_change`. The base gave it in every Standby Phase of both
  players (`make_ygo_standby_trigger(..., controllers_only=False)`): 2000 a round, not the 1000
  of the brief's goal ("in each of their Standby Phases") and of the real card.
- **Sword of Dark Destruction's boost** is its own QUERY interceptor: +400 to `QUERY_POWER`, -200
  to `QUERY_TOUGHNESS` of `equipped_to`, only while the Sword is face-up on the field and the
  monster is on the field. `make_ygo_equip_boost` is not used: it boosts while `equipped_to` is
  set, after the Equip leaves too (measured, "Breaks").

### The cards, as built

| Card | What it does now |
|---|---|
| Book of Moon | target to `face_down_def`, `face_down=True`, `turns_set=0`; `YGO_POSITION_CHANGE` |
| Enemy Controller | as above (mode 1 or mode 2, by the number of picks) |
| Snatch Steal | takes control on resolve; stays while equipped; MST on it gives the monster back; the monster leaving sends it to the Graveyard; the owner's Standby gift. Text: "Take control of 1 opponent's face-up monster. Its owner gains 1000 LP each of their Standby Phases." |
| Call of the Haunted | `revive_from_graveyard` (Attack Position); when it leaves the field, its monster is destroyed (`YGO_DESTROY`, reason `effect`) |
| Sword of Dark Destruction | +400 ATK / -200 DEF while equipped; goes to the Graveyard with its monster. Text: "Equip to a DARK monster: it gains 400 ATK and loses 200 DEF." |
| Interdimensional Matter Transporter | banishes the target (`banished_<owner>`, `ZoneType.EXILE`, `YGO_BANISH {until: 'end_phase'}`); at the End Phase it comes back to a free slot of its **owner's** zone in its position, or to the owner's Graveyard |
| Brain Control | 800 LP through `emit_lp_change` (as before); control until the End Phase, then back to the player who controlled it; refused with a full zone before the LP is paid |
| Stamping Destruction | refused without a face-up Dragon of yours; destroys the target and the opponent takes 500 through `emit_lp_change` |

**Stamping's LP event.** Base: `lp` set by hand, then `YGO_LP_CHANGE {player, amount: -500,
source}`. Head: `YGO_LP_CHANGE {player, amount: -500, source, _engine_apply: True}`, the pipeline
applying it. The follow-up `YGO_LP_CHANGED {player, amount, new_lp, source}` is the same at both
(asserted by `test_stamping_destruction_with_a_dragon_destroys_and_burns_500`). A person's log
reads no Yu-Gi-Oh! event (`modes/ygo.py` has no `log_line`; its lines come from the turn
manager's action callback), so nothing a person reads differs.

## Proofs

### 1. Each regression and behavior test fails at the base and passes at the head

`git diff 8ea9e5a81..HEAD -- src/cards/yugioh | git apply -R`; `python3 -m pytest -p no:cacheprovider -v
tests/cards/yugioh`; `git checkout -- src/cards/yugioh`; `git status --short` (clean, "CLEAN"
printed). Base: `37 failed, 8 passed, 1 skipped`. Head: `49 passed` at `908e51a4b`, and the same
49 passed at `48f03a5fd` inside proof 2's run.

| Test (`tests/cards/yugioh/`) | Base | Head |
|---|---|---|
| test_ygo14_control.py::test_brain_control_gives_the_monster_back_at_the_end_phase | failed | passed |
| test_ygo14_control.py::test_brain_control_with_your_monster_zone_full_is_refused_before_its_cost | failed | passed |
| test_ygo14_control.py::test_stamping_destruction_with_a_dragon_destroys_and_burns_500 | passed | passed |
| test_ygo14_control.py::test_stamping_destruction_with_no_dragon_is_refused | failed | passed |
| test_ygo14_costs.py::test_a_pick_the_cost_cannot_take_is_refused_and_does_nothing[lv5] | failed | passed |
| test_ygo14_costs.py::test_a_pick_the_cost_cannot_take_is_refused_and_does_nothing[lv7] | failed | passed |
| test_ygo14_costs.py::test_a_pick_the_cost_cannot_take_is_refused_and_does_nothing[virus] | failed | passed |
| test_ygo14_costs.py::test_an_empty_hand_has_no_options_and_says_why[lv5] | failed | passed |
| test_ygo14_costs.py::test_an_empty_hand_has_no_options_and_says_why[lv7] | failed | passed |
| test_ygo14_costs.py::test_an_empty_hand_has_no_options_and_says_why[virus] | failed | passed |
| test_ygo14_costs.py::test_an_unpaid_cost_discards_and_destroys_nothing[lv5] | passed | passed |
| test_ygo14_costs.py::test_an_unpaid_cost_discards_and_destroys_nothing[lv7] | passed | passed |
| test_ygo14_costs.py::test_an_unpaid_cost_discards_and_destroys_nothing[virus] | passed | passed |
| test_ygo14_costs.py::test_armed_dragon_lv5_discards_the_picked_monster | failed | passed |
| test_ygo14_costs.py::test_armed_dragon_lv7_destroys_every_opposing_monster_the_picked_discard_reaches | failed | passed |
| test_ygo14_costs.py::test_tribe_infecting_virus_discards_the_picked_card | failed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_card_pays_when_it_is_also_first_by_name[lv5] | passed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_card_pays_when_it_is_also_first_by_name[lv7] | passed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_card_pays_when_it_is_also_first_by_name[virus] | passed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_option_pays[lv5] | failed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_option_pays[lv7] | failed | passed |
| test_ygo14_costs.py::test_with_no_pick_the_first_option_pays[virus] | failed | passed |
| test_ygo14_declarations.py::test_a_card_with_an_activation_rule_declares_no_target | failed | passed |
| test_ygo14_declarations.py::test_every_option_names_cards_of_this_game_and_is_taken[Armed Dragon LV5] | not collected | passed |
| test_ygo14_declarations.py::test_every_option_names_cards_of_this_game_and_is_taken[Armed Dragon LV7] | not collected | passed |
| test_ygo14_declarations.py::test_every_option_names_cards_of_this_game_and_is_taken[Enemy Controller] | not collected | passed |
| test_ygo14_declarations.py::test_every_option_names_cards_of_this_game_and_is_taken[NOTSET] | skipped | not collected |
| test_ygo14_declarations.py::test_every_option_names_cards_of_this_game_and_is_taken[Tribe-Infecting Virus] | not collected | passed |
| test_ygo14_declarations.py::test_every_served_target_reads_in_eight_words_or_fewer | failed | passed |
| test_ygo14_declarations.py::test_only_lava_golem_declares_targets_on_a_monster | passed | passed |
| test_ygo14_server.py::test_a_persons_tribe_infecting_virus_discards_the_card_they_pick | failed | passed |
| test_ygo14_targeted.py::test_a_fork_between_the_activations_and_the_end_phase_points_only_at_itself | failed | passed |
| test_ygo14_targeted.py::test_a_monster_banished_by_its_taker_comes_back_to_its_owner | failed | passed |
| test_ygo14_targeted.py::test_a_pickled_game_keeps_each_card_and_its_pending_returns | failed | passed |
| test_ygo14_targeted.py::test_book_of_moon_at_a_face_down_monster_is_refused | failed | passed |
| test_ygo14_targeted.py::test_book_of_moon_turns_its_target_face_down_in_defense | failed | passed |
| test_ygo14_targeted.py::test_call_of_the_haunted_revives_and_its_monster_is_destroyed_when_it_leaves | failed | passed |
| test_ygo14_targeted.py::test_call_of_the_haunted_with_an_empty_graveyard_is_refused | failed | passed |
| test_ygo14_targeted.py::test_enemy_controller_says_why_a_pick_is_refused | failed | passed |
| test_ygo14_targeted.py::test_enemy_controller_with_one_target_changes_its_battle_position | failed | passed |
| test_ygo14_targeted.py::test_enemy_controller_with_two_targets_tributes_yours_and_takes_theirs_until_the_end_phase | failed | passed |
| test_ygo14_targeted.py::test_interdimensional_matter_transporter_banishes_until_the_end_phase | failed | passed |
| test_ygo14_targeted.py::test_interdimensional_matter_transporter_with_no_room_at_the_end_phase_sends_it_to_the_graveyard | failed | passed |
| test_ygo14_targeted.py::test_snatch_steal_at_a_monster_with_no_room_is_refused | failed | passed |
| test_ygo14_targeted.py::test_snatch_steal_gives_its_owner_1000_lp_in_each_of_their_standby_phases | failed | passed |
| test_ygo14_targeted.py::test_snatch_steal_goes_to_the_graveyard_when_its_monster_leaves_the_field | failed | passed |
| test_ygo14_targeted.py::test_snatch_steal_takes_control_while_it_stays_on_the_field | failed | passed |
| test_ygo14_targeted.py::test_sword_of_dark_destruction_at_a_monster_that_is_not_dark_is_refused | failed | passed |
| test_ygo14_targeted.py::test_sword_of_dark_destruction_gives_a_dark_monster_400_atk_and_takes_200_def | failed | passed |
| test_ygo14_targeted.py::test_sword_of_dark_destruction_goes_to_the_graveyard_when_its_monster_leaves | failed | passed |

Guards that pass at both, as the brief allows: Stamping with a Dragon (the brief's guard); the
unpaid cost ×3 (the effect already did nothing on an empty hand at the base; the engine's
acceptance is YGO-7's); the no-pick payment when the first card of the hand is also first by name
×3 (all three: LV5, LV7 and the Virus, as the legacy bot meets them); only Lava Golem declares a
monster target (the contract, true at the base). At the base no card has `ygo_activation`, so the
parametrized options test collects one empty-set item, skipped, instead of its four.

### 2. The Yu-Gi-Oh! tests

`python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py
tests/test_beyond_kamigawa*.py tests/ai/yugioh [tests/cards/yugioh]`

- Base (step 0.1, without `tests/cards/yugioh`): `466 passed, 1 xfailed in 105.03s`.
- Head (`48f03a5fd`): `3 failed, 512 passed, 1 xfailed in 129.49s` (466 + 49 new = 515 = 512 + 3).

The three changed, each in `tests/test_yugioh_server_path.py` (not this unit's file; not edited):

| Test | Cause | New expectation |
|---|---|---|
| `test_a_person_activates_a_face_up_monsters_effect` | it sends no pick and asserts the first card of the hand is discarded; with no pick the card pays `options[0]`, the first by name (step 1) | the discarded card is `TRIBE_INFECTING_VIRUS.ygo_activation.options(g.state, human, virus)[0][0]`, or the test sends its pick in `targets=[[...]]` |
| `test_monster_reborn_with_no_target_is_refused` | Monster Reborn's `what` (step 2) | `(False, "Choose a target for Monster Reborn: a monster in either Graveyard, with room.")` |
| `test_brain_control_with_no_target_is_refused_before_its_cost` | Brain Control's `what` (step 4) | `"Choose a target for Brain Control: a face-up monster your opponent controls, with room."` |

### 3. Imports and pickling

`python3 -c "import src.server.main"` exit 0; `python3 -c "import src.cards.yugioh,
src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter"` exit 0.
`test_a_pickled_game_keeps_each_card_and_its_pending_returns` (cloudpickle `dumps` then `loads`
of a game holding Snatch Steal and Sword equipped, Call of the Haunted's monster, Armed Dragon LV5
and LV7 and the Virus on the field, and three pending End Phase returns: Enemy Controller's, Brain
Control's, Interdimensional Matter Transporter's): the copy's Sword still adds 400, the copy's End
Phase returns all three in the copy and none in the original, and the copy's Virus discards its
player's pick. `test_a_fork_between_the_activations_and_the_end_phase_points_only_at_itself`:
`closure_census(copy, original)` gives 0 to the original. Both pass (proof 1).

### 4. The contract

`tests/cards/yugioh/test_ygo14_declarations.py`: a served card with `ygo_activation` (Armed Dragon
LV5, LV7, Enemy Controller, Tribe-Infecting Virus) declares no `YgoTarget`; each `options` list
names objects of the game and passes its `refusal`; only Lava Golem declares a target on a
monster. Passes (proof 1).

### 5. Nothing deleted has a caller

`git grep -n -w -e _first_monster_in_hand -e _discard_random_from_hand <rev> -- src tests scripts`

- Base (`8ea9e5a81`), exactly the lines removed:
  `ygo_optimized.py:100` (def `_discard_random_from_hand`), `:471` (Tribe-Infecting Virus's
  call), `:1591` (def `_first_monster_in_hand`), `:1608`, `:1650` (the two Armed Dragon calls).
- Head: nothing (exit 1). The wider grep (`.claude .codex scripts prompts src frontend/src tests
  ARCHITECTURE.md README.md`) prints nothing at the head either.

### 6. The bot runs

The census (`<scratch>/hd/w6/YGO-14/tools/bot_census.py`, not committed): every ordered pairing
of the eight `YGO_DECKS`, game `i` seeded `random.seed(seed)` and `state.rng_seed = seed`, seed
`1000 + 64k + i`, both seats `YugiohAIAdapter("hard")` with their deck's strategy behind
`SeatAdapters`, to the end or 60 turns. Taken = an `_execute_action` that returned events.

- 64 games, base: `64 games ...; games that reached 60 turns: 0; longest 30 turns`, valve stalls
  none. Head: `... 0; longest 30 turns`, valve stalls main1 22, main2 19.
- 256 games, base: `256 games ...; games that reached 60 turns: 0; longest 35 turns`, valve
  stalls 12 / 12. Head: `... 0; longest 35 turns`, valve stalls 156 / 146. Every game ends.

| Card (256 games) | Base taken / refused | Head taken / refused | What the taken ones did at the head |
|---|---|---|---|
| Book of Moon | 68 / 0 (nothing happened) | 67 / 0 | 67 monsters turned face-down |
| Snatch Steal | 19 / 0 (aimed at the bot's own monster: no control change; by the base's code, read and not counted, its gift then gave the bot itself 1000 LP in every Standby Phase) | 0 / 2550 | - |
| Sword of Dark Destruction | 47 / 0 (nothing happened) | 39 / 2238 | 39 monsters +400 ATK |
| Stamping Destruction | 28 / 0 (destroyed and burned with or without a Dragon) | 24 / 632 | 24 S/T destroyed, 24 × 500 damage (one destroyed Sword took 400 ATK off its monster) |
| Armed Dragon LV5, LV7, Tribe-Infecting Virus, Brain Control, Enemy Controller, Call of the Haunted, Interdimensional Matter Transporter | 0 / 0 each | 0 / 0 each | - |

Refusals at the head, all three the legacy bot's picks, named for YGO-11: Snatch Steal 2550
("Snatch Steal targets a face-up monster your opponent controls, with room.": its Equip branch,
`_pick_spell_activation`, aims every Equip at the bot's own best monster); Sword of Dark
Destruction 2238 (the same branch, at a monster that is not DARK); Stamping Destruction 632
("... you need a Dragon.": its branch never checks for a Dragon). Each refusal is asked again
until the 20-ask valve ends the phase: stalls rose from 24 to 302 in 256 games. Swords of
Revealing Light 239 and Messenger of Peace 238 are as at the base.

AI-dead at level 3 (the effect works, the bot never takes it; each proved by its behavior test):
Armed Dragon LV5 and LV7 and Tribe-Infecting Virus (`_has_ignition_effect` reads text markers
none of their texts holds; 0 at both), Brain Control and Enemy Controller (no branch and no
generic term picks them; 0 at both), Call of the Haunted and Interdimensional Matter Transporter
(`_pick_trap_activation` aims only at opposing monsters, which neither declaration takes; 0),
Snatch Steal (0 taken, 2550 refused). For YGO-10 and YGO-11.

### 7. Lint

`ruff check --no-cache --select F --output-format concise`, base / head: `ygo_starter.py` 0/0,
`ygo_classic.py` 0/0, `ygo_optimized.py` 0/0; each new file under `tests/cards/yugioh/` 0.

### 8. The recording

Recorded after each step (`python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/...`)
and compared, every snapshot and path. The base recording equals the committed fixture (`True`).

| Step | Differences from the step before |
|---|---|
| 1 (`95f2b7193`) | 0 |
| 2 (`40bc34dfc`) | 0 |
| 3 (`7dc114214`) | 11 paths, snapshots 4 and 5 (decision point 2, both viewers): the scripted person's Book of Moon, which did nothing at the base, turns the bot's Celtic Guardian face-down in Defense. To the person (snapshot 4) the card reads "Set Card" with no stats (`name`, `atk`, `def_val`, `level`, `attribute`, `text`, `ygo_monster_type`, `face_down`, `ygo_position`); to the bot (snapshot 5) `face_down` true and `ygo_position` `face_down_def`. Every later snapshot is the same. |
| 4 (`bb4365af4`) and the head (`48f03a5fd`) | 0 |

`tests/server/test_client_state_snapshots.py` here, at `908e51a4b` (the recording at `48f03a5fd`
equals it): `1 failed, 14 passed`; the failure is `test_client_state_matches_recording[yugioh]`,
on purpose. No recording is committed.

### 9. suite_diff

49 new ids, all passed; 4 changed on purpose (the recording and the three of proof 2); 1 changed
by the box run and not by this unit (`test_auto_repair`); the direct files as at the base. The
whole account is under "suite_diff" at the end of this report.

## Step 0's probe, base and head

`_execute_action` on `tests/test_yugioh_battle.py`'s `_game`/`_place` (`<scratch>/.../tools/probe.py`):

| Probe | Base | Head |
|---|---|---|
| Book of Moon at B's face-up Luster | `YGO_ACTIVATE_SPELL`, Luster `face_up_atk` | `YGO_POSITION_CHANGE`, Luster `face_down_def`, face-down |
| Enemy Controller, one target | nothing happens, spell to GY | Luster `face_up_def` |
| Enemy Controller, two targets (A's Ox, B's Luster) | nothing happens | Ox to A's GY (tribute), Luster in A's zone under A |
| Snatch Steal at B's Luster | equipped, Luster stays B's | Luster in A's zone under A, equipped |
| then B's MST at Snatch Steal | Snatch Steal to GY, Luster B's | Snatch Steal to GY, Luster back in B's zone under B |
| Call of the Haunted (set earlier) at A's GY Luster | turns face-up, Luster stays in the GY | `YGO_SPECIAL_SUMMON`, Luster in A's zone, `face_up_atk` |
| Sword of Dark Destruction at A's Dark Blade | ATK 1800, DEF 1500 | ATK 2200, DEF 1300 |
| Interdimensional Matter Transporter at A's Battle Ox; End Phase | nothing happens | `YGO_BANISH`, Ox banished; after the End Phase in A's zone, `face_up_atk` |
| Brain Control at B's Luster; A's turn run to its end; B's turn | A 7200, Luster A's; still A's after both turns | A 7200, Luster A's; after A's End Phase B's; still B's after B's turn |
| Brain Control with A's Monster Zone full | accepted, A 7200, Luster in no zone (controller B) | refused "Brain Control targets a face-up monster your opponent controls, with room.", A 8000, Luster in B's zone |
| Stamping Destruction, no Dragon | target destroyed, B 7500 | refused "Stamping Destruction targets a Spell or Trap; you need a Dragon.", target stays, B 8000 |
| Armed Dragon LV5, `targets=[Ox]`, hand Celtic (1400) then Ox (1700); B: Feral Imp 1300, Mystical Elf 800 | Celtic discarded, Feral Imp destroyed | Ox discarded, Feral Imp destroyed |
| Armed Dragon LV5, empty hand | accepted, nothing destroyed, `ignition_used_turn` 3 | the same (YGO-7) |
| Armed Dragon LV7, as LV5 | Celtic discarded, both destroyed | Ox discarded, both destroyed |
| Armed Dragon LV7, empty hand | accepted, nothing, mark spent | the same (YGO-7) |
| Tribe-Infecting Virus, empty hand | accepted, nothing, mark spent | the same (YGO-7) |
| Tribe-Infecting Virus, hand Dark Hole / Battle Ox / Mystical Elf, `targets=[Elf]` | Dark Hole discarded, B's Luster destroyed | Mystical Elf discarded, B's Luster destroyed |

Step 0.2's census of the eight `YGO_DECKS` (unchanged; `decks.py` is not this unit's): Book of
Moon goat_control ×2, yugi ×2; Enemy Controller monarch_control ×2, kaiba ×2; Snatch Steal
goat_control ×1; Call of the Haunted goat_control, monarch_control, dragon_beatdown, warrior,
spellcaster ×1 each; Sword of Dark Destruction warrior ×2, spellcaster ×1; Interdimensional
Matter Transporter kaiba ×1; Brain Control monarch_control ×1; Stamping Destruction
dragon_beatdown ×2; Armed Dragon LV5 dragon_beatdown ×2; LV7 dragon_beatdown ×1;
Tribe-Infecting Virus goat_control ×1.

## Tests added, deleted, rewritten, changed in outcome

- Added: the 49 tests of `tests/cards/yugioh/` (proof 1), and the rig `ygo_card_rig.py` (it
  re-exports `_game`, `_ids`, `_place` from `tests/test_yugioh_battle.py`).
- Deleted, rewritten: none.
- Changed in outcome: the three `tests/test_yugioh_server_path.py` tests of proof 2, each with
  its new expectation; `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`
  passed to failed, on purpose (proof 8).

## What the brief asked that I did not do, or did otherwise, and why

- **Interdimensional Matter Transporter returns the monster to its owner**, not "its
  controller's Monster Zone": a banished card returns to its owner's field, and with the
  controller a monster Brain Control took and the Transporter banished stayed taken for good
  (`test_a_monster_banished_by_its_taker_comes_back_to_its_owner`). They differ only for a
  monster you control and do not own.
- **Snatch Steal's gift fires only in its owner's Standby Phases**; the base fired in every
  Standby Phase. The brief's goal says "in each of their Standby Phases"; its table says the gift
  "stays", which I read as kept, not as kept firing twice a round.
- **Stamping Destruction's `what`** reads "a Spell or Trap; you need a Dragon" (8 words): the
  brief's suggestion is 9. Its 500 damage still goes to the opponent whoever controlled the
  destroyed card (the base's choice; the real card burns that card's controller), for YGO-9.
- **Call of the Haunted** does what its text prints; the real card's other half ("when that
  monster is destroyed, destroy this card") is not printed here and not built: a Call whose
  monster left stays face-up, holding a zone. For YGO-9.
- **Armed Dragon** compares the opposing monsters' current ATK (`get_ygo_atk`), as the text reads;
  the base compared printed ATK.
- **Tribe-Infecting Virus**: the declared Type's ties go by name (the base: by `set` order, string
  hash, for a monster with two Types).
- **The once-per-turn mark and the engine's acceptance of an unpaid cost** stay as they are:
  `yugioh_turn.py` is YGO-7's.
- **suite_diff** was made by a copy of the run's script that sets the run's sparse list in this
  unit's own box worktree, since the exact command collects no test on the box now: see
  "suite_diff".

## Breaks for other units

- YGO-7: at this head the engine still accepts a monster effect whose cost cannot be paid and
  spends its once-per-turn mark (`_do_activate_monster_effect`), until it calls
  `card_def.ygo_activation.refusal`; likewise it spends a Spell (Enemy Controller) whose picks its
  `refusal` refuses, which then resolves to nothing. The template "Choose a target for {card}:
  {what}." is still the base's.
- YGO-9: Tribe-Infecting Virus's declared Type and Armed Dragon LV5's destroyed monster stay the
  card's pick (a person's own Type is a second choice with no request field); Stamping
  Destruction burns the opponent, not the destroyed card's controller; Call of the Haunted is not
  destroyed when its monster is.
- YGO-6: helpers written in the card files that belong in `yugioh_helpers.py`: `YgoActivation`'s
  `activation_picks`, `hand_options`, `discard_for_cost`, `picked_ignition_effect`, and
  `free_monster_slot`, `zone_key_of`, `leave_zone`, `put_in_monster_zone`, `controls_on_field`,
  `give_back`, `is_end_phase`, `at_next_end_phase`, `take_control_until_end_phase`,
  `equip_link` (all in `ygo_starter.py`). `make_ygo_equip_boost` keeps boosting after its Equip
  leaves the field (it reads only `equipped_to`; measured: a +1000 probe Equip destroyed by
  Mystical Space Typhoon, ATK 2800 before and after); no served card uses it now, the Beyond
  Kamigawa equips do. The server can send `options` with names for the four cards with
  `ygo_activation`.
- YGO-11 (and YGO-10): the legacy bot's Equip branch aims Snatch Steal (2550 refusals in 256
  games) and Sword of Dark Destruction (2238) at its own best monster, and Stamping Destruction
  (632) with no Dragon; 20-ask valve stalls rose from 24 to 302. AI-dead: Armed Dragon LV5 and
  LV7, Tribe-Infecting Virus, Brain Control, Enemy Controller, Call of the Haunted,
  Interdimensional Matter Transporter, Snatch Steal.
- The wave's integration: re-record `yugioh` on the merged head; this unit's difference is step 3's
  Book of Moon (11 paths, snapshots 4 and 5); apply the three new expectations of proof 2.
- The coordinator (the suite box): see "suite_diff".

## suite_diff

**How it was made.** The command the run names (`remote_suite.sh <worktree> <scratch>/hd/w6/YGO-14
after`) came back in 20 s with `pytest exit 2`: the box's shared worktree `hd/wt/after` holds a
YARD-only sparse checkout (`yard`, `docs/yard`, `art-runs`; no `tests/`), so pytest found no
`tests` ("No files were found in testpaths") and stopped on 10 collection errors under `art-runs/`,
`docs/yard/` and `yard/`; all 17 direct files read "missing". The same script with a label of this
unit's own (`YGO-14-after`) failed the same way: the box's repository hands a new worktree the same
sparse list. CORE-5 met both (its notes, 2026-12-16 02:11-02:13Z). So the files were made by a copy
of `remote_suite.sh` (`<scratch>/hd/w6/YGO-14/tools/remote_suite_ygo14.sh`, the same as CORE-5's
`remote_suite_core5b.sh`): the same run, in the box worktree of label `YGO-14-after`, after
`git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts
codex-pokemon-strategy .claude` there (the run's own sparse list), at `48f03a5fd`; its three files
were copied to `after.xml`, `after.pytest.log`, `after_direct.txt`, and `after.head` reads
`48f03a5fdcaba54acc2a0d7a218b38ab6fef3ae9`. Then
`python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/YGO-14/after.xml
--direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/YGO-14/after_direct.txt` (no test deleted).

- pytest's last line: base `249 failed, 19894 passed, 223 skipped, 156 xfailed`; head `254 failed,
  19938 passed, 223 skipped, 156 xfailed` (19894 + 49 new - 5 changed = 19938; 249 + 5 = 254).
- `20522 base ids, 20571 after, 54 differences`: 49 `NEW ... passed` (every test of
  `tests/cards/yugioh/`), and 5 `CHANGED`:

| Id | Box | Here, base ×2 / head ×2 | Cause |
|---|---|---|---|
| `tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]` | passed -> failure | passed, passed / failed, failed | on purpose: step 3's Book of Moon (proof 8) |
| `tests.test_yugioh_server_path::test_a_person_activates_a_face_up_monsters_effect` | passed -> failure | passed, passed / failed, failed | on purpose: no pick pays `options[0]` (proof 2) |
| `tests.test_yugioh_server_path::test_monster_reborn_with_no_target_is_refused` | passed -> failure | passed, passed / failed, failed | on purpose: the 8-word `what` (proof 2) |
| `tests.test_yugioh_server_path::test_brain_control_with_no_target_is_refused_before_its_cost` | passed -> failure | passed, passed / failed, failed | on purpose: Brain Control's `what` (proof 2) |
| `tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists` | passed -> failure (0.018 s, against 0.905 s at the base: its `python3 -m pytest` subprocess exits non-zero at once) | passed, passed / passed, passed | the box run, not this unit: `src/server/auto_repair.py` reads nothing of Yu-Gi-Oh!, it passes at this head here, and CORE-5's box run met the same id the same way. Not counted. |

- The direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` empty).
- Reruns here (`<worktrees>/hd-bots` at `8ea9e5a81`, read-only, for the base; this worktree at
  `48f03a5fd` for the head): base `5 passed` twice; head `4 failed, 1 passed` twice (the four
  above failing, `test_auto_repair` passing). Nothing is flaky.

**For the coordinator.** Left on the box by this unit: worktree `hd/wt/YGO-14-after`, branch
`hd-suite/YGO-14-after`, out folder `hd/out/YGO-14-after`. The first, exact command also checked
out `48f03a5fd` in the shared `hd/wt/after` and emptied `hd/out/after` at about 06:54Z: a unit
running the label `after` at that moment had its run disturbed. Every unit runs that label, so
two at once share one worktree and one out folder.
