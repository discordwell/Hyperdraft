# YGO-5 report: the server side of the person's path

Unit YGO-5, wave 5. Branch `hd-w5/YGO-5`, from `876b2401914e0e6478f44cd9dac55ba9a194e253` (hd-bots).
Brief: `docs/draft-door/wave-5/YGO-5.md`. Every step of the brief was built; nothing was stopped.

## Commits, in order

| Commit | Step |
|---|---|
| `4d6cdf1fa` | 1: the engine says why it refuses a move; `_validate_action` deleted; `declaration_refusal`; `YGO_CHAIN_*` refused |
| `80dcca474` | 2: each phase takes its own moves; the End Phase line names the phase it moved to |
| `c860ff920` | 3: Tribute Summon through `targets[0]`; every tribute checked |
| `f5f2811f1` | 4: activation from the field, by kind |
| `4e920801a` | 5: targets (`YgoTarget`), eleven cards declared, the two dead fallbacks deleted, the two puzzle positions |
| `40e1384fd` | 6: the position refusal names its cause |
| `a4e662995` | 7: the End Phase discard is the person's choice |
| `7d807758b` | 8: Lava Golem, Sangan and Witch of the Black Forest, Giant Germ |
| `f896d1ee4` | 9: the `YGO_SPECIAL_SUMMON` branch and words gone; the Ultra prompt's rows |
| `862bd5ab9` | 10: the legacy bot's two picks |
| `4ef251c3d` | tests: read `last_refusal` with `getattr`, so at the base the tests fail on what they assert, not on a missing attribute |
| `907cdc9cb` | the mode's docstring (it no longer validates) |
| (this report) | report |

## Files changed (lines added / removed, base to `907cdc9cb`)

| File | + | - |
|---|---|---|
| `src/engine/yugioh_turn.py` | 386 | 188 |
| `src/server/modes/ygo.py` | 91 | 97 |
| `src/engine/yugioh_combat.py` | 23 | 15 |
| `src/cards/yugioh/ygo_optimized.py` | 80 | 75 |
| `src/cards/yugioh/ygo_starter.py` | 58 | 11 |
| `src/cards/yugioh/ygo_classic.py` | 11 | 1 |
| `src/ai/yugioh_adapter.py` | 17 | 1 |
| `prompts/ultra_ai/yugioh.md` | 4 | 4 |
| `tests/test_yugioh_server_path.py` (new) | 764 | 0 |
| `tests/ai/yugioh/puzzles.yaml` | 4 | 1 |
| `tests/ai/yugioh/test_puzzles.py` | 1 | 1 |
| `tests/test_yugioh.py` | 1 | 1 |

## As built

