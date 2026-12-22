"""A volley's later shot at a Vessel an earlier shot sank deals nothing.

Regression (DEP-10 step 1.2): at the wave-6 cut two attackers firing at one 2/1 U-Boat Wolf-cub both
dealt their damage: the second shot landed on the card in the graveyard (damage 6 on a hull of 1) and
it was destroyed twice. Shots resolve in declaration order and a Vessel sinks as soon as its damage
reaches its hull, so the second shot finds no Vessel in play and deals nothing; its attacker stays
tapped. The intercepted exchange is kept as it was: the attacker fires at its interceptor, then the
interceptor fires back with its power, even when the attacker's shot sank it.
"""
from __future__ import annotations

from src.engine.depths import DepthBand
from src.engine.depths_combat import AttackerSpec, BlockerSpec
from src.engine.types import EventType, ZoneType
from tests.test_depths_human_combat import _engine_game, _vessel

PERISCOPE = DepthBand.PERISCOPE


def _volley_at_one_wolf_cub():
    game, a, b = _engine_game()
    state = game.state
    state.active_player = b
    target = _vessel(game, a, "U-Boat Wolf-cub", PERISCOPE)          # 2/1
    first = _vessel(game, b, "Coastal Raider", PERISCOPE)            # 3/1
    second = _vessel(game, b, "Surface Skirmisher", PERISCOPE)
    cm = game.combat_manager
    cm.reset()
    cm.declare_attackers(state, [AttackerSpec(first.id, target.id, PERISCOPE),
                                 AttackerSpec(second.id, target.id, PERISCOPE)])
    cm.resolve_detection(state, a, {})
    cm.declare_interceptors(state, [])
    start = len(state.event_log)
    emitted = cm.assign_damage(state)
    return state, target, first, second, emitted, state.event_log[start:]


def test_the_second_shot_at_a_vessel_the_first_sank_deals_nothing():
    state, target, first, second, emitted, log = _volley_at_one_wolf_cub()
    first_power = first.characteristics.power

    assert target.zone == ZoneType.GRAVEYARD
    assert [e.payload["source"] for e in emitted if e.type == EventType.DAMAGE] == [first.id]
    assert target.state.damage == first_power
    assert sum(1 for e in log if e.type == EventType.OBJECT_DESTROYED and e.payload.get("object_id") == target.id) == 1
    assert not [e for e in log if e.type == EventType.DAMAGE and (e.source == second.id or e.payload.get("source") == second.id)]
    assert second.state.tapped


def test_an_interceptor_the_attackers_shot_sinks_still_fires_back():
    """The intercepted exchange as it stands: a 2/1 U-Boat Wolf-cub intercepts a 3/1 Coastal Raider;
    the Raider's shot sinks it, and it still deals its 2 to the Raider."""
    game, a, b = _engine_game()
    state = game.state
    state.active_player = b
    raider = _vessel(game, b, "Coastal Raider", PERISCOPE)
    cub = _vessel(game, a, "U-Boat Wolf-cub", PERISCOPE)
    cm = game.combat_manager
    cm.reset()
    cm.declare_attackers(state, [AttackerSpec(raider.id, cub.id, PERISCOPE)])
    raider.state.detected = True
    cm.declare_interceptors(state, [BlockerSpec(cub.id, raider.id)])

    cm.assign_damage(state)

    assert cub.zone == ZoneType.GRAVEYARD
    assert raider.zone == ZoneType.GRAVEYARD and raider.state.damage == cub.characteristics.power
