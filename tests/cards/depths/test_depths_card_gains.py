"""A Depths card that prints a charge gain gains it, through one event (DEP-4).

Every card whose text says "gain" and names a charge has a row in ``GAINS``;
the list of cards is computed from the pool, so a new gain card fails here
until it has one. Each case fires the card's own trigger on a two-seat game,
checks the pools by what the text prints, checks that the card's
``DEPTHS_RESUPPLY`` events carry the true ``tc_gained`` and ``sc_gained``, and
runs again with both pools at 10 to show a gain stops there.

Regressions, failing at the wave-3 base (7851c1f6f): the SUBS cards sent the
gain already written into the event as ``tc_gained``, and the one handler
skipped such an event, so Resupply Run, Type-VII Veteran, Triton-Class,
Pressure Probe and others gained nothing; Periscope Watch and Compass Officer
read an attribute nothing writes; Silent Service Doctrine watched a marker
nothing emits; a drain wrote the pool and then reported it.
"""

from __future__ import annotations

import asyncio
import re

import pytest

from depths_card_rig import new_game, pools, put
from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine.depths import DepthBand, parse_charge_cost
from src.engine.depths_combat import AttackerSpec, DepthsCombatManager
from src.engine.types import CardType, Event, EventType, ZoneType

GAIN_WORD = re.compile(r"\bgain", re.IGNORECASE)
CHARGE_WORD = re.compile(r"\b(TC|SC|Torpedo|Sonar|charges?)\b")
GAIN_CARDS = sorted(
    name for name, card in DEPTHS_CARDS.items()
    if GAIN_WORD.search(card.text or "") and CHARGE_WORD.search(card.text or "")
)
DIVE_COST = (0, 1)


def _cost(cost_text: str) -> tuple[int, int]:
    cost = parse_charge_cost(cost_text)
    assert cost.hybrid == 0 and cost.x_pool is None, cost_text
    return (cost.torpedo, cost.sonar)


def _ready(vessel) -> None:
    vessel.state.summoning_sickness = False


# ---------------------------------------------------------------------------
# How each card's trigger fires. Each sets the board up, sets the pools to
# ``start`` and fires, returning the charges the firing step itself paid.
# ---------------------------------------------------------------------------

X = 2  # An X card is cast with X=2, paid 1 from each pool when they are level.


