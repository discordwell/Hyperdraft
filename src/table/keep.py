"""A position in plain words, so that a match goes on when the rules under it are not the ones it began with.

``write`` turns a game that is plain data (a core of its own: ``src/engine/<game>_core.py``) into JSON, ``read`` makes it
again in another process and under another build. A card is written by its name and an ability by where it stands on its
card, so both are today's when they are read. Everything else is written as it stands: an instance as its class and its
fields by name. A field a class has gained since starts as it does in a fresh object, one it has lost is left out.
Whatever cannot be found any more raises ``Unfit``: then this match cannot go on, and it is never guessed.

Nothing is run to read a position but the constructors of the classes it names, and a class, a function or a module is only
ever one that ``OURS`` has made itself. It is no pickle, and only the server writes these files and reads them.
"""
from __future__ import annotations

import collections
import dataclasses
import enum
import functools
import importlib
import inspect
import itertools
import json
import random
import types
from typing import Any, Iterable, Iterator, Mapping, Optional

from src.ai.core.uncollected import uncollected

OURS = ("src.engine.", "src.ai.", "src.cards.", "src.table.")
MODULES = frozenset(("re", "math", "random", "copy"))  # not ours, and may be held: by a function that imports them inside another
PLAIN = frozenset((type(None), bool, int, float, str))
FUNCTIONS = (types.FunctionType, types.BuiltinFunctionType)
UNSET: list = []  # a field that holds nothing, not even None
_GONE = object()


class Unkept(Exception):
    """This position holds something that has no name to write it by."""


class Unfit(Exception):
    """What was written does not fit today's rules."""


# ── what a class holds ───────────────────────────────────────────────────────
@functools.lru_cache(maxsize=None)
def names_of(kind: type) -> tuple[str, ...]:
    """The fields every object of this class has a place for."""
    if hasattr(kind, "_fields"):
        return tuple(kind._fields)
    names: dict[str, None] = dict.fromkeys(getattr(kind, "__mypyc_attrs__", ()))  # a compiled class has no __slots__
    for base in kind.__mro__:
        slots = base.__dict__.get("__slots__", ())
        names |= dict.fromkeys((slots,) if isinstance(slots, str) else slots)
    if dataclasses.is_dataclass(kind):
        names |= dict.fromkeys(f.name for f in dataclasses.fields(kind))
    return tuple(n for n in names if n not in ("__dict__", "__weakref__"))


@functools.lru_cache(maxsize=None)
def _slots(kind: type) -> tuple[str, ...]:
    """Those of them that are no plain attribute in an object's ``__dict__``."""
    return tuple(n for n in names_of(kind) if hasattr(getattr(kind, n, None), "__set__"))


def _held(thing: Any) -> tuple[str, ...]:
    """The fields ``thing`` holds, by the alphabet: a compiled class has them in another order than the same class in plain
    Python, and a position must read the same under both. One left alone that its class makes when it is first asked for
    (``types.sparse``) is none, whether somebody has asked or not."""
    kind, own = type(thing), getattr(thing, "__dict__", None)
    if own is None:
        return tuple(sorted(names_of(kind)))
    if hasattr(kind, "__getattr__"):
        return tuple(sorted({*_slots(kind), *(n for n, v in own.items() if v or type(v) not in (list, dict, set))}))
    return tuple(sorted({*_slots(kind), *own}))


# ── what every match of a game shares ────────────────────────────────────────
class Printed:
    """The cards of a game by name, and everything on them by where it stands there: ``["Fireball", "on", ["enters"], [0], "do"]``
    is an attribute, a key, a place in a list and an attribute."""

    def __init__(self, cards: Mapping[str, Any]):
        self.cards = cards
        self.at: dict[int, tuple] = {}
        self._keep: list[Any] = []  # an id is only good for as long as the object lives
        for name, card in cards.items():
            self._walk(card, (name,))

    def _walk(self, thing: Any, at: tuple) -> None:
        if type(thing) in PLAIN or isinstance(thing, (type, types.ModuleType, enum.Enum, frozenset, set)) or id(thing) in self.at:
            return
        if isinstance(thing, (tuple, list)) and not hasattr(thing, "_fields"):
            for n, part in enumerate(thing):
                self._walk(part, (*at, [n]))
        elif isinstance(thing, Mapping):
            for key, part in thing.items():
                if type(key) in PLAIN:
                    self._walk(part, (*at, [key]))
        else:
            self.at[id(thing)] = at
            self._keep.append(thing)
            if not callable(thing):
                for name in _held(thing):
                    self._walk(getattr(thing, name, None), (*at, name))

    def find(self, at: list) -> Any:
        if at[0] not in self.cards:
            raise Unfit(f"there is no {at[0]} any more")
        thing = self.cards[at[0]]
        try:
            for step in at[1:]:
                if isinstance(step, str) and step.startswith("__"):
                    raise Unfit(f"{at} is no part of a card")
                thing = getattr(thing, step) if isinstance(step, str) else thing[step[0]]
        except (AttributeError, LookupError, TypeError):
            raise Unfit(f"{at} is not there any more") from None
        return thing


