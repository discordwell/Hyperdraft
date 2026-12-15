"""Time bounds, read on the reference machine.

Every time bound in the plan and the briefs (PLAN §5's 15 ms of CPU for a fork at turn 8, HS-7's 30 s for its
legal-list check) is a bound on the reference machine: the owner's Mac, an Apple M4 Max, running nothing else.
On any other machine or load, a test converts the CPU time it measures to the reference machine through a
calibration: a fixed workload that no game code touches (``calibration``), timed in the same thread right before
the work. Its CPU time on the reference machine is ``REFERENCE_CALIBRATION_MS``, so

    reference ms = CPU ms here x REFERENCE_CALIBRATION_MS / calibration CPU ms here

Each repetition times the calibration and then the work, and a reading is the median of the repetitions'
ratios. A thread whose speed changes between repetitions (the suite box runs a thread at one of two speeds about
1.9 times apart, as a busy hyperthread sibling comes and goes, and flips inside one process) slows the work and
the calibration beside it alike, so each ratio keeps its value. The best ratio is not the reading: it pairs the
luckiest calibration with a clean run of the work, and on the box it read 11% low with a 10% spread, where the
median spread 2-5%.

``python -m tests.time_bounds`` prints the calibration's best CPU time on this machine, the reading to record
as ``REFERENCE_CALIBRATION_MS`` when this machine is the reference machine with nothing else running.
"""
from __future__ import annotations

import gc
import os
import pickle
import statistics
import time
from contextlib import contextmanager
from copy import deepcopy
from typing import Callable, Iterator, NamedTuple

REFERENCE_CALIBRATION_MS = 4.76
"""``calibration()``'s CPU time on the reference machine, in ms: PROVISIONAL."""

FORK_LIMIT_MS = 15.0
"""PLAN §5: a game whose fork costs over 15 ms of CPU at turn 8 on the reference machine gets its own fork
before its bot."""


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


def _graph(n: int = 400) -> dict:
    cards: list[_Card] = []
    for i in range(n):
        cards.append(_Card(i, cards[i // 2] if cards else None))
    return {"cards": cards, "log": [(i, f"line {i}", {"amount": i}) for i in range(n)],
            "zones": {z: [c.id for c in cards if c.zone == z] for z in ("library", "hand", "battlefield", "graveyard")}}


_GRAPH = _graph()


def calibration() -> None:
    """The fixed workload: a deep copy and a pickle round trip of 400 small card-like objects and their lists,
    the kind of work a fork and a deep copy of a game do. Changing it changes ``REFERENCE_CALIBRATION_MS``.

    It reads the machine, not the process: the collector is paused while it runs (a collection's cost grows with
    whatever else the process holds), and its graph has no cycle, so every copy is freed when it ends and leaves
    the work after it nothing to collect."""
    was_enabled = gc.isenabled()
    gc.disable()
    try:
        deepcopy(_GRAPH)
        pickle.loads(pickle.dumps(_GRAPH, protocol=5))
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


class Reading(NamedTuple):
    """The best CPU time of the work here, and the work's CPU time on the reference machine, in ms."""
    cpu_ms: float
    reference_ms: float


def read(work: Callable[[], object], n: int = 7) -> Reading:
    """``n`` repetitions, each a calibration and then ``work``."""
    pairs = [(cpu_ms(calibration), cpu_ms(work)) for _ in range(n)]
    return Reading(min(w for _, w in pairs), at_reference(pairs))


class Meter:
    """Work too long to repeat, read in parts: each part's CPU time is converted with a calibration taken right
    before it, so a change of the thread's speed between parts is followed."""

    def __init__(self) -> None:
        self.cpu_ms = 0.0
        self.reference_ms = 0.0

    @contextmanager
    def part(self) -> Iterator[None]:
        cal = cpu_ms(calibration)
        start = time.thread_time()
        yield
        spent = (time.thread_time() - start) * 1000
        self.cpu_ms += spent
        self.reference_ms += spent * REFERENCE_CALIBRATION_MS / cal


class ForkCost(NamedTuple):
    """A fork's best wall time and a deep copy's, taken in turn so load slows both alike; the fork's best CPU
    time here; and its CPU time on the reference machine. All in ms."""
    fork_ms: float
    deep_copy_ms: float
    fork_cpu_ms: float
    fork_reference_ms: float


def fork_cost(game, n: int = 7) -> ForkCost:
    """``n`` repetitions, each a calibration, a fork of ``game`` and a deep copy of it."""
    from src.ai.core.fork import fork

    walls, copies, pairs = [], [], []
    for _ in range(n):
        cal = cpu_ms(calibration)
        t, c = time.perf_counter(), time.thread_time()
        fork(game)
        pairs.append((cal, (time.thread_time() - c) * 1000))
        walls.append((time.perf_counter() - t) * 1000)
        t = time.perf_counter()
        deepcopy(game)
        copies.append((time.perf_counter() - t) * 1000)
    return ForkCost(min(walls), min(copies), min(w for _, w in pairs), at_reference(pairs))


def assert_fork_is_cheap(cost: ForkCost) -> None:
    """No slower than a deep copy of the same game, and within PLAN §5's 15 ms of CPU on the reference machine."""
    assert cost.fork_ms <= cost.deep_copy_ms, cost
    assert cost.fork_reference_ms <= FORK_LIMIT_MS, cost


if __name__ == "__main__":
    best = min(cpu_ms(calibration) for _ in range(2000))
    print(f"calibration best of 2000: {best:.3f} ms of CPU; load average {os.getloadavg()}")
