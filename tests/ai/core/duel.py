"""Duel: a small two-seat card game the planner's tests play (not a test file).

It keeps the shared engine's state shape, so ``game_ids``, ``state_digest`` and
``redeal_pools`` work on it unchanged: ``state.players`` in seat order,
``state.zones`` (``hand_<id>``, ``library_<id>``, ``graveyard_<id>``,
``battlefield``), ``state.objects`` with ``name``, ``owner``, ``zone`` and a
``state`` of ``damage``, ``counters`` and ``tapped``, and ids from ``uuid4``.
Energy lives outside objects and zones (``game.energy``), so only the port's
``facts`` shows it to the digest: the Pokémon and SCP case in miniature.

Rules. Each seat starts at 20 life with a 12-card library from its list and 3
cards in hand. At the start of its turn a seat's Grunts each deal 1 to the
opponent, its energy refills to min(its own turn count, 3), and it draws 1
(nothing from an empty library). On its turn it plays cards from hand:

    Bolt   1 energy  deals 3 to the opponent
    Spark  0 energy  deals 1 to the opponent
    Ember  0 energy  deals 1 to the opponent (Spark's effect on another card)
    Scout  1 energy  draws a card; a chance action
    Grunt  2 energy  enters the battlefield

End passes the turn. A seat that ends holding more than 5 cards first discards
down to 5, one ``choice`` decision per card. A seat at 0 life loses.
"""
from __future__ import annotations

import hashlib
import json
import random
import uuid
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Optional, Sequence

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.budget import HARD, REGULAR
from src.ai.core.evaluate import LinearEval
from src.ai.core.fork import game_ids, redeal_pools, renumber
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.core.seeds import bot_rng

COST = {"Bolt": 1, "Spark": 0, "Ember": 0, "Scout": 1, "Grunt": 2}
DAMAGE = {"Bolt": 3, "Spark": 1, "Ember": 1}
LIFE = 20
START_HAND = 3
HAND_LIMIT = 5
MAX_ENERGY = 3
# One list on both seats. Two lists, a Bolt-heavy one against a Grunt-heavy one, were tried first: the
# Bolt list won 59 of 60 games with Regular on both seats, so a pair scored 0.5 whoever piloted it.
LISTS = {
    "duel": ["Bolt", "Bolt", "Bolt", "Spark", "Spark", "Ember", "Ember", "Scout", "Scout", "Grunt", "Grunt", "Grunt"],
}
WEIGHTS = Path(__file__).with_name("duel_weights.json")


def uuid_id() -> str:
    return str(uuid.uuid4())[:8]


@dataclass
class Player:
    id: str
    life: int = LIFE
    armor: int = 0
    counters: dict[str, int] = field(default_factory=dict)


@dataclass
class Zone:
    type: str
    objects: list[str]


@dataclass
class CardState:
    damage: int = 0
    counters: dict[str, int] = field(default_factory=dict)
    tapped: bool = False


@dataclass
class Card:
    id: str
    name: str
    owner: str
    zone: str
    state: CardState = field(default_factory=CardState)


@dataclass
class State:
    players: dict[str, Player]
    zones: dict[str, Zone]
    objects: dict[str, Card]
    active: str
    turn_number: int = 1
    discarding: bool = False
    interceptors: dict[str, Any] = field(default_factory=dict)
    event_log: list[dict[str, str]] = field(default_factory=list)
    rng_seed: int = 0
    _rng: random.Random = field(default_factory=random.Random)


@dataclass
class Duel:
    state: State
    energy: dict[str, int]
    lists: dict[str, list[str]]
    turns_taken: dict[str, int]


def seats(g: Duel) -> list[str]:
    return list(g.state.players)


def other(g: Duel, seat: str) -> str:
    return next(pid for pid in g.state.players if pid != seat)


def names(g: Duel, key: str) -> list[str]:
    return [g.state.objects[oid].name for oid in g.state.zones[key].objects]


def board(g: Duel, seat: str) -> list[str]:
    return [g.state.objects[oid].name for oid in g.state.zones["battlefield"].objects
            if g.state.objects[oid].owner == seat]


