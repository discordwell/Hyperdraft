"""Six Depths cards outside the served decks do what they print (DEP-6b).

Each case runs through the real path: combat through ``DepthsCombatManager``,
an ability through ``depths.activate_ability``, a cast through
``depths.cast_spell``, the end of the turn through the turn manager's Surface
phase.

Regressions, failing at the wave-5 base (876b24019): Echo Repeater and Loaded
Tubes wrote their Homing into ``_temp_keywords_eot``, which nothing reads;
Magma Intake's granted ability named its effect ``effect``, which the attach
path skips, so the host got no ability; Glass-Sphere Observer's ability gained
1 TC, drew nothing and could be used again the same turn; Leviathan Wake pumped
the Doctrine itself; Apex Sounding's attack trigger watched the Doctrine,
which never attacks.
"""

from __future__ import annotations

import asyncio

from depths_card_rig import new_game, pools, put
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.depths_combat import AttackerSpec, DepthsCombatManager
from src.engine.queries import get_power, has_ability
from src.engine.types import ZoneType


def _ready(*vessels):
    for vessel in vessels:
        vessel.state.summoning_sickness = False


def _fight(game, defender, attacks):
    """Declare ``attacks`` ([(attacker, target)]), no detection, no interception, deal the damage."""
    combat = DepthsCombatManager()
    specs = [AttackerSpec(attacker.id, target.id, attacker.state.depth_band) for attacker, target in attacks]
    ok, message, accepted = combat.declare_attackers(game.state, specs)
    assert ok and len(accepted) == len(specs), message
    combat.resolve_detection(game.state, defender.id, {})
    combat.declare_interceptors(game.state, [])
    combat.assign_damage(game.state)


def _end_turn(game, player):
    asyncio.run(game.turn_manager.phase_surface(game, player.id))


# ---------------------------------------------------------------------------
# Echo Repeater and Loaded Tubes grant Homing until end of turn
# ---------------------------------------------------------------------------

def test_echo_repeater_gives_the_other_attacking_submarine_homing_this_turn():
    game, me, opp = new_game()
    echo = put(game, me, "Echo Repeater", band=DepthBand.SURFACE)
    raider = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    _ready(echo, raider)
    deep = put(game, opp, "Type-XXI Phantom", band=DepthBand.DEEP)
    flagship = depths.get_flagship(opp.id, game.state)

    _fight(game, opp, [(echo, flagship), (raider, deep)])

    assert has_ability(raider, "homing", game.state)
    assert deep.state.damage == 3  # Coastal Raider's full 3 from SURFACE to DEEP; without Homing, 1
    _end_turn(game, me)
    assert not has_ability(raider, "homing", game.state)


def test_echo_repeater_attacking_alone_gives_no_homing():
    game, me, opp = new_game()
    echo = put(game, me, "Echo Repeater", band=DepthBand.SURFACE)
    raider = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    _ready(echo, raider)

    _fight(game, opp, [(echo, depths.get_flagship(opp.id, game.state))])

    assert not has_ability(raider, "homing", game.state)
    assert not has_ability(echo, "homing", game.state)


def test_loaded_tubes_gives_its_submarine_three_power_and_homing_this_turn():
    game, me, _opp = new_game()
    runner = put(game, me, "Pack Runner", band=DepthBand.SURFACE)
    tubes = put(game, me, "Loaded Tubes", ZoneType.HAND)
    me.tc = 1

    ok, message, _ = depths.cast_spell(game, me.id, card_id=tubes.id, targets=[runner.id])

    assert ok, message
    assert (get_power(runner, game.state), has_ability(runner, "homing", game.state)) == (2 + 3, True)
    _end_turn(game, me)
    assert (get_power(runner, game.state), has_ability(runner, "homing", game.state)) == (2, False)


# ---------------------------------------------------------------------------
# Magma Intake and Glass-Sphere Observer: once each turn
# ---------------------------------------------------------------------------

def _activate(game, player, source, index=0):
    return depths.activate_ability(game, player.id, source_id=source.id, ability_index=index)


