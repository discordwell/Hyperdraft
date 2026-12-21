"""The core's fork on Minecraft (PLAN §1.3): coherent, independent of the original at a main and a block
decision, cut from a live server session, one game per seed, and cheap enough: at turn 8, at most 15 ms
of CPU on the reference machine (PLAN §5, read through ``tests.time_bounds``), and no slower than a deep
copy of the same game (``assert_fork_is_cheap``). What ``apply`` and ``legal_actions`` cost per step is
recorded for MC-11, which budgets its planner on it."""
from __future__ import annotations

import asyncio
import os
import random
import statistics
import time
from copy import deepcopy

import cloudpickle
import pytest

from src.ai.core.calibration import REFERENCE_CALIBRATION_MS, assert_versions, calibration, cpu_ms
from src.ai.core.fork import closure_census, fork, state_digest
from src.ai.minecraft import registry as R
from src.ai.core import bench
from src.engine import minecraft_legal_actions as A
from tests.ai.core.test_fork import reachable
from tests.test_minecraft_legal_actions import DECKS, deal
from tests.time_bounds import FORK_LIMIT_MS, assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)


def digest(game) -> str:
    return state_digest(game, A.state_facts(game))


def random_step(game, rng: random.Random) -> A.MCDecision:
    """One random enabled action at the pending decision, which ``apply`` must take."""
    d = A.decision(game)
    action = rng.choice([a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None])
    result = A.apply(game, action)
    assert result.ok, (d, action.id, result.reason)
    return d


def play_to(game, turn: int, rng: random.Random) -> None:
    """Random-legal play through ``apply`` to ``turn``'s first decision."""
    while (d := A.decision(game)) is not None and game.state.turn_number < turn:
        random_step(game, rng)
    assert d is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded random-legal game, with the fork's and a deep copy's cost at turns 4, 8 and 12, and a
    fork kept at turn 8."""
    game, rng = deal(8, "builder", "raider"), random.Random(40)
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(game, turn, rng)
        times[turn] = (fork_cost(game), len(game.state.objects), len(game.state.interceptors))
        if turn == 8:
            at_8 = fork(game)
    return game, times, at_8


def test_closures_point_only_into_the_fork(played):
    _game, _times, at_8 = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert (to_original, to_copy > 0) == (0, True)
    held = reachable(copy).keys()
    assert not {id(o) for o in (at_8, at_8.state, *at_8.state.objects.values(), at_8.turn_manager)} & held


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    game = fork(played[2])
    before = digest(game)
    copy, rng = fork(game), random.Random(7)
    assert digest(copy) == before
    start = copy.state.turn_number
    while A.decision(copy) is not None and copy.state.turn_number < start + 2:
        random_step(copy, rng)
    assert copy.state.turn_number == start + 2
    assert digest(copy) != before
    assert digest(game) == before


def test_a_fork_at_a_block_decision_plays_on_and_leaves_the_original():
    """The first ``block`` decision of a seeded random-legal game, forked: the fork answers it and plays
    two more turns through ``apply``, and the original's digest does not move."""
    for seed in range(1, 40):
        game, rng = deal(seed, DECKS[seed % len(DECKS)], DECKS[(seed + 3) % len(DECKS)]), random.Random(seed)
        while (d := A.decision(game)) is not None and d.kind != "block" and game.state.turn_number <= 40:
            random_step(game, rng)
        if d is not None and d.kind == "block":
            break
    else:
        pytest.fail("no block decision in 39 seeded games")
    before = digest(game)
    copy = fork(game)
    assert A.decision(copy) == d and A.legal_actions(copy, d.seat) == A.legal_actions(game, d.seat)
    start = copy.state.turn_number
    while A.decision(copy) is not None and copy.state.turn_number < start + 2:
        random_step(copy, rng)
    assert digest(game) == before and A.decision(game) == d


def test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8(played):
    _game, times, at_8 = played
    print(f"\nMinecraft fork, load {os.getloadavg()[0]:.1f}: turn: (fork CPU ms, deep copy CPU ms, fork per deep "
          "copy, fork ms on the reference machine), objects, interceptors:",
          {t: (tuple(round(x, 2) for x in cost), objects, interceptors)
           for t, (cost, objects, interceptors) in times.items()})
    assert sorted(times) == list(TIMED_TURNS)
    assert times[8][0].fork_reference_ms <= FORK_LIMIT_MS, times[8]
    # The deep copy timed beside it is no correct copy: its card closures hold the original's objects.
    to_original, to_copy = closure_census(deepcopy(at_8), at_8)
    assert to_original > 0 and to_copy == 0