# ── writing ──────────────────────────────────────────────────────────────────
class _Writer:
    def __init__(self, printed: Printed, leave: Mapping[str, Any]):
        self.printed, self.leave = printed, {field: (empty,) for field, empty in leave.items()}
        self.kinds: list[list] = []
        self.shapes: dict[tuple, tuple[int, tuple]] = {}
        self.codes: dict[int, int] = {}
        self.seen: dict[int, int] = {}
        self.alive: list[Any] = []
        self.named: set[str] = set()

    def number(self, thing: Any) -> None:
        self.seen[id(thing)] = len(self.seen)
        self.alive.append(thing)

    def write(self, v: Any) -> Any:
        kind = type(v)
        if kind in PLAIN:
            if kind is str and v in self.printed.cards:
                self.named.add(v)
            return v
        if kind is tuple:
            return ["t", *map(self.write, v)]
        if kind is frozenset:
            return ["f", *self.sorted(v)]
        known = self.seen.get(id(v))
        if known is not None:
            return ["r", known]
        at = self.printed.at.get(id(v))
        if at is not None:
            return ["p", *at]
        if kind is list:
            self.number(v)
            return ["l", *map(self.write, v)]
        if kind is dict or kind is collections.Counter:
            self.number(v)
            return ["d" if kind is dict else "n", *(self.write(x) for pair in v.items() for x in pair)]
        if kind is set:
            self.number(v)
            return ["s", *self.sorted(v)]
        if kind is object:
            self.number(v)
            return ["x"]
        if isinstance(v, enum.Enum):
            return ["e", self.shape(kind, ())[0], v.name]
        if kind is random.Random:
            self.number(v)
            version, words, gauss = v.getstate()
            return ["z", version, " ".join([format(w, "x") for w in words]), gauss]
        if isinstance(v, type):
            return ["k", self.shape(v, ())[0]]
        if kind is types.ModuleType and (v.__name__.startswith(OURS) or v.__name__ in MODULES):
            return ["i", v.__name__]
        if isinstance(v, functools.partial):
            self.number(v)
            return ["a", self.write(v.func), self.write(v.args), self.write(v.keywords)]
        if isinstance(v, types.MethodType):
            return ["m", self.write(v.__self__), v.__func__.__name__]
        if isinstance(v, FUNCTIONS):
            return self.function(v)
        return self.thing(v)

    def sorted(self, things: Iterable[Any]) -> list:
        """A set has no order of its own, and the same set must be written the same way in every process."""
        written = [self.write(x) for x in things]
        return written if len(written) < 2 else sorted(written, key=lambda w: (type(w).__name__, json.dumps(w)))

    def shape(self, kind: type, names: tuple[str, ...]) -> tuple[int, tuple]:
        """The number of a class with these fields, and what is written in place of some of them."""
        shape = self.shapes.get((kind, names))
        if shape is None:
            module, name = _address(kind)
            shape = self.shapes[kind, names] = len(self.kinds), tuple(self.leave.get(f"{kind.__name__}.{n}") for n in names)
            self.kinds.append([module, name, *names])
        return shape

    def thing(self, v: Any) -> Any:
        kind, names = type(v), _held(v)
        shape = self.shape(kind, names)
        if not issubclass(kind, tuple):
            self.number(v)
        out = ["o", shape[0]]
        if isinstance(v, (list, dict)):  # a list or dict of ours, with fields beside what it holds
            out = ["b", shape[0], [self.write(x) for x in v] if isinstance(v, list) else [self.write(x) for pair in v.items() for x in pair]]
        for name, left in zip(names, shape[1]):
            held = getattr(v, name, _GONE) if left is None else left[0]
            out.append(UNSET if held is _GONE else self.write(held))
        return out

    def function(self, v: Any) -> Any:
        module, name = v.__module__, v.__qualname__
        if "<locals>" not in name:
            if _find(module, name) is not v:
                raise Unkept(f"{module}.{name}")
            return ["g", module, name]
        if type(v) is not types.FunctionType:
            raise Unkept(f"{module}.{name}")
        at = self.codes.get(id(v.__code__))
        if at is None:
            codes = _codes(module, name)
            if v.__code__ not in codes:
                raise Unkept(f"{module}.{name}")
            at = self.codes[id(v.__code__)] = len(self.kinds)
            self.kinds.append([module, name, codes.index(v.__code__), list(v.__code__.co_freevars)])
        self.number(v)
        cells = [(self.write(c.cell_contents) if _filled(c) else UNSET) for c in v.__closure__ or ()]
        own = [self.write(x) for x in (v.__defaults__, v.__kwdefaults__, v.__dict__ or None)]
        return ["c", at, cells] if own == [None, None, None] else ["c", at, cells, *own]


