"""``tests.time_bounds``: a time bound reads the same whatever speed the machine gives the test's thread.

The suite box runs a thread at one of two speeds about 1.9 times apart and flips between them inside one
process; the wave-5 fork tests failed or passed with that speed on unchanged code. Here the thread's CPU clock
is replaced by one whose rate the test sets, so a flip can be placed exactly: between repetitions, between the
parts of a long check, and between a calibration taken on its own and the work after it.
"""
from __future__ import annotations

import gc
import os
import subprocess
import sys
from pathlib import Path

import pytest

from tests import time_bounds as T

REPO = Path(__file__).resolve().parents[1]

CAL, FORK, COPY = 2.0, 4.0, 6.0  # ms of CPU at full speed for the calibration, a fork and a deep copy
AT_REFERENCE = FORK * T.REFERENCE_CALIBRATION_MS / CAL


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
    monkeypatch.setattr(T, "fork", lambda game: clock.spend(FORK))
    return clock


def test_a_fork_reading_is_the_same_at_either_speed_and_across_flips_between_repetitions(thread, monkeypatch):
    for pattern in ([1.0] * 7, [1.9] * 7, [1.0, 1.9, 1.9, 1.0, 1.9, 1.0, 1.9]):
        speeds = iter(pattern[1:])

        def deepcopy(game):
            thread.spend(COPY)
            thread.slow = next(speeds, thread.slow)  # the speed changes between repetitions

        monkeypatch.setattr(T, "deepcopy", deepcopy)
        thread.slow = pattern[0]
        cost = T.fork_cost(object())
        assert cost.fork_reference_ms == pytest.approx(AT_REFERENCE)
        assert cost.fork_per_deep_copy == pytest.approx(FORK / COPY)
        assert cost.fork_cpu_ms == pytest.approx(FORK * min(pattern))
        T.assert_fork_is_cheap(cost)


def test_a_calibration_taken_apart_from_the_work_would_not_survive_a_flip(thread):
    """What the reading does not do: one calibration, then the work at another speed, reads 1.9 times off."""
    thread.slow = 1.0
    calibration = T.cpu_ms(T.calibration)
    thread.slow = 1.9
    apart = T.cpu_ms(lambda: thread.spend(FORK)) * T.REFERENCE_CALIBRATION_MS / calibration
    assert apart == pytest.approx(1.9 * AT_REFERENCE)


def test_a_long_check_read_in_parts_follows_the_speed_of_each_part(thread):
    meter = T.Meter()
    for slow in (1.0, 1.9, 1.9, 1.0):
        thread.slow = slow
        with meter.part():
            thread.spend(FORK)
    assert meter.cpu_ms == pytest.approx(FORK * (1 + 1.9 + 1.9 + 1))
    assert meter.reference_ms == pytest.approx(4 * AT_REFERENCE)


def test_a_fork_slower_than_a_deep_copy_or_over_15_ms_on_the_reference_machine_is_refused():
    cheap = T.ForkCost(fork_cpu_ms=9.0, deep_copy_cpu_ms=10.0, fork_per_deep_copy=0.9, fork_reference_ms=14.9)
    T.assert_fork_is_cheap(cheap)
    for costly in (cheap._replace(fork_per_deep_copy=1.01), cheap._replace(fork_reference_ms=15.1)):
        with pytest.raises(AssertionError):
            T.assert_fork_is_cheap(costly)


@pytest.mark.parametrize("patch", ["cloudpickle 3.1.3", "Python 3.13"])
def test_every_reading_fails_under_another_cloudpickle_or_python_naming_the_constant(monkeypatch, patch):
    """PLAN §4.14 item 30: the constant holds only for the cloudpickle and Python it was read with."""
    import cloudpickle

    from tests.ai.cats.seeded import game

    small = game(1)
    if patch == "cloudpickle 3.1.3":
        monkeypatch.setattr(cloudpickle, "__version__", "3.1.3")
    else:
        monkeypatch.setattr(sys, "version_info", (3, 13, 0, "final", 0))
    readings = {"fork_cost": lambda: T.fork_cost(small, n=1), "at_reference": lambda: T.at_reference([(1.0, 2.0)]),
                "Meter.part": lambda: T.Meter().part().__enter__()}
    for name, read in readings.items():
        with pytest.raises(AssertionError, match="REFERENCE_CALIBRATION_MS") as refused:
            read()
        assert "3.1.3" in str(refused.value) if patch.startswith("cloudpickle") else "3.13" in str(refused.value)
        assert "python -m tests.time_bounds" in str(refused.value), name


WAIVED_GATE = '''
from tests.time_bounds import DEEP_COPY_CLAUSE_WAIVED


@DEEP_COPY_CLAUSE_WAIVED
def test_the_gate():
    raise {exception}("inside the gate")
'''


@pytest.mark.parametrize("exception, outcome", [("TypeError", "1 failed"), ("AssertionError", "1 xfailed")])
def test_the_waiver_expects_only_the_clauses_assertion_error(tmp_path, exception, outcome):
    """PLAN §4.14 item 30: a gate test under the waiver that raises anything but the clause's ``AssertionError``
    fails, where a strict expected failure with no ``raises`` read any exception as expected."""
    (tmp_path / "test_gate.py").write_text(WAIVED_GATE.format(exception=exception))
    run = subprocess.run([sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "test_gate.py"],
                         cwd=tmp_path, capture_output=True, text=True, env={**os.environ, "PYTHONPATH": str(REPO)})
    assert outcome in run.stdout.splitlines()[-1], run.stdout[-2000:] + run.stderr[-2000:]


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