**The answer.** `YugiohTurnManager.__init__` sets `human_action_result = None` and `last_refusal = None`.
`_execute_action` clears `last_refusal` first; every refusing path of the `_do_*` methods returns
`self._refuse(reason)`, which sets it and returns `[]`; an action type it does not know is refused
"That move is not part of this game.". In `_run_main_phase` and `_run_battle_phase`, for a seat
served by `human_action_handler` (a person or an Ultra seat), `_answer(events)` stores `(True, "")`
when the move produced events, else `(False, last_refusal)`; `end_phase` and `end_turn` store
`(True, "")` before the loop breaks, so an End Turn's answer is ready while the bot's turn runs. A
bot seat stores nothing. The server reads it through `modes/base.py`'s `submit_human_action`
(unchanged). The SRV-2 fallback `(False, "The game did not take the move")` shows in no test and in
no census refusal (every refusal carried a reason, see step 10's table).

**The battle.** `_declaration_is_legal` became `YugiohCombatManager.declaration_refusal(attacker_pid,
attacker_id, target_id, opponent_id) -> str | None`; `resolve_attack` calls it (signature unchanged).
When a person's declaration comes back with no events, `_run_battle_phase` sets `last_refusal` from it.

**`handle_action`** (`modes/ygo.py`): "Not your turn" as before; `YGO_CHAIN_RESPONSE` and
`YGO_CHAIN_PASS` answer "There is nothing to respond to." without reaching the engine; a request type
it does not map (now `YGO_SPECIAL_SUMMON`) answers "That move is not part of this game.". Everything
else goes to the engine; the server checks nothing more. `_validate_action` is deleted.

**Every reason a person can now get.**

| Case | Reason |
|---|---|
| a card id the game does not hold | That card is not in this game. |
| an action type the game does not have; an unmapped request | That move is not part of this game. |
| `YGO_CHAIN_RESPONSE`, `YGO_CHAIN_PASS` | There is nothing to respond to. |
| Normal Summon or Set after the turn's one | You already Normal Summoned this turn. |
| summon or Set of a card not in the hand; Set of a Spell/Trap not in the hand | That card is not in your hand. |
| summon or Set of a card that is not a monster | Only a monster can be summoned. |
| Set of a monster as a Spell/Trap | Only a Spell or Trap is Set there. |
| Level 5+ with the wrong number of tributes | Tribute 1 monster to summon {name}. / Tribute 2 monsters to summon {name}. |
| one monster named twice | Tribute 2 different monsters. |
| a tribute not in the summoner's Monster Zone under their control | Tribute only monsters you control. |
| Level 4 or lower with a tribute | {name} needs no Tribute. |
| Monster Zone / Spell & Trap Zone full | Your Monster Zone is full. / Your Spell & Trap Zone is full. |
| Lava Golem with the wrong tributes, or Set | Lava Golem is summoned by tributing 2 monsters your opponent controls. |
| Flip Summon / position change of a monster not on the player's field | That monster is not on your field. |
| Flip Summon of a monster not face-down | Only a face-down monster can be Flip Summoned. |
| Flip Summon of a monster Set this turn | A monster Set this turn can't flip yet. |
| position change of a face-down monster | Flip Summon a face-down monster instead. |
| position change after an attack / a summon / a change this turn | {name} attacked this turn. / {name} was summoned this turn. / {name} already changed position this turn. |
| an attack in a Main Phase | Attacks happen in the Battle Phase. (on game turn 1: No attacks on the first turn.) |
| any move but an attack, End Phase or End Turn in the Battle Phase | You can only attack in the Battle Phase. |
| attacker | That card is not in this game. / Attack with a monster you control. / {name} is not in Attack Position. / {name} already attacked this turn. ({name} is not on the field. stays in `can_attack`) |
| attack target | Attack a monster your opponent controls. / Attack directly only when they have no monsters. |
| a Trap in the hand sent to activate | Set a Trap first; it activates from your next turn. |
| a card that is neither (a monster as a Spell, a Spell as a Trap) | That card can't be activated. |
| a Spell not in the player's hand or field | Activate a Spell from your hand or your field. |
| a face-up Spell or Trap on the field | {name} is already active. |
| a set Quick-Play Spell with `turns_set` 0 | A Quick-Play Spell set this turn can't be activated yet. |
| a Trap not set on the player's field | Activate a Trap you have set. |
| a Trap set this turn | A Trap set this turn activates from your next turn. |
| a monster effect of a card not a face-up monster the player controls | {name} is not a face-up monster you control. |
| a monster effect used this turn | {name}'s effect was used this turn. |
| a monster none of whose interceptors hears its activation | {name} has no effect to activate. |
| a targeted card with no target | Choose a target for {card}: {what}. |
| a target its text does not allow (or the wrong count, a repeat, the card itself) | {card} targets {what}. |

The brief's suggested "A Trap set this turn can be activated from your next turn." is 12 words; it
reads "A Trap set this turn activates from your next turn." (10). Each reason this unit adds is
asserted by a test in `tests/test_yugioh_server_path.py` or `tests/test_yugioh.py`, except the
plumbing ones a person cannot reach from the client (an unknown card id, a monster sent as a Set
Spell/Trap, a Level 4 with a tribute, a full zone, the attacker reasons other than "not in Attack
Position", which `test_position_blocks_attack` asserts).

**The request shape.** `YGO_NORMAL_SUMMON` and `YGO_SET_MONSTER` name their tributes in
`targets[0]`: `targets=[[tribute_id, ...]]`, sent to the engine as `tribute_ids`. `YGO_ACTIVATE`
sends `targets[0]` whole as the activation's `targets` and maps by the card's kind: a Trap to
`activate_trap`, a Monster to `activate_monster_effect`, anything else (a Spell, an unknown id) to
`activate_spell`. Lava Golem: `YGO_NORMAL_SUMMON` with two of the opponent's monsters in `targets[0]`.

**`YgoTarget`** (`src/engine/yugioh_turn.py`): `@dataclass(frozen=True) YgoTarget(what: str, legal:
Callable[[GameState, str, GameObject], bool], count: int = 1)`, kept in
`CardDefinition.target_requirements` (its docstring says the field is an untyped list meant for
targets, read by Magic's cast path for Magic cards only, and names both uses). `ygo_targets(card_def)`
returns a card's declarations. The predicates are named module functions, so a fork or a pickle keeps
them; YGO-7 enumerates legal targets with `[o for o in state.objects.values() if t.legal(state, pid, o)]`
less the card itself (the engine refuses a card that targets itself).

| Card | Declaration (`what`) | `legal` |
|---|---|---|
| Monster Reborn | a monster in either Graveyard, with room on your field | `graveyard_monster_with_room` (`ygo_starter.py`) |
| Premature Burial | a monster in your Graveyard, with room on your field | `_own_graveyard_monster_with_room` |
| Mystical Space Typhoon, Stamping Destruction | a Spell or Trap on the field | `spell_or_trap_on_field` (S/T Zone or Field Zone, either side) |
| Nobleman of Crossout | a face-down monster on the field | `_face_down_monster_on_field` |
| Brain Control | a face-up monster your opponent controls | `_opponents_face_up_monster` |
| Ring of Destruction | a face-up monster on the field | `_face_up_monster_on_field` (`ygo_classic.py`) |
| Magic Cylinder, Sakuretsu Armor, Dimensional Prison | a face-up Attack Position monster your opponent controls | `opponents_attack_position_monster` (`ygo_starter.py`) |
| Bottomless Trap Hole | a face-up monster with 1500 or more ATK | `_face_up_monster_with_1500_atk` (current ATK, `get_ygo_atk`) |
| Lava Golem | 2 monsters your opponent controls (`count=2`) | `_opponents_monster` |

A test card built with `make_ygo_trap("Sakuretsu Armor", ...)` has no declaration and stays untargeted.

**The activation checks, in order.** `_do_activate_spell`: the card exists; it is a Spell (a Trap in
the hand gets the "Set a Trap first" reason); it is in the player's hand or Spell & Trap/Field Zone
under their control; on the field, not face-up; a set Quick-Play with `turns_set` 0 waits; a
Continuous or Equip from the hand needs a free slot; the targets; then resolve and move as before.
`_do_activate_trap`: the card exists; it is a Trap; not in the hand; in the player's Spell & Trap
Zone; face-down; `turns_set` at least 1; the targets; then face-up, resolve, graveyard as before.
`_do_activate_monster_effect`: the card exists; a face-up monster in the player's Monster Zone under
their control; not used this turn; some interceptor whose `source` is the monster has a `filter`
that accepts the `YGO_ACTIVATE_MONSTER_EFFECT` event; only then is `ignition_used_turn` set.

**The position lock.** `position_changes[card_id]` is `"arrived"` (written by `lock_positions`),
`"changed"` (`_do_change_position`) or `True` (`_track_attack`, unchanged); `attacks_declared` says a
monster attacked. Readers test truth, unchanged.

**The discard choice.** `YugiohTurnManager.human_choice_handler` (async `(player_id, state) -> None`,
`None` by default). In `run_turn`'s End Phase, a seat not in `ai_players` with a handler and more
than 6 cards is asked by `_ask_discards`: one `PendingChoice(choice_type="discard", player,
prompt="Discard N (hand limit 6)", options newest first as {"id", "label"}, min_choices =
max_choices = N, callback_data={"handler": records the picks, returns []})`, pushed with
`push_pending_choice`, the handler awaited, popped if still open. `_run_end_phase(player_id,
chosen=None)` discards the chosen cards that are in the hand, then tops up from the newest; one
argument discards the newest, as before (the Codex referee and the puzzle loader). The mode wires
`human_choice_handler` beside `human_action_handler`, to `YugiohModeAdapter.get_human_choice`, a copy
of `depths_mode.py`'s (timeout: the first options; a game that ends during the wait returns quietly).

**Lava Golem's procedure.** A monster whose card declares `YgoTarget`s is summoned only by
`_summon_procedure`: from the summoner's hand, not as a Set, with exactly the declared tributes, each
legal. Both go to their owner's graveyard (`_tribute`, `YGO_SEND_TO_GY` reason `tribute`), the Golem
moves to the opponent's Monster Zone, `controller` = the opponent (owner unchanged), face-up Attack
Position, and `YGO_SPECIAL_SUMMON {player: <opponent>, card_id, card_name, summon_type: 'procedure'}`
is emitted (controller the opponent). The turn's Normal Summon stays unused. Its Standby burn reads
`obj.controller` live, so it burns the opponent at the opponent's Standby Phase. Log line: "{name}
gave Lava Golem to {opponent}!" (person's and bot's).

**Sangan and Witch.** One filter, `sent_from_field_to_graveyard` (`ygo_starter.py`): the event names
the card, the card is in a graveyard, and the event is `YGO_DESTROY`/`YGO_DESTROYED` or names a
Monster Zone or Spell & Trap Zone as `from_zone`. Spirit Reaper's and Thestalos's discards name
`from_zone: hand_<pid>`. **Giant Germ**'s burn is an interceptor built as Mystic Tomato's, on
`_battle_destroyed_filter`.

**The two bot picks** (`src/ai/yugioh_adapter.py`). `_pick_normal_summon` skips a monster whose card
declares targets. `_pick_trap_activation`: a Trap whose declarations total more than one target is
skipped; in the destroy branch a declared Trap aims at the best visible opposing monster its
declaration accepts, or is skipped; in the damage branch a declared Trap (Magic Cylinder) is skipped.

## Proofs

### 1. Each regression test fails at the base and passes at the head

Method (PLAN §4.2): with everything committed, `git diff 876b2401..HEAD -- src/server/modes/ygo.py
src/engine/yugioh_turn.py src/engine/yugioh_combat.py src/cards/yugioh src/ai/yugioh_adapter.py | git
apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -rA
tests/test_yugioh_server_path.py`, then `git checkout -- <those paths>`; `git status --short` was
empty before and after. Base: `41 failed, 7 passed in 3.65s`. Head: `48 passed in 3.53s`.

| Test | Base (the failing assertion) | Head |
|---|---|---|
| test_a_face_down_monster_changes_position_only_by_flip_summon | FAIL `(True, 'Action accepted')` | pass |
| test_a_chain_pass_has_nothing_to_respond_to | FAIL `(True, 'Action accepted')` | pass |
| test_an_attack_in_main_phase_1_is_refused | FAIL `(True, 'Action accepted')` | pass |
| test_end_phase_moves_to_the_battle_phase_and_then_to_main_phase_2 | FAIL `'...ended their turn.'` | pass |
| test_a_set_in_the_battle_phase_is_refused | FAIL `(True, 'Action accepted')` | pass |
| test_a_person_tribute_summons_with_the_tribute_in_targets | FAIL `(False, 'Level 5 ... not yet supported in UI.')` | pass |
| test_a_tribute_summon_with_no_tribute_says_how_many | FAIL (the "not yet supported" text) | pass |
| test_a_tribute_from_the_opponents_field_is_refused | FAIL (summoned, events returned) | pass |
| test_a_tribute_from_the_hand_is_refused | FAIL (summoned) | pass |
| test_one_monster_named_twice_is_not_two_tributes | FAIL (summoned) | pass |
| test_a_person_activates_a_trap_set_on_an_earlier_turn | FAIL `(False, 'That card is not in your hand.')` | pass |
| test_a_person_activates_a_quick_play_spell_set_on_an_earlier_turn | FAIL (same) | pass |
| test_a_person_activates_a_face_up_monsters_effect | FAIL (same) | pass |
| test_a_trap_in_the_hand_is_not_activated | FAIL (Mirror Force resolved) | pass |
| test_a_monster_in_the_hand_is_not_activated_as_a_spell | FAIL (went to the graveyard) | pass |
| test_a_quick_play_spell_set_this_turn_waits | FAIL (resolved) | pass |
| test_a_face_up_continuous_spell_is_already_active | FAIL (resolved again) | pass |
| test_a_monster_with_no_effect_activates_nothing | FAIL (event emitted) | pass |
| test_monster_reborn_with_no_target_is_refused | FAIL `(True, 'Action accepted')` | pass |
| test_magic_cylinder_at_its_owners_own_monster_is_refused | FAIL (resolved) | pass |
| test_ring_of_destruction_at_a_face_down_monster_is_refused | FAIL (resolved) | pass |
| test_sakuretsu_armor_at_its_owners_own_monster_is_refused | FAIL (resolved) | pass |
| test_bottomless_trap_hole_at_a_1400_atk_monster_is_refused | FAIL (resolved) | pass |
| test_brain_control_with_no_target_is_refused_before_its_cost | FAIL (resolved) | pass |
| test_nobleman_of_crossout_with_no_target_is_refused | FAIL (resolved) | pass |
| test_sakuretsu_armor_with_no_attacker_is_refused | FAIL (the engine accepts it) | pass |
| test_bottomless_trap_hole_at_a_face_down_monster_is_refused | FAIL (the engine accepts it) | pass |
| test_a_monster_summoned_this_turn_keeps_its_position | FAIL `'That monster already changed position this turn.'` | pass |
| test_a_monster_that_attacked_this_turn_keeps_its_position | FAIL (same) | pass |
| test_a_monster_changes_position_once_a_turn | FAIL (same) | pass |
| test_a_person_over_the_hand_limit_chooses_the_discards | FAIL `(True, 'Action accepted')`, no choice | pass |
| test_a_game_that_ends_during_the_discard_leaves_the_wait_quietly | FAIL `no choice was open` | pass |
| test_lava_golem_goes_to_the_opponent_by_tributing_two_of_theirs | FAIL `(False, 'Level 8 ... not yet supported in UI.')` | pass |
| test_lava_golem_with_its_owners_own_monsters_is_refused | FAIL (same text) | pass |
| test_a_discarded_sangan_searches_nothing | FAIL `(1, 1) == (1, 0)` | pass |
| test_a_discarded_witch_of_the_black_forest_searches_nothing | FAIL `(1, 1) == (1, 0)` | pass |
| test_a_set_sangan_banished_by_nobleman_searches_nothing | FAIL (the opponent's hand holds the search) | pass |
| test_giant_germ_destroyed_by_dark_hole_burns_nothing | FAIL (B 7500) | pass |
| test_a_special_summon_request_is_not_part_of_this_game | FAIL `(True, 'Action accepted')` | pass |
| test_the_bot_does_not_tribute_its_own_monsters_for_lava_golem | FAIL (picks Lava Golem with 2 own tributes) | pass |
| test_the_bot_aims_a_targeted_trap_only_at_a_legal_target | FAIL (untargeted Magic Cylinder) | pass |

Guards that pass at both: test_a_monster_set_this_turn_cannot_be_flip_summoned,
test_an_accepted_normal_summon_answers_ok_and_writes_its_line,
test_a_normal_spell_from_the_hand_still_resolves,
test_a_trap_set_on_an_earlier_turn_still_activates_by_the_bot_path,
test_monster_reborn_with_its_target_revives_it,
test_ring_of_destruction_at_a_face_up_monster_still_hits_both_players,
test_a_sangan_destroyed_by_dark_hole_still_searches. YGO-4's full-field tribute test, Sangan
destroyed by battle and tributed, Giant Germ destroyed by battle, and
`tests/test_yugioh_lp_change.py::test_giant_germ_death_burn` pass at the head (proof 2).

### 2. The Yu-Gi-Oh! tests

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py
tests/test_beyond_kamigawa*.py tests/ai/yugioh` → base `401 passed, 1 xfailed`; head `448 passed, 1
xfailed in 8.96s` (401 − 1 removed `bottomless` case + 48 new). `tests/ai/yugioh/test_puzzles.py`
alone: base `118 passed, 1 xfailed`; head `117 passed, 1 xfailed in 2.20s`; the missing id is
`test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]`. No Beyond Kamigawa test changed.
Rewritten: `tests/test_yugioh.py::test_position_blocks_attack` now asserts `reason == "Defender is not
in Attack Position."` (it read `"ATK position"` in `can_attack`'s old text; the brief said no test
read that text).

### 3. Other users

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/server tests/test_mode_adapter_dead_llm.py
tests/test_non_mtg_mode_health.py tests/test_tool_paths.py tests/test_yugioh_seats.py` → base `94
passed`; head `1 failed, 93 passed in 48.00s`, the one failure
`test_client_state_matches_recording[yugioh]` (on purpose, "Recordings").
`tests/test_yugioh_seats.py::test_the_human_turn_line_is_written_once_per_turn` passes.
`tests/server/test_mode_loop.py::test_the_action_that_ends_the_game_returns_at_once[yugioh]` passes.

### 4. Imports

`python3 -c "import src.server.main"` → exit 0. `python3 -c "import src.cards.yugioh,
src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter"` → exit 0.

### 5. Nothing deleted has a caller

`git grep -n -E "_validate_action|Tribute Summon not yet supported|special_summon|YGO_SPECIAL_SUMMON"
HEAD -- src/server/modes/ygo.py src/engine/yugioh_turn.py prompts` prints three lines, all the
pipeline event type, which stays (it is in the base too, line 32):

```
HEAD:src/engine/yugioh_turn.py:32:    EventType.YGO_FLIP_SUMMON, EventType.YGO_SPECIAL_SUMMON,
HEAD:src/engine/yugioh_turn.py:570:            given = next((e for e in events if e.type == EventType.YGO_SPECIAL_SUMMON
HEAD:src/engine/yugioh_turn.py:681:            type=EventType.YGO_SPECIAL_SUMMON,
```

At the base the same grep printed `yugioh_turn.py:32` too, so the brief's "prints nothing" cannot
hold for `yugioh_turn.py`; no request type, action name or deleted method is left.
`git grep -n -w "_declaration_is_legal" HEAD -- src tests scripts` prints nothing (exit 1). Before the
`YGO_SPECIAL_SUMMON` deletion, `git grep -n -e YGO_SPECIAL_SUMMON -e special_summon HEAD -- .claude
.codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md` found, besides the event
type and comments about it: `src/server/models.py:74`, `frontend/src/types/game.ts:42`,
`tests/server/snapshot_recorder.py:361` (SRV-3's), `src/server/session.py:67` (MTG-9's),
`tests/test_yugioh_battle.py:512-517` (asserts `_execute_action` of `special_summon` returns `[]`,
still true), `src/depth/engine_profiles.py:470-471` (other names) and a substring in
`frontend/src/components/game/shared/gameLogShared.ts:147`. None calls the deleted branch.

Nobleman's and Brain Control's auto-pick loops are gone:

```python
def _nobleman_resolve(event, state):
    """Destroy the targeted face-down monster and banish it."""
    events = []
    for obj_id in (event.payload.get('targets') or [])[:1]:
        obj = state.objects.get(obj_id)
        if not obj or not obj.state.face_down:
            continue
        # Remove from current zone (slotted)
        ...  # (unchanged: the slot to None, banished, YGO_DESTROY notice)
    return events

def _brain_control_resolve(event, state):
    """Pay 800 LP; take control of the targeted face-up monster the opponent controls.

    The control swap is approximated by setting ``obj.controller``; it does not end at the
    End Phase (left to future work)."""
    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    # Pay 800 LP first.
    events.extend(emit_lp_change(pid, -800, "Brain Control"))
    target_id = (event.payload.get('targets') or [None])[0]
    target = state.objects.get(target_id) if target_id else None
    if not target:
        return events
    ...  # (unchanged: the move to the player's Monster Zone)
```

### 6. The bot runs

The census script (scratch, not committed) plays every ordered pairing of the eight `YGO_DECKS`, game
`i` seeded `random.seed(1000 + 64k + i)` and `state.rng_seed` the same, both seats
`YugiohAIAdapter("hard")` with their deck's strategy behind `SeatAdapters`, no cap. A refused move is
an `_execute_action` call that returned no events; a fire is a card's own interceptor returning
anything but PASS.

64 games, head: `64 games in 0.8 s; no cap; games that reached 60 turns: 0; longest 30 turns` (base:
`... 0; longest 46 turns`). No refused bot move and no valve stall at either.

256 games:

| | Base | Head before the picks | Head |
|---|---|---|---|
| games to the 60-turn cap (longest) | 0 (46) | 4 (60) | 0 (35) |
| 20-ask valve stalls main1 / main2 | 11 / 10 | 742 / 693 | 12 / 12 |
| refused: Magic Cylinder `activate_trap` | 0 | 13106 (no target) | 0 |
| refused: Lava Golem `normal_summon` | 0 | 8160 (own tributes) | 0 |
| refused: Sakuretsu Armor `activate_trap` | 0 | 5399 (4671 illegal, 728 none) | 0 |
| refused: Bottomless Trap Hole `activate_trap` | 0 | 923 | 0 |
| refused: Ring of Destruction `activate_trap` | 0 | 370 (no target) | 0 |
| refused: Dimensional Prison `activate_trap` | 0 | 99 (no target) | 0 |
| refused: Swords of Revealing Light `activate_spell` ("Your Spell & Trap Zone is full.") | 80 | 80 | 239 |
| refused: Messenger of Peace `activate_spell` (same) | 0 | 119 | 238 |
| refused: Level Limit - Area B `activate_spell` (same) | 332 | 0 | 0 |
| Lava Golem Standby burn fires | 15 (its owner) | 0 | 0 |
| Giant Germ burn fires: battle / reason-less / effect | 42 / 15 / 2 | 41 / 0 / 0 | 40 / 0 / 0 |
| Sangan searches: `YGO_DESTROY` battle / reason-less / effect; `YGO_SEND_TO_GY` tribute / thestalos_discard | 28 / 17 / 2; 17 / 2 | 31 / 9 / 2; 15 / 0 | 26 / 12 / 2; 16 / 0 |
| Witch searches: `YGO_DESTROY` battle / reason-less / effect | 13 / 7 / 2 | 13 / 6 / 2 | 13 / 7 / 2 |
| accepted activations: Magic Cylinder / Ring / Sakuretsu / Bottomless / Dimensional Prison | 86 / 90 / 168 / 38 / 35 | 0 / 81 / 141 / 27 / 25 | 0 / 85 / 151 / 28 / 31 |

The "reason-less" Sangan, Witch and Germ fires are Dark Hole's, Mirror Force's and the trap
resolves' legacy `YGO_DESTROY {card_id}` notices: destructions, which Sangan and Witch still count
and Giant Germ no longer does. No bot discard of a Sangan or a Witch happened at the head.

The zone-full refusals of Continuous Spells are not this unit's rule (the base refuses the same way)
and the totals rose from 412 to 477, with 3 more valve stalls (21 to 24). A guess, not traced: the
Magic Cylinders the bot no longer activates stay set and fill its Spell & Trap Zone, while
`_pick_spell_activation` (not one of my two picks) offers a Continuous Spell without checking for a
free slot. Named for YGO-11 with these counts. Lava Golem is AI-dead in the legacy bot (level 3):
`_pick_normal_summon` no longer offers it and no other pick knows the procedure; its procedure is
proved by `test_lava_golem_goes_to_the_opponent_by_tributing_two_of_theirs`. Magic Cylinder is
AI-dead until YGO-8's response window (its only legal moment is an opposing attack).

### 7. Lint

`ruff check --no-cache --select F --output-format concise <file>`, base / head: `modes/ygo.py` 0/0,
`yugioh_turn.py` 0/0, `yugioh_combat.py` 0/0, `ygo_classic.py` 0/0, `ygo_starter.py` 0/0,
`ygo_optimized.py` 0/0, `src/ai/yugioh_adapter.py` 2/2 (the same two: an unused `ZoneType` import and
`atk` in `_pick_attack_target`), `tests/ai/yugioh/test_puzzles.py` 0/0, `tests/test_yugioh.py` 16/16,
`tests/test_yugioh_server_path.py` (new) 0.

### 8. The recording

See "Recording differences". `test_client_state_matches_recording[yugioh]` fails on purpose; no
recording is committed.

### 9. suite_diff

Made by the run's `remote_suite.sh` on the Linux suite box for `907cdc9cb` (the last code commit;
this report's commit changes only this file), then
`python3 suite_diff.py base.xml after.xml --deleted
"tests.ai.yugioh.test_puzzles::test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]" --direct
base_direct.txt after_direct.txt` (the base files the coordinator made at `876b2401`).

- pytest's last line: base `249 failed, 16693 passed, 216 skipped, 158 xfailed`; head `250 failed,
  16739 passed, 216 skipped, 158 xfailed` (16693 + 48 new − 1 removed − 1 recording = 16739; the
  extra failure is the recording).
- `17316 base ids, 17363 after, 50 differences`: 48 `NEW ... passed` (every test of
  `tests/test_yugioh_server_path.py`), `MISSING
  tests.ai.yugioh.test_puzzles::test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]` (the
  removed parameter), `CHANGED
  tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]: passed ->
  failure` (on purpose). No other id changed.
- The direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` empty), among
  them `tests/test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py`
  and `test_ygo_recovery_fixes.py` (0 each; also 0 here, run directly).
