"""Cats puzzle positions: load them, build each as a real Cats game, list what is legal there.

The file format and this interface are ``docs/draft-door/wave-2/PUZ-schema.md``; the Cats
specifics are ``docs/draft-door/wave-2/PUZ-cats.md``.

Seats: ``p1`` is the engine's first player, the human's seat against the bot. Round ``r``
is led by ``p1`` when ``r`` is odd and by ``p2`` when it is even, and the lead plays
second. The non-lead's card (the Pounce) is a ``main`` decision, the lead's answer (the
Counter) is ``respond``, and the trick winner's pile claim is ``choice``.

Cats has no legal-action list and no function that refuses a move, so ``legal_now``
enumerates the server's own rule: the seat that owes the next card may play any card in
its hand, and the trick winner may claim any pile ``CatsModeAdapter._available_piles``
offers.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats import (
    CATS_CATEGORY_RULES,
    CATS_HAND_SIZE,
    CATS_TOTAL_ROUNDS,
    PILE_NAME_TO_ZONE,
    _empty_trick,
    _ensure_zone,
    _make_object_from_def,
    _run_setup_on_pile_entry,
    claim_pile,
    play_card_to_trick,
    resolve_trick,
    setup_cats_player,
)
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, ZoneType
from src.server.modes.cats import CatsModeAdapter

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECISIONS = ("main", "respond", "choice")
KINDS = ("play_card", "choose_pile")
PILES = {
    "territory": "pile_territory",
    "nap": "pile_nap",
    "snack": "pile_snack",
    "attention": "pile_attention",
}

_SETUP_KEYS = {"seed", "turn", "players", "prelude"}
_PLAYER_KEYS = {"deck", "hand", "hand_random", "library", "piles", "commander"}
_PRELUDE_KEYS = {"seat", "kind", "source", "placement"}


class PuzzleError(ValueError):
    """A position the loader refuses to build, or an action the engine would not take."""


@dataclass
class Built:
    game: Any                    # src.engine.game.Game in Cats mode
    seats: dict[str, str]        # {"p1": player_id, "p2": player_id}
    labels: dict[str, str]       # label -> object id
    seat: str                    # deciding player id
    decision: str                # the position's decision kind
    names: dict[str, Optional[str]] = field(default_factory=dict)  # card name -> id; None when placed twice


def load_document() -> dict:
    return yaml.safe_load(PUZZLES.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


# ---------------------------------------------------------------------------
# Building a position
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    """The position as a live Cats game at its decision, built from the YAML alone."""
    setup = position["setup"]
    _only(setup, _SETUP_KEYS, "setup")
    seed, turn, players = setup["seed"], setup["turn"], setup["players"]
    if not isinstance(turn, int) or not 1 <= turn <= CATS_TOTAL_ROUNDS:
        raise PuzzleError(f"turn must be a round from 1 to {CATS_TOTAL_ROUNDS}, not {turn!r}")
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be exactly {SEATS}")

    # 1. The game as the server makes it, minus the shuffle and the deal.
    game = Game(mode="cats")
    seats = {s: game.add_player(s).id for s in SEATS}
    state = game.state
    decks = {}
    for s in SEATS:
        _only(players[s], _PLAYER_KEYS, f"players.{s}")
        key = players[s]["deck"]
        if key not in CATS_DECKS:
            raise PuzzleError(f"players.{s}.deck {key!r} is not a key of CATS_DECKS")
        commander, cards = CATS_DECKS[key]
        decks[s] = (key, cards)
        setup_cats_player(state, seats[s], [], commander if players[s].get("commander") else None)

    built = Built(game=game, seats=seats, labels={}, seat=seats[position["seat"]], decision=position["decision"])
    remaining = {s: Counter(cd.name for cd in decks[s][1]) for s in SEATS}
    defs = {s: {cd.name: cd for cd in decks[s][1]} for s in SEATS}
    expected: dict[str, str] = {}   # labelled object id -> the zone key the setup put it in

    def place(entry: Any, seat: str, where: str) -> None:
        if isinstance(entry, str):
            entry = {"card": entry}
        allowed = {"card", "label", "owner"} if where in PILES.values() else {"card", "label"}
        _only(entry, allowed, f"card entry in players.{seat}")
        name, owner = entry["card"], entry.get("owner", seat)
        if owner not in SEATS:
            raise PuzzleError(f"owner {owner!r} is not a seat")
        if remaining[owner][name] <= 0:
            raise PuzzleError(f"{name!r} is not in {decks[owner][0]} as many times as the setup places it")
        remaining[owner][name] -= 1
        pid = seats[seat]
        zone_type = {"hand": ZoneType.HAND, "library": ZoneType.LIBRARY}.get(where) or PILE_NAME_TO_ZONE[where]
        zone = _ensure_zone(state, zone_type, pid)
        obj = _make_object_from_def(state, defs[owner][name], seats[owner], zone_type)
        zone.objects.append(obj.id)
        if where in PILES.values():
            obj.controller = pid
            state.cats_piles[pid][where].append(obj.id)
            _run_setup_on_pile_entry(state, obj)
        built.names[name] = None if name in built.names else obj.id
        label = entry.get("label")
        if label is not None:
            if label in built.labels or label in ("@p1", "@p2"):
                raise PuzzleError(f"label {label!r} is used twice")
            built.labels[label] = obj.id
            expected[obj.id] = f"{zone_type.name}_{pid}"

    # 2. Every card the setup lists, in its zone.
    listed = {s: Counter() for s in SEATS}
    for s in SEATS:
        p = players[s]
        for entry in p.get("hand") or []:
            place(entry, s, "hand")
        listed[s]["hand"] = len(p.get("hand") or [])
        for word, entries in (p.get("piles") or {}).items():
            if word not in PILES:
                raise PuzzleError(f"players.{s}.piles.{word} is not a pile")
            for entry in entries or []:
                place(entry, s, PILES[word])
        for entry in p.get("library") or []:
            place(entry, s, "library")
        listed[s]["library"] = len(p.get("library") or [])

    # 3. The libraries: listed cards on top, the deck rest below, shuffled by seed.
    rng = random.Random(seed)
    for s in SEATS:
        pid = seats[s]
        rest = sorted(remaining[s].elements())
        rng.shuffle(rest)
        n = players[s].get("hand_random", 0)
        if not isinstance(n, int) or not 0 <= n <= len(rest):
            raise PuzzleError(f"players.{s}.hand_random {n!r} is not a card count of the deck rest")
        for name, zone_type in [(nm, ZoneType.HAND) for nm in rest[:n]] + [(nm, ZoneType.LIBRARY) for nm in rest[n:]]:
            obj = _make_object_from_def(state, defs[s][name], pid, zone_type)
            _ensure_zone(state, zone_type, pid).objects.append(obj.id)
        hand = _hand(state, pid)
        if len(hand) > CATS_HAND_SIZE:
            raise PuzzleError(f"{s} holds {len(hand)} cards; a Cats hand holds at most {CATS_HAND_SIZE}")
        library = _ensure_zone(state, ZoneType.LIBRARY, pid).objects
        if len(hand) != listed[s]["hand"] + n or len(library) != listed[s]["library"] + len(rest) - n:
            raise PuzzleError(f"{s}: hand or library count differs from what the setup implies")

    # 4. The round, the lead (who plays second) and an empty trick.
    lead = seats["p1"] if turn % 2 else seats["p2"]
    state.cats_round_number = turn
    state.cats_lead_player = lead
    state.active_player = lead
    state.cats_current_trick = _empty_trick()
    state.cats_current_rule = None
    _check_history(state, seats, turn)

    # 5. The state RNG.
    state.rng_seed = seed
    state._rng = None
    _get_rng(state)

    # 6. The prelude, each step legal for the seat that owes it.
    played = set()
    for step in setup.get("prelude") or []:
        _only(step, _PRELUDE_KEYS, "prelude step")
        actor = _to_move(state)
        if step.get("seat") not in SEATS or actor != seats[step["seat"]]:
            raise PuzzleError(f"prelude: {step.get('seat')} does not owe the next move")
        pattern = {k: v for k, v in step.items() if k != "seat"}
        found = [a for a in _legal(state, actor) if matches(a, pattern, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        apply_now(built, found[0])
        if found[0]["source"]:
            played.add(found[0]["source"])
    if built.decision == "choice" and _trick_full(state):
        resolve_trick(state)
    _check_decision(built)

    # 7. Invariants.
    _check_zones(built, expected, played)
    return built


def _only(mapping: Any, allowed: set, where: str) -> None:
    if not isinstance(mapping, dict):
        raise PuzzleError(f"{where} must be a mapping")
    extra = set(mapping) - allowed
    if extra:
        raise PuzzleError(f"{where} has unknown keys {sorted(extra)}")


def _hand(state, pid: str) -> list[str]:
    return _ensure_zone(state, ZoneType.HAND, pid).objects


def _check_history(state, seats: dict[str, str], turn: int) -> None:
    """Every earlier trick put one card from each deck into the winner's pile: no game reaches other piles."""
    tricks = 0
    for s, pid in seats.items():
        for pile, ids in state.cats_piles[pid].items():
            own = sum(state.objects[oid].owner == pid for oid in ids)
            if own * 2 != len(ids):
                raise PuzzleError(f"{s}'s {pile} holds {own} of its own cards out of {len(ids)}; a trick adds one of each")
            tricks += own
    if tricks != turn - 1:
        raise PuzzleError(f"the piles hold {tricks} tricks; round {turn} follows {turn - 1}")


