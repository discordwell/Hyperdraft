"""Six targeted Yu-Gi-Oh! cards do what they print, on the target the player names.

Book of Moon, Enemy Controller, Snatch Steal, Call of the Haunted, Sword of Dark Destruction and
Interdimensional Matter Transporter. Each move goes through ``_execute_action``; an End Phase is
the turn manager's own (``_enter_phase``). Each test names the sentences of the card's text it
proves.
"""
from __future__ import annotations

import cloudpickle

from ygo_card_rig import _game, _ids, _place, act, end_phase, set_card, zone_of
from src.ai.core.fork import closure_census, fork
from src.cards.yugioh.ygo_classic import (
    BOOK_OF_MOON, ENEMY_CONTROLLER, FERAL_IMP, INTERDIMENSIONAL_MATTER_TRANSPORTER,
)
from src.cards.yugioh.ygo_optimized import (
    ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, BRAIN_CONTROL, SNATCH_STEAL, TRIBE_INFECTING_VIRUS,
)
from src.cards.yugioh.ygo_starter import (
    BATTLE_OX, CALL_OF_THE_HAUNTED, DARK_BLADE, DARK_HOLE, LUSTER_DRAGON, MYSTICAL_SPACE_TYPHOON,
    SWORD_OF_DARK_DESTRUCTION,
)
from src.engine.types import EventType, ZoneType
from src.engine.yugioh_helpers import get_ygo_atk, get_ygo_def
from src.engine.yugioh_types import YGOPhase


def _types(events):
    return [e.type for e in events]


# --- Book of Moon --------------------------------------------------------------------------------

