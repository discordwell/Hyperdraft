"""Forks of a live game for search, and an id-free digest of a game's state.

``fork`` copies a whole ``Game`` by a cloudpickle round trip. Card closures come
along re-bound to the copy, so stepping the copy never touches the original.
What the server and the event loop hang on a game (the ``GameSession`` and its
bound methods, asyncio futures, events and loops, ``contextvars.Context``,
sockets) loads as ``None`` in the copy: the planner steps a fork only through
its port's ``apply``, never through a turn manager's handlers.

A plain fork still holds the true hidden future (both libraries' order and the
state RNG). ``fork_for_seat`` re-deals it from the seat's view first, and is the
only fork of a true game the planner may call. Its copy is a world, marked by an
attribute on the game object that the pickle round trip carries; ``fork_world``
copies a position inside a world and refuses any game that is not one.
"""
from __future__ import annotations

import functools
import hashlib
import io
import json
import pickle
import random
import re
import types
from collections.abc import Iterable, Sequence
from typing import TYPE_CHECKING, Any

import cloudpickle

if TYPE_CHECKING:
    from src.ai.core.port import GamePort
    from src.engine.game import Game

# Matched by name, so the core never imports src.server. "_asyncio" and
# "_contextvars" are where asyncio futures and tasks and contextvars.Context live.
_ATTACHMENT_MODULES = (
    "src.server", "asyncio", "_asyncio", "contextvars", "_contextvars",
    "socket", "_socket", "socketio", "engineio", "fastapi", "starlette",
)
_SERVER_CODE = "src.server"
_CALLABLE_TYPES = (types.FunctionType, types.MethodType, types.BuiltinMethodType,
                   types.MethodWrapperType, functools.partial)
_JUDGE_EACH = object()
_type_verdicts: dict[type, Any] = {}
# The attribute a world carries: the seat it was dealt for.
_WORLD_MARK = "_core_world_seat"


def _in_modules(name: str | None, prefixes: Iterable[str]) -> bool:
    return bool(name) and any(name == p or name.startswith(p + ".") for p in prefixes)


def _is_attachment(obj: Any) -> bool:
    kind = type(obj)
    verdict = _type_verdicts.get(kind)
    if verdict is None:
        verdict = _JUDGE_EACH if kind in _CALLABLE_TYPES else _in_modules(kind.__module__, _ATTACHMENT_MODULES)
        _type_verdicts[kind] = verdict
    if verdict is not _JUDGE_EACH:
        return verdict
    if isinstance(obj, types.FunctionType):
        # Server code is never part of a game's rules; asyncio and the like
        # are importable functions without state, and stay.
        return _in_modules(obj.__module__, (_SERVER_CODE,))
    if isinstance(obj, functools.partial):
        return _is_attachment(obj.func)
    return _is_attachment(obj.__self__)


def _cut() -> None:
    return None


class _ForkPickler(cloudpickle.Pickler):
    # reducer_override, not persistent_id: cloudpickle already calls it once per
    # non-atomic object, while persistent_id adds a Python call for every object
    # (38,508 per MTG fork at turn 8, +2.3 ms of a 5.9 ms fork).
    def reducer_override(self, obj: Any) -> Any:
        if _is_attachment(obj):
            return _cut, ()
        return super().reducer_override(obj)


def _dumps(game: Game) -> bytes:
    buf = io.BytesIO()
    _ForkPickler(buf, protocol=pickle.HIGHEST_PROTOCOL).dump(game)
    return buf.getvalue()


def fork(game: Game) -> Game:
    return pickle.loads(_dumps(game))


def fork_for_seat(game: Game, seat: str, port: GamePort, rng: random.Random) -> Game:
    """A fork with everything hidden from ``seat`` dealt again from ``rng``: a world."""
    copy = fork(game)
    port.redeal(copy, seat, rng)
    object.__setattr__(copy, _WORLD_MARK, seat)
    return copy


def fork_world(world: Game) -> Game:
    """A copy of a position inside one world, which carries the world's mark.

    Raises ``ValueError`` on a game that neither ``fork_for_seat`` nor
    ``fork_world`` made: a true game still holds the true hidden future.
    """
    if getattr(world, _WORLD_MARK, None) is None:
        raise ValueError("fork_world copies only a world that fork_for_seat dealt; this game is not one")
    return fork(world)


