"""A targeted card hits the target sent with it, an X card reads its X, and a bad target is refused before paying (DEP-6).

Regressions, failing at the wave-4 base (360f486bf): ``cast_spell`` put the
sent targets only in the ``SPELL_CAST`` event, so Crush-Depth Charges always
hit the opposing Vessel with the most hull, the enemy Flagship; nothing set X,
so Contingency Plan and Final Surge did nothing; Wire-Guided Spread checked its
range inside its effect, after its 1T was paid.
"""

from __future__ import annotations

import pytest

from depths_card_rig import battlefield, new_game, pools, put
from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine.depths import DepthBand, parse_charge_cost
from src.engine.queries import get_power, has_ability
from src.engine.types import Event, EventType, ZoneType

TARGETED = sorted(name for name, card in DEPTHS_CARDS.items() if getattr(card, "depths_target", None))
LANDS = {
    EventType.DAMAGE, EventType.PT_MODIFICATION, EventType.UNTAP, EventType.DEPTHS_DIVE,
    EventType.DEPTHS_DETECT, EventType.DEPTHS_BECOME_UNDETECTED, EventType.DAMAGE_REMOVE,
    EventType.COUNTER_ADDED,
}


def _cast(game, player, name, **kwargs):
    card = put(game, player, name, ZoneType.HAND)
    return card, depths.cast_spell(game, player.id, card_id=card.id, **kwargs)


def _damage_to(game, target, since: int) -> int:
    return sum(int(ev.payload.get("amount", 0) or 0) for ev in game.state.event_log[since:]
               if ev.type == EventType.DAMAGE and ev.payload.get("target") == target.id
               and ev.status.name != "PREVENTED")


# ---------------------------------------------------------------------------
# Crush-Depth Charges and Quiet Reload
# ---------------------------------------------------------------------------

def _charges_board():
    game, me, opp = new_game()
    raider = put(game, opp, "Coastal Raider", band=DepthBand.SURFACE)
    probe = put(game, opp, "Bottom-Crawler Probe", band=DepthBand.DEEP)
    me.tc = me.sc = 2
    return game, me, opp, raider, probe


def test_crush_depth_charges_hits_the_vessel_it_is_sent():
    game, me, opp, raider, probe = _charges_board()
    flagship = depths.get_flagship(opp.id, game.state)
    since = len(game.state.event_log)

    _card, (ok, message, _) = _cast(game, me, "Crush-Depth Charges", targets=[raider.id])

    assert ok, message
    assert (_damage_to(game, raider, since), _damage_to(game, probe, since), _damage_to(game, flagship, since)) == (4, 0, 0)


def test_crush_depth_charges_with_no_target_hits_the_opposing_vessel_with_most_hull():
    game, me, opp, raider, probe = _charges_board()
    flagship = depths.get_flagship(opp.id, game.state)
    since = len(game.state.event_log)

    _card, (ok, message, _) = _cast(game, me, "Crush-Depth Charges")

    assert ok, message
    assert (_damage_to(game, probe, since), _damage_to(game, flagship, since)) == (4, 0)


def test_crush_depth_charges_may_not_target_the_flagship():
    game, me, opp, _raider, _probe = _charges_board()
    flagship = depths.get_flagship(opp.id, game.state)

    card, (ok, message, events) = _cast(game, me, "Crush-Depth Charges", targets=[flagship.id])

    assert (ok, message, events) == (False, "Can't target a Flagship", [])
    assert card.zone == ZoneType.HAND
    assert pools(me) == (2, 2)


def test_quiet_reload_sent_an_opposing_vessel_is_refused_and_pays_nothing():
    game, me, opp, raider, _probe = _charges_board()

    card, (ok, message, _) = _cast(game, me, "Quiet Reload", targets=[raider.id])

    assert (ok, message) == (False, "Target a Vessel you control")
    assert card.zone == ZoneType.HAND
    assert pools(me) == (2, 2)


# ---------------------------------------------------------------------------
# Every card with depths_target, computed from the cards
# ---------------------------------------------------------------------------

def _board():
    """Two of each kind of target on each side, so a card's own pick leaves one it did not choose."""
    game, me, opp = new_game()
    for owner in (me, opp):
        for name, band, damage in (
            ("Pack Runner", DepthBand.MID, 1), ("Pack Runner", DepthBand.DEEP, 2),
            ("Type-XXI Phantom", DepthBand.MID, 0), ("Pilot Cadet", DepthBand.SURFACE, 0),
            ("Pilot Cadet", DepthBand.SURFACE, 0), ("Pilot Cadet", DepthBand.SURFACE, 0),
            ("Escort Carrier", DepthBand.PERISCOPE, 1), ("Escort Carrier", DepthBand.PERISCOPE, 2),
        ):
            vessel = put(game, owner, name, band=band)
            vessel.state.damage = damage
            vessel.state.summoning_sickness = False
    me.tc = me.sc = 10
    return game, me, opp


def _landed_on(game, since: int) -> set[str]:
    return {
        ev.payload.get("object_id") or ev.payload.get("target")
        for ev in game.state.event_log[since:]
        if ev.type in LANDS and ev.status.name != "PREVENTED"
    }


def _x(name: str) -> dict:
    return {"x": 1} if parse_charge_cost(DEPTHS_CARDS[name].mana_cost).x_pool else {}


