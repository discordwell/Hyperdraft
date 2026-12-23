"""Forks of a live game for search, and an id-free digest of a game's state.

``fork`` copies a whole ``Game`` by a pickle round trip inside this process.
What the server and the event loop hang on a game (the ``GameSession`` and its
bound methods, asyncio futures, events and loops, ``contextvars.Context``,
sockets) loads as ``None`` in the copy: a bot steps a fork only through
its port's ``apply``, never through a turn manager's handlers.

What a fork shares and what it copies. A card's interceptors are closures, made
per card from code that every game in the process runs. A function whose
globals are its own module's dict in ``sys.modules`` is pickled as a reference
to its code object and that dict, which a table of this process holds, and loads
as a new function over the same two. Everything the closure holds of one game is
copied by value with the rest of the game: its cells, defaults, keyword
defaults and ``__dict__``. The new function takes its name, qualified name and
doc from its code and a copy of the annotations of the first function the table
met with that code; a function that holds others has them copied too. The
function is made with empty cells and filled once it is memoized, so a cell that
leads back to the function or to the game loads. So the
copy shares with the original only what every game in the process shares
(code, classes, module-level functions, module globals), and its closures point
only into the copy (``closure_census``). Any other function (made by ``exec``
into its own namespace, in ``__main__``, in a module no longer imported) is
pickled by value, as cloudpickle pickles it. A reference names the table's
process by a token, so a blob loaded in another process, or in a child forked
after the dump, fails instead of binding other code.

Two more things never change once made, and a copy shares them with its original:
a card's definition and the events that are over (``GameState.event_log``). The
blob holds a number for each and travels with the list the numbers point into.

A plain fork still holds the true hidden future (both libraries' order and the
state RNG). ``fork_for_seat`` re-deals it from the seat's view first, and is the
only fork of a true game a bot may call. Its copy is a world, marked by an
attribute on the game object that the pickle round trip carries; a ``Mold``
copies a position inside a world and refuses any game that is not one.
"""
from __future__ import annotations

import functools
import hashlib
import io
import json
import os
import pickle
import random
import re
import sys
import threading
import types
from collections.abc import Callable, Iterable, Iterator, Sequence
from typing import TYPE_CHECKING, Any

import cloudpickle

from src.ai.core.uncollected import uncollected
from src.engine.types import CardDefinition, EventLog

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


# Types whose objects reducer_override leaves to the pickler without looking at
# them: not an attachment (``_is_attachment`` judged the type), not a class, not
# a function. Every game object's class becomes one. (The pickler never asks
# about dicts, lists, tuples, strings or numbers.)
_PLAIN_TYPES: set[type] = set()

# The process's table of shared code: (code, module globals, number of cells, the annotations of the first
# function shared under the entry, which a new function over it gets a copy of).
_SHARED: list[tuple[types.CodeType, dict[str, Any], int, dict[str, Any]]] = []
_SHARED_KEYS: dict[tuple[int, int], int] = {}
_SHARED_LOCK = threading.Lock()
# A script's functions stay cloudpickle's: a script is no module the table should hold.
_MAIN_MODULES = ("__main__", "__mp_main__")
_TOKEN = os.urandom(8)


def _new_token() -> None:
    global _TOKEN
    _TOKEN = os.urandom(8)


if hasattr(os, "register_at_fork"):
    # A child keeps the parent's table as it was, but the parent's table grows on its own after the fork.
    os.register_at_fork(after_in_child=_new_token)


# The list that the blob being loaded points into, for each thread that loads one.
_loading = threading.local()


def _held(index: int) -> Any:
    return _loading.held[index]


def _log_of(index: int) -> EventLog:
    return EventLog(_loading.held[index])


class _EmptyCell:
    """Stands in a function's state for a cell with nothing in it."""


def _share(func: types.FunctionType) -> int:
    """The table key of ``func``'s code over its globals. The table holds both, so their ids stay theirs."""
    code, module_globals = func.__code__, func.__globals__
    pair = (id(code), id(module_globals))
    key = _SHARED_KEYS.get(pair)
    if key is None:
        with _SHARED_LOCK:
            key = _SHARED_KEYS.get(pair)
            if key is None:
                _SHARED.append((code, module_globals, len(code.co_freevars), dict(func.__annotations__)))
                key = _SHARED_KEYS[pair] = len(_SHARED) - 1
    return key


