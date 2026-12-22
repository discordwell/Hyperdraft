"""Python's garbage collector, off while a bot thinks or a game is copied.

A bot makes and drops hundreds of whole games a turn, all of them knots of references, and the collector walks every
card in the process again and again to find them: a third to a half of the thinking time. What a turn leaves behind
(some tens of MB) is collected as soon as the bot has moved. Only CPython can do without it: there a plain object goes
when the last name for it does, while PyPy, which the measurements run on, would keep every copy and fill the machine.
"""
from __future__ import annotations

import gc
import sys
import threading
from contextlib import contextmanager
from typing import Iterator

_lock = threading.Lock()
_thinking = 0


@contextmanager
def uncollected() -> Iterator[None]:
    """Several may ask at once, each in its thread and one inside another: the collector comes back when the last is done."""
    global _thinking
    if sys.implementation.name != "cpython":
        yield
        return
    with _lock:
        _thinking += 1
        gc.disable()
    try:
        yield
    finally:
        with _lock:
            _thinking -= 1
            if not _thinking:
                gc.enable()