def _filled(cell: Any) -> bool:
    try:
        cell.cell_contents
    except ValueError:
        return False
    return True


def _address(kind: type) -> tuple[str, str]:
    module, name = kind.__module__, kind.__qualname__
    if not module.startswith(OURS) or _find(module, name) is not kind:
        raise Unkept(f"{module}.{name}")
    return module, name


def _find(module: str, name: str) -> Any:
    """What stands under this name in a module of ours, or None."""
    if not module.startswith(OURS):
        return None
    try:
        thing = importlib.import_module(module)
        for part in name.split("."):
            thing = getattr(thing, part)
        return thing if getattr(thing, "__module__", None) == module else None  # and not what it has imported
    except (ImportError, AttributeError):
        return None


@functools.lru_cache(maxsize=None)
def _codes(module: str, name: str) -> list[types.CodeType]:
    """The code of a function made inside another, found by the names around it; several when some are called the same."""
    outer, *inner = name.split(".<locals>.")
    made = _find(module, outer)
    code = getattr(getattr(made, "__func__", made), "__code__", None)
    here = [code] if code is not None else []
    for part in inner:
        here = [c for code in here for c in _inside(code, part)]
    return here


def _inside(code: types.CodeType, name: str) -> Iterator[types.CodeType]:
    for const in code.co_consts:
        if isinstance(const, types.CodeType):
            if const.co_name == name:
                yield const
            elif const.co_name.startswith("<"):  # inside a comprehension
                yield from _inside(const, name)


def write(game: Any, printed: Printed, leave: Mapping[str, Any] = types.MappingProxyType({})) -> tuple[str, list[str]]:
    """``game`` as text, and the cards it holds by a plain word instead of their definition: nothing in the text says that they
    are cards. ``leave`` names fields (``Mon.memo``) that hold what is worked out from the rest or over already, and what is
    written there instead. Two equal positions give the same text. Raises ``Unkept``."""
    writer = _Writer(printed, leave)
    try:
        with uncollected():
            return json.dumps([writer.kinds, writer.write(game)], separators=(",", ":")), sorted(writer.named)
    except RecursionError:
        raise Unkept("too deep") from None


