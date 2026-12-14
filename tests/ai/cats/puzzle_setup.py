"""Cats puzzle positions: load them, build each as a game on the pure core, list what is legal there.

The file format and this interface are ``docs/draft-door/wave-2/PUZ-schema.md``; the Cats
specifics are ``docs/draft-door/wave-2/PUZ-cats.md``. The positions are built on
``src.engine.cats_core`` (CATS-4) through the Cats port (``src.ai.cats.port``, CATS-6), so
they are judged under the rules the game has now. PUZ-schema says ``Built.game`` is a
``src.engine.game.Game`` in all ten games; for Cats it is the port's ``CatsGame``, whose
``state`` is a frozen ``CatsState``.

Seats: ``p1`` is core seat 0, the human's seat against the bot, and ``p2`` is seat 1. Round
``r`` is led by ``p1`` when ``r`` is odd and by ``p2`` when it is even, and the lead plays
second. The non-lead's card (the Pounce) is a ``main`` decision, the lead's answer (the
Counter) is ``respond``, and the trick winner's pile claim is ``choice``. A seat id in
``Built.seats`` is the seat's name, and a card id is the core's (``s0c07``).

Every card is named to ``cats_core.position``: the listed cards, and each seat's deck rest
(its deck minus every card placed for it, the other seat's pile cards included), sorted by
name and shuffled with one ``random.Random(seed)``, seat p1 then seat p2. The first
``hand_random`` cards of a rest follow the listed hand; the others go below the listed
library cards. So no card falls back to deck order.

``legal_now`` is the port's enabled actions, normalized; ``apply_now`` applies through the
port. A claim with one legal pile is made at once by the core, so a ``choice`` position
must leave two or more piles open.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.ai.cats.port import PORT, CatsGame
from src.ai.core.port import Action, Decision
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECISIONS = ("main", "respond", "choice")
KINDS = ("play_card", "choose_pile")
PILES = {pile: f"pile_{pile}" for pile in C.PILES}  # the pile words of the file -> placement words

_SETUP_KEYS = {"seed", "turn", "players", "prelude"}
_PLAYER_KEYS = {"deck", "hand", "hand_random", "library", "piles", "commander"}
_PRELUDE_KEYS = {"seat", "kind", "source", "placement"}


class PuzzleError(ValueError):
    """A position the loader refuses to build, or an action the core would not take."""


@dataclass
class Built:
    game: CatsGame               # the port's game; ``game.state`` is the core state
    seats: dict[str, str]        # {"p1": "p1", "p2": "p2"}: the port names seats by name
    labels: dict[str, str]       # label -> core card id
    seat: str                    # the deciding seat
    decision: str                # the position's decision kind
    names: dict[str, Optional[str]] = field(default_factory=dict)  # card name -> id; None when placed twice


def load_document() -> dict:
    return yaml.safe_load(PUZZLES.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


# ---------------------------------------------------------------------------
# Building a position
# ---------------------------------------------------------------------------

def _entry(entry: Any, where: str, seat: str) -> tuple[str, str, Optional[str]]:
    """(name, owner seat, label) of one card entry."""
    if isinstance(entry, str):
        entry = {"card": entry}
    allowed = {"card", "label", "owner"} if where in PILES else {"card", "label"}
    _only(entry, allowed, f"card entry in players.{seat}")
    owner = entry.get("owner", seat)
    if owner not in SEATS:
        raise PuzzleError(f"owner {owner!r} is not a seat")
    return entry["card"], owner, entry.get("label")


def build(position: dict) -> Built:
    """The position as a core game at its decision, built from the YAML alone."""
    setup = position["setup"]
    _only(setup, _SETUP_KEYS, "setup")
    seed, turn, players = setup["seed"], setup["turn"], setup["players"]
    if not isinstance(turn, int) or not 1 <= turn <= C.ROUNDS:
        raise PuzzleError(f"turn must be a round from 1 to {C.ROUNDS}, not {turn!r}")
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be exactly {SEATS}")
    decks = {}
    for s in SEATS:
        _only(players[s], _PLAYER_KEYS, f"players.{s}")
        key = players[s]["deck"]
        if key not in CATS_DECKS:
            raise PuzzleError(f"players.{s}.deck {key!r} is not a key of CATS_DECKS")
        decks[s] = key

    # 1. Every listed card, by place, counted against its owner's deck.
    remaining = {s: Counter(cd.name for cd in CATS_DECKS[decks[s]][1]) for s in SEATS}
    places: dict[str, dict[str, list[tuple[str, str, Optional[str]]]]] = {s: {} for s in SEATS}
    for s in SEATS:
        p = players[s]
        for where, entries in [("hand", p.get("hand")), *((w, e) for w, e in (p.get("piles") or {}).items()),
                               ("library", p.get("library"))]:
            if where not in ("hand", "library") and where not in PILES:
                raise PuzzleError(f"players.{s}.piles.{where} is not a pile")
            for raw in entries or []:
                name, owner, label = _entry(raw, where, s)
                if remaining[owner][name] <= 0:
                    raise PuzzleError(f"{name!r} is not in {decks[owner]} as many times as the setup places it")
                remaining[owner][name] -= 1
                places[s].setdefault(where, []).append((name, owner, label))

    # 2. The deck rests: sorted by name, shuffled by the seed, p1 then p2; hand_random off the top.
    rng = random.Random(seed)
    rests = {}
    for s in SEATS:
        rest = sorted(remaining[s].elements())
        rng.shuffle(rest)
        n = players[s].get("hand_random", 0)
        if not isinstance(n, int) or not 0 <= n <= len(rest):
            raise PuzzleError(f"players.{s}.hand_random {n!r} is not a card count of the deck rest")
        rests[s] = (rest[:n], rest[n:])

    # 3. The core state, every card named.
    seat_data = []
    for i, s in enumerate(SEATS):
        data: dict[str, Any] = {pile: [(name, SEATS.index(owner)) for name, owner, _ in places[s].get(pile, [])]
                                for pile in PILES}
        data["hand"] = [name for name, _, _ in places[s].get("hand", [])] + rests[s][0]
        data["library"] = [name for name, _, _ in places[s].get("library", [])] + rests[s][1]
        if len(data["hand"]) > C.HAND_SIZE:
            raise PuzzleError(f"{s} holds {len(data['hand'])} cards; a Cats hand holds at most {C.HAND_SIZE}")
        seat_data.append(data)
    pairs = tuple((CATS_DECKS[decks[s]][0] if players[s].get("commander") else None, CATS_DECKS[decks[s]][1])
                  for s in SEATS)
    try:
        state = C.position(pairs, round=turn, seats=tuple(seat_data), seed=seed)
    except ValueError as e:
        raise PuzzleError(str(e)) from e

    # 4. Labels and names, read back by place: the i-th named card of a place is the i-th card there.
    built = Built(game=CatsGame(state), seats={s: s for s in SEATS}, labels={}, seat=position["seat"],
                  decision=position["decision"])
    for i, s in enumerate(SEATS):
        seat = state.seats[i]
        for where, entries in places[s].items():
            held = seat.hand if where == "hand" else seat.library if where == "library" else seat.pile(where)
            for (name, _, label), cid in zip(entries, held):
                assert state.spec(cid).name == name
                built.names[name] = None if name in built.names else cid
                if label is not None:
                    if label in built.labels or label in ("@p1", "@p2"):
                        raise PuzzleError(f"label {label!r} is used twice")
                    built.labels[label] = cid
        listed = {w: len(places[s].get(w, [])) for w in ("hand", "library")}
        if len(seat.hand) != listed["hand"] + len(rests[s][0]) or len(seat.library) != listed["library"] + len(rests[s][1]):
            raise PuzzleError(f"{s}: hand or library count differs from what the setup implies")
    _check_history(state, turn)

    # 5. The prelude, each step legal for the seat that owes it.
    for step in setup.get("prelude") or []:
        _only(step, _PRELUDE_KEYS, "prelude step")
        decision = PORT.decision(built.game)
        if decision is None or step.get("seat") != decision.seat:
            raise PuzzleError(f"prelude: {step.get('seat')} does not owe the next move")
        pattern = {k: v for k, v in step.items() if k != "seat"}
        found = [a for a in _legal(built.game) if matches(a, pattern, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        apply_now(built, found[0])
    if built.decision == "choice" and built.game.state.round != turn:
        raise PuzzleError("the trick's claim had one legal pile, so the core made it at once: no decision")
    _check_decision(built)

    # 6. Invariants.
    _check_places(built.game.state)
    return built


def _only(mapping: Any, allowed: set, where: str) -> None:
    if not isinstance(mapping, dict):
        raise PuzzleError(f"{where} must be a mapping")
    extra = set(mapping) - allowed
    if extra:
        raise PuzzleError(f"{where} has unknown keys {sorted(extra)}")


def _owner(cid: str) -> int:
    return int(cid[1])


def _check_history(state: C.CatsState, turn: int) -> None:
    """Every earlier trick put one card from each deck into the winner's pile: no game reaches other piles."""
    tricks = 0
    for i, s in enumerate(SEATS):
        for pile, ids in zip(C.PILES, state.seats[i].piles):
            own = sum(_owner(cid) == i for cid in ids)
            if own * 2 != len(ids):
                raise PuzzleError(f"{s}'s {pile} holds {own} of its own cards out of {len(ids)}; a trick adds one of each")
            tricks += own
    if tricks != turn - 1:
        raise PuzzleError(f"the piles hold {tricks} tricks; round {turn} follows {turn - 1}")


