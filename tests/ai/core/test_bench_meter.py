"""``bench``'s meter: a bot call's CPU time on the reference machine, and a seat's whole turn (PLAN §1.4, §1.10).

The meter reads each call's CPU time in its thread and converts it through ``src.ai.core.calibration``. Where a
test needs exact numbers, the thread's CPU clock is replaced by one whose rate the test sets, as
``tests/test_time_bounds.py`` does: a call then costs what its bot spends, at any rate.
"""
from __future__ import annotations

import itertools
import time
from collections import defaultdict
from typing import Any

import pytest

from src.ai.core import bench
from src.ai.core.bench import RandomLegal
from src.ai.core.calibration import REFERENCE_CALIBRATION_MS
from src.ai.core.seeds import bot_rng
from tests.ai.core.duel import DuelRegistry
from tests.ai.core.test_bench import PileRegistry

CAL = 2.0  # ms of CPU a calibration spends at full speed, on the replaced clock


def with_bots(registry: type, **bots: bench.Factory) -> type:
    return type(f"{registry.__name__}Planted", (registry,), {"BOTS": {**registry.BOTS, **bots}})


# ---------------------------------------------------------------- the real clock
class Sleeper(RandomLegal):
    def decide(self, game, decision, port):
        time.sleep(0.05)
        return super().decide(game, decision, port)


def test_a_bot_that_sleeps_50_ms_a_call_reads_its_cpu_time_not_the_wall_clock():
    """PLAN §4.14 item 24: the meter read wall time, so a call read whatever the machine gave other work."""
    registry = with_bots(PileRegistry, sleeper=lambda seed, deck: lambda seat: Sleeper(seat, bot_rng(seed)))
    sleeper = bench.run(registry, "sleeper", "random", 2)["timing"]["labels"]["sleeper"]

    assert sleeper["calls"] >= 8 and sleeper["p95_ms"] < 5, sleeper


def work(rounds: int) -> int:
    """A fixed CPU workload, about 3 ms on the reference machine per round."""
    total = 0
    for _ in range(rounds):
        for i in range(60_000):
            total += i * i % 7
    return total


class Worker(RandomLegal):
    def __init__(self, seat: str, rng, rounds: int):
        super().__init__(seat, rng)
        self.rounds = rounds

    def decide(self, game, decision, port):
        work(self.rounds)
        return super().decide(game, decision, port)


def test_a_bot_that_does_its_work_twice_reads_about_twice_the_ms():
    """The two bots play each other, so their calls interleave and meet the same speeds of the thread."""
    registry = with_bots(PileRegistry, once=lambda seed, deck: lambda seat: Worker(seat, bot_rng(seed), 1),
                         twice=lambda seed, deck: lambda seat: Worker(seat, bot_rng(seed), 2))
    labels = bench.run(registry, "twice", "once", 6)["timing"]["labels"]

    ratio = labels["twice"]["p50_ms"] / labels["once"]["p50_ms"]
    assert 1.8 <= ratio <= 2.2, labels


# ---------------------------------------------------------------- a replaced clock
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
    monkeypatch.setattr(time, "thread_time", clock.thread_time)
    monkeypatch.setattr(bench, "calibration", lambda: clock.spend(CAL))
    return clock


class Spender(RandomLegal):
    """Spends 1 ms of the replaced clock per enabled action at each decision, and logs every call. It plays one
    card every third turn and ends every other turn at once, so its hand outgrows five and it discards: a
    turn of two ``main`` calls, turns of one, and ``choice`` calls."""

    bots = itertools.count()

    def __init__(self, seat: str, rng, clock: Thread, log: list[tuple[Any, ...]]):
        super().__init__(seat, rng)
        self.clock, self.log, self.bot = clock, log, next(Spender.bots)
        self.played_in: set[int] = set()

    def decide(self, game, decision, port):
        enabled = [a for a in port.legal(game, decision) if a.disabled_reason is None]
        spent = float(len(enabled))
        self.clock.spend(spent)
        turn = game.state.turn_number
        self.log.append((self.bot, decision.kind, turn, spent))
        if decision.kind != "main":
            return super().decide(game, decision, port)
        plays = [a for a in enabled if a.kind == "play"]
        if turn % 3 == 0 and turn not in self.played_in and plays:
            self.played_in.add(turn)
            return self.rng.choice(plays)
        return next(a for a in enabled if a.kind == "end")


def spending_duel(clock: Thread, log: list[tuple[Any, ...]]) -> type:
    return with_bots(DuelRegistry, spender=lambda seed, deck: lambda seat: Spender(seat, bot_rng(seed), clock, log))


def test_one_run_reads_the_same_at_two_speeds_of_the_thread(thread):
    readings = []
    for slow in (1.0, 1.9):
        thread.slow = slow
        labels = bench.run(spending_duel(thread, []), "spender", "random", 4)["timing"]["labels"]
        readings.append(labels["spender"])

    at_1, at_19 = readings
    assert at_1["calls"] == at_19["calls"] > 0 and at_1["turns"] == at_19["turns"] > 0
    for key in ("p50_ms", "p95_ms", "turn_p50_ms", "turn_p95_ms", "other_p95_ms"):
        assert at_19[key] == pytest.approx(at_1[key]), key


