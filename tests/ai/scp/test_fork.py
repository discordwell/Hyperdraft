"""The core's fork on SCP (PLAN §1.3): coherent, independent of the original, cut from a live server
session, and cheap enough (at turn 8, no slower than a deep copy of the same game timed beside it, and at
most 15 ms of CPU time on the reference machine, PLAN §5, read through ``tests.time_bounds``)."""
from __future__ import annotations

import asyncio
import random

import cloudpickle
import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import closure_census, fork, state_digest
from src.ai.scp.port import PORT
from src.engine import scp_actions as A
from tests.ai.core.test_fork import reachable
from tests.test_scp_actions import new_game
from tests.time_bounds import assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)


def digest(g) -> str:
    return state_digest(g, PORT.facts(g))


def play_to(g, turn: int, bots) -> None:
    """Random-legal play through the port until ``turn``'s first main decision."""
    while (d := PORT.decision(g)) is not None and not (g.state.turn_number >= turn and d.kind == "main"):
        assert PORT.apply(g, bots[d.seat].decide(g, d, PORT)).ok
    assert PORT.decision(g) is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded game played by random-legal bots, with the fork's round trip, a deep copy of the same
    game and the fork's CPU time, here and on the reference machine, measured at turns 4, 8 and 12."""
    g, _fid, _iid = new_game("SCP_sentry_aggro", "SCP_discordwell_gambit", seed=8, rng_seed=8, rng=False)
    A.start(g)
    bots = {pid: RandomLegal(pid, random.Random(40 + k)) for k, pid in enumerate(g.state.players)}
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(g, turn, bots)
        times[turn] = fork_cost(g)
        if turn == 8:
            at_8 = fork(g)
    return g, times, at_8, bots


def test_closures_point_only_into_the_fork(played):
    _g, _times, at_8, _bots = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0, (to_original, to_copy)
    assert not {id(o) for o in (at_8, at_8.state, *at_8.state.objects.values(), *at_8.state.scp_state.values())} \
        & reachable(copy).keys()


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    g = fork(played[2])
    before = digest(g)
    copy = fork(g)
    assert digest(copy) == before
    bots = {pid: RandomLegal(pid, random.Random(7)) for pid in copy.state.players}
    start = copy.state.turn_number
    while (d := PORT.decision(copy)) is not None and copy.state.turn_number < start + 2:
        assert PORT.apply(copy, bots[d.seat].decide(copy, d, PORT)).ok
    assert digest(copy) != before
    assert digest(g) == before


def test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8(played):
    _g, times, _at_8, _bots = played
    print("\nSCP fork round trip, deep copy, fork CPU here and fork CPU on the reference machine, ms:",
          {t: tuple(round(ms, 2) for ms in cost) for t, cost in times.items()})
    assert sorted(times) == list(TIMED_TURNS)
    assert_fork_is_cheap(times[8])


def test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session():
    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest
    from src.server.routes import match as match_routes
    from src.server.routes.match import create_match
    from src.server.session import GameSession, session_manager

    async def run():
        real_spawn = match_routes._spawn_ultra_subprocess

        async def no_spawn(**_kwargs):
            return True

        match_routes._spawn_ultra_subprocess = no_spawn
        try:
            response = await create_match(
                request=CreateMatchRequest(mode="human_vs_bot", game_mode="scp", ai_difficulty="medium",
                                           player_name="Person"),
                background_tasks=BackgroundTasks())
        finally:
            match_routes._spawn_ultra_subprocess = real_spawn
        session = session_manager.get_session(response.match_id)
        random.seed(5)
        session.game.state.rng_seed = 5
        await session.mode_adapter.setup_game(session)
        session.is_started = True
        game = session.game
        d = PORT.decision(game)
        assert d is not None and d.seat == response.player_id and d.kind == "main"
        pending = session._pending_action_future = asyncio.get_running_loop().create_future()
        processed = session._action_processed_event = asyncio.Event()

        async def on_state_change(player_id, state):
            return None

        session.on_state_change = on_state_change
        assert game.priority_system.get_human_action.__self__ is session  # the server's handlers sit on the game
        with pytest.raises(TypeError, match="pickle"):
            cloudpickle.dumps(game)

        copy = fork(game)

        held = reachable(copy).values()
        assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
        handlers = [copy.priority_system.get_human_action, copy.priority_system.get_ai_action,
                    copy.priority_system.on_action_processed, copy.combat_manager.get_attack_declarations,
                    copy.combat_manager.get_block_declarations, copy.get_mulligan_decision]
        assert handlers == [None] * len(handlers)
        assert PORT.decision(copy) == d and digest(copy) == digest(game)
        assert session.game is game and session._pending_action_future is pending and not pending.done()
        assert session._action_processed_event is processed and not processed.is_set()
        pending.cancel()
        await session_manager.remove_session(session.id)

    asyncio.run(run())