def _check_decision(built: Built) -> None:
    if built.decision not in DECISIONS:
        raise PuzzleError(f"decision {built.decision!r} is not one of {DECISIONS}")
    decision = PORT.decision(built.game)
    if decision != Decision(built.seat, built.decision):
        raise PuzzleError(f"the seat does not owe a {built.decision} decision after the prelude (the core is at {decision})")


def _check_places(state: C.CatsState) -> None:
    """Every card is in exactly one place: a hand, a library, a discard, the trick, a pile or attached."""
    places: list[str] = []
    for s in state.seats:
        places += [*s.hand, *s.library, *s.discard, *(c for p in s.piles for c in p), *(c for p in s.attached for c in p)]
    t = state.trick
    if t.claim:
        places += t.claim
    elif t.pounce is not None and state.spec(t.pounce).kind != C.TRINKET:
        places.append(t.pounce)
    every = sorted(C.card_id(i, j) for i in (0, 1) for j in range(len(state.seats[i].deck)))
    if sorted(places) != every:
        twice = sorted(c for c, n in Counter(places).items() if n > 1)
        raise PuzzleError(f"cards in two places {twice} or in none {sorted(set(every) - set(places))}")
    if state.phase == C.OVER:
        raise PuzzleError("the game is already over")


# ---------------------------------------------------------------------------
# Legal actions, matching and applying
# ---------------------------------------------------------------------------