def build(*, hands: Sequence[Sequence[str]], libraries: Sequence[Sequence[str]], life: Sequence[int] = (LIFE, LIFE),
          energy: Sequence[int] = (1, 0), turn: int = 1, active: int = 0, boards: Sequence[Sequence[str]] = ((), ()),
          graveyards: Sequence[Sequence[str]] = ((), ()), lists: Optional[Sequence[Sequence[str]]] = None,
          turns_taken: Optional[Sequence[int]] = None, discarding: bool = False, seed: int = 0,
          new_id: Callable[[], str] = uuid_id) -> Duel:
    """A position from data, seat 0 first: hands and libraries in order (top card first), life, energy and turn.

    Each seat's list defaults to every card it holds. ``new_id`` makes the
    player and card ids, in that order (``uuid4`` by default, as the engine does).
    """
    pids = [new_id(), new_id()]
    players = {pid: Player(pid, life=life[i]) for i, pid in enumerate(pids)}
    zones: dict[str, Zone] = {}
    objects: dict[str, Card] = {}
    for i, pid in enumerate(pids):
        for kind, cards in (("hand", hands[i]), ("library", libraries[i]), ("graveyard", graveyards[i])):
            zone = zones[f"{kind}_{pid}"] = Zone(kind, [])
            for name in cards:
                oid = new_id()
                objects[oid] = Card(oid, name, pid, kind)
                zone.objects.append(oid)
    zones["battlefield"] = Zone("battlefield", [])
    for i, pid in enumerate(pids):
        for name in boards[i]:
            oid = new_id()
            objects[oid] = Card(oid, name, pid, "battlefield")
            zones["battlefield"].objects.append(oid)
    if lists is None:
        lists = [[*hands[i], *libraries[i], *graveyards[i], *boards[i]] for i in range(2)]
    if turns_taken is None:
        turns_taken = [(turn + 1 - i) // 2 for i in range(2)]
    state = State(players, zones, objects, pids[active], turn_number=turn, discarding=discarding, rng_seed=seed,
                  _rng=random.Random(seed))
    return Duel(state, dict(zip(pids, energy)), {pid: list(lists[i]) for i, pid in enumerate(pids)},
                dict(zip(pids, turns_taken)))


def deal_match(seed: int, list_a: Sequence[str], list_b: Sequence[str], new_id: Callable[[], str] = uuid_id) -> Duel:
    """A new game: each list shuffled by ``random.Random(seed)``, 3 cards each, and seat 0's first turn begun."""
    rng = random.Random(seed)
    decks = [list(list_a), list(list_b)]
    for deck in decks:
        rng.shuffle(deck)
    g = build(hands=[d[:START_HAND] for d in decks], libraries=[d[START_HAND:] for d in decks], energy=(0, 0),
              turns_taken=(0, 0), lists=[list_a, list_b], seed=seed, new_id=new_id)
    _begin_turn(g, seats(g)[0])
    return g


def _move(g: Duel, oid: str, to_key: str) -> None:
    card = g.state.objects[oid]
    src = next(key for key in (f"hand_{card.owner}", f"library_{card.owner}") if oid in g.state.zones[key].objects)
    g.state.zones[src].objects.remove(oid)
    g.state.zones[to_key].objects.append(oid)
    card.zone = g.state.zones[to_key].type


def _draw(g: Duel, seat: str) -> None:
    library = g.state.zones[f"library_{seat}"].objects
    if library:
        _move(g, library[0], f"hand_{seat}")


def _hit(g: Duel, seat: str, amount: int) -> None:
    g.state.players[seat].life -= amount


def _begin_turn(g: Duel, seat: str) -> None:
    g.state.active = seat
    g.turns_taken[seat] += 1
    _hit(g, other(g, seat), len([n for n in board(g, seat) if n == "Grunt"]))
    g.energy[seat] = min(g.turns_taken[seat], MAX_ENERGY)
    _draw(g, seat)


def winner(g: Duel) -> Optional[str]:
    lost = [pid for pid, p in g.state.players.items() if p.life <= 0]
    return other(g, lost[0]) if lost else None


class DuelPort:
    def decision(self, g: Duel) -> Optional[Decision]:
        if winner(g) is not None:
            return None
        return Decision(g.state.active, "choice" if g.state.discarding else "main")

    def legal(self, g: Duel, d: Decision) -> list[Action]:
        hand = g.state.zones[f"hand_{d.seat}"].objects
        if d.kind == "choice":
            return [Action(f"discard:{oid}", f"Discard {g.state.objects[oid].name}", "discard", source=oid)
                    for oid in hand]
        plays = []
        for oid in hand:
            name = g.state.objects[oid].name
            short = COST[name] > g.energy[d.seat]
            plays.append(Action(f"play:{oid}", name, "play", source=oid, chance=name == "Scout",
                                disabled_reason=f"needs {COST[name]} energy" if short else None))
        return [*plays, Action("end", "End", "end")]

    def apply(self, g: Duel, a: Action) -> Result:
        d = self.decision(g)
        if d is None:
            return Result(False, "the game is over")
        listed = next((x for x in self.legal(g, d) if x.id == a.id), None)
        if listed is None:
            return Result(False, f"{a.id} is not an action at this {d.kind} decision")
        if listed.disabled_reason is not None:
            return Result(False, listed.disabled_reason)
        seat, opponent = d.seat, other(g, d.seat)
        name = g.state.objects[a.source].name if a.source else "End"
        if listed.kind == "discard":
            _move(g, a.source, f"graveyard_{seat}")
        elif listed.kind == "play":
            g.energy[seat] -= COST[name]
            _move(g, a.source, "battlefield" if name == "Grunt" else f"graveyard_{seat}")
            _hit(g, opponent, DAMAGE.get(name, 0))
            if name == "Scout":
                _draw(g, seat)
        g.state.event_log.append({"seat": seat, "action": listed.kind, "card": name})
        if listed.kind != "play" and winner(g) is None:
            g.state.discarding = len(g.state.zones[f"hand_{seat}"].objects) > HAND_LIMIT
            if not g.state.discarding:
                g.state.turn_number += 1
                _begin_turn(g, opponent)
        return Result(True, events=(f"duel_{listed.kind}",))

    def view(self, g: Duel, seat: str) -> View:
        opponent = other(g, seat)

        def side(pid: str, own: bool) -> dict[str, Any]:
            hand = names(g, f"hand_{pid}")
            return {"life": g.state.players[pid].life, "energy": g.energy[pid], "hand": hand if own else len(hand),
                    "library": len(g.state.zones[f"library_{pid}"].objects),
                    "graveyard": names(g, f"graveyard_{pid}"), "board": board(g, pid)}

        return View.of(seat, {
            "me": side(seat, True), "opponent": side(opponent, False), "turn": g.state.turn_number,
            "active": "me" if g.state.active == seat else "opponent", "discarding": g.state.discarding,
            "seen": {seat: [*names(g, f"hand_{seat}"), *names(g, f"graveyard_{seat}"), *board(g, seat)],
                     opponent: [*names(g, f"graveyard_{opponent}"), *board(g, opponent)]},
            "hidden": {seat: len(g.state.zones[f"library_{seat}"].objects),
                       opponent: len(g.state.zones[f"hand_{opponent}"].objects)
                       + len(g.state.zones[f"library_{opponent}"].objects)},
        })

    def outcome(self, g: Duel) -> Optional[Outcome]:
        won = winner(g)
        return None if won is None else Outcome(won, "life", g.state.turn_number)

    def known_lists(self, g: Duel) -> dict[str, list[str]]:
        return {pid: list(cards) for pid, cards in g.lists.items()}

    def redeal(self, world: Duel, seat: str, rng: random.Random) -> None:
        opponent = other(world, seat)
        redeal_pools(world, seat, rng, [[f"library_{seat}"], [f"hand_{opponent}", f"library_{opponent}"]])

    def facts(self, g: Duel) -> dict[str, Any]:
        return {"active": g.state.active, "discarding": g.state.discarding, "energy": dict(g.energy),
                "turns_taken": dict(g.turns_taken),
                "owners": [g.state.objects[oid].owner for oid in g.state.zones["battlefield"].objects]}


PORT = DuelPort()

# ---------------------------------------------------------------- the evaluation
HAND_VALUE = {"Bolt": 3.0, "Grunt": 2.0, "Spark": 1.0, "Ember": 1.0, "Scout": 0.5}


def _grunts(g: Duel, seat: str) -> int:
    return board(g, seat).count("Grunt")


FEATURES: dict[str, Callable[[Duel, str], float]] = {
    "life": lambda g, seat: g.state.players[seat].life - g.state.players[other(g, seat)].life,
    "hand": lambda g, seat: len(g.state.zones[f"hand_{seat}"].objects),
    "hand_value": lambda g, seat: sum(HAND_VALUE[n] for n in names(g, f"hand_{seat}")),
    "grunts": lambda g, seat: _grunts(g, seat) - _grunts(g, other(g, seat)),
}


def threat(g: Duel, seat: str) -> float:
    """The opponent's Grunts: what its board deals at the start of its next turn."""
    return float(_grunts(g, other(g, seat)))


EVAL = LinearEval.load(WEIGHTS, FEATURES)


def planner(budget):
    return lambda seed, deck: lambda seat: PlannerBot(seat, EVAL, budget, bot_rng(seed), threat=threat)


# ---------------------------------------------------------------- the ladder registry
@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat, kept off the game so no fork copies them."""

    game: Duel
    bots: dict[str, Any]


class DuelRegistry:
    """Caps: 1.5 times the longest of 600 random-legal games (20 half-turns, 41 bot calls), measured 2026-12-13."""

    GAME = "duel"
    CAPS = Caps(turns=30, decisions=300)
    BOTS: dict[str, bench.Factory] = {
        "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
        "regular": planner(REGULAR),
        "hard": planner(HARD),
    }

    @staticmethod
    def pairings() -> list[tuple[str, str]]:
        return [("duel", "duel")]

    @staticmethod
    def deck_list(deck: str) -> list[str]:
        return list(LISTS[deck])

    @staticmethod
    def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
        g = deal_match(seed, LISTS[deck_a], LISTS[deck_b])
        first, second = seats(g)
        return Match(g, {first: bot_a(first), second: bot_b(second)})

    @staticmethod
    def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
        return bench.play_port(match.game, PORT, match.bots, caps, meter)

    @staticmethod
    def casts(match: Match) -> list[dict[str, int]]:
        log = match.game.state.event_log
        return [dict(Counter(e["card"] for e in log if e["seat"] == pid and e["action"] == "play"))
                for pid in seats(match.game)]

    @staticmethod
    def in_play(match: Match) -> list[list[str]]:
        return [sorted(board(match.game, pid)) for pid in seats(match.game)]

    @staticmethod
    def digest(match: Match) -> str:
        g = match.game
        text = json.dumps(renumber(g.state.event_log, game_ids(g)), separators=(",", ":"), sort_keys=True)
        return hashlib.sha256(text.encode()).hexdigest()
