# YGO-7 report: Yu-Gi-Oh!'s rules path

Unit YGO-7, wave 6, a late unit. Branch `hd-w6/YGO-7`, cut from `hd-w6-all` at
`b536b3938bb97a92b379ffd7048b9f14e968a22c` (every early unit of the wave merged, CORE-4 and YGO-14 among them).
Brief: `docs/draft-door/wave-6/YGO-7.md`. Every step was built. Scratch files named below are under
`<scratch>/hd/w6/YGO-7/`. The Mac was restarted at about 06:59Z on 2026-12-17, during step 4; the scratch folder
survived, the cut-off step-3 suite run was not trusted and the whole set was run again at step 4. A second restart
at about 09:02Z cut the base reruns of suite_diff's changed ids while the source was reversed in this worktree; the
source was restored with `git checkout` and the reruns made again.

## What a caller and a player see now

- `legal_actions(game, seat)` lists exactly what the engine takes, with the targets the cards' declarations
  name and one activation per option of a card's activation rule. Over 200 seeded positions the list at the cut
  offered 161 moves the engine refuses and left out 368 it takes; at the head, 0 and 0 (step 0's tables, below).
- An activation whose cost cannot be paid (an Armed Dragon LV5 with no monster in the hand, a Tribe-Infecting
  Virus with an empty hand) is refused with the card's reason, nothing moves and its once-per-turn mark stays
  unset, and it is not listed.
- A refusal reads shorter: Monster Reborn with no target reads "Pick a monster in either Graveyard, with room."
  (9 words; 16 at the cut).
- `start`, `decision`, `legal_actions`, `apply` and `state_facts` drive a whole game one decision at a time,
  synchronously; `run_turn` drives the same steps for the server and the legacy bot and returns where it did.
- One seed deals one game: the deal and the coin flip draw from `state.rng_seed`'s RNG. A seeded match deals
  differently from before.
- A player: the same moves on the board, shorter refusals, a different deal for a seeded match. The legacy bot's
  games are unchanged from the deal on (64 seeded games, step 4.5).

## Commits, in order

| Commit | Step |
|---|---|
| `80a1fddb4` | 1: the deal and the coin flip draw from the game's RNG |
| `ba6bb856d` | 2: the activation rule read before anything moves; the reason template; one check of a declaration |
| `8e2e05fc1` | 3: the legal list built from the engine's checks; the puzzle loader follows it |
| `8b43d1021` | 4: `start`, `decision`, `apply`, `state_facts`; `run_turn` drives the steps |
| `5edd9ed99` | 5: the fork, replay and cost tests |
| `bae62a908` | 5: the property test's universe tries an activation that names no target with no target and one |
| (this report) | report |

## Files changed (`git diff --numstat b536b3938..bae62a908`)

| File | + | - |
|---|---:|---:|
| `src/engine/yugioh_legal_actions.py` | 488 | 411 |
| `src/engine/yugioh_turn.py` | 439 | 316 |
| `tests/test_yugioh_legal_actions.py` (new) | 586 | 0 |
| `tests/test_yugioh_legal_apply.py` (new) | 141 | 0 |
| `tests/ai/yugioh/deal.py` (new) | 51 | 0 |
| `tests/ai/yugioh/test_fork.py` (new) | 209 | 0 |
| `tests/ai/yugioh/test_replay.py` (new) | 97 | 0 |
| `tests/ai/yugioh/puzzle_setup.py` | 25 | 45 |
| `tests/ai/yugioh/puzzles.yaml` | 2 | 2 |
| `tests/ai/yugioh/test_puzzles.py` | 3 | 1 |

## As built

### The shape (`src/engine/yugioh_legal_actions.py`, imports only `src.engine`)

- `YgoDecision(seat, kind, phase)`, frozen. `kind` is `main` (Main Phase 1 or 2), `battle` (the Battle Step) or
  `discard` (the End Phase, the active seat over the hand limit). `phase` is the `YGOPhase` value.
- `YgoAction(kind, seat, card=None, tributes=(), targets=(), target=None, label="")`, frozen and hashable.
  `kind` is one of `normal_summon`, `set_monster`, `flip_summon`, `change_position`, `activate_spell`,
  `activate_trap`, `activate_monster_effect`, `set_spell_trap`, `declare_attack` (`card` the attacker, `target`
  the monster or `None` for a direct attack), `end_phase`, `end_turn`, `discard`. `id` is the JSON of
  `[kind, seat, card, tributes, targets, target]`, so one move in one position has one id; `label` is not
  compared and holds at most 6 words ("Summon Blue-Eyes White Dragon over Luster", "Activate Monster Reborn on
  Luster Dragon", "To the Battle Phase"). `engine_action()` is the dict `_execute_action` takes.
- `start(game)`: a dealt game (`setup_game` done) to its first decision; refuses a game whose first turn began.
- `decision(game)`: the decision open now, or `None` when the game is over, before the first turn and between
  two of `run_turn`'s turns. Pure.
- `legal_actions(game, seat)`: `[]` when the seat owes nothing. Pure.
- `apply(game, action) -> (ok, reason, events)`: a move `legal_actions` does not hold (compared by its fields) is
  refused with the engine's own check of it and nothing changes; a held move is taken and every automatic step
  runs to the next decision, through the End Phase into the next turn's Main Phase 1. It never awaits.
- `state_facts(game)`: `players` (LP, the Normal Summon flag, lost), `turn` (number, game turns, active and first
  seat, phase, the Normal Summon and Battle Phase flags, `turn_over`), `cards` (each card in its zone, zones by
  key with seats for player ids: its id, its position lock from `position_changes`, its attacks declared, and every
  field of its state that differs from a fresh `ObjectState`: `face_down`, `ygo_position`, `turns_set`,
  `ignition_used_turn`, `equipped_to`, YGO-14's links). `state_digest` renumbers the ids.
- `legal_yugioh_actions` returns the packet dicts (`id` `a000`..., `type` `YGO_<KIND>`, `payload` the engine's
  dict, `label`, `tags`) built from `legal_actions`; `YGO_ENTER_BATTLE` is gone. Tags come from the move and the
  board (Main Phase 1's `end_phase` is `attack` only when a monster can attack), never from rules text.
  `visible_yugioh_packet` and `validate_yugioh_action` are as they were, the packet's zones sorted by name then
  place (never by id).

### Where progress lives, and how `run_turn` keeps its boundary

Between two decisions everything is on `ygo_turn_state`: `phase` (`end_turn` sets the End Phase at once, so
`_end_turn_requested` is gone), `battle_phase_entered`, a new `turn_over` (true from `TURN_END` until the next
turn begins) and the hand (a discard is owed while the End Phase finds it over the limit). No coroutine holds a
turn's progress.

`yugioh_turn.py` cuts the turn into steps: `_begin_turn` (counters, `TURN_START`, the Draw Phase but on game turn
1, a deck-out stopping there, Standby, Main Phase 1), `_move_on` (`end_phase`: Main 1 to the Battle Phase, or to
Main 2 on game turn 1 or when a bot declines the Battle Phase; the Battle Phase through its End Step to Main 2;
Main 2 to the End Phase), `_end_turn_now`, `_enter_battle` (Battle Start Step, then the Battle Step),
`_battle_action` (a declaration through the combat manager; an attack that ends the game emits the Battle End
Step), `_discard`, `_finish_turn` (`TURN_END`, `_advance_turn`, `turn_over`), and `_advance(stop_at_turn_end)`.
`apply` calls `_advance(stop_at_turn_end=False)`; `run_turn` calls `_begin_turn`, answers each decision
(`_main_decision`, `_battle_decision`, `_end_decision`) and calls `_advance(stop_at_turn_end=True)`, so it returns
after `TURN_END` and `_advance_turn`, before the next `TURN_START`, as before. A person's seat: `run_turn` awaits
`human_action_handler` for a `main` or `battle` decision and stores `human_action_result` before asking again;
the discard is the one `discard` PendingChoice through `human_choice_handler` (`_ask_discards`, unchanged).
`_run_main_phase` and the old battle loop are gone; `_run_battle_phase(player_id)` stays as a thin runner of the
Battle Phase's decisions because `tests/test_yugioh.py::test_ai_battle_phase_logging` calls it.

### The legacy answer

| Decision | Call | Applied as |
|---|---|---|
| main | `get_main_phase_action(pid, state, yts)` | `end_phase`, `end_turn` or `None` move on; after Main 1's `end_phase`, `should_enter_battle` False skips the Battle Phase with no Battle Phase events (called only then, as before, so the adapter's 20-ask counter resets as before); any other dict goes to `_execute_action`, and a refused one changes nothing and the seat is asked again |
| battle | `get_battle_action(pid, state, yts)` | a declaration the engine refuses ends the bot's Battle Phase |
| discard | none | newest first (`_run_end_phase(pid)`) |

Step 4.5: `<scratch>/.../tools/legacy_logs.py 64` (every ordered pairing of the eight decks, game `i` seeded
`1000 + i` in the global `random` and `state.rng_seed`, both seats the legacy hard bot behind `SeatAdapters`,
`PYTHONHASHSEED=0`) prints each game's turns, events, `run_turn`'s returned events and the sha256 of its event
log renumbered: `diff legacy.step3.txt legacy.step4.txt` is empty, 64 of 64 games equal.

### How each move is listed, and the check it shares with the engine

| Move | Listed when this returns `None` (the `_do_*` method calls the same) |
|---|---|
| `normal_summon`, `set_monster` | `_place_refusal(seat, card, tributes, face_down)`: `_summon_refusal` and `_tribute_refusal`, or `_procedure_refusal` for a monster summoned by its own procedure (Lava Golem: one per pair its declaration takes); one per tribute set of the right size, in slot order |
| `flip_summon` | `_flip_refusal` |
| `change_position` | `_position_refusal` |
| `activate_monster_effect` | `_effect_refusal`: face-up and controlled, once a turn, one of its own interceptors hears the activation event (the text markers of `_monster_has_ignition_effect` are gone), and the activation rule's `refusal`; one per `options` entry when it has a rule |
| `activate_spell` (hand or set) | `_spell_refusal`, then `_activation_refusal` |
| `activate_trap` (set) | `_trap_refusal`, then `_activation_refusal` |
| `set_spell_trap` | `_set_refusal` |
| `declare_attack` | the combat manager's `declaration_refusal`, every (attacker, monster) and direct attack |
| `end_phase`, `end_turn` | always, in a `main` or `battle` decision |
| `discard` | each card in the hand, newest first |

An activation's target lists are the activation rule's `options` when the card has one; else every list its
`YgoTarget`s take (each declaration's legal objects, never the card itself, `count` at a time, in place order);
else one list, empty. Ties go by a card's place (its seat, the choosing seat first, its zone, its slot or
position), never by an object id. Deleted with proof 5's grep: `_tribute_ids`, `_monster_has_ignition_effect`,
`_ignition_actions`, `_spell_actions`, `_trap_actions`, `_can_normal_place`, `_tributes_needed`, and helpers only
they called.

### The activation rule's reading

`_spell_refusal`, `_trap_refusal` and `_effect_refusal` end with the rule: `getattr(card_def, "ygo_activation",
None)`; when there is one, its `refusal(state, seat, card, targets)` is the answer and `_target_refusal` is not
called. Each runs after the zone and turn checks and before the card moves, turns face-up, resolves or sets
`ignition_used_turn`. The list lists one activation per `options` entry and none when `options` is empty (an
empty `targets` is still taken by the engine and pays with `options[0]`, YGO-14's contract; the list names the
pick). Tested on stub rules and on YGO-14's real Armed Dragon LV5 and Tribe-Infecting Virus.

### Every reason the template gives

Counted by `tests/test_yugioh_legal_actions.py::test_every_reason_a_person_reads_is_at_most_10_words`, an AST walk
of both rules files with an 8-word `what` and a 4-word card name (103 of the 106 served names have at most 4
words; La Jinn the Mystical Genie and Witch of the Black Forest have 5, which every reason still fits in 10;
Black Luster Soldier - Envoy of the Beginning has 7, see "did otherwise"):

| Reason | Words |
|---|---:|
| Pick {what}. (no target) | 1 + what, at most 9 |
| {card} can't target that. (an illegal target, a wrong count) | name + 3 |
| Tribute {what}. (Lava Golem's procedure refused) | 1 + what ("Tribute 2 monsters your opponent controls.", 5) |
| {name} is not your face-up monster. | name + 5 |
| `apply`'s own: The game is over. / Nothing to decide now. / Not your turn. / Discard a card from your hand. / Discard down to 6 cards first. / You discard only at the End Phase. / Pick what {name} takes. / {name} takes no target. | 4 / 4 / 3 / 6 / 5 / 7 / name + 3 / name + 3 |

Every other reason is YGO-5's, unchanged, 3 to 10 words. The longest at the head is 10 ("A Quick-Play Spell set
this turn can't be activated yet."). With YGO-14's real `what`s the longest template reason is 9.

## Proofs

Every command ran from the worktree's root with `PYTHONPATH=.` under `nice -n 10` on this Mac, one at a time,
unless it says the box.

### 1. Each regression test fails at the cut and passes at the head

`git diff b536b3938..HEAD -- src/engine/yugioh_legal_actions.py src/engine/yugioh_turn.py | git apply -R`, then
`python3 -m pytest -p no:cacheprovider -q -rA tests/test_yugioh_legal_actions.py tests/test_yugioh_legal_apply.py
tests/ai/yugioh/test_replay.py tests/ai/yugioh/test_fork.py tests/ai/yugioh/test_puzzles.py`, then
`git checkout -- <those paths>`; `git status --short` printed nothing (`proof1.cut.txt`). Cut: `57 failed, 113
passed, 1 xfailed, 4 errors in 52.31s`. Head (`proof1.head.txt`): `174 passed, 1 xfailed in 188.27s`.

| Test | Cut | Head |
|---|---|---|
| test_yugioh_legal_actions::test_a_monster_effect_whose_rule_has_no_option_is_refused_and_keeps_its_mark | failed | passed |
| ::test_a_monster_effect_with_a_pick_its_rule_refuses_is_refused | failed | passed |
| ::test_a_monster_effect_with_a_legal_pick_is_taken_and_the_pick_reaches_the_event | passed (guard) | passed |
| ::test_a_spell_whose_rule_has_no_option_is_refused_before_it_leaves_the_hand | failed | passed |
| ::test_an_unpayable_tribe_infecting_virus_is_refused_with_its_reason | failed | passed |
| ::test_an_unpayable_armed_dragon_lv5_is_refused_with_its_reason | failed | passed |
| ::test_monster_reborn_with_no_target_asks_for_one_in_nine_words | failed | passed |
| ::test_every_reason_a_person_reads_is_at_most_10_words | failed | passed |
| ::test_lava_golem_is_listed_only_with_two_of_the_opponents_monsters | failed | passed |
| ::test_a_set_spells_activation_is_listed | failed | passed |
| ::test_premature_burial_is_listed_as_a_revive_of_each_monster_in_its_owners_graveyard | failed | passed |
| ::test_a_face_up_continuous_trap_is_not_listed | failed | passed |
| ::test_an_untargeted_mirror_force_and_solemn_judgment_are_listed | failed | passed |
| ::test_magic_cylinder_with_no_attacker_is_refused_and_not_listed | failed | passed |
| ::test_no_listed_action_enters_a_battle_phase_the_engine_has_no_move_for | failed | passed |
| ::test_a_monster_effect_whose_rule_has_no_option_is_not_listed | failed | passed |
| ::test_an_unpayable_cost_is_not_listed_and_a_payable_one_is_listed_once_per_pick[tribe-infecting-virus], [armed-dragon-lv5] | failed | passed |
| ::test_the_list_holds_exactly_what_the_engine_takes[20], [200] | failed (no `legal_actions`) | passed |
| ::test_one_position_lists_one_order_and_one_set_of_tributes_in_every_interpreter | failed | passed |
| test_yugioh_legal_apply (all 25: 20 seeded games, the phase moves, a refused move, the discard, the digests, a person's seat) | failed (no model) | passed |
| test_replay::test_one_seed_deals_one_game_whatever_the_global_random_holds | failed | passed |
| test_replay::test_the_same_seed_gives_the_same_game_twice_in_one_process | failed (no model) | passed |
| test_replay::test_a_random_legal_game_replays_under_two_hash_seeds | failed (no model) | passed |
| test_replay::test_a_legacy_game_replays_under_two_hash_seeds | passed (guard) | passed |
| test_fork (all 7) | 4 errors and 3 failures: no model, cannot run at the cut | passed |

`tests/ai/yugioh/test_puzzles.py` at the cut with this unit's loader fails 6 (the loader follows the new list);
with the cut's own loader it passed 117 and xfailed 1 (step 0.1), as at the head: no position's answer changed.

The tie order (`step0_3.*`): at the cut, `PYTHONHASHSEED` 1 and 2 on one position listed different orders and
tributes (3 Luster Dragons: `['#100', '#102']` against `['#102', '#100']`; 5 Luster Dragons: `['#56', '#54']`
against `['#57', '#56']`); at the head the 34 listed moves are the same in both, tributes `['#53', '#54']`.

### 2. The Yu-Gi-Oh! tests

Step 0.1's command (`tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh
tests/server`): cut `9 failed, 628 passed, 1 xfailed` (`step0_1.base.txt`; the nine the wave's integration
left for the closing). Head (`step0_1.head.txt`): `15 failed, 679 passed, 1 xfailed in 69.69s` (638 + 57 new = 695): the nine of the cut less `test_a_person_activates_a_face_up_monsters_effect` (now passing), plus seven template texts, all fifteen named below or the cut's (the five recordings, the server-picks merge fault).

Changed in outcome, in files this unit does not own (not edited), with the new expectation:

| Test | Cause | New expectation |
|---|---|---|
| `tests/test_yugioh_server_path.py::test_monster_reborn_with_no_target_is_refused` | the template | `(False, "Pick a monster in either Graveyard, with room.")` |
| `::test_magic_cylinder_at_its_owners_own_monster_is_refused` | the template | `([], "Magic Cylinder can't target that.")` |
| `::test_ring_of_destruction_at_a_face_down_monster_is_refused` | the template | `([], "Ring of Destruction can't target that.")` |
| `::test_sakuretsu_armor_at_its_owners_own_monster_is_refused` | the template | `([], "Sakuretsu Armor can't target that.")` |
| `::test_bottomless_trap_hole_at_a_1400_atk_monster_is_refused` | the template | `([], "Bottomless Trap Hole can't target that.")` |
| `::test_brain_control_with_no_target_is_refused_before_its_cost` | the template | `([], "Pick a face-up monster your opponent controls, with room.")` |
| `::test_nobleman_of_crossout_with_no_target_is_refused` | the template | `([], "Pick a face-down monster on the field.")` |
| `::test_lava_golem_with_its_owners_own_monsters_is_refused` | the procedure's template | `(False, "Tribute 2 monsters your opponent controls.")` |
| `::test_each_refused_move_names_its_reason_and_does_nothing[a face-down monster's effect]` | the effect reason, 10 words to 8 | `"Tribe-Infecting Virus is not your face-up monster."` |
| `::test_a_person_activates_a_face_up_monsters_effect` | failed at the cut (YGO-14's no-pick payment); passes from step 1 on | its YGO-14 expectation still holds (the card paid is `options(...)[0][0]`): with the new deal the person's hand is `Feral Imp, Kuriboh, Marshmallon, Swords of Revealing Light, Feral Imp, Feral Imp`, whose first card is also first by name (traced, `tools/trace_effect_test.py`) |
| `tests/cards/yugioh/test_ygo14_control.py::test_brain_control_with_your_monster_zone_full_is_refused_before_its_cost` | the template | `([], "Brain Control can't target that.")` |
| `::test_stamping_destruction_with_no_dragon_is_refused` | the template | `([], "Stamping Destruction can't target that.")` (with no Dragon the client offers no target, and the person's no-target request reads "Pick a Spell or Trap; you need a Dragon.") |
| `tests/cards/yugioh/test_ygo14_targeted.py::test_book_of_moon_at_a_face_down_monster_is_refused` | the template | `([], "Book of Moon can't target that.")` |
| `::test_snatch_steal_at_a_monster_with_no_room_is_refused` | the template | `([], "Snatch Steal can't target that.")` |
| `::test_call_of_the_haunted_with_an_empty_graveyard_is_refused` | the template | `([], "Pick a monster in your Graveyard, with room.")` |
| `::test_sword_of_dark_destruction_at_a_monster_that_is_not_dark_is_refused` | the template | `([], "Sword of Dark Destruction can't target that.")` |

Rewritten in a file this unit owns: `tests/ai/yugioh/test_puzzles.py::test_an_unlisted_action_is_refused` (it
applied `enter_battle` to a position where it is no longer listed as such; it now applies a Flip Summon of a
monster in the hand). No deal-dependent test changed besides the one above and the recording.

### 3. Imports and callers

`python3 -c "import src.server.main"` exits 0. `python3 -m pytest -q -p no:cacheprovider tests/test_yugioh_codex_playtest.py tests/test_ygo_ignition.py tests/test_yugioh_battle.py` → `46 passed in 1.05s` (`proof3.txt`).

### 4. The bar for a port

`tests/ai/yugioh/test_fork.py` and `test_replay.py` pass (proof 1). The costs are below.

### 5. Nothing deleted has a caller

`git grep -n -w -e _tribute_ids -e _monster_has_ignition_effect -e _accepted_on_fork -e YGO_ENTER_BATTLE -e
enter_battle <rev> -- src tests` (`proof5.txt`):

- At the cut, exactly the lines this unit removes plus the ones it keeps: `yugioh_legal_actions.py:150`, `:174`,
  `:285`, `:339`, `:459`; `puzzle_setup.py:58` (kept), `:415` (kept), `:421`, `:444`, `:546`;
  `test_puzzles.py:299`, `:307` (kept), `:358`.
- At the head, nothing in `src`; kept: `puzzle_setup.py:26`, `:53`, `:55`, `:412`, `:420` (the normalized
  `enter_battle` kind, which is Main Phase 1's `end_phase`), `test_puzzles.py:299`, `:307` (positions that apply
  it), `tests/test_yugioh_legal_actions.py:314` (the regression test that no listed move has the type).
- Not this unit's: `scripts/play/yugioh_codex_match.py:334` and `:370` read `YGO_ENTER_BATTLE`, now dead branches
  (YGO-11).

### 6. Lint

`ruff check --no-cache --select F --output-format concise` (`proof6.txt`): `yugioh_legal_actions.py` 1 at the cut
(F841 `trigger_only`), 0 at the head; `yugioh_turn.py`, `puzzle_setup.py`, `test_puzzles.py` 0 and 0; each new
file 0.

### 7. The recording

See "Recording differences". `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`
fails at the cut already (the integration left its re-record for the closing) and at the head; no recording is
committed.

### 8. suite_diff

Made on the suite box at `bae62a908` (the last code commit; the report's commits change only this file) by the
run's `remote_suite.sh` with `SUITE_TOOLS=<scratch>/hd/base6b` and the label `YGO-7-after` (see "did otherwise");
its files were copied to `<scratch>/hd/w6/YGO-7/after.xml`, `after.pytest.log`, `after_direct.txt`, and `after.head`
reads `bae62a90846f91e5ebe5d88e70fd2f55cb8f08c2`. Then `python3 <scratch>/hd/base6b/suite_diff.py
<scratch>/hd/base6b/base.xml <scratch>/hd/w6/YGO-7/after.xml --deleted --direct <scratch>/hd/base6b/base_direct.txt
<scratch>/hd/w6/YGO-7/after_direct.txt` (no test deleted) → `20846 base ids, 20903 after, 71 differences`, exit 1
(`suite_diff.txt`).

- pytest's last line: base (`base6b`, at the cut) `350 failed, 20118 passed, 223 skipped, 155 xfailed`; head `362
  failed, 20163 passed, 223 skipped, 155 xfailed in 2766.66s` (20118 + 57 new - 13 + 1 = 20163; 350 + 13 - 1 = 362).
- 57 `NEW ... passed`: every test this unit added (proof 1's table).
- 13 `CHANGED passed -> failure`: proof 2's template texts (the seven in `tests/test_yugioh_server_path.py`, the six
  in `tests/cards/yugioh/`), each with its new expectation there.
- 1 `CHANGED failure -> passed`: `tests.test_yugioh_server_path::test_a_person_activates_a_face_up_monsters_effect`
  (the deal, proof 2).
- The direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` empty).
- Reruns of the 14 changed ids on this Mac (`tools/run_ids.py`; `rerun.cut.txt`, `rerun.head.txt`): at the cut
  (the source reversed in this worktree) `1 failed, 13 passed` twice, the failure the effect test; at the head
  `13 failed, 1 passed` twice, the pass the effect test. Nothing is flaky.
- `test_client_state_matches_recording[yugioh]` fails at the base and at the head, so it is no difference here;
  its content changed on purpose ("Recording differences").
- On the box the 200-position property test took 13.7 s, the slowest new test; no new test is near five minutes.

## Step 0's tables, at the cut and at the head

### Refused and missing offers (`tools/census.py 200`)

Positions: every 5th bot decision of the 64 seeded legacy games (every ordered pairing of the eight `YGO_DECKS`,
game `i` seeded `1000 + i`, both seats `YugiohAIAdapter("hard")` behind `SeatAdapters`), 1,005 found, 200 evenly
spaced checked: 162 `main`, 38 `battle`. Each listed move applied to a fork; a bounded universe tried (every card
the seat holds or controls, each kind, no target, each card on the field or in a Graveyard, each pair for a count
of 2 or an activation rule, each tribute set up to 2).

Cut (`step0_2.base.txt`): 1,088 listed, 11,677 tried, 2,395 taken.

| Listed, the engine refuses | Offers | The engine's reason |
|---|---:|---|
| `YGO_ENTER_BATTLE` | 63 | the engine has no such move |
| Sword of Dark Destruction | 33 | Sword of Dark Destruction targets a face-up DARK monster on the field. |
| Snatch Steal | 17 | Snatch Steal targets a face-up monster your opponent controls, with room. |
| Magic Cylinder | 16 | Choose a target for Magic Cylinder: a face-up Attack Position monster your opponent controls. |
| Call of the Haunted | 13 | Call of the Haunted targets a monster in your Graveyard, with room. |
| Stamping Destruction | 6 | Stamping Destruction targets a Spell or Trap; you need a Dragon. |
| Brain Control | 4 | Choose a target for Brain Control: ... |
| Premature Burial | 2 | Premature Burial targets a monster in your Graveyard, with room. |
| Sakuretsu Armor | 2 | Sakuretsu Armor targets a face-up Attack Position monster your opponent controls. |
| Bottomless Trap Hole, Interdimensional Matter Transporter, Ring of Destruction | 1 each | (their target reasons) |
| Lava Golem (Normal Summon, Set) | 1, 1 | Lava Golem is summoned by tributing 2 monsters your opponent controls. |
| **total** | **161** | |

| The engine takes, not listed | Count |
|---|---:|
| Enemy Controller, 1 pick / 2 picks | 162 / 28 |
| Call of the Haunted, 1 target | 55 |
| Mystical Space Typhoon, 1 target (another legal target than the list's 3) | 27 |
| Magic Cylinder, 1 target | 20 |
| Mirror Force, Solemn Judgment, Gravity Bind, Negate Attack, Torrential Tribute, no target | 11, 5, 9, 4, 2 |
| Snatch Steal, Premature Burial, Sword of Dark Destruction, Nobleman of Crossout, Brain Control, Interdimensional Matter Transporter, Book of Moon, Monster Reborn, Stamping Destruction, 1 target | 9, 7, 4, 3, 2, 2, 1, 1, 1 |
| Breaker the Magical Warrior's effect | 3 |
| Blue-Eyes White Dragon, Lava Golem, Armed Dragon LV5, Zaborg: another tribute set (Normal Summon and Set) | 4, 2, 2, 2 |
| a direct attack by a 0-ATK monster (Effect Veiler, Relinquished) | 1, 1 |
| **total** | **368** |

Head (`step0_2.head.txt`, at `bae62a908`): the same 1,005 positions and 200 checked; 1,258 listed, 11,677 tried, 2,220 taken; **0 refused offers, 0 missing**. The census's third table, activations of a card that declares no target taken with stray targets (Dark Hole 316, Gravity Bind 160 and others; 1,338 at the cut, 1,352 at the head), is the engine's rule for such a card (`YgoTarget`'s contract: it takes any `targets`), and each is the same move as its activation with no target, which the list holds.

### Order (`tools/probe_order.py`)

At the cut the two interpreters' lists differ (proof 1); at the head they are the same.

### The deal (`tools/probe_deal.py`, `state.rng_seed = 7`, the global `random` seeded 1 then 2)

Cut: two different deals (`same deal: False`; seat A's hands `Book of Moon, Tribe-Infecting Virus, ...` against
`Raigeki, Breaker the Magical Warrior, ...`). Head: one deal (`same deal: True`; seat A `Mystic Tomato, Magic
Cylinder, Dekoichi the Battlechanted Locomotive, Premature Burial, Graceful Charity` both times, first seat 0).

## The costs

This Mac, through `tests/time_bounds.py`, at load 20 (`proof1.head.txt`; an earlier run at load 26-30 in
`step5.fork.txt` read the same within 0.5 ms). These are converted readings on a loaded Mac, not readings on the
reference machine; no bound is near.

| Turn | Fork CPU here | Deep copy CPU here | Fork per deep copy | Fork on the reference machine |
|---:|---:|---:|---:|---:|
| 4 | 1.86 ms | 4.88 ms | 0.42 | 1.77 ms |
| 8 | 2.04 ms | 5.24 ms | 0.39 | 1.82 ms |
| 12 | 2.12 ms | 5.70 ms | 0.39 | 2.14 ms |

`assert_fork_is_cheap` at turn 8 passes with no waiver.

Over 20 random-legal games (seeds 100-119, the `i`-th ordered pairing for seed `i`), each game one `Meter` part,
each call's CPU converted by its game's reading:

| | p50 | p95 |
|---|---:|---:|
| `apply`, reference CPU | 0.079 ms | 0.154 ms |
| `apply`, wall here | 0.097 ms | 0.187 ms |
| `legal_actions`, reference CPU | 0.040 ms | 0.086 ms |
| `legal_actions`, wall here | 0.050 ms | 0.106 ms |

A whole random-legal game at p50: 164.5 decisions, 41 turns, 23.3 ms of reference CPU, 30.6 ms of wall time here.
Load average at the reading: 20.6, 19.6, 20.4.

## Tests added, deleted, rewritten, changed in outcome

- Added: `tests/test_yugioh_legal_actions.py` (21 ids), `tests/test_yugioh_legal_apply.py` (25),
  `tests/ai/yugioh/test_replay.py` (4), `tests/ai/yugioh/test_fork.py` (7); `tests/ai/yugioh/deal.py` (helpers).
  The 200-position property test carries no `slow` mark (§4.2: over five minutes on the suite box); its 20-position
  twin runs beside it. On the suite box it took 13.7 s.
- Deleted: none.
- Rewritten: `tests/ai/yugioh/test_puzzles.py::test_an_unlisted_action_is_refused` (proof 2).
- Changed in outcome: proof 2's table, and the recording test (failed at the cut and at the head).
- The four positions: `yugioh-traps-at-a-face-down-monster` keeps Mirror Force's `avoid`, now listed by the
  engine's list (the comment naming YGO-7 goes); `yugioh-solemn-judgment-with-nothing-to-negate` keeps its
  `avoid`, now listed; `yugioh-sakuretsu-armor-on-own-turn` stays `guarded` (YGO-5's test); `yugioh-magic-cylinder-on-own-turn`
  gets `guarded: tests/test_yugioh_legal_actions.py::test_magic_cylinder_with_no_attacker_is_refused_and_not_listed`.
  The loader's added untargeted traps (`_accepted_on_fork`, `_listed`'s addition, the docstring paragraph) are
  gone; Main Phase 1's `end_phase` normalizes to `enter_battle` (not on game turn 1). `test_puzzles.py`: 117 passed,
  1 xfailed at the cut and at the head; no position's answer changed.

## Recording differences

Recorded after each step (`python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/hd/w6/YGO-7/yugioh.<step>.json`)
and compared, every snapshot and path. The cut's recording is not the committed fixture: it differs from it in
191 paths, YGO-6's slots and `mode_state` and YGO-14's Book of Moon, whose re-record the integration left to the
closing.

| Step | Difference from the step before | Cause |
|---|---|---|
| 1 (`80a1fddb4`) | the whole game: 36 snapshots to 20; the person's opening hand `Mystical Space Typhoon, Book of Moon, Magic Cylinder, Dark Hole, Swords of Revealing Light, Gamma The Magnet Warrior` becomes `Gamma The Magnet Warrior, Swords of Revealing Light, Mirror Force, Monster Reborn, Marshmallon, Beta The Magnet Warrior`; the bot wins on turn 5 instead of 9 | the deal from the state's RNG |
| 2 (`ba6bb856d`) | none | |
| 3 (`8e2e05fc1`) | 688 paths, 20 snapshots to 86, from snapshot 10 on: the scripted person's Main Phase 1 move is now `YGO_END_PHASE` ("Human moved to the Battle Phase.", where it read "Human ended their turn."), since the list now holds Main Phase 1's `end_phase` and the recorder's `_YGO_REQUEST` sends it; the person's Monster Reborn goes with a target; the game runs to turn 13 and the bot still wins (the person at 0 LP, the bot at 6200) | the list |
| 4 (`8b43d1021`), 5 | none (`yugioh.step3.json` and `yugioh.step4.json` equal) | |

## What this brief asked that I did not do, or did otherwise

- **suite_diff's label.** The run's command names the box label `after`, which every unit shares (its box worktree
  and out folder; YGO-14's and YGO-6's reports met it). The same script ran with the label `YGO-7-after`, and its
  three files were copied to `after.xml`, `after.pytest.log` and `after_direct.txt`.
- **Proof 1's fork tests** cannot run at the cut (no model), as the brief foresaw; they are listed as such.
- **The illegal-target template** names the card and not `what` ("{card} can't target that."), as the brief
  suggested; a person with no legal target is sent "Pick {what}." instead, since the client offers no pick.
- **A reason that names Black Luster Soldier - Envoy of the Beginning** (7 words, goat_control) runs over 10 words
  in seven of the name-bearing reasons, six of them YGO-5's: "... was summoned this turn." and "Tribute 2 monsters
  to summon ..." 11, "... already changed position this turn.", "... has no effect to activate.", "... is not your
  face-up monster." and "...'s effect was used this turn." 12 (the AST walk with that name). Every other served
  name fits. Not changed here: the fix is a shorter shown name for that one card (the card files, YGO-14's this
  wave; or YGO-12's faces), or reasons that drop the name, which reads worse for every other card.
- **Inari Ascendant Foxguard** (Beyond Kamigawa) is in no served deck, so the census does not meet it; the list
  checks it by the same rule as every card.

## Breaks for other units

- YGO-11: `scripts/play/yugioh_codex_match.py:334` and `:370` read `YGO_ENTER_BATTLE`, now never listed; its
  `YGO_END_PHASE` branch (`:337-339`) sets Main Phase 2 directly, so a Codex match no longer reaches a Battle Phase
  (the list moves there with `end_phase`); its `begin_turn_if_needed` and `end_turn` copy the turn's steps and can
  call `start` and `apply` instead. Also `_has_ignition_effect` in the legacy adapter still reads text markers.
- YGO-8, YGO-9: a trap that answers an attack (Mirror Force, Solemn Judgment, Magic Cylinder, Sakuretsu Armor,
  Dimensional Prison, Bottomless Trap Hole) is activatable on its own turn wherever a target is legal, and Mirror
  Force and Solemn Judgment with none (the engine takes them in a Main Phase, so the list lists them).
- YGO-8: `_effect_ready` in `src/server/modes/ygo.py` is the server's copy of the effect test; `legal_actions`
  now holds every monster effect the engine takes, and `apply` refuses with the engine's reason.
- The recorder's next owner (HS-8's file; the closing): `_ygo_move` sends only `YGO_ACTIVATE_SPELL` among
  activations, so the trap and monster-effect activations the list now holds are never played by the scripted
  person; YGO-5's patch (tributes and activations in `targets[0]`) is still unapplied.
- The closing: re-record `yugioh` (this unit's two differences above, with YGO-6's and YGO-14's); apply proof 2's
  sixteen expectations.
- `tests/test_yugioh.py` (no unit named): `test_ai_battle_phase_logging` calls `_run_battle_phase`, which stays
  for it.
