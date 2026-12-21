"""Depths' evaluation (PLAN §1.5): a linear sum of features read from the game, for one seat, and the threat.

Every feature is the seat's figure less the other seat's, in the combat model's units (a Vessel's power and
hull; a Flagship's hull through ``combat.hull_worth``), so the evaluation and the threat add up. The weights
are in ``weights.json``, each with its reason beside it (``docs/draft-door/games/depths.md`` §2 and §4).

- ``hull``: each Flagship's hull left as material, each point worth more near 0 (``hull_worth``).
- ``race``: the turns the other seat needs to sink the seat's Flagship with every Vessel it has firing
  unblocked from the Flagship's band, less the turns the seat needs (each clock at most ``CLOCK``).
- ``board``: each Vessel's power and hull left, the power worth more the dearer it is to detect (it is
  rarely intercepted) and the whole worth less when the other seat's ready Vessels can sink it with one shot
  next turn.
- ``charges``: Torpedo and Sonar banked.
- ``guard``: 1 when the seat holds a Vessel that can intercept next turn and the Sonar to detect the other
  seat's most powerful Vessel.
- ``hand``: cards in hand.
- ``library``: cards left in the library, up to ``LIBRARY`` (an empty library loses the game).

While the seat's turn is on, the other seat's charges, hand and library count its coming Dive (a charge of
each pool, a card drawn), so a line that ends the turn and one the search stopped inside it compare alike.

The threat (``threat``): the value to the other seat of its best volley next turn (``combat.rank_volleys``
on ``combat.next_turn``): all its Vessels untapped and ready, the seat's as they are, the seat's Sonar as it is.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

from src.ai.depths import combat
from src.engine import depths

WEIGHTS = Path(__file__).with_name("weights.json")
CLOCK = 10
LIBRARY = 8
PERISCOPE = int(depths.DepthBand.PERISCOPE.value)


def _other(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


def _snap(game: Any) -> combat.Snapshot:
    state = game.state
    seat = state.active_player if state.active_player in state.players else next(iter(state.players))
    return combat.snapshot_of(game, seat)


def _units(snap: combat.Snapshot, seat: str) -> list:
    return [snap.units[uid] for uid in snap.order if snap.units[uid].seat == seat and not snap.units[uid].flagship]


def _hull(snap: combat.Snapshot, seat: str) -> float:
    flagship = snap.flagship(seat)
    return combat.hull_worth(flagship.hull) if flagship is not None else -combat.LOST


def _clock(snap: combat.Snapshot, attacker: str, defender: str) -> float:
    flagship = snap.flagship(defender)
    if flagship is None:
        return 0.0
    damage = sum(combat.shot_damage(u.power, u.homing, combat.firing_band(u, flagship), flagship)
                 for u in _units(snap, attacker) if not u.defender)
    return float(CLOCK) if damage <= 0 else min(float(CLOCK), math.ceil(max(flagship.hull, 1) / damage))


def _board(snap: combat.Snapshot, seat: str, other: str) -> float:
    shooters = [u for u in _units(snap, other) if not u.defender and u.power > 0]
    total = 0.0
    for u in _units(snap, seat):
        price = u.full_price if u.full_price is not None else 5
        worth = u.power * (1.0 + 0.15 * min(price, 4)) + max(u.hull, 0)
        if any(combat.shot_damage(s.power, s.homing, combat.firing_band(s, u), u) >= u.hull for s in shooters):
            worth *= 0.7
        total += worth
    return total


def _guard(snap: combat.Snapshot, game: Any, seat: str, other: str) -> float:
    blockers = [u for u in _units(snap, seat) if not u.tapped and not u.sick and not u.intercepted]
    attackers = [u for u in _units(snap, other) if not u.defender and u.power > 0]
    if not blockers or not attackers:
        return 0.0
    biggest = max(attackers, key=lambda u: (u.power, -(u.full_price or 0)))
    price = biggest.full_price
    return 1.0 if price is not None and game.state.players[seat].sc >= price else 0.0


FEATURES = ("hull", "race", "board", "charges", "guard", "hand", "library")


def vector(game: Any, seat: str, snap: combat.Snapshot | None = None) -> dict[str, float]:
    """Each feature's value for ``seat`` (the module docstring), from one snapshot of the board."""
    snap = snap or _snap(game)
    other = _other(game, seat)
    state = game.state
    players, zones = state.players, state.zones
    mine, theirs = players[seat], players[other]
    their_charges = theirs.tc + theirs.sc
    their_hand, their_library = len(zones[f"hand_{other}"].objects), len(zones[f"library_{other}"].objects)
    if state.active_player == seat:
        # The seat's turn is still on: count the other seat's coming Dive (a charge of each pool up to the
        # next turn's cap, a card drawn), which a line that ends the turn has already dealt it.
        cap = depths.DepthsChargeSystem.cap_for_turn(state.turn_number + 1)
        their_charges = max(theirs.tc, min(theirs.tc + 1, cap)) + max(theirs.sc, min(theirs.sc + 1, cap))
        their_hand, their_library = their_hand + (their_library > 0), max(their_library - 1, 0)
    return {
        "hull": _hull(snap, seat) - _hull(snap, other),
        "race": _clock(snap, other, seat) - _clock(snap, seat, other),
        "board": _board(snap, seat, other) - _board(snap, other, seat),
        "charges": float(mine.tc + mine.sc - their_charges),
        "guard": _guard(snap, game, seat, other) - _guard(snap, game, other, seat),
        "hand": float(len(zones[f"hand_{seat}"].objects) - their_hand),
        "library": float(min(len(zones[f"library_{seat}"].objects), LIBRARY) - min(their_library, LIBRARY)),
    }


class Evaluation:
    """``Evaluation(weights)(game, seat)``: the weighted sum of ``vector``; ``threat`` the other seat's next volley.

    ``weights.json`` holds ``{"weights": {"default": {feature: weight}}, "why": {feature: reason}, "fit": ...}``;
    every feature has a weight and a reason, and no other key is read."""

    def __init__(self, weights: dict[str, float]):
        if set(weights) != set(FEATURES):
            raise ValueError(f"weights must name every feature and no other: {sorted(weights)} against {FEATURES}")
        self.weights = {name: float(weights[name]) for name in FEATURES}

    @classmethod
    def load(cls, plan: str = "default", path: Path = WEIGHTS) -> "Evaluation":
        data = json.loads(path.read_text())
        if set(data["why"]) != set(FEATURES):
            raise ValueError(f"{path}: every feature needs its reason in 'why'")
        return cls(data["weights"][plan])

    def __call__(self, game: Any, seat: str) -> float:
        return sum(self.weights[name] * value for name, value in vector(game, seat).items())

    def score(self, game: Any, seat: str) -> float:
        """The evaluation less the threat, from one snapshot."""
        snap = _snap(game)
        value = sum(self.weights[name] * v for name, v in vector(game, seat, snap).items())
        return value - threat(game, seat, snap)


def threat(game: Any, seat: str, snap: combat.Snapshot | None = None) -> float:
    """The other seat's best volley next turn, to it, in the combat model's units (0 when it has none)."""
    other = _other(game, seat)
    nxt = combat.next_turn(snap or _snap(game), other, int(game.state.players[seat].sc))
    ranked = combat.rank_volleys(nxt, 1)
    return max(0.0, ranked[0][1]) if ranked else 0.0
