"""Counted ids. Inside ``counted(counter)`` the engine's ``new_id`` counts instead of drawing a random one.

A match that replays its moves must make the same ids again, and a preview must name the card the move will make.
The counter is per thread, so a bot thinking in its own thread never moves a match's.
"""
from __future__ import annotations

import threading
from contextlib import contextmanager
from typing import Iterator

from src.engine import types as engine_types

_here = threading.local()


class Counter:
    __slots__ = ("n",)

    def __init__(self, n: int = 0):
        self.n = n

    def copy(self) -> "Counter":
        return Counter(self.n)


@contextmanager
def counted(counter: Counter) -> Iterator[Counter]:
    before = getattr(_here, "counter", None)
    _here.counter = counter
    try:
        yield counter
    finally:
        _here.counter = before


def next_id() -> str | None:
    """The next counted id (eight characters, as ``new_id``'s are), or None outside ``counted``."""
    counter = getattr(_here, "counter", None)
    if counter is None:
        return None
    counter.n += 1
    return f"c{counter.n:07x}"


engine_types.set_id_source(next_id)