def _shared_function(token: bytes, key: int) -> types.FunctionType:
    """A new function over a table entry's code and module globals, its cells empty until its state fills them."""
    if token != _TOKEN:
        raise pickle.UnpicklingError(
            "this fork was dumped by another process: its functions refer to that process's table of code, "
            "so it loads only in the process that dumped it")
    code, module_globals, cells, annotations = _SHARED[key]
    func = types.FunctionType(code, module_globals, None, None,
                              tuple([types.CellType() for _ in range(cells)]) if cells else None)
    if annotations:
        func.__annotations__ = annotations.copy()
    return func


def _fill_cells(func: types.FunctionType, values: tuple[Any, ...]) -> None:
    for cell, value in zip(func.__closure__, values):
        if value is not _EmptyCell:
            cell.cell_contents = value


def _fill_function(func: types.FunctionType, state: tuple[Any, dict[str, Any]]) -> None:
    values, attributes = state
    if values is not None:
        _fill_cells(func, values)
    for name, value in attributes.items():
        if name == "__dict__":
            func.__dict__.update(value)
        else:
            setattr(func, name, value)


def _cell_values(closure: tuple[types.CellType, ...]) -> tuple[Any, ...]:
    values = []
    for cell in closure:
        try:
            values.append(cell.cell_contents)
        except ValueError:
            values.append(_EmptyCell)
    return tuple(values)


def _own_attributes(func: types.FunctionType, annotations: dict[str, Any]) -> dict[str, Any]:
    """What ``func`` holds that ``_shared_function`` would not give a new function over its code and globals."""
    code = func.__code__
    consts = code.co_consts
    attributes: dict[str, Any] = {}
    if func.__defaults__ is not None:
        attributes["__defaults__"] = func.__defaults__
    if func.__kwdefaults__ is not None:
        attributes["__kwdefaults__"] = func.__kwdefaults__
    if func.__dict__:
        attributes["__dict__"] = func.__dict__
    if func.__annotations__ != annotations:
        attributes["__annotations__"] = func.__annotations__
    if getattr(func, "__type_params__", ()):
        attributes["__type_params__"] = func.__type_params__
    if func.__name__ is not code.co_name:
        attributes["__name__"] = func.__name__
    if func.__qualname__ is not getattr(code, "co_qualname", None):  # Python 3.10 and PyPy: the code does not know it
        attributes["__qualname__"] = func.__qualname__
    if func.__module__ is not func.__globals__.get("__name__"):
        attributes["__module__"] = func.__module__
    if func.__doc__ is not (consts[0] if consts and isinstance(consts[0], str) else None):
        attributes["__doc__"] = func.__doc__
    return attributes


def _dispatch_table() -> dict[type, Any]:
    """cloudpickle's reducers over copyreg's, in one dict. cloudpickle's ``ChainMap`` answers each lookup in
    Python, and the pickler looks up every object that reaches it."""
    table: dict[type, Any] = {}
    for reducers in reversed(cloudpickle.Pickler.dispatch_table.maps):
        table.update(reducers)
    return table


# PyPy's pickler is Python and goes by a table of types: there cloudpickle fills the table and has no such method.
_cloudpickles = getattr(cloudpickle.Pickler, "reducer_override", lambda pickler, obj: NotImplemented)