def _cast(game, me, opp, name, start):
    put(game, me, "Pack Runner", band=DepthBand.MID)
    put(game, opp, "Coastal Raider", band=DepthBand.SURFACE)
    spell = put(game, me, name, ZoneType.HAND)
    me.tc, me.sc = start
    if parse_charge_cost(spell.characteristics.mana_cost).x_pool:
        assert start[0] == start[1]
        ok, message, _ = depths.cast_spell(game, me.id, card_id=spell.id, x=X)
        assert ok, message
        return (X // 2, X // 2)
    ok, message, _ = depths.cast_spell(game, me.id, card_id=spell.id)
    assert ok, message
    return _cost(spell.characteristics.mana_cost)


def _activate(index):
    def fire(game, me, opp, name, start):
        source = put(game, me, name, band=DepthBand.PERISCOPE)
        ability = source.state.activated_abilities[index]
        me.tc, me.sc = start
        ok, message, _ = depths.activate_ability(game, me.id, source_id=source.id, ability_index=index)
        assert ok, message
        return _cost(ability.cost_text)
    return fire


def _granted(game, me, opp, name, start):
    """A Weapon's ability, granted to its host, activated from the host."""
    host = put(game, me, "Coastal Raider", band=DepthBand.PERISCOPE)
    weapon = put(game, me, name, ZoneType.HAND)
    me.tc = me.sc = 10
    ok, message, _ = depths.attach(game, me.id, attachment_id=weapon.id, target_id=host.id)
    assert ok, message
    ability = host.state.activated_abilities[0]
    me.tc, me.sc = start
    ok, message, _ = depths.activate_ability(game, me.id, source_id=host.id, ability_index=0)
    assert ok, message
    return _cost(ability.cost_text)


def _phase(phase, *, attached=False):
    def fire(game, me, opp, name, start):
        if attached:
            host = put(game, me, "Coastal Raider", band=DepthBand.PERISCOPE)
            crew = put(game, me, name, ZoneType.HAND)
            me.tc = me.sc = 10
            ok, message, _ = depths.attach(game, me.id, attachment_id=crew.id, target_id=host.id)
            assert ok, message
        else:
            put(game, me, name, band=DepthBand.PERISCOPE)
        me.tc, me.sc = start
        game.state.active_player = me.id
        game.emit(Event(type=EventType.PHASE_START, payload={"phase": phase, "player": me.id}))
        return (0, 0)
    return fire


def _dive(from_band):
    def fire(game, me, opp, name, start):
        vessel = put(game, me, name, band=from_band)
        me.tc, me.sc = start
        ok, message, _ = depths.dive_vessel(game, me.id, vessel_id=vessel.id)
        assert ok, message
        return DIVE_COST
    return fire


def _sunk(game, me, opp, name, start):
    vessel = put(game, me, name, band=DepthBand.PERISCOPE)
    me.tc, me.sc = start
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": vessel.id}))
    assert vessel.zone == ZoneType.GRAVEYARD
    return (0, 0)


def _attack(game, me, attackers):
    flagship = depths.get_flagship(next(pid for pid in game.state.players if pid != me.id), game.state)
    specs = [AttackerSpec(vessel_id=v.id, target_id=flagship.id, firing_depth_band=v.state.depth_band)
             for v in attackers]
    ok, message, accepted = DepthsCombatManager().declare_attackers(game.state, specs)
    assert ok and len(accepted) == len(specs), message


def _attacks(game, me, opp, name, start):
    vessel = put(game, me, name, band=DepthBand.PERISCOPE)
    _ready(vessel)
    me.tc, me.sc = start
    _attack(game, me, [vessel])
    return (0, 0)


def _attacks_in_a_pack(game, me, opp, name, start):
    pack = [put(game, me, name, band=DepthBand.PERISCOPE)]
    pack += [put(game, me, "Pack Runner", band=DepthBand.PERISCOPE) for _ in range(2)]
    for vessel in pack:
        _ready(vessel)
    me.tc, me.sc = start
    _attack(game, me, pack)
    return (0, 0)


def _equipped_attacks(game, me, opp, name, start):
    host = put(game, me, "Pack Runner", band=DepthBand.PERISCOPE)
    _ready(host)
    crew = put(game, me, name, ZoneType.HAND)
    me.tc = me.sc = 10
    ok, message, _ = depths.attach(game, me.id, attachment_id=crew.id, target_id=host.id)
    assert ok, message
    me.tc, me.sc = start
    _attack(game, me, [host])
    return (0, 0)


def _drone_made(game, me, opp, name, start):
    put(game, me, name)
    me.tc, me.sc = start
    game.emit(Event(type=EventType.OBJECT_CREATED, payload={
        "name": "Drone", "controller": me.id, "owner": me.id, "types": {CardType.DEPTHS_VESSEL},
        "subtypes": {"Drone"}, "power": 2, "toughness": 1, "depth_band": DepthBand.SURFACE, "is_token": True,
    }))
    return (0, 0)


def _vessel_deployed(game, me, opp, name, start):
    put(game, me, name)
    raider = put(game, me, "Coastal Raider", ZoneType.HAND)
    me.tc, me.sc = start
    ok, message, _ = depths.deploy_vessel(game, me.id, card_id=raider.id)
    assert ok, message
    return _cost(raider.characteristics.mana_cost)


def _vessel_undetected(game, me, opp, name, start):
    put(game, me, name)
    vessel = put(game, me, "Coastal Raider", band=DepthBand.PERISCOPE)
    vessel.state.detected = True
    me.tc, me.sc = start
    game.emit(Event(type=EventType.DEPTHS_BECOME_UNDETECTED, payload={"object_id": vessel.id},
                    source=vessel.id, controller=me.id))
    assert vessel.state.detected is False
    return (0, 0)


CAST, SURFACE, VENT = _cast, _phase("surface"), _dive(DepthBand.MID)
CRUSH_DIVE, SALVAGE = _dive(DepthBand.DEEP), _sunk

# name -> (how its trigger fires, the (TC, SC) its text prints)
GAINS = {
    "Resupply Run": (CAST, (1, 1)),
    "Chart Plot": (CAST, (0, 1)),
    "Quiet Reload": (CAST, (2, 0)),
    "Contingency Plan": (CAST, (1, 1)),
    "Abyssal Feeding": (CAST, (0, 2)),
    "Crossing the Shelf": (CAST, (0, 1)),
    "Crush Ration": (CAST, (0, 1)),
    "Field Notes": (CAST, (0, 1)),
    "Thermal Plume": (CAST, (0, 1)),
    "Deep Thesis": (CAST, (0, 1)),
    "Flare Order": (CAST, (1, 0)),
    "Jury-Rig": (CAST, (1, 0)),
    "Rift Valve": (CAST, (1, 0)),
    "Grant Extension": (CAST, (1, 1)),
    "Battery Reroute": (_activate(0), (0, 1)),
    "Winch Engine": (_activate(0), (1, 0)),
    "Glass-Sphere Observer": (_activate(0), (1, 0)),
    "Magma Intake": (_granted, (1, 0)),
    "Bathymetry Intern": (SURFACE, (0, 1)),
    "Mine Tender": (SURFACE, (0, 1)),
    "Minefield Manual": (SURFACE, (0, 1)),
    "Research Grant": (SURFACE, (0, 1)),
    "Ventfield Doctrine": (SURFACE, (0, 1)),
    "Quartermaster Sato": (SURFACE, (1, 0)),
    "Salvage Code": (SURFACE, (1, 0)),
    "Convoy Charter": (SURFACE, (1, 1)),
    "Salvage Rights": (SURFACE, (1, 1)),
    "Bluewire Mechanic": (SURFACE, (0, 1)),
    "Kelp Data Mule": (SURFACE, (1, 0)),
    "Lava Shelf Monitor": (SURFACE, (0, 1)),
    "Merchant Sub Hauler": (SURFACE, (1, 0)),
    "Molten Battery Tender": (SURFACE, (1, 0)),
    "Specimen Skiff": (SURFACE, (0, 1)),
    "Periscope Watch": (_phase("dive", attached=True), (0, 1)),
    "Admiral of the Vents": (VENT, (1, 1)),
    "Black Smoker": (VENT, (0, 1)),
    "Geyser Runner": (VENT, (1, 0)),
    "Pressure Calf": (VENT, (0, 1)),
    "Sulfur Skiff": (VENT, (1, 0)),
    "Vent Minnow": (VENT, (0, 1)),
    "Blackwater Eel": (VENT, (0, 1)),
    "Fumarole Listener": (VENT, (0, 1)),
    "Kelp-Heat Tender": (VENT, (0, 1)),
    "Ridgeback Whale": (VENT, (1, 0)),
    "Riftline Surveyor": (VENT, (0, 1)),
    "Thermal Needle": (VENT, (1, 0)),
    "Trench Heat Cart": (VENT, (1, 0)),
    "Vent-Eater Kraken": (VENT, (1, 1)),
    "Warm Current Scout": (VENT, (0, 1)),
    "Bonefield Tug": (SALVAGE, (1, 1)),
    "Hull Picker": (SALVAGE, (0, 1)),
    "Scrap Skimmer": (SALVAGE, (1, 0)),
    "Chainhook Veteran": (SALVAGE, (1, 0)),
    "Debris Field Scavenger": (SALVAGE, (1, 1)),
    "Deep Locker Tender": (SALVAGE, (0, 2)),
    "Grave Current Serpent": (SALVAGE, (0, 2)),
    "Invoice Wrecker": (SALVAGE, (0, 1)),
    "Rusted Knife Sub": (SALVAGE, (1, 0)),
    "Titanic Bone Saw": (SALVAGE, (2, 0)),
    "Tripline Skiff": (SALVAGE, (0, 1)),
    "Pressure Probe": (CRUSH_DIVE, (0, 1)),
    "Stalker Sub": (CRUSH_DIVE, (0, 1)),
    "Triton-Class": (_dive(DepthBand.SURFACE), (2, 0)),
    "Type-VII Veteran": (_attacks, (1, 0)),
    "Iron Bow Crew": (_equipped_attacks, (1, 0)),
    "Type-IX Long Hunter": (_attacks_in_a_pack, (2, 0)),
    "Air Group Doctrine": (_drone_made, (1, 0)),
    "Captain's Bell": (_vessel_deployed, (1, 0)),
    "Silent Service Doctrine": (_vessel_undetected, (0, 1)),
}



def _gained(game, me, since: int) -> tuple[int, int]:
    """What the DEPTHS_RESUPPLY events for ``me`` since ``since`` say really changed."""
    events = [ev for ev in game.state.event_log[since:]
              if ev.type == EventType.DEPTHS_RESUPPLY and ev.payload.get("player") == me.id]
    return (sum(ev.payload["tc_gained"] for ev in events), sum(ev.payload["sc_gained"] for ev in events))


def _fire(name, start):
    game, me, opp = new_game(turn=9)
    fire, gain = GAINS[name]
    since = len(game.state.event_log)
    paid = fire(game, me, opp, name, start)
    expected = tuple(min(10, s - p + g) for s, p, g in zip(start, paid, gain))
    reported = _gained(game, me, since)
    return pools(me), expected, reported, tuple(e - (s - p) for e, s, p in zip(expected, start, paid))


def test_every_gain_card_has_a_row():
    assert len(GAIN_CARDS) >= 44
    assert sorted(GAINS) == GAIN_CARDS


@pytest.mark.parametrize("name", GAIN_CARDS)
def test_a_gain_card_gains_what_it_prints_and_stops_at_ten(name):
    after, expected, reported, true_change = _fire(name, (4, 4))
    assert after == expected
    assert reported == true_change

    after, expected, reported, true_change = _fire(name, (10, 10))
    assert after == expected
    assert max(after) == 10
    assert reported == true_change


# ---------------------------------------------------------------------------
# The rule for gains and losses
# ---------------------------------------------------------------------------

def _cast_resupply_run(turn, start):
    game, me, _opp = new_game(turn=turn)
    card = put(game, me, "Resupply Run", ZoneType.HAND)
    me.tc, me.sc = start
    ok, message, _ = depths.cast_spell(game, me.id, card_id=card.id)
    assert ok, message
    return pools(me)


def test_resupply_run_gains_one_of_each():
    assert _cast_resupply_run(5, (1, 0)) == (1, 1)


def test_a_card_gain_passes_the_turn_cap_and_stops_at_ten():
    # Turn 3: the Dive gain would stop at 3. A card's gain stops only at 10.
    assert _cast_resupply_run(3, (5, 9)) == (5, 10)
    assert _cast_resupply_run(3, (10, 10)) == (10, 10)


def test_battery_drain_takes_what_there_is_and_reports_it():
    game, me, opp = new_game()
    drain = put(game, me, "Battery Drain", ZoneType.HAND)
    me.tc = me.sc = 10
    opp.tc, opp.sc = 3, 2
    since = len(game.state.event_log)

    ok, message, _ = depths.cast_spell(game, me.id, card_id=drain.id)

    assert ok, message
    assert pools(opp) == (3, 0)
    assert _gained(game, opp, since) == (0, -2)


def test_compass_officer_refunds_the_first_dive_each_turn():
    game, me, _opp = new_game()
    host = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    officer = put(game, me, "Compass Officer", ZoneType.HAND)
    me.tc = 1
    ok, message, _ = depths.attach(game, me.id, attachment_id=officer.id, target_id=host.id)
    assert ok, message
    me.tc, me.sc = 0, 2

    assert depths.dive_vessel(game, me.id, vessel_id=host.id)[0]
    assert pools(me) == (0, 2)
    assert depths.dive_vessel(game, me.id, vessel_id=host.id)[0]
    assert pools(me) == (0, 1)


def _dive_phase(turn, start):
    game, me, _opp = new_game(turn=turn)
    tm = game.turn_manager
    tm.turn_state.turn_number = turn
    me.tc, me.sc = start
    asyncio.run(tm.phase_dive(game, me.id))
    return pools(me)


def test_the_dive_gain_stops_at_the_turn_number():
    assert _dive_phase(3, (2, 3)) == (3, 3)
    assert _dive_phase(3, (3, 3)) == (3, 3)


def test_the_dive_never_takes_away_what_a_card_gained_past_the_turn_cap():
    assert _dive_phase(3, (5, 3)) == (5, 3)
