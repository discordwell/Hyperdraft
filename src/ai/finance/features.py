"""Finance's evaluation, its threat and its prior (PLAN §1.5, §1.7; ``finance.md`` §2 and §4).

Every number is read from the seat's side, in the world being scored, into a ``Snap``; each feature is a
function of the snap, and the score is their weighted sum (``weights.json``, whose ``"fit"`` gives each
weight's reason). The opponent's hand and staged Dark Pool Order are read by count and presence alone, so two
true states with one view of the seat score alike in one world.

    capital      ``utility(own Capital) - utility(theirs)``: ``utility`` is concave, so a point is dearer
                 near 0 (12 ln(1 + c / 6): 0.46 a point at 20, 1.1 at 5, 1.7 at 1)
    clock        the race: ``10 / turns to kill them - 10 / turns to kill the seat``. Each side's damage a
                 turn is its Traders' power past the other's blockers (the defender stops its biggest
                 attackers, one blocker each) plus the other side's own Leverage tick
    board        ``trader_value`` summed over the seat's Traders less the opponent's: power and the
                 toughness left (damage persists, so a hurt Trader is worth less)
    leverage     the opponent's Leverage counters less the seat's: each is a point lost at its owner's
                 Market Close
    income       the seat's Liquidity maximum less the opponent's (unspent Liquidity is worth nothing)
    hand         the seat's hand, each card at half what playing it does (``card_value``, from the effect
                 table; all of it for a card hinted ``hold``), less the opponent's hand count times the mean
                 card's half
    staged       the seat's staged Dark Pool Order's ``card_value`` less the mean Order's when the opponent
                 has one staged
    structures   the seat's Structures and Derivatives Desk cards less the opponent's
    portfolio    ``(own Portfolio Value / 20) ** 2 - (theirs / 20) ** 2``, toward Monopoly Position's win

``threat`` is the opponent's best next attack (``combat.rank_attacks`` with its Traders all ready and the
seat's untapped Traders blocking) priced as Capital the seat loses, plus the burn its hand can pay for next
turn (in the world being scored), so a line that leaves the seat open scores lower. ``leaf`` is what the
planner scores: at the opponent's ``block``, the worst for the seat of no blocks and the combat model's best
blocks (``block_replies``), each applied on a copy with the combat resolved; at its ``respond`` with a
real answer, the worst of its answers, one copy each; anywhere else, the position itself; each as evaluation
less threat. Every position is read as it will stand when the turn in progress has passed (``snap_of``).
"""
from __future__ import annotations

import json
import math
from dataclasses import dataclass, replace
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from src.ai.core.evaluate import LinearEval
from src.ai.core.fork import fork_world
from src.ai.core.port import Action
from src.ai.finance import combat as C
from src.ai.finance import effects as E
from src.engine import finance_actions as A
from src.engine import finance
from src.engine.finance_turn import FinancePhase
from src.engine.queries import get_power, get_toughness
from src.engine.types import CardType

WEIGHTS = Path(__file__).with_name("weights.json")
FEATURE_NAMES = ("capital", "clock", "board", "leverage", "income", "hand", "staged", "structures", "portfolio")
HAND_SHARE = 0.5
"""A card in hand is worth this share of what playing it does: the search plays it when that is worth more."""
MONOPOLY = 20
DECIDED = 1e6
THREAT_ATTACKS = 32
"""The most attacks the threat tries one by one (``combat.rank_attacks``): it runs at every leaf."""
"""A game decided inside a leaf's own copy (the opponent's blocks or answer ended it): far beyond any evaluation,
short of the planner's WIN for a line whose own position is over."""


@dataclass(frozen=True)
class Side:
    capital: int
    traders: tuple[C.Unit, ...]
    untapped: tuple[C.Unit, ...]
    alpha: frozenset[str]
    leverage: int
    liquidity_max: int
    hand: tuple[str, ...]  # names, the seat's own; the opponent's is its count alone (``hand_count``)
    hand_count: int
    staged: Optional[str]  # the seat's own staged Order's name; the opponent's only as "staged"
    structures: int
    portfolio: int
    liquidity: int
    drawn: int = 0  # cards its next Research draws before the turn in progress has passed (``snap_of``)


@dataclass(frozen=True)
class Snap:
    me: Side
    them: Side


