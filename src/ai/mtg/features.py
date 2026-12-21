"""Magic's evaluation (PLAN §1.5): a linear sum of features, one weight set per deck plan (``weights.json``).

Each feature is ``f(game, seat)``, read from the seat's side less the opponent's unless it says otherwise, and
reads only what the seat may see: both battlefields, life, hand and library counts, the seat's own hand. In a
dealt world (``fork_for_seat``) the opponent's hand is the world's, dealt from the seat's view, so a feature
that reads it (the clock's burn) reads the world's.

- ``life``: ``life_value(own) - life_value(theirs)``, steep near 0 (``combat.life_value``: a point is worth
  about 6.6 at 1 life, 3 at 5, 1.2 at 10 and 0.3 at 18).
- ``board``: each creature's ``unit_value`` (its power and toughness, its keywords, a little of its mana value
  for what else it does), own less theirs.
- ``walkers``: each planeswalker ``WALKER_BASE`` plus its loyalty, own less theirs.
- ``hand``: cards in hand, own less theirs; a card its warp exiled, which its owner may cast on a later turn,
  counts as one in hand.
- ``lands``: lands on the battlefield, each side's counted to ``LANDS_CAP``.
- ``clock``: the race (``mtg.md`` §2: "Who is the beatdown is set by the clocks"): the turns the opponent needs
  to kill the seat less the turns the seat needs to kill them, each ``clock_turns``: their life over the power
  that gets past the other's blockers, plus the burn in that side's hand, at most ``CLOCK_CAP``.
- ``held``: the value of the instant-speed cards in the seat's hand whose hint is ``hold`` or ``opp_end`` and
  whose cost its untapped lands still pay, ``HOLD_VALUE`` by the card's role, as many as the lands cover: so a
  line that leaves No More Lies' mana up scores the counter it keeps for the opponent's turn.
- ``lynx_nonbasics``: minus the seat's nonbasic lands while the opponent's list holds an unseen Sunspine Lynx
  (it deals each player one damage per nonbasic land they control as it enters).

``CombatScore`` is the evaluation's combat part for ``combat.best_attack`` and ``best_blocks``: ``board``,
``walkers`` and ``life`` of a combat ``Outcome``, under one plan's weights for whichever seat it is asked about,
so it is zero-sum (``score(o, a) == -score(o, b)``) and monotone (more of your creatures and life, fewer of
theirs, never score lower), as the solvers' pruning needs. A unit's value in a combat snapshot is
``unit_value`` (``combat.snapshot_of``).

Plans. ``weights.json`` holds a ``beatdown`` and a ``control`` set and each served deck's plan (``fit.decks``);
``Evaluation`` reads the seat's plan, except that the clocks overrule it (``role``).
"""
from __future__ import annotations

import json
import math
from functools import lru_cache
from pathlib import Path
from typing import Any, Mapping, Optional

from src.ai.core.evaluate import LinearEval
from src.ai.core.planner import WIN
from src.ai.mtg.combat import WALKER_BASE, life_value

WEIGHTS = Path(__file__).with_name("weights.json")
HINTS = Path(__file__).with_name("hints.json")

FEATURES = ("life", "board", "walkers", "hand", "lands", "clock", "held", "lynx_nonbasics")
ROLES = ("beatdown", "control")

LANDS_CAP = 7
CLOCK_CAP = 8
# What keeping an instant-speed card's mana up is worth, by its hint's role (a counter for their best spell,
# an answer for their best creature, burn or a draw at their end step).
HOLD_VALUE = {"counter": 4.0, "removal": 3.0, "burn": 1.5, "draw": 1.0, "threat": 2.0}
# Keyword worth on top of power and toughness (CR 702): evasion and combat tricks, about a point each.
KEYWORD_VALUE = {"flying": 1.5, "reach": 0.5, "first_strike": 1.0, "deathtouch": 1.5, "lifelink": 1.0,
                 "trample": 0.5, "menace": 1.0, "vigilance": 0.5, "indestructible": 2.0, "shadow": 1.0,
                 "cant_be_blocked": 1.5, "hexproof": 1.0}
LYNX = "Sunspine Lynx"


def unit_value(power: int, toughness: int, keywords: frozenset, mana_value: int) -> float:
    """A creature's worth: its power, three quarters of its toughness, its keywords (``KEYWORD_VALUE``; double
    strike counts its power again), and a fifth of its mana value for what its text does beyond combat."""
    worth = max(0, power) + 0.75 * max(0, toughness) + 0.2 * mana_value
    for keyword in keywords:
        worth += KEYWORD_VALUE.get(keyword, 0.0)
    if "double_strike" in keywords:
        worth += max(0, power)
    return worth


@lru_cache(maxsize=1)
def hints() -> Mapping[str, Mapping[str, Any]]:
    return json.loads(HINTS.read_text())["cards"]


def hint(name: str) -> Mapping[str, Any]:
    return hints().get(name, {})


@lru_cache(maxsize=1)
def _weights_file() -> dict:
    return json.loads(WEIGHTS.read_text())


