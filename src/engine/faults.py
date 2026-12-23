"""What happens when a card's own code trips.

In a match the effect is skipped and the game goes on; the table tells the player which card it was
(``src/table/match.py``, through ``told``). Where ``HYPERDRAFT_STRICT=1`` is set (every test) or inside ``raising()``
(bot matches that measure something) the exception goes on up, so a broken card is a failure there.

A game with a core of its own hands each card to ``spare`` once, as the card is made: from then on the functions on it
skip themselves. Engine code that calls into a card in another way goes through ``effect``, or catches the exception
itself and calls ``tripped``.
"""
from __future__ import annotations

import copy
import logging
import os
import sys
import threading
import traceback
from contextlib import contextmanager
from dataclasses import dataclass
from functools import partial
from types import FunctionType, MethodType
from typing import TYPE_CHECKING, Any, Callable, Iterator, Optional, TypeVar

if TYPE_CHECKING:
    from .types import GameState

log = logging.getLogger(__name__)
T = TypeVar("T")
_raising = 0
_logged: set[tuple] = set()  # each place that tripped is written to the server's log once


@dataclass(frozen=True)
class Fault:
    """One effect that was skipped. ``card`` is the card's name, empty when no card was behind it; ``doing`` is the part
    of it that tripped, as a player would name it ("ability", "spell", "attack")."""

    card: str
    doing: str
    turn: int
    trace: str


class NoFault(Exception):
    """Raised through a card's code on purpose: a question for the player, a move the rules refuse."""


class _Here(threading.local):
    told: Optional[list[Fault]] = None


_here = _Here()


def strict() -> bool:
    return _raising > 0 or os.environ.get("HYPERDRAFT_STRICT") == "1"


@contextmanager
def raising() -> Iterator[None]:
    """Inside, a card that trips raises."""
    global _raising
    _raising += 1
    try:
        yield
    finally:
        _raising -= 1


@contextmanager
def told() -> Iterator[list[Fault]]:
    """The effects this thread skips while it is open, each card and part once a turn: a broken standing effect is asked
    thousands of times. What trips outside (a bot's search, a preview) is not told."""
    before, _here.told = _here.told, []
    try:
        yield _here.told
    finally:
        _here.told = before


def skip(card: str, doing: str, turn: int = 0) -> None:
    """Call in an ``except`` block: raise it again under ``strict``, else tell it to whoever listens (``told``)."""
    if strict():
        raise  # noqa: PLE0704: the exception being handled
    at = sys.exc_info()[2]
    while at is not None and at.tb_next is not None:
        at = at.tb_next
    place = (card, doing, at and at.tb_frame.f_code, at and at.tb_lineno)
    if place not in _logged:
        _logged.add(place)
        log.error("%s broke on turn %d (its %s):\n%s", card or "the game", turn, doing, traceback.format_exc())
    if _here.told is not None and not any((f.card, f.doing, f.turn) == (card, doing, turn) for f in _here.told):
        _here.told.append(Fault(card, doing, turn, traceback.format_exc()))


def tripped(state: GameState, source: Optional[str], doing: str) -> None:
    """``skip`` for the card object ``source`` of the shared engine's games."""
    obj = state.objects.get(source) if source else None
    skip(obj.name if obj is not None else "", doing, state.turn_number)


def effect(state: GameState, source: Optional[str], doing: str, fn: Callable[..., Any], *args: Any,
           **kwargs: Any) -> list:
    """The events a card's effect returns; none when it trips."""
    try:
        events = fn(*args, **kwargs)
        return events if isinstance(events, list) else list(events or ())
    except Exception:
        tripped(state, source, doing)
        return []


# ---------------------------------------------------------------- the cards of the games with a core of their own
def spare(card: T, name: str, **nothing: Any) -> T:
    """From now on every function on ``card`` skips itself when it trips: those in its fields, in the dicts and tuples
    there, and on the parts it is made of (an attack, a trigger). ``nothing`` says what a skipped one answers, by the
    name of its field or its key in a dict: a value, or a function of the same arguments; None for one not named. The
    first argument of a card's function is the game, or holds it as ``g``."""
    top, made = type(card), {}  # what each part became: a part that stands in two places of a card stays one part

    def on(thing: Any) -> bool:
        """Wrap what is on ``thing``; whether there was a function."""
        found = False
        # A class compiled with the cores (``scripts/compile_cores.py``) keeps no ``__dict__``: mypyc names its fields.
        named = (getattr(thing, key, None) for key in ("__slots__", "__dataclass_fields__", "__mypyc_attrs__"))
        for field in [f for f in next(filter(None, named), None) or vars(thing) if f != "__dict__"]:
            was = getattr(thing, field, None)
            now = spared(was, field)
            if now is not was:
                object.__setattr__(thing, field, now)
                found = True
        return found

    def spared(value: Any, field: str) -> Any:
        """``value`` with its functions wrapped; ``value`` itself when it has none."""
        kind = type(value)
        if kind in (FunctionType, MethodType, partial):
            return skips(value, name, nothing.get(field))
        if kind is dict:
            now = {k: spared(v, k if k in nothing else field) for k, v in value.items()}
            return now if any(now[k] is not v for k, v in value.items()) else value
        if kind is tuple:
            items = [spared(v, field) for v in value]
            return tuple(items) if any(a is not b for a, b in zip(items, value)) else value
        if kind.__module__ != top.__module__ or kind is top:
            return value
        if id(value) not in made:
            if isinstance(value, tuple):  # a NamedTuple
                items = [spared(getattr(value, f), f) for f in value._fields]
                made[id(value)] = kind(*items) if any(a is not b for a, b in zip(items, value)) else value
            else:
                part = copy.copy(value)  # two cards may share it
                made[id(value)] = part if on(part) else value
        return made[id(value)]

    on(card)
    return card


def skips(fn: Callable[..., Any], name: Any = "", nothing: Any = None) -> Callable[..., Any]:
    """``fn``, which answers ``nothing`` where it would trip. ``name`` is the card's, or a function of the same arguments
    that tells it. One that skips already takes the new name and keeps the rest."""
    if hasattr(fn, "skips"):
        was_name, was_nothing = fn.skips
        fn, name, nothing = fn.__wrapped__, name or was_name, was_nothing if nothing is None else nothing

    def run(*args: Any, **facts: Any) -> Any:
        try:
            return fn(*args, **facts)
        except NoFault:
            raise
        except Exception:
            game = getattr(args[0], "g", args[0]) if args else None
            skip(name(*args, **facts) if callable(name) else name, "effect", getattr(game, "turn", 0))
            return nothing(*args, **facts) if callable(nothing) else nothing

    run.skips = name, nothing
    run.__wrapped__ = fn
    return run