def _side(game: Any, seat: str, viewer: str) -> Side:
    from src.cards.finance.fina.rules import has_alpha_strike

    state = game.state
    board = state.zones["battlefield"].objects
    traders, untapped, alpha = [], [], set()
    leverage = portfolio = 0
    for oid in board:
        obj = state.objects[oid]
        if obj.controller != seat:
            continue
        portfolio += int(obj.state.counters.get("portfolio_value", 0) or 0)
        if CardType.FIN_TRADER not in obj.characteristics.types:
            continue
        unit = C.Unit(oid, obj.name, int(get_power(obj, state) or 0), int(get_toughness(obj, state) or 0),
                      int(obj.state.damage or 0), 0, False, 0)
        traders.append(unit)
        if not obj.state.tapped:
            untapped.append(unit)
        if has_alpha_strike(obj, state):
            alpha.add(oid)
        leverage += int(obj.state.counters.get("leverage", 0) or 0)
    player = state.players[seat]
    hand = state.zones[f"hand_{seat}"].objects
    staged = finance.get_dark_pool(state)
    staged_name = None
    if staged is not None and state.objects[staged].controller == seat:
        staged_name = state.objects[staged].name if seat == viewer else "staged"
    desk = len(finance.get_deriv_desk(state, seat))
    return Side(player.life, tuple(traders), tuple(untapped), frozenset(alpha), leverage, player.mana_crystals,
                tuple(state.objects[o].name for o in hand) if seat == viewer else (), len(hand), staged_name,
                finance.get_structure_count(state, seat) + desk, portfolio, player.mana_crystals_available)


def snap_of(game: Any, seat: str) -> Snap:
    """Both sides as they will stand when the turn in progress has passed, so a line that ends inside the turn
    (at the opponent's block) and one that runs to its end are scored on one footing: the active side pays its
    Leverage tick if its Market Close is still ahead, and the other side has its Pre-Market's Liquidity and its
    Research draw."""
    state, ts = game.state, game.turn_manager.fin_turn_state
    them = next(pid for pid in state.players if pid != seat)
    sides = {seat: _side(game, seat, seat), them: _side(game, them, seat)}
    active = ts.active_player_id
    if active in sides:
        waiting = next(pid for pid in sides if pid != active)
        a, w = sides[active], sides[waiting]
        if ts.phase != FinancePhase.MARKET_CLOSE:
            sides[active] = replace(a, capital=a.capital - a.leverage)
        sides[waiting] = replace(w, liquidity_max=min(finance.LIQUIDITY_MAX, w.liquidity_max + 1),
                                 hand_count=w.hand_count + 1, drawn=w.drawn + 1)
    return Snap(sides[seat], sides[them])


# ---------------------------------------------------------------------------
# Card values, from the effect table
# ---------------------------------------------------------------------------

@lru_cache(maxsize=1)
def _table() -> dict[str, Any]:
    return E.load()


def _effect_value(effect: dict[str, float]) -> float:
    return (effect["capital"] - effect["capital_opp"] + 0.5 * effect["liquidity"] + 1.5 * effect["cards"]
            + effect["power"] + 0.5 * effect["toughness"] + effect["traders"]
            - effect["power_opp"] - 0.5 * effect["toughness_opp"] - effect["traders_opp"]
            - 0.5 * effect["leverage"] + 0.5 * effect["leverage_opp"] + 0.25 * effect["portfolio"]
            + 0.5 * effect["structures"] + 0.5 * effect["derivatives"] + 1.5 * effect["staged"])


@lru_cache(maxsize=None)
def card_value(name: str) -> float:
    """What playing ``name`` does, in Capital: the mean over the probe boards of its measured effect."""
    entry = _table().get(name)
    if entry is None:
        return 1.0
    boards = [b for b in entry["boards"].values() if b is not None]
    return sum(_effect_value(b) for b in boards) / len(boards) if boards else 0.0


@lru_cache(maxsize=None)
def hand_value(name: str) -> float:
    """A card in hand: ``HAND_SHARE`` of what playing it does, or all of it for a card hinted ``hold`` (the search
    cannot see the value of waiting: a counter, Liquidity Provision, Quote Stuffing Burst held for lethal), so the
    search plays it only when that does more."""
    share = 1.0 if _hints().get(name, {}).get("timing") == "hold" else HAND_SHARE
    return share * max(0.5, card_value(name))


@lru_cache(maxsize=1)
def _hints() -> dict[str, Any]:
    return json.loads(E.PATH.with_name("hints.json").read_text())["hints"]


@lru_cache(maxsize=1)
def mean_card_value() -> float:
    values = [card_value(name) for name in _table()]
    return sum(values) / len(values)