def deck_plan(deck: Optional[str]) -> str:
    """A served deck's plan, beatdown or control; a deck with none is played as beatdown."""
    return _weights_file()["fit"]["decks"].get(deck or "", "beatdown")


def _other(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


class _Side:
    """One seat's board, read once per evaluation."""

    __slots__ = ("creatures", "walkers", "lands", "untapped_lands", "nonbasics", "power", "blockers")

    def __init__(self) -> None:
        self.creatures = 0.0
        self.walkers = 0.0
        self.lands = 0
        self.untapped_lands = 0
        self.nonbasics = 0
        self.power: list[tuple[int, bool]] = []   # (power, evasive) of each creature that may attack
        self.blockers: list[bool] = []            # each creature that may block: whether it blocks flyers


def _read(game: Any) -> dict[str, _Side]:
    from src.engine.planeswalker import get_loyalty, is_planeswalker
    from src.engine.queries import get_power, get_toughness, has_ability, is_creature
    from src.engine.types import CardType

    state = game.state
    sides = {pid: _Side() for pid in state.players}
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        side = sides.get(obj.controller)
        if side is None:
            continue
        types = obj.characteristics.types
        if CardType.LAND in types:
            side.lands += 1
            side.untapped_lands += not obj.state.tapped
            side.nonbasics += "Basic" not in obj.characteristics.supertypes
        if is_creature(obj, state):
            power, toughness = get_power(obj, state), get_toughness(obj, state)
            keywords = frozenset(k for k in KEYWORD_VALUE if has_ability(obj, k, state)
                                 or (k == "cant_be_blocked" and has_ability(obj, "unblockable", state)))
            double = has_ability(obj, "double_strike", state)
            if double:
                keywords |= {"double_strike"}
            side.creatures += unit_value(power, toughness, keywords, _mana_value(obj))
            if power > 0 and not has_ability(obj, "defender", state):
                side.power.append((power * (2 if double else 1),
                                   bool(keywords & {"flying", "cant_be_blocked", "shadow"})))
            if not obj.state.tapped:
                side.blockers.append("flying" in keywords or "reach" in keywords)
        elif is_planeswalker(obj):
            side.walkers += WALKER_BASE + get_loyalty(obj)
    return sides


def _mana_value(obj: Any) -> int:
    from src.engine.mana import ManaCost

    cost = obj.characteristics.mana_cost
    return ManaCost.parse(cost).mana_value if cost else 0


def _through(attacker: _Side, defender: _Side) -> int:
    """The power that gets past the defender's untapped blockers: each blocker stops the biggest attack it
    can (a flyer only from one that blocks flyers)."""
    attacks = sorted(attacker.power, reverse=True)
    for blocks_flyers in sorted(defender.blockers, reverse=True):
        for i, (power, evasive) in enumerate(attacks):
            if not evasive or blocks_flyers:
                del attacks[i]
                break
    return sum(power for power, _ in attacks)


def _burn(game: Any, seat: str) -> int:
    """Damage the burn in ``seat``'s hand can deal a player (hints' ``reach``)."""
    state = game.state
    return sum(int(hint(state.objects[o].name).get("reach") or 0) for o in state.zones[f"hand_{seat}"].objects)


def clock_turns(life: int, through: int, burn: int) -> int:
    """Turns to deal ``life``: ``burn`` now, ``through`` a turn after, at most ``CLOCK_CAP``."""
    left = life - burn
    if left <= 0:
        return 0
    if through <= 0:
        return CLOCK_CAP
    return min(CLOCK_CAP, math.ceil(left / through))


def clocks(game: Any, seat: str, sides: Optional[dict] = None) -> tuple[int, int]:
    """(turns the seat needs to kill the opponent, turns the opponent needs to kill the seat)."""
    sides = sides or _read(game)
    opp = _other(game, seat)
    players = game.state.players
    mine = clock_turns(players[opp].life, _through(sides[seat], sides[opp]), _burn(game, seat))
    theirs = clock_turns(players[seat].life, _through(sides[opp], sides[seat]), _burn(game, opp))
    return mine, theirs


def role(game: Any, seat: str, plan: str) -> str:
    """The seat's role: its deck's plan, unless the clocks say otherwise by more than a turn (the seat kills
    first: beatdown; it dies first: control)."""
    mine, theirs = clocks(game, seat)
    if plan == "control" and mine + 1 < theirs:
        return "beatdown"
    if plan == "beatdown" and theirs + 1 < mine:
        return "control"
    return plan


def _held(game: Any, seat: str, untapped: int) -> float:
    from src.engine.mana import ManaCost
    from src.engine.queries import has_ability
    from src.engine.types import CardType

    state, ms = game.state, game.mana_system
    worth = []
    for oid in state.zones[f"hand_{seat}"].objects:
        obj = state.objects[oid]
        h = hint(obj.name)
        if h.get("timing") not in ("hold", "opp_end") or not h.get("role"):
            continue
        if CardType.INSTANT not in obj.characteristics.types and not has_ability(obj, "flash", state):
            continue
        cost = ManaCost.parse(obj.characteristics.mana_cost or "")
        try:
            payable = ms.can_cast(seat, cost, for_card=obj)
        except Exception:  # noqa: BLE001 - a cost the mana system cannot read is not held
            payable = False
        if payable:
            worth.append((HOLD_VALUE.get(h["role"], 1.0), cost.mana_value))
    total, mana = 0.0, untapped
    for value, mv in sorted(worth, reverse=True):
        if mv <= mana:
            total += value
            mana -= mv
    return total


def _lynx_unseen(game: Any, seat: str) -> bool:
    """Whether the opponent's list holds a Sunspine Lynx the seat has not seen on the battlefield, in a
    graveyard or in exile."""
    from src.ai.mtg.port import PORT

    opp = _other(game, seat)
    listed = PORT.known_lists(game)[opp].count(LYNX)
    if not listed:
        return False
    state = game.state
    seen = sum(1 for key in ("battlefield", f"graveyard_{opp}", "exile") for o in state.zones[key].objects
               if state.objects[o].name == LYNX and state.objects[o].owner == opp)
    return seen < listed


def _in_hand(state: Any, seat: str) -> int:
    """Cards in ``seat``'s hand, and its cards in exile that their warp put there (castable on a later turn)."""
    warped = sum(1 for o in state.zones["exile"].objects
                 if state.objects[o].owner == seat and getattr(state.objects[o].state, "_warp_exiled_on_turn", None)
                 is not None)
    return len(state.zones[f"hand_{seat}"].objects) + warped


def vector(game: Any, seat: str) -> dict[str, float]:
    """The features of ``seat``'s position, in ``FEATURES`` order."""
    state = game.state
    opp = _other(game, seat)
    sides = _read(game)
    me, them = sides[seat], sides[opp]
    mine, theirs = clocks(game, seat, sides)
    players = state.players
    return {
        "life": life_value(players[seat].life) - life_value(players[opp].life),
        "board": me.creatures - them.creatures,
        "walkers": me.walkers - them.walkers,
        "hand": _in_hand(state, seat) - _in_hand(state, opp),
        "lands": min(me.lands, LANDS_CAP) - min(them.lands, LANDS_CAP),
        "clock": theirs - mine,
        "held": _held(game, seat, me.untapped_lands),
        "lynx_nonbasics": -me.nonbasics if me.nonbasics and _lynx_unseen(game, seat) else 0.0,
    }


class Evaluation:
    """``evaluate(game, seat)``: the weighted features under the seat's role (its deck's plan unless the clocks
    overrule it). ``plan`` is the deck's plan; ``role_of`` may be fixed to one role for a test."""

    def __init__(self, plan: str, weights: Optional[Mapping[str, Mapping[str, float]]] = None):
        if plan not in ROLES:
            raise ValueError(f"a Magic plan is one of {ROLES}, not {plan!r}")
        data = weights or _weights_file()["weights"]
        self.plan = plan
        self.evals = {r: LinearEval({f: _feature(f) for f in FEATURES}, data[r]) for r in ROLES}
        self.combat = CombatScore(self.evals[plan].weights)

    def role_of(self, game: Any, seat: str) -> str:
        return role(game, seat, self.plan)

    def __call__(self, game: Any, seat: str) -> float:
        weights = self.evals[self.role_of(game, seat)].weights
        return sum(weights[name] * value for name, value in vector(game, seat).items())


def _feature(name: str):
    return lambda game, seat: vector(game, seat)[name]


class CombatScore:
    """The evaluation's combat part on a ``combat.Outcome``: zero-sum and monotone (module docstring)."""

    def __init__(self, weights: Mapping[str, float]):
        self.board, self.walkers, self.life = weights["board"], weights["walkers"], weights["life"]

    def __call__(self, outcome: Any, seat: str) -> float:
        snapshot = outcome.snapshot
        other = snapshot.defender if seat == snapshot.attacker else snapshot.attacker
        seat_lost, other_lost = seat in outcome.lost, other in outcome.lost
        if seat_lost or other_lost:
            return 0.0 if seat_lost and other_lost else (-WIN if seat_lost else WIN)
        board = 0.0
        dead = outcome.dead
        for unit in snapshot.units:
            if unit.id not in dead:
                board += unit.value if unit.seat == seat else -unit.value
        walkers = 0.0
        if snapshot.planeswalkers:
            loyalty = dict(outcome.loyalty)
            for pw, controller, _ in snapshot.planeswalkers:
                if pw not in dead:
                    worth = WALKER_BASE + loyalty[pw]
                    walkers += worth if controller == seat else -worth
        life = dict(outcome.life)
        return (self.board * board + self.walkers * walkers
                + self.life * (life_value(life[seat]) - life_value(life[other])))


def card_sha(card_def: Any) -> str:
    """sha256 of a card's rules text and stats (cost, types, power and toughness): a hint is stale when it moves."""
    import hashlib

    ch = card_def.characteristics
    stats = [card_def.text or "", ch.mana_cost or "", ch.power, ch.toughness, sorted(t.name for t in ch.types),
             sorted(ch.subtypes), sorted(ch.supertypes)]
    return hashlib.sha256(json.dumps(stats, separators=(",", ":")).encode()).hexdigest()
