"""The core's fork on Depths (PLAN §1.3): coherent, independent of the original at every kind of
decision, cut from a live server session, one game per seed, and cheap enough: at turn 8, at most
15 ms of CPU time on the reference machine (PLAN §5, read through ``tests.time_bounds``). The gate
test, ``assert_fork_is_cheap``, carries PLAN §4.13's waiver of its first clause (no slower than a
deep copy): a deep copy is about a fifth cheaper because it shares the card closures a fork rebuilds,
so every one of them still points into the original (``closure_census``). CORE-4 removes the waiver.

Item 71 (PLAN §4.12): a seeded game played again after other games in the same interpreter, with
the game's id stream reset as the event-log test resets it, plays the same game."""
from __future__ import annotations

import asyncio
import random
import statistics
import time
from copy import deepcopy

import cloudpickle
import pytest

from src.ai.core.fork import closure_census, fork, state_digest
from src.engine import depths_actions as A
from tests.ai.core.test_fork import reachable
from tests.test_depths_actions import PAIRINGS, new_game
from tests.time_bounds import DEEP_COPY_CLAUSE_WAIVED, FORK_LIMIT_MS, assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)


def digest(game) -> str:
    return state_digest(game, A.state_facts(game))


def random_step(game, rng: random.Random) -> A.DepthsDecision:
    """One random enabled action at the pending decision, which ``apply`` must take."""
    d = A.decision(game)
    action = rng.choice([a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None])
    ok, reason, _events = A.apply(game, action)
    assert ok, (d, action, reason)
    return d


def play_to(game, turn: int, rng: random.Random) -> None:
    """Random-legal play through ``apply`` to ``turn``'s first main decision."""
    while (d := A.decision(game)) is not None and not (game.state.turn_number >= turn and d.kind == A.MAIN):
        random_step(game, rng)
    assert A.decision(game) is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded random-legal game, with the fork's round trip, a deep copy of the same game and the
    fork's CPU time, here and on the reference machine, measured at turns 4, 8 and 12, and a fork kept
    at turn 8."""
    game, rng = new_game(8, "SUBS_wolfpack", "SUBS_carrier"), random.Random(40)
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(game, turn, rng)
        times[turn] = fork_cost(game)
        if turn == 8:
            at_8 = fork(game)
    return game, times, at_8


def test_closures_point_only_into_the_fork(played):
    _game, _times, at_8 = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert (to_original, to_copy > 0) == (0, True)
    held = reachable(copy).keys()
    assert not {id(o) for o in (at_8, at_8.state, *at_8.state.objects.values(), at_8.state.depths_turn,
                                at_8.combat_manager)} & held


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    game = fork(played[2])
    before = digest(game)
    copy, rng = fork(game), random.Random(7)
    assert digest(copy) == before
    start = copy.state.turn_number
    while A.decision(copy) is not None and copy.state.turn_number < start + 2:
        random_step(copy, rng)
    assert digest(copy) != before
    assert digest(game) == before


@pytest.mark.parametrize("kind", [A.DETECT, A.INTERCEPT, A.DISCARD])
def test_a_fork_at_a_defence_or_a_discard_plays_on_and_leaves_the_original(kind):
    """The first ``kind`` decision of a seeded random-legal game, forked: the fork plays two more
    turns through ``apply`` and the original's digest does not move."""
    for seed in range(1, 40):
        game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
        while (d := A.decision(game)) is not None and d.kind != kind and game.state.turn_number <= 40:
            random_step(game, rng)
        if d is not None and d.kind == kind:
            break
    else:
        pytest.fail(f"no {kind} decision in 39 seeded games")
    before = digest(game)
    copy = fork(game)
    assert A.decision(copy) == d and A.legal_actions(copy, d.seat) == A.legal_actions(game, d.seat)
    start = copy.state.turn_number
    while A.decision(copy) is not None and copy.state.turn_number < start + 2:
        random_step(copy, rng)
    assert digest(game) == before and A.decision(game) == d


def test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8(played):
    _game, times, at_8 = played
    print("\nDepths fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference machine:",
          {t: tuple(round(x, 2) for x in cost) for t, cost in times.items()})
    assert sorted(times) == list(TIMED_TURNS)
    assert times[8].fork_reference_ms <= FORK_LIMIT_MS, times[8]
    # The deep copy timed beside it is no correct copy: its card closures hold the original's objects.
    to_original, to_copy = closure_census(deepcopy(at_8), at_8)
    assert to_original > 0 and to_copy == 0


@DEEP_COPY_CLAUSE_WAIVED
def test_the_fork_is_cheap_at_turn_8(played):
    """PLAN §5: at turn 8 a fork is no slower than a deep copy of the same game and costs at most 15 ms of CPU on
    the reference machine."""
    _game, times, _at_8 = played
    assert_fork_is_cheap(times[8])