def redeal_pools(
    game: Game,
    seat: str,
    rng: random.Random,
    pools: Sequence[Sequence[str]],
    pinned: frozenset[str] = frozenset(),
) -> None:
    """Re-deal, in place, the cards hidden from ``seat``, then reseed the state RNG.

    Each pool is a list of zone keys whose unpinned cards are pooled, sorted by
    name and then by id, shuffled with ``rng`` and dealt back: every zone keeps
    its size and every pinned card its place. Sorting first makes the deal
    depend only on which cards are hidden, never on their true order; the id in
    the key settles same-named cards, whose ids are the same set in every true
    state of one game. Hidden zones on the shared engine are owned by one
    player, so a pool never changes a card's owner.
    """
    own_hand = f"hand_{seat}"
    if any(own_hand in pool for pool in pools):
        raise ValueError(f"{own_hand} is visible to {seat} and cannot be re-dealt")
    state = game.state
    for pool in pools:
        zones = [state.zones[key] for key in pool]
        slots = [(zone, i) for zone in zones for i, oid in enumerate(zone.objects) if oid not in pinned]
        cards = sorted((zone.objects[i] for zone, i in slots), key=lambda oid: (state.objects[oid].name, oid))
        rng.shuffle(cards)
        for (zone, i), oid in zip(slots, cards):
            zone.objects[i] = oid
            state.objects[oid].zone = zone.type
    state._rng = random.Random(rng.getrandbits(64))


def game_ids(game: Game) -> set[str]:
    """Every object, player, zone and interceptor id the game holds."""
    state = game.state
    return {*state.objects, *state.players, *state.zones, *state.interceptors} - {""}


def renumber(value: Any, ids: Iterable[str]) -> Any:
    """``value`` with every known id inside any string replaced by ``#<n>`` (PLAN §2.1).

    The walk is depth-first: lists and tuples in order, dicts in insertion
    order with each key before its value. Every occurrence of a known id in any
    string, dict keys and log text included, becomes ``#<n>``, ``n`` counting
    ids by first appearance from 1. Where two ids start at the same place the
    longest wins, so a zone key such as ``library_<player>`` is one id. An id
    first met inside a set becomes ``#?``, and a set comes back as a list sorted
    by ``_set_order``. Empty ids are ignored. Any other value (a number, an
    enum member) comes back unchanged; a caller that writes JSON converts it.
    The id pattern is built once per id set (``_pattern_for``).
    """
    pattern = _pattern_for(frozenset(i for i in ids if i))
    numbers: dict[str, int] = {}

    def number(match: re.Match[str], in_set: bool) -> str:
        ident = match.group(0)
        n = numbers.get(ident)
        if n is None:
            if in_set:
                return "#?"
            n = numbers[ident] = len(numbers) + 1
        return f"#{n}"

    def walk(v: Any, in_set: bool) -> Any:
        if isinstance(v, str):
            return pattern.sub(lambda m: number(m, in_set), v) if pattern else v
        if isinstance(v, dict):
            out = {}
            for key, item in v.items():
                key = walk(key, in_set)
                out[key] = walk(item, in_set)
            return out
        if isinstance(v, (list, tuple)):
            return [walk(item, in_set) for item in v]
        if isinstance(v, (set, frozenset)):
            return sorted((walk(item, True) for item in v), key=_set_order)
        return v

    return walk(value, False)


@functools.lru_cache(maxsize=16)
def _pattern_for(ids: frozenset[str]) -> re.Pattern[str] | None:
    """``_literal_pattern`` of one id set, kept for the next call with the same set.

    A game's id set changes only when an object, player, zone or interceptor is
    made or removed (SCP's never does in play), so every ``state_digest`` after
    the first meets a built pattern. The bound keeps a recording of a game that
    keeps making objects from holding one pattern per id set it ever had.
    ``_literal_pattern`` is looked up when this runs, so a test can spy on it.
    """
    return _literal_pattern(set(ids))


def _literal_pattern(words: set[str]) -> re.Pattern[str] | None:
    """One regex that matches the longest of ``words`` at a place.

    Built as a trie: a plain alternation over a few thousand ids is far too
    slow (SRV-1's recorder). Each node's branches start with different
    characters, so the match follows the text as far as it can and backs off
    to the last whole word.
    """
    trie: dict[str, dict] = {}
    for word in words:
        node = trie
        for char in word:
            node = node.setdefault(char, {})
        node[""] = {}

    def build(node: dict[str, dict]) -> str:
        branches = [re.escape(char) + build(child) for char, child in sorted(node.items()) if char]
        if not branches:
            return ""
        body = branches[0] if len(branches) == 1 else "(?:" + "|".join(branches) + ")"
        return f"(?:{body})?" if "" in node else body

    return re.compile(build(trie)) if trie else None