@lru_cache(maxsize=1)
def mean_order_value() -> float:
    from src.cards.finance import FINANCE_CARDS

    values = [card_value(n) for n in _table() if getattr(FINANCE_CARDS.get(n), "_dark_pool", False)]
    return sum(values) / len(values)


# ---------------------------------------------------------------------------
# Features
# ---------------------------------------------------------------------------

def utility(capital: int) -> float:
    return 12.0 * math.log1p(max(0, capital) / 6.0)


def _through(attackers: tuple[C.Unit, ...], blockers: int) -> int:
    powers = sorted((u.power for u in attackers if u.power > 0), reverse=True)
    return sum(powers[blockers:])


def _turns_to_kill(capital: int, damage: int) -> float:
    return max(1.0, capital / damage) if damage > 0 else 50.0


def feature_values(s: Snap) -> dict[str, float]:
    me, them = s.me, s.them
    mine_per_turn = _through(me.traders, len(them.traders)) + them.leverage
    theirs_per_turn = _through(them.traders, len(me.traders)) + me.leverage
    def portfolio(n: int) -> float:
        return (min(n, MONOPOLY) / MONOPOLY) ** 2
    return {
        "capital": utility(me.capital) - utility(them.capital),
        "clock": 10.0 / _turns_to_kill(them.capital, mine_per_turn) - 10.0 / _turns_to_kill(me.capital, theirs_per_turn),
        "board": sum(C.trader_value(u.power, u.toughness, u.damage) for u in me.traders)
        - sum(C.trader_value(u.power, u.toughness, u.damage) for u in them.traders),
        "leverage": float(them.leverage - me.leverage),
        "income": float(me.liquidity_max - them.liquidity_max),
        "hand": sum(hand_value(n) for n in me.hand)
        + HAND_SHARE * (me.drawn * mean_card_value() - them.hand_count * mean_card_value()),
        "staged": (card_value(me.staged) if me.staged else 0.0) - (mean_order_value() if them.staged else 0.0),
        "structures": float(me.structures - them.structures),
        "portfolio": portfolio(me.portfolio) - portfolio(them.portfolio),
    }


def _feature(name: str):
    return lambda game, seat: feature_values(snap_of(game, seat))[name]


class Evaluation:
    """The static evaluation (a ``LinearEval`` over ``FEATURE_NAMES``), its threat and its leaf."""

    def __init__(self, weights: dict[str, float]):
        self.linear = LinearEval({name: _feature(name) for name in FEATURE_NAMES}, weights)

    @classmethod
    def load(cls, plan: str = "default") -> Evaluation:
        data = json.loads(WEIGHTS.read_text())
        return cls(data["weights"][plan])

    def static(self, game: Any, seat: str) -> float:
        values = feature_values(snap_of(game, seat))
        return sum(self.linear.weights[name] * values[name] for name in FEATURE_NAMES)

    def threat(self, game: Any, seat: str) -> float:
        return threat(game, seat, self.linear.weights)

    def leaf(self, game: Any, seat: str, port: Any) -> float:
        d = port.decision(game)
        if d is not None and d.seat != seat:
            if d.kind == "block":
                scores = []
                for answer in block_replies(game, d.seat):
                    copy = fork_world(game)
                    if not port.apply(copy, answer).ok:
                        raise RuntimeError(f"the opponent's block {answer.id} was refused")
                    scores.append(self._settled(copy, seat, port))
                return min(scores)
            if d.kind == "respond":
                answers = [a for a in port.legal(game, d) if a.disabled_reason is None]
                if any(a.kind != "pass" for a in answers):
                    scores = []
                    for answer in answers:
                        copy = fork_world(game)
                        port.apply(copy, answer)
                        scores.append(self._settled(copy, seat, port))
                    return min(scores)
        return self.static(game, seat) - self.threat(game, seat)

    def _settled(self, game: Any, seat: str, port: Any) -> float:
        outcome = port.outcome(game)
        if outcome is not None:
            return 0.0 if outcome.winner is None else (DECIDED if outcome.winner == seat else -DECIDED)
        return self.static(game, seat) - self.threat(game, seat)


def block_replies(game: Any, defender: str) -> list[Action]:
    """The defender's two replies a line's leaf weighs: no blocks, and the combat model's best blocks (when they
    are blocks). A racing defender takes the hit to keep its attackers; a careful one blocks."""
    from src.ai.finance.port import action_of

    best = block_answer(game, defender)
    none = action_of(game, A.FinAction("block", defender, label="No blocks"))
    return [none] if best.id == none.id else [none, best]