def _trick_full(state) -> bool:
    trick = state.cats_current_trick or {}
    return trick.get("pounce_card") is not None and trick.get("counter_card") is not None


def _winner_card(state) -> Optional[str]:
    trick = state.cats_current_trick or {}
    winner = trick.get("winner")
    if winner is None:
        return None
    return trick["pounce_card"] if winner == trick.get("pounce_player") else trick["counter_card"]


def _check_decision(built: Built) -> None:
    state = built.game.state
    trick = state.cats_current_trick or {}
    lead = state.cats_lead_player
    if built.decision == "main":
        ok = trick.get("pounce_card") is None and built.seat != lead
    elif built.decision == "respond":
        ok = trick.get("pounce_card") is not None and trick.get("counter_card") is None and built.seat == lead
    elif built.decision == "choice":
        ok = trick.get("winner") == built.seat
        card = _winner_card(state)
        if ok and CardType.CATS_SNACK in state.objects[card].card_def.characteristics.types:
            raise PuzzleError("the winner played its own Snack, so claim_pile forces Snack: no decision")
    else:
        raise PuzzleError(f"decision {built.decision!r} is not one of {DECISIONS}")
    if not ok:
        raise PuzzleError(f"the seat does not owe a {built.decision} decision after the prelude")


def _check_zones(built: Built, expected: dict[str, str], played: set) -> None:
    state = built.game.state
    seen: Counter = Counter()
    for key, zone in state.zones.items():
        if key.islower() and zone.objects:
            raise PuzzleError(f"zone {key} holds cards; the Cats engine reads only its own zone keys")
        for oid in zone.objects:
            seen[oid] += 1
            if state.objects[oid].zone != zone.type:
                raise PuzzleError(f"{state.objects[oid].name} sits in {key} but its zone field says {state.objects[oid].zone}")
    trick = state.cats_current_trick or {}
    in_trick = {trick.get("pounce_card"), trick.get("counter_card")} - {None}
    for oid in state.objects:
        # The engine has no trick zone: a played card leaves the hand list (cats.py play_card_to_trick).
        if seen[oid] != (0 if oid in in_trick else 1):
            raise PuzzleError(f"{state.objects[oid].name} is in {seen[oid]} zones")
    for pid in built.seats.values():
        for pile, ids in state.cats_piles[pid].items():
            if ids != _ensure_zone(state, PILE_NAME_TO_ZONE[pile], pid).objects:
                raise PuzzleError(f"cats_piles and the {pile} zone disagree")
    for oid, key in expected.items():
        put_there = oid in in_trick if oid in played else oid in state.zones[key].objects
        if not put_there:
            raise PuzzleError(f"labelled {state.objects[oid].name} is not where the setup put it")
    if any(p.has_lost or p.has_won for p in state.players.values()):
        raise PuzzleError("a player has already won or lost")