def _set_order(value: Any) -> tuple[str, str]:
    """A set's sort key: the type's name, then the value's JSON with sorted keys."""
    return (type(value).__name__, json.dumps(value, sort_keys=True, default=str))


def _canonical_json(value: Any) -> str:
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False)


def state_digest(game: Game, facts: dict[str, Any] | None = None) -> str:
    """sha256 of the game's state with every id renumbered, so equal positions hash equal.

    In order: life, armor and counters per player in seat order; every zone, by
    key with each player id replaced by its seat index, as its cards in order
    (name, damage, counters, tapped, owner's seat, controller's seat); the
    interceptor and event-log counts. A card's owner and controller are written
    as seat indexes, like the zone keys, so a card of seat 0 and the same card
    of seat 1 differ even when it is the only owned card in the game. A card
    with no ``controller`` field is controlled by its owner; an owner or
    controller that is not a player id is written as it is.

    ``facts`` is the port's ``facts(game)``: the game's own state that objects
    and zones do not hold. With none (None or ``{}``) the digest is the one
    above. With facts it hashes one value, renumbered in one walk: the players'
    ids in seat order, the value above, then the facts. A player id inside the
    facts so becomes its seat's number (``#1``, ``#2``), and an object id the
    number of its first appearance after the players. A game with no
    ``state.zones`` (one not on the shared engine) is hashed from its facts
    alone, as canonical JSON with no renumbering. Facts that are not JSON
    values raise ``TypeError``.
    """
    state = getattr(game, "state", None)
    if getattr(state, "zones", None) is None:
        if facts is None:
            raise ValueError("a game with no state.zones is digested from its facts: pass port.facts(game)")
        return _sha256(json.dumps(facts, sort_keys=True, separators=(",", ":"), ensure_ascii=False))
    seat_index = {pid: str(i) for i, pid in enumerate(state.players)}
    players = [[p.life, p.armor, _sorted_counters(getattr(p, "counters", None))] for p in state.players.values()]
    zones = []
    for key, zone in state.zones.items():
        for pid, index in seat_index.items():
            key = key.replace(pid, index)
        zones.append([key, [_card(state, oid, seat_index) for oid in zone.objects]])
    zones.sort(key=lambda entry: entry[0])
    value = [players, zones, len(state.interceptors), len(state.event_log)]
    if not facts:
        return _sha256(_canonical_json(renumber(value, game_ids(game))))
    whole = renumber([list(state.players), value, facts], game_ids(game))
    return _sha256(json.dumps(whole, sort_keys=True, separators=(",", ":"), ensure_ascii=False))


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def _card(state: Any, oid: str, seat_index: dict[str, str]) -> list[Any]:
    obj = state.objects.get(oid)
    if obj is None:
        return [oid]
    controller = getattr(obj, "controller", obj.owner)
    return [obj.name, obj.state.damage, _sorted_counters(obj.state.counters), obj.state.tapped,
            seat_index.get(obj.owner, obj.owner), seat_index.get(controller, controller)]


def _sorted_counters(counters: dict[Any, int] | None) -> dict[str, int]:
    return dict(sorted((str(kind), n) for kind, n in (counters or {}).items()))


def closure_census(copy: Game, original: Game) -> tuple[int, int]:
    """Count the closure cells of ``copy``'s interceptors that hold ``original``'s objects, and ``copy``'s.

    Walks each interceptor's filter, handler and effect_fn, the functions their
    cells hold in turn, and a bound method's ``__self__``. A coherent fork gives
    ``(0, n)``.
    """
    def game_objects(g: Game) -> set[int]:
        s = g.state
        return {id(g), id(s), *map(id, s.objects.values()), *map(id, s.players.values()),
                *map(id, s.zones.values()), *map(id, s.interceptors.values())}

    in_original, in_copy = game_objects(original), game_objects(copy)
    to_original = to_copy = 0
    seen: set[int] = set()
    todo = [fn for icp in copy.state.interceptors.values()
            for fn in (icp.filter, icp.handler, icp.effect_fn) if fn is not None]
    while todo:
        fn = todo.pop()
        if id(fn) in seen:
            continue
        seen.add(id(fn))
        held = [cell.cell_contents for cell in (getattr(fn, "__closure__", None) or ()) if _filled(cell)]
        if isinstance(fn, types.MethodType):
            held.append(fn.__self__)
        for value in held:
            if id(value) in in_original:
                to_original += 1
            elif id(value) in in_copy:
                to_copy += 1
            elif callable(value):
                todo.append(value)
    return to_original, to_copy


def _filled(cell: Any) -> bool:
    try:
        cell.cell_contents
    except ValueError:
        return False
    return True