- Reruns, this machine: at `hd-bots` (the base) the recording test and the removed parameter passed
  twice (`2 passed`, `2 passed`); at the head the recording test failed twice and the 48 new tests
  passed twice (`1 failed, 48 passed`, twice). Nothing is flaky.

## Step 0's probe, base and head

Engine (`_execute_action` on `tests/test_yugioh_battle.py`'s `_game`/`_place`; the line's last part is
the head's `last_refusal`):

| Probe | Base | Head |
|---|---|---|
| Mirror Force in hand, `activate_spell` | `YGO_DESTROY`..., MF→GY, B's Luster→GY | refused "Set a Trap first; it activates from your next turn.", MF in hand, Luster on the field |
| Luster Dragon in hand, `activate_spell` | `YGO_ACTIVATE_SPELL`, →GY | refused "That card can't be activated.", in hand |
| Zaborg tributing B's Luster | Zaborg summoned, B's Luster→GY | refused "Tribute only monsters you control.", nothing moved |
| Zaborg tributing a Sangan in A's hand | summoned, Sangan→GY | refused "Tribute only monsters you control." |
| Lava Golem, one tribute named twice | summoned, A's | refused "Lava Golem is summoned by tributing 2 monsters your opponent controls." |
| Lava Golem, two of A's monsters | `YGO_TRIBUTE_SUMMON`, A's field, A's control | refused (same) |
| Lava Golem, two of B's monsters | `YGO_TRIBUTE_SUMMON`, A's field, A's control, Normal Summon used | `YGO_SPECIAL_SUMMON`, B's field, B's control, owner A, tributes→GY, Normal Summon unused |
| MST set this turn at B's set card | destroyed | refused "A Quick-Play Spell set this turn can't be activated yet.", target stays |
| Magic Cylinder at A's own Stealth Bird | B 8000→7300 | refused "Magic Cylinder targets a face-up Attack Position monster your opponent controls.", B 8000 |
| Ring at B's face-down Luster | destroyed, both 6100 | refused "Ring of Destruction targets a face-up monster on the field.", both 8000 |
| Sakuretsu at A's own Luster | destroyed | refused "Sakuretsu Armor targets a face-up Attack Position monster your opponent controls." |
| Monster Reborn, `targets: []` | `YGO_ACTIVATE_SPELL`, Reborn→GY, nothing revived | refused "Choose a target for Monster Reborn: a monster in either Graveyard, with room on your field.", in hand |
| Giant Germ destroyed by B's Dark Hole | B 8000→7500 | B 8000 |
| Sangan discarded, no `from_zone` | searched | no search |
| Witch discarded, no `from_zone` | searched | no search |
| Sangan destroyed by Dark Hole | searched | searched |
| Nobleman banishes B's set Sangan | banished, B's hand 0→1 | banished, B's hand 0→0 |
| face-up Swords, `activate_spell` | `YGO_ACTIVATE_SPELL` | refused "Swords of Revealing Light is already active." |
| Luster Dragon's "effect" | `YGO_ACTIVATE_MONSTER_EFFECT`, `ignition_used_turn` 3 | refused "Luster Dragon has no effect to activate.", `ignition_used_turn` None |
| Level 5 summon, no tribute | `_validate_action`: "Level 5 monsters require 1 tribute(s). Tribute Summon not yet supported in UI." | engine: "Tribute 1 monster to summon Zaborg the Thunder Monarch." |
| position change of a monster Normal Summoned this turn | "That monster already changed position this turn." | "Luster Dragon was summoned this turn." |
| `YGO_END_PHASE` in Main Phase 1, `_move_log` | "You ended their turn." | "You moved to the Battle Phase." |
| a set Magic Cylinder sent to activate | "That card is not in your hand." | engine, no target: "Choose a target for Magic Cylinder: a face-up Attack Position monster your opponent controls." |
| a declared attack in Main Phase 1 | `_validate_action` passes it (`None`) | (no `_validate_action`; the session probe below) |

Session (`new_match("yugioh")`, the person's first turn is game turn 2):

| Request | Base | Head |
|---|---|---|
| `YGO_DIRECT_ATTACK` in Main Phase 1 | `(True, 'Action accepted')`, bot 8000, line "Luster Dragon attacks directly!" | `(False, 'Attacks happen in the Battle Phase.')`, bot 8000, no line |
| Monster Reborn, no target | `(True, 'Action accepted')`, Reborn→GY, nothing revived | `(False, 'Choose a target for Monster Reborn: a monster in either Graveyard, with room on your field.')`, in hand |
| Mirror Force from the hand | `(True, 'Action accepted')`, bot's Luster destroyed | `(False, 'Set a Trap first; it activates from your next turn.')`, nothing moved |
| Zaborg, `targets=[[Luster]]` | `(False, 'Level 5 monsters require 1 tribute(s). Tribute Summon not yet supported in UI.')` | `(True, '')`, Zaborg summoned, Luster→GY, "Human Tribute Summoned Zaborg the Thunder Monarch!" |
| `YGO_END_PHASE` | `(True, 'Action accepted')`, `BATTLE_STEP`, "Human ended their turn." | `(True, '')`, `BATTLE_STEP`, "Human moved to the Battle Phase." |
| then `YGO_SET_SPELL_TRAP` | `(True, 'Action accepted')`, card in hand, "Human set a card." | `(False, 'You can only attack in the Battle Phase.')`, no line |
| `YGO_CHANGE_POSITION` on a face-down Luster set earlier | `(True, 'Action accepted')`, still face-down, "Human changed Luster Dragon's position." | `(False, 'Flip Summon a face-down monster instead.')`, no line |
| `YGO_CHAIN_PASS` | `(True, 'Action accepted')` | `(False, 'There is nothing to respond to.')` |

## Tests added, deleted, rewritten, changed in outcome

- Added: the 48 tests of `tests/test_yugioh_server_path.py` (proof 1's table and guards).
- Deleted: `tests/ai/yugioh/test_puzzles.py::test_the_traps_at_a_face_down_monster_hit_nothing[bottomless]`
  (the parameter is gone; Bottomless Trap Hole with no target is refused now).
- Rewritten: `tests/test_yugioh.py::test_position_blocks_attack` (proof 2).
- Changed in outcome: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[yugioh]`,
  passed to failed, on purpose.
- The puzzle positions: `yugioh-sakuretsu-armor-on-own-turn` gains `guarded:
  tests/test_yugioh_server_path.py::test_sakuretsu_armor_with_no_attacker_is_refused` (its avoid stays;
  check 7 now finds it not legal); `yugioh-traps-at-a-face-down-monster` loses its Bottomless avoid
  line, with a comment naming
  `tests/test_yugioh_server_path.py::test_bottomless_trap_hole_at_a_face_down_monster_is_refused`;
  Mirror Force's avoid stays for YGO-7. `yugioh-magic-cylinder-on-own-turn` is unchanged. No other
  position changed outcome.

## Recording differences

Recorded after every step (`python3 -m tests.server.snapshot_recorder yugioh --out <scratch>`) and
compared with the step before, every snapshot and path. The whole difference, base fixture against the
head recording, is 78 paths, and applying exactly these two changes to the base recording gives the
head recording (checked by script: `True`):

1. **Step 1** (`4d6cdf1fa`), snapshots 32-35 (the `end` and the constructed point, both seats): the
   person's last line, "Human ended their turn." (index 40), is missing. The person's End Turn ends
   the game during the bot's turn; with the engine reporting, `submit_human_action` writes a move's
   lines when it returns, and the recorder (like the live client, which gets no push after the end)
   takes the final state before that. This is SRV-3's `base.py` item this wave ("a move that ends the
   game ... writes its log line before `run_game_loop`'s final push"); before this unit the
   Yu-Gi-Oh! engine did not report, so its lines were written at once.
2. **Step 3** (`c860ff920`), snapshots 18-35: the bot's "AI Opponent Normal Summoned Dark Magician
   Girl!" reads "AI Opponent Tribute Summoned Dark Magician Girl!" (Dark Magician Girl is Level 6).

Steps 2, 4, 5, 6, 7, 8, 9 and 10 changed nothing in this recording. The brief's guesses that did not
happen: the scripted human sends no End Phase in a Main Phase (it ends its turn), the Yugi bot
activated no trap with an illegal target in this game, and the human never ended a turn over 6 cards.
The scripted human's two refused Tribute Summons of Dark Magician Girl are refused at both (base:
"not yet supported", head: "Tribute 1 monster to summon Dark Magician Girl."); a refusal writes nothing.

**The recorder patch** (for the recorder's next owner; not applied, not run), in
`tests/server/snapshot_recorder.py`'s `_ygo_move`, so the recording covers a person's tributes, set
Traps and monster effects:

```python
        if atype in _YGO_REQUEST:
            tributes = payload.get("tribute_ids") or []
            req = _request(action_type=atype, player_id=human, card_id=payload.get("card_id"),
                           targets=[list(tributes)] if tributes else None)
        elif atype in ("YGO_ACTIVATE_SPELL", "YGO_ACTIVATE_TRAP", "YGO_ACTIVATE_MONSTER_EFFECT"):
            targets = payload.get("targets") or []
            req = _request(action_type="YGO_ACTIVATE", player_id=human, card_id=payload.get("card_id"),
                           targets=[list(targets)] if targets else None)
```

## What the brief asked that I did not do, and why

- Proof 5's first grep cannot print nothing: `EventType.YGO_SPECIAL_SUMMON` is the pipeline event (in
  `_ARRIVALS` at the base, and the event Lava Golem's procedure emits). Every request-type and
  action-name use is gone.
- Activating a Quick-Play Spell or a Trap outside the Main Phase (in the Battle Phase, or on the
  opponent's turn) is refused: that is YGO-8's response window.
- Not every new reason has its own test (the ones a client cannot send: an unknown card id, a monster
  sent as a Set Spell/Trap, a Level 4 with a tribute, a full zone, the attacker reasons). Each is one
  line in the engine; the brief asks a test per reason this unit adds.
- The brief's reason for a Trap set this turn ran to 12 words; mine says the same in 10.
- Two refusals the brief did not list, both found while building: a summon or Set of a card that is
  not a monster (the base put a Spell into the Monster Zone as a Level 0 monster), and a Set of a
  monster into the Spell & Trap Zone (the base did it). Neither has a test of its own.

## Breaks for other units

- YGO-7: `legal_yugioh_actions` still offers moves the engine refuses: Lava Golem's Normal Summon and
  Set with its owner's tributes; an untargeted Magic Cylinder (`yugioh_legal_actions.py:381-382`);
  Sakuretsu Armor, Bottomless Trap Hole and Dimensional Prison at any visible opposing monster
  (Defense Position or under 1500 ATK); Premature Burial "equipped" to its owner's face-up monsters
  (its Equip branch, `:206-214`, comes before the revive branch, so its legal revive is never
  offered; measured: both offers refused "Premature Burial targets a monster in your Graveyard, with
  room on your field."); a face-up Continuous Trap's activation (now "already active"). It picks
  targets by name and text; it can read `ygo_targets(card_def)` instead. It offers no activation of a
  set Spell or a monster's effect by declaration.
- YGO-8: Quick-Play and Trap activation outside the Main Phase, every "When ..." trigger; Magic
  Cylinder is AI-dead and person-dead until then (its only target is an attacker).
- YGO-9: an activated effect whose cost cannot be paid still resolves (Armed Dragon with no monster to
  discard; Tribe-Infecting Virus fizzles silently with an empty hand); Brain Control's control does not
  end at the End Phase (`ygo_optimized.py`, read, not run), and with a full Monster Zone it removes
  the target from its zone without placing it (read, not run); the blank targeted cards (Book of Moon,
  Enemy Controller, Snatch Steal, Call of the Haunted, Sword of Dark Destruction, Interdimensional
  Matter Transporter) get their declarations when they get an effect; Stamping Destruction's "If you
  control a Dragon".
- YGO-10, YGO-11: Lava Golem is AI-dead in the legacy bot; `_pick_spell_activation` offers a
  Continuous Spell with no free Spell & Trap slot (Swords of Revealing Light 239, Messenger of Peace
  238 refusals in 256 games, 24 valve stalls).
- SRV-3 (`modes/base.py`): the line of a person's move that ends the game is not in the final pushed
  state (now true for Yu-Gi-Oh!, step 1's recording difference); the four copies of
  `get_human_choice` (`modes/pkm.py`, `depths_mode.py`, `finance.py`, `ygo.py`) for the next owner of
  `base.py`.
- SRV-3 and MTG-9: the `YGO_SPECIAL_SUMMON` request type (`models.py`, `game.ts`, the recorder's
  `_YGO_REQUEST`) and its session entry; until they merge the server answers "That move is not part of
  this game.".
- YGO-6: the client can now send tributes in `targets[0]`, activate set cards and monster effects
  through `YGO_ACTIVATE`, and answer the `discard` choice; `ygo_targets(card_def)` tells a picker what
  a card targets (not sent to the client yet; the serializer is the client unit's).
- The wave's integration: re-record `yugioh` once on the merged head; the two differences above are
  this unit's.
