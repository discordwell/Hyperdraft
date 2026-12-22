"""A Vessel that attacked is not attacking next turn.

Regression (DEP-10 step 1.3): at the wave-6 cut the turn's combat never cleared the ``attacking`` and
``blocking`` flags (only ``resolve_combat`` did), so a Vessel that attacked once read as attacking for
the rest of the game, and a Wolfpack payoff (Pack Leader U-99, "Wolfpack 2") counted it as an ally
attacking now. Engagement's end now clears both flags on every Vessel, on every path.
"""
from __future__ import annotations

import copy
import random

from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from src.engine.depths_actions import DepthsAction
from src.engine.queries import get_power
from src.engine.types import ZoneType
from tests.test_depths_actions import PAIRINGS, new_game


def test_no_vessel_is_attacking_or_blocking_at_a_later_maneuver():
    """The probe's game: seed 3, Wolfpack against Wolfpack, a fire whenever one is enabled, random play
    otherwise, through turn 30. At every Maneuver decision no Vessel is attacking or blocking."""
    game, rng = new_game(3, *PAIRINGS[0]), random.Random(3)
    attacks, stale = 0, []
    while (d := A.decision(game)) is not None and game.state.turn_number <= 30:
        if d.kind == A.MAIN and d.phase == A.MANEUVER:
            stale += [(game.state.turn_number, o.name) for o in game.state.objects.values()
                      if o.zone == ZoneType.BATTLEFIELD and (o.state.attacking or o.state.blocking)]
        enabled = [a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]
        fires = [a for a in enabled if a.kind == "fire"]
        attacks += bool(fires)
        assert A.apply(game, fires[0] if fires else rng.choice(enabled))[0]
    assert attacks > 0
    assert stale == []


def _ready(game, seat: str, name: str):
    from tests.test_depths_turn_server import _card_def

    card_def = _card_def(name)
    obj = game.create_object(name=card_def.name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                             characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def)
    obj.state.depth_band, obj.state.summoning_sickness = DepthBand.SURFACE, False
    return obj


def _attack(game, seat: str, vessels) -> None:
    """``seat`` ends Maneuver, fires ``vessels`` at the other seat's Flagship from Surface, and the
    defender answers nothing."""
    other = next(pid for pid in game.state.players if pid != seat)
    flagship = depths.get_flagship(other, game.state)
    assert A.apply(game, DepthsAction("end_phase", seat))[0]
    for vessel in vessels:
        ok, reason, _ = A.apply(game, DepthsAction("fire", seat, vessel.id, (flagship.id,), "SURFACE"))
        assert ok, reason
    assert A.apply(game, DepthsAction("attack_done", seat))[0]


def _answer_defence(game) -> None:
    while (d := A.decision(game)) is not None and d.kind in (A.DETECT, A.INTERCEPT):
        assert A.apply(game, DepthsAction("detect_done" if d.kind == A.DETECT else "intercept_done", d.seat))[0]


def _end_turn(game, seat: str) -> None:
    assert A.decision(game).seat == seat
    assert A.apply(game, DepthsAction("end_turn", seat))[0]
    while (d := A.decision(game)) is not None and d.kind == A.DISCARD:
        assert A.apply(game, next(a for a in A.legal_actions(game, d.seat)))[0]


def test_pack_leader_does_not_count_a_submarine_that_attacked_last_turn():
    """Turn 1: Sea Wolf Scout attacks. Turn 3: Pack Leader U-99 attacks with one U-Boat Wolf-cub, the
    Scout staying home. Wolfpack 2 needs two other attacking Submarines, so it gives nothing."""
    game = new_game(11, "SUBS_wolfpack", "SUBS_wolfpack")
    seat = A.decision(game).seat
    other = next(pid for pid in game.state.players if pid != seat)
    scout = _ready(game, seat, "Sea Wolf Scout")
    _attack(game, seat, [scout])
    _answer_defence(game)
    _end_turn(game, seat)
    _end_turn(game, other)
    assert A.decision(game) == A.DepthsDecision(seat, A.MAIN, A.MANEUVER) and game.state.turn_number == 3

    leader, cub = _ready(game, seat, "Pack Leader U-99"), _ready(game, seat, "U-Boat Wolf-cub")
    _attack(game, seat, [cub, leader])

    assert (get_power(leader, game.state), get_power(cub, game.state)) == (3, 2)
    assert not scout.state.attacking
