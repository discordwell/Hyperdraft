"""``tests.time_bounds``: a time bound reads the same whatever speed the machine gives the test's thread.

The suite box runs a thread at one of two speeds about 1.9 times apart and flips between them inside one
process; the wave-5 fork tests failed or passed with that speed on unchanged code. Here the thread's CPU clock
is replaced by one whose rate the test sets, so a flip can be placed exactly: between repetitions, between the
parts of a long check, and between a calibration taken on its own and the work after it.
"""
from __future__ import annotations

import gc
import importlib

import pytest

from tests import time_bounds as T

CAL, WORK = 2.0, 4.0  # ms of CPU at full speed for the calibration and for the work
AT_REFERENCE = WORK * T.REFERENCE_CALIBRATION_MS / CAL


class Thread:
    """A CPU clock for this thread whose rate the test sets: ``slow`` multiplies every interval."""

    def __init__(self) -> None:
        self.now = 0.0
        self.slow = 1.0

    def spend(self, ms: float) -> None:
        self.now += ms * self.slow / 1000

    def thread_time(self) -> float:
        return self.now


@pytest.fixture
def thread(monkeypatch) -> Thread:
    clock = Thread()
    monkeypatch.setattr(T.time, "thread_time", clock.thread_time)
    monkeypatch.setattr(T, "calibration", lambda: clock.spend(CAL))
    return clock


def test_a_reading_is_the_same_at_either_speed_and_across_flips_between_repetitions(thread):
    readings = []
    for pattern in ([1.0] * 7, [1.9] * 7, [1.0, 1.9, 1.9, 1.0, 1.9, 1.0, 1.9]):
        speeds = iter(pattern)

        def work():
            thread.spend(WORK)
            thread.slow = next(speeds, 1.0)  # the speed changes after each repetition

        thread.slow = pattern[0]
        readings.append(T.read(work).reference_ms)
    assert readings == pytest.approx([AT_REFERENCE] * 3)


def test_a_calibration_taken_apart_from_the_work_would_not_survive_a_flip(thread):
    """What the reading does not do: one calibration, then the work at another speed, reads 1.9 times off."""
    thread.slow = 1.0
    calibration = T.cpu_ms(T.calibration)
    thread.slow = 1.9
    apart = T.cpu_ms(lambda: thread.spend(WORK)) * T.REFERENCE_CALIBRATION_MS / calibration
    assert apart == pytest.approx(1.9 * AT_REFERENCE)


def test_a_long_check_read_in_parts_follows_the_speed_of_each_part(thread):
    meter = T.Meter()
    for slow in (1.0, 1.9, 1.9, 1.0):
        thread.slow = slow
        with meter.part():
            thread.spend(WORK)
    assert meter.cpu_ms == pytest.approx(WORK * (1 + 1.9 + 1.9 + 1))
    assert meter.reference_ms == pytest.approx(4 * AT_REFERENCE)


def test_a_fork_reading_at_either_speed_is_the_same(thread, monkeypatch):
    core_fork = importlib.import_module("src.ai.core.fork")  # the package's ``fork`` attribute is the function
    monkeypatch.setattr(core_fork, "fork", lambda game: thread.spend(WORK))
    monkeypatch.setattr(T, "deepcopy", lambda game: thread.spend(WORK * 1.5))
    costs = []
    for slow in (1.0, 1.9):
        thread.slow = slow
        costs.append(T.fork_cost(object()))
    assert [c.fork_reference_ms for c in costs] == pytest.approx([AT_REFERENCE] * 2)
    assert [c.fork_per_deep_copy for c in costs] == pytest.approx([1 / 1.5] * 2)
    assert [c.fork_cpu_ms for c in costs] == pytest.approx([WORK, 1.9 * WORK])
    T.assert_fork_is_cheap(costs[1])


def test_the_calibration_leaves_the_collector_as_it_found_it_and_nothing_to_collect():
    gc.collect()
    for enabled in (True, False):
        (gc.enable if enabled else gc.disable)()
        try:
            T.calibration()
            assert gc.isenabled() is enabled
            assert gc.collect() == 0
        finally:
            gc.enable()
