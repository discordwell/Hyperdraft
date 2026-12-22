"""The calibration that converts CPU time here to the reference machine, for the tests' time bounds and the ladder.

Every time bound in the plan is a bound on the reference machine: the owner's Mac, an Apple M4 Max, running
nothing else (PLAN §4.2). On any other machine or load, CPU time measured in a thread converts to the reference
machine through a calibration: a fixed workload that no game code touches (``calibration``), timed in the same
thread beside the work. Its CPU time on the reference machine is ``REFERENCE_CALIBRATION_MS``, so

    reference ms = CPU ms here x REFERENCE_CALIBRATION_MS / calibration CPU ms here

``tests/time_bounds.py`` reads the tests' bounds through it, and ``bench``'s meter each bot call. The constant
holds only for the cloudpickle and Python it was read with (``READ_WITH``): ``assert_versions`` refuses any other.
"""
from __future__ import annotations

import gc
import statistics
import sys
import time
from typing import Callable

import cloudpickle

REFERENCE_CALIBRATION_MS = 1.71
"""``calibration()``'s CPU time on the reference machine, in ms. Measured on the owner's Mac on 2026-12-15 while it
ran other work (load 20-34): the best of 600 runs read 1.709 ms and 1,500 more read 1.72-1.77 at best. The best of
many short runs is a performance core's reading; the same Mac's slow moments read 6-20 ms."""

READ_WITH = ("3.1.2", (3, 12))
"""The cloudpickle version and Python's ``sys.version_info[:2]`` that ``REFERENCE_CALIBRATION_MS`` was read with
(wave 5's landing). The calibration is a cloudpickle round trip, so another version of either changes its cost."""

READ_AGAIN = "python -m tests.time_bounds, on the reference machine with nothing else running (PLAN §4.2)"


def running_versions() -> tuple[str, tuple[int, ...]]:
    """The running cloudpickle version and Python's ``sys.version_info[:2]``."""
    return cloudpickle.__version__, tuple(sys.version_info[:2])


def versions_match() -> bool:
    return running_versions() == READ_WITH


def assert_versions() -> None:
    """Raise ``AssertionError`` when the running cloudpickle or Python is not what the constant was read with."""
    if not versions_match():
        (cp_then, py_then), (cp_now, py_now) = READ_WITH, running_versions()
        raise AssertionError(
            f"REFERENCE_CALIBRATION_MS ({REFERENCE_CALIBRATION_MS} ms) was read with cloudpickle {cp_then} and "
            f"Python {'.'.join(map(str, py_then))}; this runs cloudpickle {cp_now} and Python "
            f"{'.'.join(map(str, py_now))}, so it reads no bound until the constant is read again: {READ_AGAIN}")


class _Card:
    def __init__(self, i: int, parent: _Card | None):
        self.id = f"obj_{i}"
        self.owner = f"p{i % 2}"
        self.zone = ("library", "hand", "battlefield", "graveyard")[i % 4]
        self.power, self.toughness = i % 7, i % 5 + 1
        self.keywords = {"flying", "reach", f"k{i % 11}"}
        self.counters = {"+1/+1": i % 3, "charge": [i, i + 1]}
        self.tags = [f"t{i % 13}", i, None, (i, "x")]
        self.parent = parent


def _effects(i: int) -> tuple:
    """A card's two interceptor-like closures, which a cloudpickle round trip carries by value as a fork does."""
    name = f"c{i}"

    def effect(event: dict, state: object) -> list:
        if event.get("type") == name and state:
            return [{"type": "life", "amount": i, "source": name}]
        return []

    def applies(event: dict, state: object) -> bool:
        return event.get("source") == name and i % 2 == 0

    return effect, applies


def _graph(n: int = 400, closures: int = 60) -> dict:
    cards: list[_Card] = []
    for i in range(n):
        cards.append(_Card(i, cards[i // 2] if cards else None))
    return {"cards": cards, "log": [(i, f"line {i}", {"amount": i}) for i in range(n)],
            "zones": {z: [c.id for c in cards if c.zone == z] for z in ("library", "hand", "battlefield", "graveyard")},
            "interceptors": [_effects(i) for i in range(closures)]}


_GRAPH = _graph()


def calibration() -> None:
    """The fixed workload: a cloudpickle round trip, as a fork is, of 400 small card-like objects, their lists and
    60 pairs of closures. It reads the machine, not the process: the collector is paused while it runs (a
    collection's cost grows with whatever else the process holds), and its graph has no cycle, so every copy is
    freed when it ends and leaves the work after it nothing to collect. Changing it, or the pinned cloudpickle or
    Python, changes ``REFERENCE_CALIBRATION_MS``."""
    was_enabled = gc.isenabled()
    gc.disable()
    try:
        cloudpickle.loads(cloudpickle.dumps(_GRAPH, protocol=5))
    finally:
        if was_enabled:
            gc.enable()


def cpu_ms(work: Callable[[], object]) -> float:
    """``work``'s CPU time in this thread, in ms."""
    start = time.thread_time()
    work()
    return (time.thread_time() - start) * 1000


def at_reference(pairs: list[tuple[float, float]]) -> float:
    """``(calibration ms, work ms)`` pairs, each taken in turn in one repetition: the work's CPU ms on the
    reference machine, the median of the repetitions' ratios times ``REFERENCE_CALIBRATION_MS``."""
    return statistics.median(work / cal for cal, work in pairs) * REFERENCE_CALIBRATION_MS