def block_answer(game: Any, defender: str) -> Action:
    """The combat model's best blocks for ``defender`` at its block decision, as the port's action."""
    from src.ai.finance.port import action_of

    tm = game.turn_manager
    snap = C.snapshot_of(game, tm.fin_turn_state.active_player_id)
    blocks = C.best_blocks(snap, tuple(u.id for u in snap.attackers))
    return action_of(game, C.block_action(game, defender, snap, blocks))


# ---------------------------------------------------------------------------
# The threat
# ---------------------------------------------------------------------------

def _burn(game: Any, seat: str) -> int:
    """The Capital the opponent's hand (in this world) can take from ``seat`` next turn: its cards' measured
    Capital damage, cheapest first, within its next turn's Liquidity."""
    state = game.state
    them = next(pid for pid in state.players if pid != seat)
    budget = min(finance.LIQUIDITY_MAX, state.players[them].mana_crystals + 1)
    burns = []
    for oid in state.zones[f"hand_{them}"].objects:
        entry = _table().get(state.objects[oid].name)
        if entry is None:
            continue
        hit = max((-(b["capital_opp"]) for b in entry["boards"].values() if b), default=0)
        if hit > 0:
            burns.append((game.turn_manager._price(them, state.objects[oid]), hit))
    total = 0
    for cost, hit in sorted(burns):
        if cost <= budget:
            budget -= cost
            total += hit
    return int(total)


def threat_loss(game: Any, seat: str) -> tuple[int, float]:
    """What the opponent's best next attack and burn take from ``seat``: (Capital, the worth of the Traders the seat
    loses there less the worth of those the opponent loses)."""
    s = snap_of(game, seat)
    me, them = s.me, s.them
    burn = _burn(game, seat)
    attackers = tuple(C.Unit(u.id, u.name, u.power, u.toughness, u.damage, 0, False,
                             u.power + (3 if u.id in them.alpha else 0)) for u in them.traders)
    if not attackers:
        return burn, 0.0
    danger = sum(max(0, u.power) for u in them.traders) + me.leverage
    snap = C.Snapshot(attackers, (), me.untapped, (), (), me.capital, them.capital, danger, 0, False)
    best, _score = C.rank_attacks(snap, THREAT_ATTACKS)[0]
    out = C.resolve(snap, best, C.best_blocks(snap, best) if best else ())
    return out.through + burn, C._value_change(snap.attackers, out) - C._value_change(snap.blockers, out)


def threat(game: Any, seat: str, weights: Optional[dict[str, float]] = None) -> float:
    """The opponent's best next attack and burn, priced as the evaluation prices Capital and Traders: the
    ``capital`` feature's loss (``DECIDED`` when it would end the game) and the ``board`` feature's."""
    w = weights or {"capital": 1.0, "board": 1.0}
    capital = snap_of(game, seat).me.capital
    lost, traders = threat_loss(game, seat)
    if lost >= capital:
        return DECIDED
    return w["capital"] * (utility(capital) - utility(capital - lost)) + w["board"] * traders


# ---------------------------------------------------------------------------
# The prior
# ---------------------------------------------------------------------------

def prior(game: Any, seat: str, action: Action) -> float:
    """Children in the order a strong player tries them (``finance.md`` §2), with no copy: removal while the
    opponent has a Trader; bodies, the ones without Arbitrage first; other permanents; Orders and Strategies
    that do something now; Dark Pool Orders (staged last); activations; ending last. A card's measured
    ``card_value`` breaks ties within a group."""
    from src.cards.finance import FINANCE_CARDS

    if action.kind == "end":
        return -100.0
    if action.kind not in ("play", "respond") or action.source is None:
        return 0.0
    obj = game.state.objects.get(action.source)
    if obj is None:
        return 0.0
    cd = FINANCE_CARDS.get(obj.name, obj.card_def)
    value = card_value(obj.name)
    types = obj.characteristics.types
    entry = _table().get(obj.name, {}).get("boards", {})
    removal = any(b and b["traders_opp"] < 0 for b in entry.values())
    if removal:
        return 60.0 + value
    if CardType.FIN_TRADER in types:
        arbitrage = "Arbitrage" in (cd.text or "")
        return (40.0 if arbitrage else 50.0) + value
    if getattr(cd, "_dark_pool", False):
        return 5.0 + value
    if types & {CardType.FIN_ASSET, CardType.FIN_STRUCTURE, CardType.FIN_DERIVATIVE}:
        return 30.0 + value
    return 20.0 + value
