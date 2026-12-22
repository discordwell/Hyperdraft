"""A minion brought back from the graveyard to the battlefield comes back as printed.

Heiter, Priest of the Goddess (Frierenrift) resurrects a minion with
``RETURN_FROM_GRAVEYARD``, which moves it from the graveyard to the
battlefield. The Hearthstone reset of a minion's damage, keyword flags, P/T
modifiers and characteristics ran only for a minion bound for the hand or the
library, so a Chillwind Yeti that died at +3 Attack came back a 7/5, and a
minion that had lost its Divine Shield came back without it.
"""

from __future__ import annotations

from src.cards.hearthstone import classic
from src.cards.hearthstone.frierenrift import HEITER_PRIEST_OF_THE_GODDESS
from src.engine.queries import get_power, get_toughness
from src.engine.types import Event, EventType, ZoneType
from tests.test_frierenrift_legendaries import make_battlefield_minion, new_frierenrift_game
from tests.test_hearthstone_play import _game, _make


def _buff(game, minion, power):
    game.emit(Event(type=EventType.PT_MODIFICATION, payload={
        "object_id": minion.id, "power_mod": power, "toughness_mod": 0, "duration": "permanent"},
        source=minion.id))


def _destroy(game, minion):
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": minion.id}))
    assert minion.zone == ZoneType.GRAVEYARD


def _stats(game, minion):
    return get_power(minion, game.state), get_toughness(minion, game.state)


def test_a_buffed_minion_returned_from_the_graveyard_is_as_printed():
    game, a, _ = _game()
    yeti = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    _buff(game, yeti, 3)
    assert _stats(game, yeti) == (7, 5)
    _destroy(game, yeti)

    game.emit(Event(type=EventType.RETURN_FROM_GRAVEYARD, payload={
        "object_id": yeti.id, "player": a.id, "destination": "battlefield"}))

    assert yeti.zone == ZoneType.BATTLEFIELD
    assert _stats(game, yeti) == (4, 5)
    assert list(getattr(yeti.state, "pt_modifiers", [])) == []
    assert yeti.state.summoning_sickness


def test_heiters_deathrattle_resurrects_the_cheapest_minion_as_printed():
    game, p1, _ = new_frierenrift_game()
    yeti = make_battlefield_minion(game, classic.CHILLWIND_YETI, p1)
    _buff(game, yeti, 3)
    _destroy(game, yeti)
    ogre = make_battlefield_minion(game, classic.BOULDERFIST_OGRE, p1)
    _destroy(game, ogre)
    heiter = make_battlefield_minion(game, HEITER_PRIEST_OF_THE_GODDESS, p1)

    _destroy(game, heiter)

    assert yeti.zone == ZoneType.BATTLEFIELD, "Heiter resurrects the cheapest minion"
    assert ogre.zone == ZoneType.GRAVEYARD
    assert _stats(game, yeti) == (4, 5)
    assert list(getattr(yeti.state, "pt_modifiers", [])) == []


def test_a_minion_resurrected_after_losing_its_divine_shield_has_it_again():
    game, a, _ = _game()
    squire = _make(game, classic.ARGENT_SQUIRE, a.id, ZoneType.BATTLEFIELD)
    assert squire.state.divine_shield is True
    # Silenced before it died: its keywords and the flag are gone.
    game.emit(Event(type=EventType.SILENCE_TARGET, payload={"target": squire.id}))
    assert squire.state.divine_shield is False
    _destroy(game, squire)

    game.emit(Event(type=EventType.RETURN_FROM_GRAVEYARD, payload={
        "object_id": squire.id, "player": a.id, "destination": "battlefield"}))

    assert squire.zone == ZoneType.BATTLEFIELD
    assert squire.state.divine_shield is True


def test_a_minion_returned_to_the_hand_is_still_reset():
    game, a, _ = _game()
    yeti = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    _buff(game, yeti, 3)

    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": yeti.id}))

    assert yeti.zone == ZoneType.HAND
    assert _stats(game, yeti) == (4, 5)
    assert list(getattr(yeti.state, "pt_modifiers", [])) == []