def test_a_whole_turn_is_the_seats_main_calls_of_that_turn_summed(thread):
    log: list[tuple[Any, ...]] = []
    result = bench.run(spending_duel(thread, log), "spender", "random", 6)
    spender = result["timing"]["labels"]["spender"]

    per_ms = REFERENCE_CALIBRATION_MS / CAL
    turns: dict[tuple[int, int], float] = defaultdict(float)
    for bot, kind, turn, spent in log:
        if kind == "main":
            turns[bot, turn] += spent * per_ms
    others = sorted(spent * per_ms for _, kind, _, spent in log if kind != "main")
    whole = sorted(turns.values())
    assert others, "no discard decision in these games: the other kinds go unread"
    assert spender["calls"] == len(log)
    assert spender["turns"] == len(whole) < spender["calls"]
    assert spender["turn_p50_ms"] == pytest.approx(bench.percentile(whole, 50))
    assert spender["turn_p95_ms"] == pytest.approx(bench.percentile(whole, 95))
    assert spender["other_p95_ms"] == pytest.approx(bench.percentile(others, 95))
    assert spender["p95_ms"] == pytest.approx(bench.percentile(sorted(s * per_ms for *_, s in log), 95))


def test_a_driver_that_gives_no_kind_or_turn_gets_calls_only_and_the_bar_prints_turns_when_given(thread):
    meter_sink = bench.Timings()
    meter = bench.Meter(["a", "b"], meter_sink)
    with meter.call(0):
        thread.spend(3.0)
    with meter.call(1, "main", 1):
        thread.spend(1.0)
    assert dict(meter_sink) == {"a": [pytest.approx(3.0 * REFERENCE_CALIBRATION_MS / CAL)],
                                "b": [pytest.approx(REFERENCE_CALIBRATION_MS / CAL)]}
    assert [d[1:5] for d in meter_sink.decisions] == [(1, "b", "main", 1)]

    plain: dict[str, list[float]] = {"a": [], "b": []}
    with bench.Meter(["a", "b"], plain).call(0, "main", 1):
        thread.spend(2.0)
    assert plain == {"a": [pytest.approx(REFERENCE_CALIBRATION_MS)], "b": []}

    result = bench.run(spending_duel(thread, []), "spender", "random", 2)
    assert result["timing"]["reference"] == {
        "constant": "REFERENCE_CALIBRATION_MS", "calibration_ms": REFERENCE_CALIBRATION_MS,
        "read_with": {"cloudpickle": "3.1.2", "python": "3.12"}, "running": {"cloudpickle": "3.1.2", "python": "3.12"},
        "matches": True}
    detail = {v.criterion: v for v in bench.bar(result)}["5 errors"].detail
    assert "spender p50" in detail and "a whole turn p50" in detail


def test_a_run_under_another_cloudpickle_finishes_and_says_its_ms_are_not_the_reference_machines(thread, monkeypatch):
    import cloudpickle

    monkeypatch.setattr(cloudpickle, "__version__", "3.1.3")
    result = bench.run(spending_duel(thread, []), "spender", "random", 1)

    assert result["outcomes"]["error"] == 0
    assert result["timing"]["reference"]["matches"] is False
    assert "not the reference machine" in result["timing"]["reference"]["note"]
    assert "not the reference machine" in {v.criterion: v for v in bench.bar(result)}["5 errors"].detail


def test_the_meter_calibrates_at_its_first_call_and_again_once_its_interval_of_cpu_has_passed(thread, monkeypatch):
    before_call: list[int] = []
    calls = 0
    monkeypatch.setattr(bench, "calibration", lambda: (before_call.append(calls + 1), thread.spend(CAL)))
    meter = bench.Meter(["a"], {"a": []})
    for calls in range(10):
        with meter.call(0):
            thread.spend(bench.RECALIBRATE_MS * 0.4)

    assert before_call == [1, 4, 7, 10]  # 0.4 of the interval a call: the third call after one reaches it


def test_a_call_inside_another_takes_no_calibration_inside_the_outer_reading(thread):
    """Regression (the wave-6 closing; CORE-4's verifier): SCP's legacy turn opens a meter call that reaches the
    port's own call, and once the interval had passed the inner call calibrated inside the outer call's reading."""
    sink = bench.Timings()
    meter = bench.Meter(["outer", "inner"], sink)
    with meter.call(0):  # the first call calibrates, before its reading starts
        thread.spend(bench.RECALIBRATE_MS * 1.2)
        with meter.call(1):  # past the interval, but inside a reading: no calibration here
            thread.spend(1.0)
    factor = REFERENCE_CALIBRATION_MS / CAL

    assert sink["outer"] == [pytest.approx((bench.RECALIBRATE_MS * 1.2 + 1.0) * factor)]
    assert sink["inner"] == [pytest.approx(1.0 * factor)]
    with meter.call(0):  # the next call that no other holds open calibrates again
        pass
    assert thread.now == pytest.approx((2 * CAL + bench.RECALIBRATE_MS * 1.2 + 1.0) / 1000)


def test_a_run_of_short_games_calibrates_once_not_once_a_game(thread, monkeypatch):
    """A calibration costs a hundred random-legal calls; a run's meters share one."""
    calibrations: list[float] = []
    monkeypatch.setattr(bench, "calibration", lambda: (calibrations.append(thread.now), thread.spend(CAL)))
    result = bench.run(PileRegistry, "random", "random", 10)

    assert len(result["games"]) == 20 and len(calibrations) == 1