# ── reading ──────────────────────────────────────────────────────────────────
class _Reader:
    def __init__(self, printed: Printed, kinds: list[list], fresh: Any):
        self.printed, self.kinds, self.fresh = printed, kinds, fresh
        self.made: list[Any] = []
        self.likes: dict[type, Any] = {}
        self.shapes = [self.shape(*kind) for kind in kinds]

    def shape(self, module: str, name: str, *names: Any) -> tuple[Any, Any, Any]:
        """The class as it is today, the names written, and the fields it has gained since. For a function made inside another:
        its name, its code today and what stands around it."""
        if "<locals>" in name:
            codes, (nth, free) = _codes(module, name), names
            if nth >= len(codes) or list(codes[nth].co_freevars) != free:
                raise Unfit(f"{module}.{name} is another one now")
            return name, codes[nth], vars(importlib.import_module(module))
        kind = _find(module, name)
        if not isinstance(kind, type):
            raise Unfit(f"there is no {module}.{name} any more")
        gained = () if issubclass(kind, enum.Enum) or hasattr(kind, "__getattr__") else names_of(kind)  # it knows itself how one begins
        return kind, list(names), [n for n in gained if n not in names]

    def number(self, thing: Any) -> Any:
        self.made.append(thing)
        return thing

    def read(self, w: Any) -> Any:
        if type(w) is not list:
            return w
        return getattr(self, "_" + w[0])(w)

    def all(self, w: list) -> Iterator[Any]:
        return map(self.read, w[1:])

    def _t(self, w: list) -> tuple:
        return tuple(self.all(w))

    def _f(self, w: list) -> frozenset:
        return frozenset(self.all(w))

    def _r(self, w: list) -> Any:
        return self.made[w[1]]

    def _p(self, w: list) -> Any:
        return self.printed.find(w[1:])

    def _l(self, w: list) -> list:
        made = self.number([])
        made.extend(self.all(w))
        return made

    def _d(self, w: list, made: Optional[dict] = None) -> dict:
        made = self.number({} if made is None else made)
        parts = self.all(w)
        for key in parts:
            made[key] = next(parts)
        return made

    def _n(self, w: list) -> collections.Counter:
        return self._d(w, collections.Counter())

    def _s(self, w: list) -> set:
        made = self.number(set())
        made.update(self.all(w))
        return made

    def _x(self, w: list) -> object:
        return self.number(object())

    def _e(self, w: list) -> Any:
        kind = self.shapes[w[1]][0]
        if not (issubclass(kind, enum.Enum) and w[2] in kind.__members__):
            raise Unfit(f"there is no {kind.__name__}.{w[2]} any more")
        return kind[w[2]]

    def _z(self, w: list) -> random.Random:
        made = self.number(random.Random())
        made.setstate((w[1], tuple([int(x, 16) for x in w[2].split()]), w[3]))
        return made

    def _m(self, w: list) -> Any:
        me = self.read(w[1])
        if w[2].startswith("__") or not hasattr(me, w[2]):
            raise Unfit(f"{type(me).__name__} has no {w[2]} any more")
        return getattr(me, w[2])

    def _k(self, w: list) -> type:
        return self.shapes[w[1]][0]

    def _i(self, w: list) -> types.ModuleType:
        try:
            if w[1].startswith(OURS) or w[1] in MODULES:
                return importlib.import_module(w[1])
        except ImportError:
            pass
        raise Unfit(f"there is no {w[1]} any more")

    def _g(self, w: list) -> Any:
        made = _find(w[1], w[2])
        if not callable(made):
            raise Unfit(f"there is no {w[1]}.{w[2]} any more")
        return made

    def _a(self, w: list) -> Any:
        at = len(self.made)
        self.number(None)  # nothing in a partial leads back to it
        made = self.made[at] = functools.partial(self.read(w[1]), *self.read(w[2]), **self.read(w[3]))
        return made

    def _c(self, w: list) -> Any:
        _, kind, cells, *more = w
        name, code, around = self.shapes[kind]
        made = self.number(types.FunctionType(code, around, None, None, tuple([types.CellType() for _ in cells]) or None))
        made.__qualname__ = name
        for cell, held in zip(made.__closure__ or (), cells):
            if held != UNSET:
                cell.cell_contents = self.read(held)
        if more:
            made.__defaults__, made.__kwdefaults__ = self.read(more[0]), self.read(more[1])
            made.__dict__.update(self.read(more[2]) or {})
        return made

    def _o(self, w: list) -> Any:
        kind, names, gained = self.shapes[w[1]]
        if issubclass(kind, tuple):
            held = {n: self.read(v) for n, v in zip(names, w[2:]) if n in kind._fields}
            try:
                return kind(**held)
            except TypeError as why:
                raise Unfit(f"{kind.__name__}: {why}") from None
        try:
            made = self.number(kind.__new__(kind))
        except TypeError:  # compiled, it runs its constructor for that, and the constructor asks for something
            at = len(self.made)
            self.number(None)  # nothing in such an object leads back to it
            held = dict(self.each(names, w[2:]))
            made = self.made[at] = self.another(kind, held)
            return self.filled(made, held.items(), gained)
        return self.filled(made, self.each(names, w[2:]), gained)

    def _b(self, w: list) -> Any:
        kind, names, gained = self.shapes[w[1]]
        made = self.number(kind())
        parts = map(self.read, w[2])
        if isinstance(made, list):
            made.extend(parts)
        else:
            for key in parts:
                made[key] = next(parts)
        return self.filled(made, self.each(names, w[3:]), gained)

    def each(self, names: list[str], values: list) -> Iterator[tuple[str, Any]]:
        for name, v in zip(names, values):
            if not (v == UNSET and type(v) is list):
                yield name, self.read(v)

    def filled(self, made: Any, fields: Iterable[tuple[str, Any]], gained: list[str]) -> Any:
        kind, held = type(made), {}
        for name, value in fields:
            if name in names_of(kind) or hasattr(made, "__dict__"):
                held[name] = value
                try:
                    object.__setattr__(made, name, value)
                except (AttributeError, TypeError) as why:
                    raise Unfit(f"{kind.__name__}.{name}: {why}") from None
        for name in gained:
            value = self.beginning(kind, name, held)
            if value is not _GONE:
                object.__setattr__(made, name, value)
        return made

    # ---- a field that a class has gained
    def beginning(self, kind: type, name: str, held: dict[str, Any]) -> Any:
        """What a fresh object of this class has there: as the class says, as its constructor makes it of what this one
        holds, or as it is in the match dealt anew. ``_GONE`` when it is empty there too."""
        if dataclasses.is_dataclass(kind):
            field = next((f for f in dataclasses.fields(kind) if f.name == name), None)
            if field is not None and field.default is not dataclasses.MISSING:
                return field.default
            if field is not None and field.default_factory is not dataclasses.MISSING:
                return field.default_factory()
        sample = next((s for s in self.ways_to_make(kind, held) if hasattr(s, name)), None)
        if sample is None:
            sample = next(_instances(self.fresh, kind), None)
        if sample is None:
            raise Unfit(f"{kind.__name__} has gained {name}, and nothing says how that begins")
        value = getattr(sample, name, _GONE)
        return type(value)(value) if isinstance(value, (list, dict, set)) else value

    def another(self, kind: type, held: dict[str, Any]) -> Any:
        """A new object of a compiled class whose constructor asks for something: a copy of one in the match dealt anew, or by
        the constructor."""
        if kind not in self.likes:
            self.likes[kind] = next(_instances(self.fresh, kind), None)
        if copied := getattr(self.likes[kind], "copied", None) or getattr(self.likes[kind], "copy", None):
            return copied()
        made = next(self.ways_to_make(kind, held), None)
        if made is None:
            raise Unfit(f"no empty {kind.__module__}.{kind.__name__} can be made now that it is compiled: give its constructor a "
                        "default for every argument, or give the class a copy() and have one in every match from the deal on")
        return made

    def ways_to_make(self, kind: type, held: dict[str, Any]) -> Iterator[Any]:
        """New objects of ``kind`` by its constructor. An argument is the field of that name, or else what it is by itself or
        any card, or, where it has to be given, whichever thing held the constructor will take."""
        try:
            asked = [p for p in inspect.signature(kind).parameters.values() if p.kind in (p.POSITIONAL_OR_KEYWORD, p.KEYWORD_ONLY)]
        except (TypeError, ValueError):
            return
        card = [*itertools.islice(self.printed.cards.values(), 1)]
        ways = [[held[p.name]] if p.name in held else [*held.values(), None, *card] if p.default is p.empty else [p.default, *card]
                for p in asked]
        for given in itertools.islice(itertools.product(*ways), 1000):
            try:
                yield kind(**dict(zip([p.name for p in asked], given)))
            except Exception:  # it wanted something else: the next way
                continue


def _instances(top: Any, kind: type) -> Iterator[Any]:
    todo, seen = [top], set()
    while todo:
        thing = todo.pop()
        if type(thing) in PLAIN or id(thing) in seen:
            continue
        seen.add(id(thing))
        if type(thing) is kind:
            yield thing
        if isinstance(thing, Mapping):
            todo += thing.values()
        elif isinstance(thing, (list, tuple, set, frozenset)):
            todo += thing
        elif type(thing).__module__.startswith(OURS) and not callable(thing):
            todo += [getattr(thing, n, None) for n in _held(thing)]


def read(text: str, printed: Printed, fresh: Any) -> Any:
    """The position written, under today's rules. ``fresh`` is a match of the same setup, newly dealt. Raises ``Unfit``."""
    kinds, body = json.loads(text)
    try:
        return _Reader(printed, kinds, fresh).read(body)
    except (RecursionError, LookupError, ValueError, TypeError, AttributeError) as why:
        raise Unfit(f"{type(why).__name__}: {why}") from why
