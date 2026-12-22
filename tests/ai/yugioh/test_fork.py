"""The core's fork on Yu-Gi-Oh! (PLAN §1.3): coherent, independent of the original, cut from a live server
session, its round trip recorded at turns 4, 8 and 12, and a fork taken at any decision plays on through
``yugioh_legal_actions.apply``.

At turn 8 the fork is read through ``tests.time_bounds``: the gate test, ``assert_fork_is_cheap``, holds it to no
more than a deep copy of the same game and PLAN §5's 15 ms of CPU on the reference machine. The costs of an
``apply`` and of a legal list, which YGO-10's planner is budgeted on, are recorded beside it."""
from __future__ import annotations

import asyncio
import contextlib
import os
import random
import statistics
import time

import pytest

from src.ai.core.fork import closure_census, fork, state_digest
from src.engine import yugioh_legal_actions as L
from tests.ai.core.test_fork import reachable
from tests.ai.yugioh.deal import deal, pairing, random_legal
from tests.time_bounds import FORK_LIMIT_MS, Meter, assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)
SEED = 8


def digest(g) -> str:
    return state_digest(g, L.state_facts(g))


def new_game(seed: int, decks: tuple[str, str] = ("goat_control", "dragon_beatdown")):
    """A dealt game at its first decision."""
    g = deal(seed, *decks)
    L.start(g)
    return g


def play_to(g, turn: int, rng: random.Random) -> None:
    """Random-legal play through the rules path until ``turn``'s first main decision."""
    random_legal(g, rng, until=lambda game, d: game.state.turn_number >= turn and d.kind == "main")
    assert L.decision(g) is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded game played by random-legal choices, with the fork's round trip, a deep copy of the same game and
    the fork's CPU time measured at turns 4, 8 and 12."""
    g, rng = new_game(SEED), random.Random(SEED)
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(g, turn, rng)
        times[turn] = fork_cost(g, n=15)
        if turn == 8:
            at_8 = fork(g)
    return g, times, at_8


def test_closures_point_only_into_the_fork(played):
    _g, _times, at_8 = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0, (to_original, to_copy)
    assert to_copy > 0
    originals = {id(o) for o in (at_8, at_8.state, at_8.turn_manager, at_8.turn_manager.ygo_turn_state,
                                 *at_8.state.objects.values())}
    assert not originals & reachable(copy).keys()


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    g = fork(played[2])
    before = digest(g)
    copy = fork(g)
    assert digest(copy) == before
    start = copy.state.turn_number
    random_legal(copy, random.Random(7), until=lambda game, d: game.state.turn_number >= start + 2)
    assert copy.state.turn_number >= start + 2 or L.decision(copy) is None
    assert digest(copy) != before
    assert digest(g) == before


def test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8(played):
    _g, times, _at_8 = played
    print("\nYu-Gi-Oh! fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference machine:",
          {t: tuple(round(x, 2) for x in cost) for t, cost in times.items()})
    assert sorted(times) == list(TIMED_TURNS)
    assert times[8].fork_reference_ms <= FORK_LIMIT_MS, times[8]


def test_the_fork_is_cheap_at_turn_8(played):
    """PLAN §5: at turn 8 a fork is no slower than a deep copy of the same game and costs at most 15 ms of CPU on
    the reference machine."""
    _g, times, _at_8 = played
    assert_fork_is_cheap(times[8])


def test_a_fork_taken_at_a_battle_and_at_a_discard_decision_plays_on():
    """The fork's decision is the original's, a random legal move applied to the fork is taken and plays on to
    the game's end, and the original stays as it was."""
    met: set[str] = set()
    for seed in range(40, 80):
        g, rng = new_game(seed, pairing(seed)), random.Random(seed)
        while (d := L.decision(g)) is not None:
            if d.kind in ("battle", "discard") and d.kind not in met:
                before = digest(g)
                copy = fork(g)
                assert L.decision(copy) == d and digest(copy) == before
                ok, reason, _events = L.apply(copy, random.Random(seed).choice(L.legal_actions(copy, d.seat)))
                assert ok, reason
                random_legal(copy, random.Random(seed + 1))
                assert L.decision(copy) is None
                assert digest(g) == before
                met.add(d.kind)
            assert L.apply(g, rng.choice(L.legal_actions(g, d.seat)))[0]
        if met == {"battle", "discard"}:
            return
    pytest.fail(f"40 games met only {sorted(met)}")