def _legal(game, me, name) -> list:
    spec = DEPTHS_CARDS[name].depths_target
    return [obj for obj in battlefield(game)
            if depths.target_refusal(game.state, me.id, None, obj.id, spec) is None]


@pytest.mark.parametrize("name", TARGETED)
def test_a_targeted_card_lands_on_the_target_it_is_sent(name):
    game, me, _opp = _board()
    since = len(game.state.event_log)
    _card, (ok, message, _) = _cast(game, me, name, **_x(name))
    assert ok, message
    own_pick = _landed_on(game, since)

    game, me, _opp = _board()
    target = next(obj for obj in _legal(game, me, name) if obj.id not in own_pick)
    since = len(game.state.event_log)
    _card, (ok, message, _) = _cast(game, me, name, targets=[target.id], **_x(name))

    assert ok, message
    assert target.id in _landed_on(game, since)


@pytest.mark.parametrize("name", TARGETED)
def test_a_targeted_card_sent_an_illegal_target_is_refused_before_paying(name):
    game, me, opp = _board()
    legal = {obj.id for obj in _legal(game, me, name)}
    in_hand = put(game, me, "Coastal Raider", ZoneType.HAND)
    candidates = battlefield(game) + [depths.get_flagship(opp.id, game.state), in_hand]
    illegal = next(obj for obj in candidates if obj.id not in legal)

    card, (ok, message, events) = _cast(game, me, name, targets=[illegal.id], **_x(name))

    assert (ok, events) == (False, [])
    assert message == depths.target_refusal(game.state, me.id, None, illegal.id, DEPTHS_CARDS[name].depths_target)
    assert card.zone == ZoneType.HAND
    assert pools(me) == (10, 10)


def test_eighteen_actions_name_their_target():
    assert len(TARGETED) == 18


# ---------------------------------------------------------------------------
# X
# ---------------------------------------------------------------------------

def test_contingency_plan_pays_x_and_gains_it_split_evenly():
    game, me, _opp = new_game()
    me.tc, me.sc = 4, 4

    _card, (ok, message, _) = _cast(game, me, "Contingency Plan", x=2)

    assert ok, message
    assert pools(me) == (4 - 1 + 1, 4 - 1 + 1)


def test_an_x_card_with_no_x_is_refused():
    game, me, _opp = new_game()
    me.tc, me.sc = 4, 4

    card, (ok, message, events) = _cast(game, me, "Contingency Plan")

    assert (ok, message, events) == (False, "Choose X", [])
    assert card.zone == ZoneType.HAND
    assert pools(me) == (4, 4)


def test_final_surge_gives_plus_x_and_homing_until_end_of_turn():
    game, me, _opp = new_game()
    raider = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    me.tc, me.sc = 2, 1

    _card, (ok, message, _) = _cast(game, me, "Final Surge", targets=[raider.id], x=3)

    assert ok, message
    assert get_power(raider, game.state) == 3 + 3
    assert has_ability(raider, "homing", game.state)
    assert pools(me) == (0, 0)


# ---------------------------------------------------------------------------
# Wire-Guided Spread checks its range before its cost
# ---------------------------------------------------------------------------

def _wire_guided(target_band: DepthBand):
    game, me, opp = new_game()
    host = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    weapon = put(game, me, "Wire-Guided Spread", ZoneType.HAND)
    me.tc = 2
    ok, message, _ = depths.attach(game, me.id, attachment_id=weapon.id, target_id=host.id)
    assert ok, message
    target = put(game, opp, "Type-XXI Phantom", band=target_band)
    me.tc, me.sc = 1, 0
    since = len(game.state.event_log)
    result = depths.activate_ability(game, me.id, source_id=host.id, ability_index=0, targets=[target.id])
    return game, me, weapon, target, since, result


def test_wire_guided_spread_out_of_range_is_refused_before_paying():
    _game, me, weapon, _target, _since, (ok, message, events) = _wire_guided(DepthBand.DEEP)

    assert (ok, message, events) == (False, "Out of range", [])
    assert pools(me) == (1, 0)
    assert getattr(weapon.state, "depths_weapon_charges", 3) == 3


def test_wire_guided_spread_in_range_deals_two_and_spends_a_charge():
    # Holds at the base too.
    game, me, weapon, target, since, (ok, message, _) = _wire_guided(DepthBand.MID)

    assert ok, message
    assert _damage_to(game, target, since) == 2
    assert pools(me) == (0, 0)
    assert weapon.state.depths_weapon_charges == 2


# ---------------------------------------------------------------------------
# Brace for Impact
# ---------------------------------------------------------------------------

def test_brace_for_impact_prevents_the_next_four_damage_this_turn():
    game, me, opp = new_game(turn=5)
    hull = put(game, me, "Type-IX Long Hunter", band=DepthBand.MID)  # 4/5
    me.tc, me.sc = 1, 1
    _card, (ok, message, _) = _cast(game, me, "Brace for Impact", targets=[hull.id])
    assert ok, message

    game.deal_damage(opp.id, hull.id, 3)
    assert hull.state.damage == 0
    game.deal_damage(opp.id, hull.id, 3)
    assert hull.state.damage == 2

    game.emit(Event(type=EventType.PHASE_END, payload={"phase": "surface"}))
    game.deal_damage(opp.id, hull.id, 1)
    assert hull.state.damage == 3