# ---------------------------------------------------------------------------
# Legal actions, matching and applying
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, placement: Optional[str] = None) -> dict:
    return {"kind": kind, "source": source, "targets": (), "modes": (), "placement": placement,
            "x": None, "attackers": frozenset(), "blocks": {}}


def _to_move(state) -> Optional[str]:
    """The player who owes the next move: the trick winner's claim, else the next card."""
    trick = state.cats_current_trick or {}
    if trick.get("winner") is not None:
        return trick["winner"]
    lead = state.cats_lead_player
    if trick.get("pounce_card") is None:
        return next(pid for pid in state.players if pid != lead)
    if trick.get("counter_card") is None:
        return lead
    return None


def _legal(state, pid: str) -> list[dict]:
    if _to_move(state) != pid:
        return []
    if (state.cats_current_trick or {}).get("winner") is not None:
        return [_action("choose_pile", placement=p) for p in CatsModeAdapter()._available_piles(state, pid)]
    return [_action("play_card", source=oid) for oid in _hand(state, pid)]


def legal_now(built: Built) -> list[dict]:
    return _legal(built.game.state, built.seat)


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


def apply_now(built: Built, action: dict) -> None:
    """Take ``action`` for the player who owes the next move; raise PuzzleError if the server's rule refuses it."""
    state = built.game.state
    actor = _to_move(state)
    same = ("kind", "source", "placement")
    if actor is None or not any(all(a[k] == action.get(k) for k in same) for a in _legal(state, actor)):
        raise PuzzleError(f"refused: {action}")
    if action["kind"] == "play_card":
        role = "pounce" if state.cats_current_trick.get("pounce_card") is None else "counter"
        play_card_to_trick(state, actor, action["source"], role=role)
    else:
        claim_pile(state, actor, action["placement"])


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def seat_view(built: Built) -> dict:
    """Id-free: the round, the trick, the seat's own hand, every pile, and the hidden zones' sizes."""
    state = built.game.state
    seat_of = {pid: s for s, pid in built.seats.items()}
    trick = state.cats_current_trick or {}
    rule = trick.get("installed_rule") or state.cats_current_rule
    name = lambda oid: state.objects[oid].name if oid else None  # noqa: E731
    return {
        "round": state.cats_round_number,
        "lead": seat_of[state.cats_lead_player],
        "seat": seat_of[built.seat],
        "decision": built.decision,
        "rule": next((n for n, fn in CATS_CATEGORY_RULES.items() if fn is rule), None),
        "trick": {
            "pounce": name(trick.get("pounce_card")),
            "counter": name(trick.get("counter_card")),
            "winner": seat_of.get(trick.get("winner")),
        },
        "hand": sorted(name(oid) for oid in _hand(state, built.seat)),
        "hand_sizes": {s: len(_hand(state, pid)) for s, pid in built.seats.items()},
        "library_sizes": {s: len(_ensure_zone(state, ZoneType.LIBRARY, pid).objects) for s, pid in built.seats.items()},
        "piles": {
            s: {word: [[name(oid), seat_of[state.objects[oid].owner]] for oid in state.cats_piles[pid][pile]]
                for word, pile in PILES.items()}
            for s, pid in built.seats.items()
        },
        "commanders": {s: name(state.cats_commanders.get(pid)) for s, pid in built.seats.items()},
    }
