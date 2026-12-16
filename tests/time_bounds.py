"""Time bounds, read on the reference machine.

Every time bound in the plan and the briefs (PLAN §5's 15 ms of CPU for a fork at turn 8, HS-7's 30 s for its
legal-list check) is a bound on the reference machine: the owner's Mac, an Apple M4 Max, running nothing else.
On any other machine or load, a test converts the CPU time it measures to the reference machine through the
calibration in ``src.ai.core.calibration``: a fixed workload that no game code touches (``calibration``), timed in
the same thread right before the work. Its CPU time on the reference machine is ``REFERENCE_CALIBRATION_MS``, so

    reference ms = CPU ms here x REFERENCE_CALIBRATION_MS / calibration CPU ms here

Each repetition times the calibration and then the work, and a reading is the median of the repetitions'
ratios. A thread whose speed changes between repetitions (the suite box runs a thread at one of two speeds about
1.9 times apart, as a busy hyperthread sibling comes and goes, flips inside one process, and at times clocks every
core down to 900 MHz) slows the work and the calibration beside it alike, so each ratio keeps its value. The best
ratio is not the reading: it pairs the luckiest calibration with a clean run of the work, and on the box it read
11% low with a 10% spread, where the median spread 2-5%. What the reading's accuracy is across machines and
speeds is measured in docs/draft-door/wave-5/LANDING.md, "Time bounds".

The constant holds only for the cloudpickle and Python it was read with: every reading here (``at_reference``,
``Meter.part``, ``fork_cost``) fails under another version of either, naming the constant to read again.

``python -m tests.time_bounds`` prints the calibration's best CPU time on this machine, the reading to record
as ``REFERENCE_CALIBRATION_MS`` when this machine is the reference machine with nothing else running.
"""
from __future__ import annotations

import os
import statistics
import time
from contextlib import contextmanager
from copy import deepcopy
from typing import Iterator, NamedTuple

import pytest

from src.ai.core import calibration as _calibration
from src.ai.core.calibration import REFERENCE_CALIBRATION_MS, assert_versions, calibration, cpu_ms, running_versions
from src.ai.core.fork import fork

FORK_LIMIT_MS = 15.0
"""PLAN §5: a game whose fork costs over 15 ms of CPU at turn 8 on the reference machine gets its own fork
before its bot."""


def at_reference(pairs: list[tuple[float, float]]) -> float:
    """``(calibration ms, work ms)`` pairs, each taken in turn in one repetition: the work's CPU ms on the
    reference machine, the median of the repetitions' ratios times ``REFERENCE_CALIBRATION_MS``."""
    assert_versions()
    return _calibration.at_reference(pairs)


class Meter:
    """Work too long to repeat, read in parts: each part's CPU time is converted with a calibration taken right
    before it, so a change of the thread's speed between parts is followed."""

    def __init__(self) -> None:
        self.cpu_ms = 0.0
        self.reference_ms = 0.0

    @contextmanager
    def part(self) -> Iterator[None]:
        assert_versions()
        cal = cpu_ms(calibration)
        start = time.thread_time()
        yield
        spent = (time.thread_time() - start) * 1000
        self.cpu_ms += spent
        self.reference_ms += spent * REFERENCE_CALIBRATION_MS / cal


class ForkCost(NamedTuple):
    """A fork's best CPU time here and a deep copy's, the fork's cost per deep copy (the median of the
    repetitions' ratios) and the fork's CPU time on the reference machine. Times in ms."""
    fork_cpu_ms: float
    deep_copy_cpu_ms: float
    fork_per_deep_copy: float
    fork_reference_ms: float


def fork_cost(game, n: int = 7) -> ForkCost:
    """``n`` repetitions, each a calibration, a fork of ``game`` and a deep copy of it, in CPU time: wall time
    would count the time the machine gives other work."""
    assert_versions()
    cals, forks, copies = [], [], []
    for _ in range(n):
        cals.append(cpu_ms(calibration))
        forks.append(cpu_ms(lambda: fork(game)))
        copies.append(cpu_ms(lambda: deepcopy(game)))
    return ForkCost(min(forks), min(copies), statistics.median(f / c for f, c in zip(forks, copies)),
                    at_reference(list(zip(cals, forks))))


def assert_fork_is_cheap(cost: ForkCost) -> None:
    """No slower than a deep copy of the same game, and within PLAN §5's 15 ms of CPU on the reference machine."""
    assert cost.fork_per_deep_copy <= 1, cost
    assert cost.fork_reference_ms <= FORK_LIMIT_MS, cost


DEEP_COPY_CLAUSE_WAIVED = pytest.mark.xfail(strict=True, raises=AssertionError, reason=(
    "PLAN §4.13's waiver under §1.3 (2026-12-15): at turn 8 this game's fork is slower than a deep copy, the first "
    "clause of assert_fork_is_cheap, because the core's pickler copies every card closure by value where a deep "
    "copy shares them. The game's own test holds the 15 ms clause. CORE-4 makes the fork cheap and removes this "
    "mark."))
"""The one waiver of ``assert_fork_is_cheap``'s first clause, on Finance's and Depths' turn-8 gate tests (PLAN
§4.13). Strict: when the fork becomes cheap the test passes, the pass fails the suite, and CORE-4 deletes the
mark and this name. It expects only the clause's ``AssertionError``: any other exception in the test fails it."""


if __name__ == "__main__":
    best = min(cpu_ms(calibration) for _ in range(2000))
    cloudpickle_version, python = running_versions()
    print(f"calibration best of 2000: {best:.3f} ms of CPU; load average {os.getloadavg()}; cloudpickle "
          f"{cloudpickle_version}, Python {'.'.join(map(str, python))}")