def test_book_of_moon_turns_its_target_face_down_in_defense():
    """Book of Moon: "Target 1 face-up monster; change it to face-down Defense Position.\""""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    book = _place(g, a.id, BOOK_OF_MOON, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", book, [luster.id])

    assert reason is None and EventType.YGO_POSITION_CHANGE in _types(events)
    assert (luster.state.ygo_position, luster.state.face_down, luster.state.turns_set) == ("face_down_def", True, 0)
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id
    assert book.zone == ZoneType.GRAVEYARD


def test_book_of_moon_at_a_face_down_monster_is_refused():
    """Book of Moon targets a face-up monster: a face-down one is refused, and nothing moves."""
    g, a, b = _game()
    hidden = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def")
    book = _place(g, a.id, BOOK_OF_MOON, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", book, [hidden.id])

    assert (events, reason) == ([], "Book of Moon targets a face-up monster on the field.")
    assert book.zone == ZoneType.HAND and hidden.state.ygo_position == "face_down_def"


# --- Enemy Controller -----------------------------------------------------------------------------

def test_enemy_controller_with_one_target_changes_its_battle_position():
    """Enemy Controller: "Change 1 monster's battle position": Attack to Defense, and back."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    first = _place(g, a.id, ENEMY_CONTROLLER, ZoneType.HAND)
    second = _place(g, a.id, ENEMY_CONTROLLER, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", first, [luster.id])
    assert reason is None and EventType.YGO_POSITION_CHANGE in _types(events)
    assert luster.state.ygo_position == "face_up_def" and luster.controller == b.id

    act(g, a.id, "activate_spell", second, [luster.id])
    assert luster.state.ygo_position == "face_up_atk"


def test_enemy_controller_with_two_targets_tributes_yours_and_takes_theirs_until_the_end_phase():
    """Enemy Controller: "OR tribute 1 monster to take control of 1 opponent's monster until the
    End Phase." The first pick is tributed, the second is taken, and at the End Phase it goes back."""
    g, a, b = _game()
    ox = _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    controller = _place(g, a.id, ENEMY_CONTROLLER, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", controller, [ox.id, luster.id])

    assert reason is None
    tribute = next(e for e in events if e.type == EventType.YGO_SEND_TO_GY)
    assert tribute.payload["reason"] == "tribute" and ox.zone == ZoneType.GRAVEYARD
    assert zone_of(g, luster) == f"monster_zone_{a.id}" and luster.controller == a.id

    end_phase(g, a.id)
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id
    assert luster.state.ygo_position == "face_up_atk"


def test_enemy_controller_says_why_a_pick_is_refused():
    """Enemy Controller's activation rule: its options and the reasons it gives."""
    g, a, b = _game()
    activation = ENEMY_CONTROLLER.ygo_activation
    controller = _place(g, a.id, ENEMY_CONTROLLER, ZoneType.HAND)
    assert activation.options(g.state, a.id, controller) == []
    assert activation.refusal(g.state, a.id, controller, []) == \
        "Enemy Controller needs a face-up monster your opponent controls."

    ox = _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert activation.options(g.state, a.id, controller) == [[luster.id], [ox.id, luster.id]]
    assert activation.refusal(g.state, a.id, controller, [ox.id]) == \
        "Enemy Controller targets a face-up monster your opponent controls."
    assert activation.refusal(g.state, a.id, controller, [luster.id, ox.id]) == \
        "Enemy Controller tributes 1 of yours to take 1 of theirs."

    act(g, a.id, "activate_spell", controller, [luster.id, ox.id])
    assert (ox.zone, luster.controller, luster.state.ygo_position) == (ZoneType.MONSTER_ZONE, b.id, "face_up_atk")


# --- Snatch Steal ---------------------------------------------------------------------------------

def test_snatch_steal_takes_control_while_it_stays_on_the_field():
    """Snatch Steal: "Take control of 1 opponent's face-up monster." Destroyed by Mystical Space
    Typhoon, it leaves the field, and the monster goes back."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    snatch = _place(g, a.id, SNATCH_STEAL, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", snatch, [luster.id])

    assert events and reason is None
    assert zone_of(g, luster) == f"monster_zone_{a.id}" and luster.controller == a.id
    assert snatch.zone == ZoneType.SPELL_TRAP_ZONE and snatch.state.equipped_to == luster.id

    typhoon = _place(g, b.id, MYSTICAL_SPACE_TYPHOON, ZoneType.HAND)
    act(g, b.id, "activate_spell", typhoon, [snatch.id])

    assert snatch.zone == ZoneType.GRAVEYARD
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id
    assert luster.state.ygo_position == "face_up_atk"


def test_snatch_steal_goes_to_the_graveyard_when_its_monster_leaves_the_field():
    """An Equip Spell whose monster leaves the field goes to the Graveyard (Dark Hole)."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    snatch = _place(g, a.id, SNATCH_STEAL, ZoneType.HAND)
    act(g, a.id, "activate_spell", snatch, [luster.id])

    act(g, a.id, "activate_spell", _place(g, a.id, DARK_HOLE, ZoneType.HAND))

    assert luster.id in g.state.zones[f"graveyard_{b.id}"].objects
    assert snatch.id in g.state.zones[f"graveyard_{a.id}"].objects and snatch.state.equipped_to is None


def test_snatch_steal_gives_its_owner_1000_lp_in_each_of_their_standby_phases():
    """Snatch Steal: "Its owner gains 1000 LP each of their Standby Phases": the taken monster's
    owner, in their own Standby Phase only."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, SNATCH_STEAL, ZoneType.HAND), [luster.id])

    g.turn_manager._enter_phase(a.id, YGOPhase.STANDBY)
    assert (a.lp, b.lp) == (8000, 8000)
    g.turn_manager._enter_phase(b.id, YGOPhase.STANDBY)
    assert (a.lp, b.lp) == (8000, 9000)


def test_snatch_steal_at_a_monster_with_no_room_is_refused():
    """Snatch Steal takes the monster to your field: with your Monster Zone full it is refused."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    for _ in range(5):
        _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    snatch = _place(g, a.id, SNATCH_STEAL, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", snatch, [luster.id])

    assert (events, reason) == ([], "Snatch Steal targets a face-up monster your opponent controls, with room.")
    assert snatch.zone == ZoneType.HAND and luster.controller == b.id


# --- Call of the Haunted --------------------------------------------------------------------------

def test_call_of_the_haunted_revives_and_its_monster_is_destroyed_when_it_leaves():
    """Call of the Haunted: "Special Summon 1 monster from your GY. If this card leaves, destroy
    that monster." Mystical Space Typhoon destroys it, and the revived monster is destroyed."""
    g, a, b = _game()
    dead = _place(g, a.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    call = set_card(g, a.id, CALL_OF_THE_HAUNTED)

    events, reason = act(g, a.id, "activate_trap", call, [dead.id])

    assert reason is None and EventType.YGO_SPECIAL_SUMMON in _types(events)
    assert zone_of(g, dead) == f"monster_zone_{a.id}" and dead.state.ygo_position == "face_up_atk"
    assert call.zone == ZoneType.SPELL_TRAP_ZONE and not call.state.face_down

    act(g, b.id, "activate_spell", _place(g, b.id, MYSTICAL_SPACE_TYPHOON, ZoneType.HAND), [call.id])

    assert call.zone == ZoneType.GRAVEYARD and dead.zone == ZoneType.GRAVEYARD
    assert any(e.type == EventType.YGO_DESTROYED and e.payload["card_id"] == dead.id for e in g.state.event_log)


def test_call_of_the_haunted_with_an_empty_graveyard_is_refused():
    """Call of the Haunted targets a monster in your Graveyard: with none it is refused."""
    g, a, _b = _game()
    call = set_card(g, a.id, CALL_OF_THE_HAUNTED)

    events, reason = act(g, a.id, "activate_trap", call)

    assert (events, reason) == ([], "Choose a target for Call of the Haunted: "
                                    "a monster in your Graveyard, with room.")
    assert call.state.face_down and call.zone == ZoneType.SPELL_TRAP_ZONE


# --- Sword of Dark Destruction --------------------------------------------------------------------

def test_sword_of_dark_destruction_gives_a_dark_monster_400_atk_and_takes_200_def():
    """Sword of Dark Destruction: "Equip to a DARK monster: it gains 400 ATK and loses 200 DEF."
    The change lasts while it equips the monster; destroyed, it goes."""
    g, a, b = _game()
    blade = _place(g, a.id, DARK_BLADE, ZoneType.MONSTER_ZONE)  # 1800 / 1500, DARK
    sword = _place(g, a.id, SWORD_OF_DARK_DESTRUCTION, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", sword, [blade.id])

    assert events and reason is None
    assert (get_ygo_atk(blade, g.state), get_ygo_def(blade, g.state)) == (2200, 1300)
    act(g, b.id, "activate_spell", _place(g, b.id, MYSTICAL_SPACE_TYPHOON, ZoneType.HAND), [sword.id])
    assert (get_ygo_atk(blade, g.state), get_ygo_def(blade, g.state)) == (1800, 1500)


def test_sword_of_dark_destruction_goes_to_the_graveyard_when_its_monster_leaves():
    """An Equip Spell whose monster leaves the field goes to the Graveyard; the monster, back on
    the field later, has its printed ATK."""
    g, a, b = _game()
    imp = _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)  # 1300, DARK, the opponent's
    sword = _place(g, a.id, SWORD_OF_DARK_DESTRUCTION, ZoneType.HAND)
    act(g, a.id, "activate_spell", sword, [imp.id])
    assert get_ygo_atk(imp, g.state) == 1700

    act(g, a.id, "activate_spell", _place(g, a.id, DARK_HOLE, ZoneType.HAND))

    assert sword.zone == ZoneType.GRAVEYARD and imp.zone == ZoneType.GRAVEYARD
    assert sword.state.equipped_to is None and get_ygo_atk(imp, g.state) == 1300


def test_sword_of_dark_destruction_at_a_monster_that_is_not_dark_is_refused():
    """Sword of Dark Destruction targets a DARK monster: Luster Dragon (WIND) is refused."""
    g, a, _b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    sword = _place(g, a.id, SWORD_OF_DARK_DESTRUCTION, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", sword, [luster.id])

    assert (events, reason) == ([], "Sword of Dark Destruction targets a face-up DARK monster on the field.")
    assert sword.zone == ZoneType.HAND and get_ygo_atk(luster, g.state) == 1900


# --- Interdimensional Matter Transporter ----------------------------------------------------------

def test_interdimensional_matter_transporter_banishes_until_the_end_phase():
    """Interdimensional Matter Transporter: "Banish 1 face-up monster you control until the End
    Phase." It comes back in the position it left in."""
    g, a, _b = _game()
    ox = _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE, position="face_up_def")
    transporter = set_card(g, a.id, INTERDIMENSIONAL_MATTER_TRANSPORTER)

    events, reason = act(g, a.id, "activate_trap", transporter, [ox.id])

    assert reason is None and EventType.YGO_BANISH in _types(events)
    assert ox.zone == ZoneType.EXILE and zone_of(g, ox) == f"banished_{a.id}"
    assert transporter.zone == ZoneType.GRAVEYARD

    end_phase(g, a.id)
    assert zone_of(g, ox) == f"monster_zone_{a.id}" and ox.controller == a.id
    assert ox.state.ygo_position == "face_up_def"
    end_phase(g, a.id)  # the return happens once
    assert zone_of(g, ox) == f"monster_zone_{a.id}"


def test_interdimensional_matter_transporter_with_no_room_at_the_end_phase_sends_it_to_the_graveyard():
    """Banished until the End Phase, with every Monster Zone filled meanwhile: it goes to the
    Graveyard (the reading of the official rule a return with no room follows)."""
    g, a, _b = _game()
    ox = _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_trap", set_card(g, a.id, INTERDIMENSIONAL_MATTER_TRANSPORTER), [ox.id])
    for _ in range(5):
        _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    zone = g.state.zones[f"monster_zone_{a.id}"]
    zone.objects[:] = [oid for oid in zone.objects if oid]  # five Lusters in the five slots

    end_phase(g, a.id)
    assert ox.zone == ZoneType.GRAVEYARD and len(_ids(g, f"monster_zone_{a.id}")) == 5


def test_a_monster_banished_by_its_taker_comes_back_to_its_owner():
    """A monster Brain Control took, banished by Interdimensional Matter Transporter, comes back
    at the End Phase to its owner's field, as a banished card returns: it does not stay taken."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, BRAIN_CONTROL, ZoneType.HAND), [luster.id])
    act(g, a.id, "activate_trap", set_card(g, a.id, INTERDIMENSIONAL_MATTER_TRANSPORTER), [luster.id])
    assert luster.zone == ZoneType.EXILE

    end_phase(g, a.id)
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id


# --- A fork and a pickle carry the links and the returns ------------------------------------------

def _board_with_every_link():
    """A game holding each card this unit changed, mid-turn: Snatch Steal and Sword of Dark
    Destruction equipped, Call of the Haunted's monster revived, a monster Enemy Controller took,
    one Brain Control took and one Interdimensional Matter Transporter banished, each due back at
    the End Phase, and Armed Dragon LV5 and LV7 and Tribe-Infecting Virus on the field."""
    g, a, b = _game()
    stolen = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, SNATCH_STEAL, ZoneType.HAND), [stolen.id])
    blade = _place(g, a.id, DARK_BLADE, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, SWORD_OF_DARK_DESTRUCTION, ZoneType.HAND), [blade.id])
    dead = _place(g, a.id, BATTLE_OX, ZoneType.GRAVEYARD)
    act(g, a.id, "activate_trap", set_card(g, a.id, CALL_OF_THE_HAUNTED), [dead.id])
    tribute = _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    taken = _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, ENEMY_CONTROLLER, ZoneType.HAND), [tribute.id, taken.id])
    away = _place(g, b.id, DARK_BLADE, ZoneType.MONSTER_ZONE)
    act(g, b.id, "activate_trap", set_card(g, b.id, INTERDIMENSIONAL_MATTER_TRANSPORTER), [away.id])
    controlled = _place(g, b.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    act(g, a.id, "activate_spell", _place(g, a.id, BRAIN_CONTROL, ZoneType.HAND), [controlled.id])
    for monster in (ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, TRIBE_INFECTING_VIRUS):
        _place(g, b.id, monster, ZoneType.MONSTER_ZONE)
    return g, a, b, {"stolen": stolen.id, "blade": blade.id, "taken": taken.id, "away": away.id,
                     "controlled": controlled.id}


def _where(g, ids):
    return {name: (zone_of(g, g.state.objects[oid]), g.state.objects[oid].controller) for name, oid in ids.items()}


def test_a_fork_between_the_activations_and_the_end_phase_points_only_at_itself():
    """No interceptor of a fork reaches into the original game, and the End Phase returns of the
    fork happen in the fork only."""
    g, a, b, ids = _board_with_every_link()
    before = _where(g, ids)
    copy = fork(g)

    to_original, to_copy = closure_census(copy, g)
    assert to_original == 0 and to_copy > 0

    copy.turn_manager._enter_phase(a.id, YGOPhase.END)
    assert _where(g, ids) == before
    after = _where(copy, ids)
    assert after["taken"] == after["away"] == after["controlled"] == (f"monster_zone_{b.id}", b.id)
    assert get_ygo_atk(copy.state.objects[ids["blade"]], copy.state) == 2200


def test_a_pickled_game_keeps_each_card_and_its_pending_returns():
    """cloudpickle round trip of the game: each changed card on the field still works in the
    copy, and the copy's End Phase returns fire on the copy only."""
    g, a, b, ids = _board_with_every_link()
    before = _where(g, ids)
    copy = cloudpickle.loads(cloudpickle.dumps(g))

    assert _where(copy, ids) == before
    assert get_ygo_atk(copy.state.objects[ids["blade"]], copy.state) == 2200
    copy.turn_manager._enter_phase(a.id, YGOPhase.END)

    assert _where(g, ids) == before
    after = _where(copy, ids)
    assert after["taken"] == after["away"] == after["controlled"] == (f"monster_zone_{b.id}", b.id)
    assert after["stolen"] == (f"monster_zone_{a.id}", a.id)  # Snatch Steal stays

    # The copy's Tribe-Infecting Virus discards the card its player picks, in the copy only.
    virus = next(o for o in copy.state.objects.values()
                 if o.name == "Tribe-Infecting Virus" and o.zone == ZoneType.MONSTER_ZONE)
    pick = _place(copy, b.id, DARK_HOLE, ZoneType.HAND)
    _place(copy, b.id, BATTLE_OX, ZoneType.HAND)
    act(copy, b.id, "activate_monster_effect", virus, [pick.id])
    assert pick.zone == ZoneType.GRAVEYARD
    assert getattr(g.state.objects[virus.id].state, "ignition_used_turn", None) is None