def test_magma_intake_gives_its_host_a_once_a_turn_sonar_to_torpedo_ability():
    game, me, _opp = new_game()
    host = put(game, me, "Coastal Raider", band=DepthBand.SURFACE)
    intake = put(game, me, "Magma Intake", ZoneType.HAND)
    me.tc, me.sc = 1, 1
    ok, message, _ = depths.attach(game, me.id, attachment_id=intake.id, target_id=host.id)
    assert ok, message
    me.tc, me.sc = 0, 3

    assert len(host.state.activated_abilities) == 1
    assert _activate(game, me, host)[:2] == (True, "Ability activated")
    assert pools(me) == (1, 2)
    assert _activate(game, me, host)[:2] == (False, "Already used this turn")
    assert pools(me) == (1, 2)

    game.state.turn_number += 1
    assert _activate(game, me, host)[0]
    assert pools(me) == (2, 1)


def test_glass_sphere_observer_draws_and_gains_once_a_turn():
    game, me, _opp = new_game()
    observer = put(game, me, "Glass-Sphere Observer", band=DepthBand.DEEP)
    for _ in range(3):
        put(game, me, "Coastal Raider", ZoneType.LIBRARY)
    me.tc, me.sc = 0, 3
    hand = len(game.get_hand(me.id))

    assert _activate(game, me, observer)[:2] == (True, "Ability activated")
    assert (len(game.get_hand(me.id)) - hand, pools(me)) == (1, (1, 2))
    assert _activate(game, me, observer)[:2] == (False, "Already used this turn")
    assert (len(game.get_hand(me.id)) - hand, pools(me)) == (1, (1, 2))


# ---------------------------------------------------------------------------
# Leviathan Wake and Apex Sounding act on your Leviathans
# ---------------------------------------------------------------------------

def test_leviathan_wake_gives_your_leviathans_one_power_per_vessel_at_deep_or_crush():
    game, me, opp = new_game()
    ray = put(game, me, "Cathedral Ray", band=DepthBand.MID)      # a Leviathan, 3 power
    runner = put(game, me, "Pack Runner", band=DepthBand.DEEP)    # not a Leviathan, 2 power
    put(game, me, "Coastal Raider", band=DepthBand.DEEP)
    theirs = put(game, opp, "Brine Titan", band=DepthBand.MID)    # an opposing Leviathan, 7 power
    put(game, me, "Leviathan Wake")

    assert (get_power(ray, game.state), get_power(runner, game.state), get_power(theirs, game.state)) == (3 + 2, 2, 7)

    put(game, me, "Coastal Raider", band=DepthBand.CRUSH)
    put(game, me, "Coastal Raider", band=DepthBand.CRUSH)
    assert get_power(ray, game.state) == 3 + 3  # four Vessels at DEEP or CRUSH: up to +3


def test_leviathan_wake_does_nothing_from_the_hand():
    game, me, _opp = new_game()
    ray = put(game, me, "Cathedral Ray", band=DepthBand.MID)
    put(game, me, "Pack Runner", band=DepthBand.DEEP)
    put(game, me, "Leviathan Wake", ZoneType.HAND)

    assert get_power(ray, game.state) == 3


def _apex(mate_band):
    game, me, opp = new_game()
    put(game, me, "Apex Sounding")
    ray = put(game, me, "Cathedral Ray", band=DepthBand.MID)
    mate = put(game, me, "Coastal Raider", band=mate_band)
    _ready(ray, mate)
    target = put(game, opp, "Heavy Cruiser Escort", band=DepthBand.MID)
    return game, me, opp, ray, mate, target


def test_apex_sounding_pumps_a_leviathan_that_attacks_with_another_vessel_at_its_band():
    game, _me, opp, ray, mate, target = _apex(DepthBand.MID)

    _fight(game, opp, [(ray, target), (mate, target)])

    assert (get_power(ray, game.state), get_power(mate, game.state)) == (3 + 1, 3)


def test_apex_sounding_leaves_a_leviathan_alone_or_beside_a_vessel_at_another_band():
    game, _me, opp, ray, _mate, target = _apex(DepthBand.MID)
    _fight(game, opp, [(ray, target)])
    assert get_power(ray, game.state) == 3

    game, _me, opp, ray, mate, target = _apex(DepthBand.SURFACE)
    _fight(game, opp, [(ray, target), (mate, target)])
    assert get_power(ray, game.state) == 3