def normalized(a: Action) -> dict:
    """The port's action as PUZ-schema's normalized action."""
    return {"kind": a.kind, "source": a.source, "targets": a.targets, "modes": a.modes, "placement": a.placement,
            "x": a.x, "attackers": frozenset(a.attackers), "blocks": dict(a.blocks)}


def _legal(game: CatsGame) -> list[dict]:
    decision = PORT.decision(game)
    if decision is None:
        return []
    return [normalized(a) for a in PORT.legal(game, decision) if a.disabled_reason is None]


def legal_now(built: Built) -> list[dict]:
    decision = PORT.decision(built.game)
    return _legal(built.game) if decision is not None and decision.seat == built.seat else []


def _ref(built: Built, ref: str) -> str:
    if ref in ("@p1", "@p2"):
        return built.seats[ref[1:]]
    if ref in built.labels:
        return built.labels[ref]
    if ref in built.names:
        if built.names[ref] is None:
            raise PuzzleError(f"{ref!r} names more than one card in the setup; give one a label")
        return built.names[ref]
    raise PuzzleError(f"{ref!r} names no card in the setup")


def matches(action: dict, pattern: dict, built: Built) -> bool:
    for key, want in pattern.items():
        if key in ("kind", "modes", "placement", "x"):
            ok = (tuple(action[key]) == tuple(want)) if key == "modes" else action[key] == want
        elif key == "source":
            ok = action["source"] == _ref(built, want)
        elif key in ("targets", "attackers"):
            ok = set(action[key]) == {_ref(built, r) for r in want}
        elif key in ("targets_include", "attackers_include"):
            ok = {_ref(built, r) for r in want} <= set(action[key.split("_")[0]])
        elif key == "attackers_exclude":
            ok = not {_ref(built, r) for r in want} & set(action["attackers"])
        elif key in ("blocks", "blocks_include"):
            pairs = {_ref(built, b): _ref(built, a) for b, a in want.items()}
            ok = pairs == action["blocks"] if key == "blocks" else pairs.items() <= action["blocks"].items()
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


def port_action(game: CatsGame, action: dict) -> Optional[Action]:
    """The port's enabled action at the decision that the normalized ``action`` names, else None."""
    decision = PORT.decision(game)
    if decision is None:
        return None
    same = ("kind", "source", "placement")
    return next((a for a in PORT.legal(game, decision)
                 if a.disabled_reason is None and all(normalized(a)[k] == action.get(k) for k in same)), None)


def apply_now(built: Built, action: dict) -> None:
    """Take ``action`` for the seat that owes the next move; raise PuzzleError if the core refuses it."""
    chosen = port_action(built.game, action)
    if chosen is None:
        raise PuzzleError(f"refused: {action}")
    result = PORT.apply(built.game, chosen)
    if not result.ok:
        raise PuzzleError(f"refused: {action}: {result.reason}")


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def seat_view(built: Built) -> dict:
    """The port's view for the deciding seat with every card id written as [name, owner seat]: id-free."""
    state = built.game.state

    def plain(value: Any) -> Any:
        if isinstance(value, str) and len(value) == 5 and value[0] == "s" and value[2] == "c" and value[1] in "01":
            return [state.spec(value).name, SEATS[_owner(value)]]
        if isinstance(value, list):
            return [plain(v) for v in value]
        if isinstance(value, dict):
            return {k: plain(v) for k, v in value.items()}
        return value

    return {"decision": built.decision, **plain(PORT.view(built.game, built.seat).data)}
