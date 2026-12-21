"""The Yu-Gi-Oh! effect helpers in ``src/engine/yugioh_helpers.py``: a destroyed monster's slot
stays empty in place, a battle-damage trigger hears the monster that inflicted the damage, and a
revived card leaves the graveyard it was in.

Each test builds a game as ``tests/test_yugioh_battle.py`` does and drives the engine's own call:
``_execute_action`` for a card, ``emit`` for an event, the helper itself for a revive.
"""
from __future__ import annotations

from src.cards.yugioh.ygo_optimized import SPIRIT_REAPER
from src.cards.yugioh.ygo_starter import DARK_HOLE, LUSTER_DRAGON, MIRROR_FORCE
from src.engine.types import Event, EventType, ZoneType
from src.engine.yugioh_helpers import revive_from_graveyard
from tests.test_yugioh_battle import _game, _ids, _place


def _mirror_force_on_two_attackers_and_a_defender():
    """B holds Attack Position monsters in slots 0 and 1 and a Defense Position one in slot 2;
    A activates the Mirror Force it set on an earlier turn."""
    g, a, b = _game()
    attackers = [_place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
    defender = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_up_def")
    trap = _place(g, a.id, MIRROR_FORCE, ZoneType.SPELL_TRAP_ZONE)
    trap.state.face_down, trap.state.turns_set = True, 1
    events = g.turn_manager._execute_action(a.id, {"action_type": "activate_trap", "card_id": trap.id})
    return g, b, attackers, defender, events


def test_mirror_force_leaves_the_survivor_in_its_slot():
    g, b, attackers, defender, events = _mirror_force_on_two_attackers_and_a_defender()
    assert events
    assert g.state.zones[f"monster_zone_{b.id}"].objects == [None, None, defender.id]
    assert all(m.id in _ids(g, f"graveyard_{b.id}") for m in attackers)


def test_dark_hole_empties_every_slot_and_keeps_the_zone():
    g, a, b = _game()
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    for _ in range(2):
        _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    hole = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    events = g.turn_manager._execute_action(a.id, {"action_type": "activate_spell", "card_id": hole.id})
    assert events
    assert g.state.zones[f"monster_zone_{a.id}"].objects == [None]
    assert g.state.zones[f"monster_zone_{b.id}"].objects == [None, None]


def _spirit_reaper_and_a_held_card():
    g, a, b = _game()
    reaper = _place(g, a.id, SPIRIT_REAPER, ZoneType.MONSTER_ZONE)
    defender = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_up_def")
    held = _place(g, b.id, LUSTER_DRAGON, ZoneType.HAND)
    return g, a, b, reaper, defender, held


def test_damage_the_defender_inflicts_on_spirit_reapers_attack_discards_nothing():
    """The event names the monster that inflicted the damage in ``source``; a later unit may
    put the battle's attacker beside it, which must not fire the attacker's trigger."""
    g, a, b, reaper, defender, held = _spirit_reaper_and_a_held_card()
    g.emit(Event(type=EventType.YGO_BATTLE_DAMAGE,
                 payload={"player": a.id, "amount": 500, "source": defender.id, "attacker_id": reaper.id},
                 source=defender.id, controller=b.id))
    assert held.zone == ZoneType.HAND


def test_damage_spirit_reaper_inflicts_discards_a_card():
    """A guard: the trigger still hears the damage its own monster inflicts."""
    g, a, b, reaper, _defender, held = _spirit_reaper_and_a_held_card()
    g.emit(Event(type=EventType.YGO_BATTLE_DAMAGE,
                 payload={"player": b.id, "amount": 300, "source": reaper.id, "attacker_id": reaper.id},
                 source=reaper.id, controller=a.id))
    assert held.zone == ZoneType.GRAVEYARD


def test_a_revived_card_leaves_the_graveyard_that_held_it():
    """A card A owns, sitting in B's graveyard, revived by B: it is on B's field and in no
    graveyard."""
    g, a, b = _game()
    card = _place(g, b.id, LUSTER_DRAGON, ZoneType.GRAVEYARD, owner=a.id)
    events = revive_from_graveyard(g.state, b.id, card.id)
    assert [e.type for e in events] == [EventType.YGO_SPECIAL_SUMMON]
    assert card.id in _ids(g, f"monster_zone_{b.id}")
    assert card.id not in _ids(g, f"graveyard_{a.id}") + _ids(g, f"graveyard_{b.id}")