def test_the_fork_is_cheap_at_turn_8(played):
    """PLAN §5: at turn 8 a fork is no slower than a deep copy of the same game and costs at most 15 ms of
    CPU on the reference machine."""
    _game, times, _at_8 = played
    assert_fork_is_cheap(times[8][0])


def test_a_fork_of_a_live_session_at_the_persons_turn_holds_no_session():
    from src.server.session import GameSession
    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    async def run():
        session, person, _bot = await new_match("minecraft")

        async def push(_pid, _dump):
            return None

        session.on_state_change = push

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, person, loop_task)
            game = session.game
            pending = session._pending_action_future
            with pytest.raises(TypeError, match="pickle"):
                cloudpickle.dumps(game)

            copy = fork(game)

            held = reachable(copy).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            assert A.decision(copy) == A.decision(game) == A.MCDecision(person, "main", game.state.turn_number)
            before = digest(game)
            rng, start = random.Random(3), copy.state.turn_number
            while A.decision(copy) is not None and copy.state.turn_number < start + 4:
                random_step(copy, rng)
            assert copy.state.turn_number == start + 4
            assert digest(game) == before
            assert session._pending_action_future is pending and not pending.done()
        finally:
            loop_task.cancel()

    asyncio.run(asyncio.wait_for(run(), timeout=120))


# ---------------------------------------------------------------------------
# One game per seed
# ---------------------------------------------------------------------------

def _turn_digests(seed: int, deck_a: str, deck_b: str) -> list[str]:
    """The digest at each turn's first decision of a seeded random-legal game, and at its end."""
    game, rng = deal(seed, deck_a, deck_b), random.Random(seed)
    out, turn = [], None
    while (d := A.decision(game)) is not None and game.state.turn_number <= 40:
        if d.turn != turn:
            out.append(digest(game))
            turn = d.turn
        random_step(game, rng)
    out.append(digest(game))
    return out


def test_the_same_seed_gives_the_same_digests_twice_in_one_process():
    """A seed played twice gives one list of per-turn digests; so does a seed played again after other
    games in this interpreter, random-legal and legacy (a card definition one game changed would show)."""
    first = _turn_digests(5, "compleated_dominion", "box_of_horrors")
    assert first == _turn_digests(5, "compleated_dominion", "box_of_horrors")
    for seed in (6, 7, 8):
        _turn_digests(seed, DECKS[seed], DECKS[seed + 1])
    bench.run(R, "legacy", "legacy", 6)
    assert _turn_digests(5, "compleated_dominion", "box_of_horrors") == first


# ---------------------------------------------------------------------------
# What a step costs (PLAN §5; recorded, not gated)
# ---------------------------------------------------------------------------

def test_step_costs_are_recorded():
    """``apply`` per action and ``legal_actions`` per decision over 20 random-legal games, at p50 and p95
    on the reference machine (each call's CPU time, converted with a calibration taken at its game's
    start), and one whole game's decisions, turns and time. Printed for the report."""
    assert_versions()
    apply_ms, legal_ms, games = [], [], []
    for seed in range(20):
        game, rng = deal(seed, DECKS[seed % len(DECKS)], DECKS[(seed + 7) % len(DECKS)]), random.Random(seed)
        factor = REFERENCE_CALIBRATION_MS / statistics.median(cpu_ms(calibration) for _ in range(5))
        start, decisions = time.thread_time(), 0
        while (d := A.decision(game)) is not None and game.state.turn_number <= R.CAPS.turns:
            t = time.thread_time()
            legal = A.legal_actions(game, d.seat)
            legal_ms.append((time.thread_time() - t) * 1000 * factor)
            action = rng.choice([a for a in legal if a.disabled_reason is None])
            t = time.thread_time()
            assert A.apply(game, action).ok
            apply_ms.append((time.thread_time() - t) * 1000 * factor)
            decisions += 1
        games.append((decisions, game.state.turn_number, (time.thread_time() - start) * 1000 * factor))

    def p(values, q):
        return round(statistics.quantiles(values, n=100)[q - 1], 3)

    print(f"\nreference ms, load {os.getloadavg()[0]:.1f}: apply p50 {p(apply_ms, 50)} p95 {p(apply_ms, 95)} over "
          f"{len(apply_ms)} actions; legal_actions p50 {p(legal_ms, 50)} p95 {p(legal_ms, 95)}; game 0: "
          f"{games[0][0]} decisions, {games[0][1]} turns, {games[0][2]:.0f} ms; the 20 games: "
          f"{sum(g[0] for g in games)} decisions, {sum(g[2] for g in games):.0f} ms")
    assert len(games) == 20