def test_a_fork_of_a_live_session_at_the_persons_maneuver_holds_no_session():
    from src.server.session import GameSession
    from tests.play.walk import waits_on_person
    from tests.test_depths_turn_server import _end, _running

    async def run():
        async with _running() as (session, person, _bot, loop_task):
            while not waits_on_person(session, person):
                assert not loop_task.done(), "the game loop ended before the person's first prompt"
                await asyncio.sleep(0.002)
            game = session.game
            pending = session._pending_action_future
            with pytest.raises(TypeError, match="pickle"):
                cloudpickle.dumps(game)

            copy = fork(game)

            held = reachable(copy).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            assert A.decision(copy) == A.DepthsDecision(person, A.MAIN, A.MANEUVER) == A.decision(game)
            before = digest(game)
            rng = random.Random(3)
            while A.decision(copy) is not None and copy.state.turn_number <= 80:
                random_step(copy, rng)
            assert digest(game) == before
            assert session._pending_action_future is pending and not pending.done()

            turn = game.state.turn_number
            answer = await session.handle_action(_end(person))
            assert answer == (True, "Turn ended")
            while not (waits_on_person(session, person) or session.is_finished):
                assert not loop_task.done() or session.is_finished
                await asyncio.sleep(0.002)
            assert game.state.turn_number > turn

    asyncio.run(asyncio.wait_for(run(), timeout=120))


# ---------------------------------------------------------------------------
# One game per seed, and item 71
# ---------------------------------------------------------------------------

def _random_game_digests(seed: int, deck_a: str, deck_b: str) -> list[str]:
    game, rng = new_game(seed, deck_a, deck_b), random.Random(seed)
    out = []
    while A.decision(game) is not None and game.state.turn_number <= 80:
        out.append(digest(game))
        random_step(game, rng)
    out.append(digest(game))
    return out


def test_the_same_seed_gives_the_same_digests_twice_in_one_process():
    """Two seeds, each played twice in this process with another game between."""
    first = [_random_game_digests(seed, *PAIRINGS[seed]) for seed in (5, 6)]
    again = [_random_game_digests(seed, *PAIRINGS[seed]) for seed in (5, 6)]
    assert first == again


_ITEM_71 = """
import hashlib, json, sys
from tests.server.snapshot_recorder import seed_ids
import tests.test_depths_event_log_unchanged as log
import src.engine.types as types

def record(seed):
    seed_ids(seed)
    import uuid
    types.uuid4 = uuid.uuid4   # the game's own id stream, reset as the recorder resets it
    log.seed_ids = lambda s: None
    return hashlib.sha256(json.dumps(log.record(seed), sort_keys=True).encode()).hexdigest()

seed_ids(20261212)
first = record(20261212)
others = [record(s) for s in (1, 2, 3)]
again = record(20261212)
print(json.dumps([first, again]))
"""


def test_a_seeded_game_after_other_games_in_one_interpreter_plays_the_same():
    """Item 71: the event-log game, then three other seeds, then the event-log game again, in one
    child interpreter, each with the game's id stream reset (``src.engine.types`` rebound): one
    renumbered log."""
    import json
    import os
    import subprocess
    import sys

    from tests.test_depths_event_log_unchanged import _code_root

    out = subprocess.run([sys.executable, "-c", _ITEM_71], capture_output=True, text=True, timeout=600,
                         env=dict(os.environ, PYTHONHASHSEED="0", PYTHONPATH=_code_root()), check=True)
    first, again = json.loads(out.stdout.strip().splitlines()[-1])
    assert first == again


# ---------------------------------------------------------------------------
# What a step costs (PLAN §5; recorded, not gated)
# ---------------------------------------------------------------------------

def test_step_costs_are_recorded():
    """``apply`` per action and ``legal_actions`` per decision over 20 random-legal games, at p50
    and p95, and one whole game's decisions, turns and time. Printed for the report."""
    apply_ms, legal_ms, games = [], [], []
    for seed in range(20):
        game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
        start, decisions = time.perf_counter(), 0
        while (d := A.decision(game)) is not None and game.state.turn_number <= 80:
            t = time.perf_counter()
            legal = A.legal_actions(game, d.seat)
            legal_ms.append((time.perf_counter() - t) * 1000)
            action = rng.choice([a for a in legal if a.disabled_reason is None])
            t = time.perf_counter()
            assert A.apply(game, action)[0]
            apply_ms.append((time.perf_counter() - t) * 1000)
            decisions += 1
        games.append((decisions, game.state.turn_number, (time.perf_counter() - start) * 1000))

    def p(values, q):
        return round(statistics.quantiles(values, n=100)[q - 1], 3)

    print(f"\napply ms p50 {p(apply_ms, 50)} p95 {p(apply_ms, 95)} over {len(apply_ms)} actions; "
          f"legal_actions ms p50 {p(legal_ms, 50)} p95 {p(legal_ms, 95)}; "
          f"game 0: {games[0][0]} decisions, {games[0][1]} turns, {games[0][2]:.0f} ms")
    assert len(games) == 20