class _ForkPickler(cloudpickle.Pickler):
    # reducer_override, not persistent_id: cloudpickle already calls it once per
    # non-atomic object, while persistent_id adds a Python call for every object
    # (38,508 per MTG fork at turn 8, +2.3 ms of a 5.9 ms fork).
    def __init__(self, file: io.BytesIO):
        super().__init__(file, protocol=pickle.HIGHEST_PROTOCOL)
        self.held: list[Any] = []  # what the blob points to instead of holding it

    @property
    def dispatch_table(self) -> dict[type, Any]:  # read once, when the pickler is made
        return _dispatch_table()

    def _hold(self, load: Callable[[int], Any], value: Any) -> Any:
        self.held.append(value)
        return load, (len(self.held) - 1,)

    def reducer_override(self, obj: Any) -> Any:
        kind = type(obj)
        if kind in _PLAIN_TYPES:
            return NotImplemented
        if kind is CardDefinition:
            return self._hold(_held, obj)
        if kind is EventLog:
            return self._hold(_log_of, tuple(obj))
        if _is_attachment(obj):
            return _cut, ()
        if kind is types.FunctionType and "<locals>" in obj.__qualname__:
            # cloudpickle would look the name up and fail: pickle refuses a <locals> path.
            return self._dynamic_function_reduce(obj)
        if _type_verdicts.get(kind) is False and not issubclass(kind, type):
            _PLAIN_TYPES.add(kind)
        return _cloudpickles(self, obj)

    def _dynamic_function_reduce(self, func: types.FunctionType) -> Any:
        """A function cloudpickle would pickle by value: by reference to its code and module, when they are exact."""
        name = func.__module__
        module = None if name in _MAIN_MODULES else sys.modules.get(name)  # type: ignore[arg-type]
        if module is None or getattr(module, "__dict__", None) is not func.__globals__:
            return super()._dynamic_function_reduce(func)
        key = _share(func)
        args = (_TOKEN, key)
        closure = func.__closure__
        values = None if closure is None else _cell_values(closure)
        attributes = _own_attributes(func, _SHARED[key][3])
        if attributes:
            return _shared_function, args, (values, attributes), None, None, _fill_function
        if values is not None:
            return _shared_function, args, values, None, None, _fill_cells
        return _shared_function, args


# A copy is some thousands of new objects and no garbage: the collector, set off by their number, would look through
# them again and again while they are made, which was more than half of a fork's time.
def _dumps(game: Game) -> tuple[bytes, list[Any]]:
    buf = io.BytesIO()
    pickler = _ForkPickler(buf)
    with uncollected():
        pickler.dump(game)
    return buf.getvalue(), pickler.held


def _loads(blob: bytes, held: list[Any]) -> Game:
    _loading.held = held
    try:
        with uncollected():
            return pickle.loads(blob)
    finally:
        del _loading.held


def _caster(game: Game) -> Callable[[], Game]:
    """What makes copies of ``game`` as it is now. A game that is plain data copies itself: its class has ``copied()``,
    which gives a whole copy that shares nothing that moves, in microseconds. Any other is pickled once here."""
    if hasattr(type(game), "copied"):
        return game.copied().copied
    return functools.partial(_loads, *_dumps(game))


def fork(game: Game) -> Game:
    return game.copied() if hasattr(type(game), "copied") else _loads(*_dumps(game))


def worlds_for_seat(game: Game, seat: str, port: GamePort, rngs: Iterable[random.Random]) -> Iterator[Game]:
    """One world for each of ``rngs``: a fork with everything hidden from ``seat`` dealt again from it."""
    cast = None
    for rng in rngs:
        cast = cast or _caster(game)
        copy = cast()
        port.redeal(copy, seat, rng)
        yield as_world(copy, seat)


def fork_for_seat(game: Game, seat: str, port: GamePort, rng: random.Random) -> Game:
    """A fork with everything hidden from ``seat`` dealt again from ``rng``: a world."""
    return next(worlds_for_seat(game, seat, port, [rng]))


def as_world(copy: Game, seat: str) -> Game:
    """``copy``, in which its maker has laid out everything ``seat`` cannot see, marked as a world."""
    object.__setattr__(copy, _WORLD_MARK, seat)
    return copy


class Mold:
    """A position inside one world from which any number of copies are cast: pickled once, half the cost of as many
    forks. The copies are of the position as it was when the mold was made, and carry the world's mark (a plain-data
    game's ``copied()`` copies its ``_core_world_seat`` too).

    Raises ``ValueError`` on a game that neither ``fork_for_seat`` nor a mold made: a true game still holds the
    true hidden future.
    """

    __slots__ = ("cast",)

    def __init__(self, world: Game):
        if getattr(world, _WORLD_MARK, None) is None:
            raise ValueError("only a world that fork_for_seat dealt is copied here; this game is not one")
        self.cast = _caster(world)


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
