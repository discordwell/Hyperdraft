"""A position that nobody is changing, and what was worked out about it.

Listing what a player may do asks the same things again and again: which mana can be made now, whether a creature has
just arrived, which effects apply. Inside ``with steady(state):`` each is worked out once. The answers belong to the
listing and never to the position: another thread does not see them, and a copy made meanwhile does not take them along.
"""
from __future__ import annotations

import threading
from contextlib import contextmanager
from typing import TYPE_CHECKING, Any, Iterator, Optional

if TYPE_CHECKING:
    from .types import GameState


class _Here(threading.local):
    """The position this thread is listing, and its answers so far."""

    state: Optional[GameState] = None
    answers: dict[Any, Any] = {}


_here = _Here()


@contextmanager
def steady(state: GameState) -> Iterator[None]:
    """While this is open nothing in ``state`` may change. Its reads (``queries.live_queries``, ``mana``,
    ``cast_permission``) give the same answer twice without working it out again."""
    if _here.state is state:
        yield
        return
    before = _here.state, _here.answers
    _here.state, _here.answers = state, {}
    try:
        yield
    finally:
        _here.state, _here.answers = before


@contextmanager
def supposing() -> Iterator[None]:
    """While this is open a position may be changed to see what then could be done, and changed back: what is worked out
    meanwhile is not kept, and what was kept is not used."""
    before = _here.state, _here.answers
    _here.state, _here.answers = None, {}
    try:
        yield
    finally:
        _here.state, _here.answers = before


def answers(state: GameState) -> Optional[dict]:
    """What this thread has worked out while listing ``state``; None when it is not listing it."""
    return _here.answers if _here.state is state else None


def kept(state: GameState, key: Any, work_out: Any, *args: Any) -> Any:
    """``work_out(*args)``, once for ``key`` while this thread lists ``state``."""
    if _here.state is not state:
        return work_out(*args)
    known = _here.answers
    if key not in known:
        known[key] = work_out(*args)
    return known[key]