def test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session():
    """A server session's game, forked while its loop waits on the person: the fork holds no session, future or
    event and no handler, owes the person's main decision, and plays to its end through ``apply`` while the live
    game and its pending move stay as they were."""
    from src.server.session import GameSession, session_manager
    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    async def run():
        session, human, _bot = await new_match("yugioh")

        async def loop():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(loop())
        try:
            await wait_for_human_turn(session, human, loop_task)
            game = session.game
            pending = session._pending_action_future
            d = L.decision(game)
            assert d == L.YgoDecision(human, "main", "main1")
            tm = game.turn_manager
            assert tm.human_action_handler is not None  # the server's handlers sit on the turn manager
            before = digest(game)

            copy = fork(game)

            held = reachable(copy).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            handlers = [copy.turn_manager.human_action_handler, copy.turn_manager.human_choice_handler,
                        copy.turn_manager.action_log_callback]
            assert handlers == [None] * len(handlers)
            assert L.decision(copy) == d and digest(copy) == before
            random_legal(copy, random.Random(3))
            assert L.decision(copy) is None and copy.is_game_over()
            assert session.game is game and session._pending_action_future is pending and not pending.done()
            assert L.decision(game) == d and digest(game) == before
        finally:
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
            await session_manager.remove_session(session.id)

    asyncio.run(run())


def _percentiles(values: list[float]) -> tuple[float, float]:
    ordered = sorted(values)
    return statistics.median(ordered), ordered[min(len(ordered) - 1, round(0.95 * (len(ordered) - 1)))]


def test_the_costs_of_apply_and_of_a_legal_list_are_recorded():
    """YGO-10 budgets its planner on these: an ``apply`` per move and a ``legal_actions`` per decision at p50 and
    p95 over 20 random-legal games, CPU on the reference machine with the wall time here beside it; one whole
    game's decisions, turns and time. Each game is one ``Meter`` part (a calibration right before it), and each
    call's CPU time is converted by that game's reading."""
    applies, lists, wall_applies, wall_lists, games = [], [], [], [], []
    for seed in range(100, 120):
        g, rng = new_game(seed, pairing(seed)), random.Random(seed)
        meter, calls, started = Meter(), [], time.perf_counter()
        with meter.part():
            while (d := L.decision(g)) is not None:
                cpu, wall = time.thread_time(), time.perf_counter()
                actions = L.legal_actions(g, d.seat)
                listed = (time.thread_time() - cpu, time.perf_counter() - wall)
                action = rng.choice(actions)
                cpu, wall = time.thread_time(), time.perf_counter()
                ok, reason, _events = L.apply(g, action)
                calls.append((listed, (time.thread_time() - cpu, time.perf_counter() - wall)))
                assert ok, reason
        wall_ms = (time.perf_counter() - started) * 1000
        to_reference = meter.reference_ms / meter.cpu_ms
        for (list_cpu, list_wall), (apply_cpu, apply_wall) in calls:
            lists.append(list_cpu * 1000 * to_reference)
            wall_lists.append(list_wall * 1000)
            applies.append(apply_cpu * 1000 * to_reference)
            wall_applies.append(apply_wall * 1000)
        games.append((len(calls), g.state.turn_number, meter.reference_ms, wall_ms))
    line = {
        "apply_ms_p50_p95": [round(x, 3) for x in _percentiles(applies)],
        "apply_wall_ms_p50_p95": [round(x, 3) for x in _percentiles(wall_applies)],
        "legal_ms_p50_p95": [round(x, 3) for x in _percentiles(lists)],
        "legal_wall_ms_p50_p95": [round(x, 3) for x in _percentiles(wall_lists)],
        "game_p50": dict(zip(("decisions", "turns", "reference_ms", "wall_ms"),
                             (round(statistics.median(x[i] for x in games), 1) for i in range(4)))),
        "load": [round(x, 1) for x in os.getloadavg()],
    }
    print("\nYu-Gi-Oh! rules-path costs (reference CPU ms; wall ms here):", line)
    assert len(applies) == len(lists) == sum(x[0] for x in games) and len(games) == 20
