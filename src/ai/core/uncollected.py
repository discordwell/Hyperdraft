"""Python's garbage collector, all but off while a bot thinks or a game is copied.

A bot makes and drops hundreds of whole games a turn, all of them knots of references, and the collector walks every
card in the process again and again to find them: a third to a half of the thinking time. It looks through only what was
made since, and only when that is ``MANY`` objects: left to the end, eight seconds of thought about a Magic board of forty
creatures filled 400 MB, and every match stood still for two seconds while it was cleared away. Only CPython can do
without it: there a plain object goes when the last name for it does, while PyPy, which the measurements run on, would
keep every copy and fill the machine.
"""
from __future__ import annotations

import gc
import sys
import threading
from contextlib import contextmanager
from typing import Iterator

MANY = 500_000  # a third of a second to look through, and more than all but the longest thoughts leave
_lock = threading.Lock()
_thinking = 0
_usual: tuple[int, ...] = ()  # PyPy has none to ask for


@contextmanager
def uncollected() -> Iterator[None]:
    """Several may ask at once, each in its thread and one inside another: the collector comes back when the last is done."""
    global _thinking, _usual
    if sys.implementation.name != "cpython":
        yield
        return
    with _lock:
        if not _thinking:
            _usual = gc.get_threshold()
            gc.set_threshold(MANY, 1 << 30, 1 << 30)
        _thinking += 1
    try:
        yield
    finally:
        with _lock:
            _thinking -= 1
            if not _thinking:
                gc.set_threshold(*_usual)
