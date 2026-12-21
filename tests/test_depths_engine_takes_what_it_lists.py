"""A card goes only where its rules let it, and the engine takes only what ``legal_actions`` lists.

Regression (DEP-10 step 1.6): at the wave-6 cut ``depths.attach`` checked neither the attachment's
type nor its host (a Coastal Raider "attached" to its own Flagship and left the hand), a Crew attached
to the Flagship, ``cast_spell`` took and logged a target for a card that takes none (Saturation
Strike), and ``activate_ability`` took targets an ability does not take (Salvage Diver). Each is now
refused before anything is paid, in at most five words, and ``legal_actions`` lists the same.

The legacy medium bot aims every Action at an opposing Vessel: its path drops a target the card or
ability does not take (``legacy_move``), so it plays as before.
"""
from __future__ import annotations

import copy

from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from src.engine.depths_actions import DepthsAction
from src.engine.types import EventType, ZoneType
from tests.test_depths_actions import new_game


def _seat_game():
    game = new_game(5, "SUBS_carrier", "SUBS_wolfpack")
    seat = A.decision(game).seat
    game.state.players[seat].tc = game.state.players[seat].sc = 10
    return game, seat


def _in(game, seat: str, name: str, zone=ZoneType.HAND):
    card_def = DEPTHS_CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=seat, zone=zone,
                             characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def)
    if zone == ZoneType.BATTLEFIELD:
        obj.state.depth_band, obj.state.summoning_sickness = DepthBand.PERISCOPE, False
    return obj


def _enemy_vessel(game, seat: str):
    return next(o for o in game.state.objects.values()
                if o.zone == ZoneType.BATTLEFIELD and o.controller != seat and depths.is_vessel(o))


def _refused_and_nothing_spent(game, seat: str, action: DepthsAction, reason: str, card) -> None:
    zone = card.zone
    pools = (game.state.players[seat].tc, game.state.players[seat].sc)
    start = len(game.state.event_log)
    assert A.apply(game, action)[:2] == (False, reason)
    assert (game.state.players[seat].tc, game.state.players[seat].sc) == pools
    assert game.state.event_log[start:] == []
    assert card.zone == zone


def test_a_vessel_does_not_attach_to_its_own_flagship():
    game, seat = _seat_game()
    raider = _in(game, seat, "Coastal Raider")
    flagship = depths.get_flagship(seat, game.state)

    _refused_and_nothing_spent(game, seat, DepthsAction("attach", seat, raider.id, (flagship.id,)),
                               "Not a Crew or Weapon", raider)
    assert raider.zone == ZoneType.HAND


def test_a_crew_does_not_attach_to_the_flagship_and_is_not_offered_there():
    game, seat = _seat_game()
    crew = _in(game, seat, "Frenzied Torpedo Mate")
    flagship = depths.get_flagship(seat, game.state)
    host = _in(game, seat, "Coastal Raider", ZoneType.BATTLEFIELD)

    listed = {a.targets[0]: a.disabled_reason for a in A.legal_actions(game, seat)
              if a.kind == "attach" and a.card == crew.id}
    assert listed == {flagship.id: "Can't attach to a Flagship", host.id: None}
    _refused_and_nothing_spent(game, seat, DepthsAction("attach", seat, crew.id, (flagship.id,)),
                               "Can't attach to a Flagship", crew)
    assert crew.zone == ZoneType.HAND
    assert A.apply(game, DepthsAction("attach", seat, crew.id, (host.id,)))[:2] == (True, "Attached")


def test_a_card_that_takes_no_target_is_refused_one():
    game, seat = _seat_game()
    strike = _in(game, seat, "Saturation Strike")
    assert not getattr(strike.card_def, "depths_target", None)

    _refused_and_nothing_spent(game, seat, DepthsAction("cast", seat, strike.id, (_enemy_vessel(game, seat).id,)),
                               "Takes no target", strike)
    start = len(game.state.event_log)
    assert A.apply(game, DepthsAction("cast", seat, strike.id))[0]
    assert [e.payload["targets"] for e in game.state.event_log[start:] if e.type == EventType.SPELL_CAST] == [[]]


def test_an_ability_is_refused_more_targets_than_it_takes():
    game, seat = _seat_game()
    diver = _in(game, seat, "Salvage Diver", ZoneType.BATTLEFIELD)
    assert diver.state.activated_abilities[0].targets_required == 0

    _refused_and_nothing_spent(game, seat, DepthsAction("activate", seat, diver.id, (_enemy_vessel(game, seat).id,)),
                               "Takes no target", diver)


def test_the_legacy_bots_target_for_a_card_that_takes_none_is_dropped():
    game, seat = _seat_game()
    strike = _in(game, seat, "Saturation Strike")
    d = A.decision(game)
    request = {"action_type": A.ACTION_CAST_SPELL, "card_id": strike.id, "targets": [_enemy_vessel(game, seat).id]}

    assert A.legacy_actions(game, d, request) == [DepthsAction("cast", seat, strike.id)]
    assert A.from_request(game, seat, request)[0].targets == (request["targets"][0],)
