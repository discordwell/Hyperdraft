"""A position that nobody is changing, and what was worked out about it.

Listing what a player may do asks the same things again and again: which mana can be made now, whether a creature has
just arrived, which effects apply. Inside ``with steady(state):`` each is worked out once.
"""
from __future__ import annotations

from contextlib import contextmanager
from typing import TYPE_CHECKING, Any, Iterator

if TYPE_CHECKING:
    from .types import GameState


@contextmanager
def steady(state: GameState) -> Iterator[None]:
    """While this is open nothing in ``state`` may change. Its reads (``queries.live_queries``, ``mana``,
    ``cast_permission``) keep their answers in ``state.known`` until it closes."""
    if state.known is not None:
        yield
        return
    state.known = {}
    try:
        yield
    finally:
        state.known = None


def kept(state: GameState, key: tuple, work_out: Any, *args: Any) -> Any:
    """``work_out(*args)``, once for ``key`` while the position is steady."""
    known = state.known
    if known is None:
        return work_out(*args)
    if key not in known:
        known[key] = work_out(*args)
    return known[key]
