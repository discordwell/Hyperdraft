"""Depths activated abilities pay their cost and do what they print (DEP-4).

Regressions, failing at the wave-3 base (7851c1f6f): ``depths.activate_ability``
read ``.cost`` and ``.effect``, and every SUBS ability is an ``ActivatedAbility``
with ``cost_text`` and ``effect_fn``, so each was activated for free and did
nothing, as often as asked. A Weapon's charges were kept on the host (Spare
Torpedo's third use sank the host) or on the shared ``CardDefinition``
(Forward Torpedo Tube: after three uses every copy in the process read 0).
"""

from __future__ import annotations

from depths_card_rig import new_game, pools, put
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.types import ZoneType


def _activate(game, player, source, index=0, targets=()):
    return depths.activate_ability(game, player.id, source_id=source.id, ability_index=index,
                                   targets=list(targets))


def _armed(weapon_name):
    """A Weapon attached to a Vessel at MID, and an opposing 4-hull target at MID."""
    game, me, opp = new_game()
    host = put(game, me, "Pack Runner", band=DepthBand.MID)
    target = put(game, opp, "Heavy Cruiser Escort", band=DepthBand.MID)
    weapon = put(game, me, weapon_name, ZoneType.HAND)
    me.tc = me.sc = 10
    ok, message, _ = depths.attach(game, me.id, attachment_id=weapon.id, target_id=host.id)
    assert ok, message
    me.tc = me.sc = 10
    index = next(i for i, ability in enumerate(host.state.activated_abilities)
                 if getattr(ability, "_granted_by", None) == weapon.id)
    return game, me, host, target, weapon, index


def test_battery_reroute_pays_two_torpedo_for_one_sonar_once_a_turn():
    game, me, _opp = new_game()
    reroute = put(game, me, "Battery Reroute")
    me.tc, me.sc = 6, 5

    ok, message, _ = _activate(game, me, reroute, 0)
    assert (ok, message) == (True, "Ability activated")
    assert pools(me) == (4, 6)

    ok, message, _ = _activate(game, me, reroute, 0)
    assert (ok, message) == (False, "Already used this turn")
    assert pools(me) == (4, 6)

    game.state.turn_number += 1
    assert _activate(game, me, reroute, 0)[0]
    assert pools(me) == (2, 7)


def test_an_ability_short_of_its_cost_is_refused_before_paying():
    game, me, _opp = new_game()
    reroute = put(game, me, "Battery Reroute")
    me.tc, me.sc = 1, 5

    assert _activate(game, me, reroute, 0)[:2] == (False, "Needs 2T, you have 1T")
    assert pools(me) == (1, 5)


def test_salvage_diver_pays_two_sonar_to_dive_one_band():
    game, me, _opp = new_game()
    diver = put(game, me, "Salvage Diver", band=DepthBand.SURFACE)
    me.sc = 5

    assert _activate(game, me, diver)[0]
    assert diver.state.depth_band is DepthBand.PERISCOPE
    assert me.sc == 3


def test_forward_torpedo_tube_fires_three_times_then_sinks_and_its_host_floats():
    game, me, host, target, tube, index = _armed("Forward Torpedo Tube")

    for _ in range(3):
        assert _activate(game, me, host, index, [target.id])[0]

    assert target.state.damage == 3
    assert me.tc == 7
    assert tube.zone == ZoneType.GRAVEYARD
    assert host.zone == ZoneType.BATTLEFIELD
    assert not any(getattr(a, "_granted_by", None) == tube.id for a in host.state.activated_abilities)

    game, me, host, target, _tube, index = _armed("Forward Torpedo Tube")
    for _ in range(3):
        assert _activate(game, me, host, index, [target.id])[0]
    assert target.state.damage == 3


def test_spare_torpedo_sinks_itself_not_its_host():
    game, me, host, target, spare, index = _armed("Spare Torpedo")

    for _ in range(3):
        assert _activate(game, me, host, index, [target.id])[0]

    assert target.state.damage == 3
    assert spare.zone == ZoneType.GRAVEYARD
    assert host.zone == ZoneType.BATTLEFIELD


def test_a_targeted_ability_given_no_target_is_refused_before_paying():
    game, me, host, _target, _tube, index = _armed("Forward Torpedo Tube")

    assert _activate(game, me, host, index)[:2] == (False, "Needs a target")
    assert me.tc == 10


def test_winch_engine_turns_one_sonar_into_one_torpedo():
    game, me, _opp = new_game()
    winch = put(game, me, "Winch Engine", band=DepthBand.PERISCOPE)
    me.tc, me.sc = 0, 5

    assert _activate(game, me, winch)[0]
    assert pools(me) == (1, 4)
