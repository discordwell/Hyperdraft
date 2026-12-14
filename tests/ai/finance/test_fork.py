"""The core's fork on Finance (PLAN §1.3): coherent, independent of the original, cut from a live server
session, its round trip recorded at turns 4, 8 and 12, and a fork taken mid-turn plays on through
``finance_actions.apply``.

PLAN §5's bound at turn 8 (``assert_fork_is_cheap``) does not hold for Finance yet, and its test says so as a
strict expected failure. ``Game.create_object`` registers every card's interceptors in every zone, so a fork at
turn 8 pickles 166 interceptors' closures by value, 126 of them from cards in a library or a hand, while a deep
copy shares them: 9.6 ms against 7.7 ms on the Mac FIN-7 was built on, and 18.0 ms of CPU on the Linux suite
box against the 15 ms limit (2026-12-14). Without those 126 the same fork takes 3.3 ms against a 6.4 ms deep
copy on that Mac. The fix is the core's fork
pickler, which PLAN §4.13 leaves out of wave 5 (the coordinator assigns a core unit with each port's fork
costs) or a Finance fork before FIN-9's bot (PLAN §1.3). Either one turns the expected failure into a pass,
which fails the strict mark until it is removed."""
from __future__ import annotations

import asyncio
import contextlib
import random

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import closure_census, fork, state_digest
from src.ai.finance import registry as R
from src.engine import finance_actions as A
from tests.ai.core.test_fork import reachable
from tests.test_scp_actions import FORK_LIMIT_MS, assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)


def digest(g) -> str:
    return state_digest(g, A.state_facts(g))


def new_game(seed: int):
    random_bot = R.BOTS["random"]
    match = R.build_match(seed, "FINA_derivatives", "FINA_dark_arbitrage", random_bot(seed, ""), random_bot(seed + 1, ""))
    return match.game, match.bots


def step(g, bots) -> None:
    d = A.decision(g)
    assert A.apply(g, bots[d.seat].decide(g, d, R.PORT)).ok


def play_to(g, turn: int, bots) -> None:
    """Random-legal play through the rules path until ``turn``'s first main decision."""
    while (d := A.decision(g)) is not None and not (g.state.turn_number >= turn and d.kind == "main"):
        step(g, bots)
    assert A.decision(g) is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded game played by random-legal bots, with the fork's round trip, a deep copy of the same game
    and the fork's CPU time measured at turns 4, 8 and 12."""
    g, bots = new_game(8)
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(g, turn, bots)
        times[turn] = fork_cost(g, n=15)
        if turn == 8:
            at_8 = fork(g)
    return g, times, at_8, bots


def test_closures_point_only_into_the_fork(played):
    _g, _times, at_8, _bots = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0, (to_original, to_copy)
    assert to_copy > 0
    originals = {id(o) for o in (at_8, at_8.state, at_8.turn_manager, at_8.turn_manager.fin_turn_state,
                                 *at_8.state.objects.values())}
    assert not originals & reachable(copy).keys()


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    g = fork(played[2])
    before = digest(g)
    copy = fork(g)
    assert digest(copy) == before
    bots = {pid: RandomLegal(pid, random.Random(7)) for pid in copy.state.players}
    start = copy.state.turn_number
    while A.decision(copy) is not None and copy.state.turn_number < start + 2:
        step(copy, bots)
    assert copy.state.turn_number >= start + 2 or A.decision(copy) is None
    assert digest(copy) != before
    assert digest(g) == before


def test_the_round_trip_is_recorded_at_turns_4_8_12(played):
    _g, times, _at_8, _bots = played
    print("\nFinance fork round trip, deep copy and fork CPU, ms (best of 15):",
          {t: tuple(round(ms, 2) for ms in cost) for t, cost in times.items()},
          f"(PLAN §5's limit: {FORK_LIMIT_MS} ms of CPU at turn 8)")
    assert sorted(times) == list(TIMED_TURNS)
    assert all(cost.fork_cpu_ms > 0 for cost in times.values())


@pytest.mark.xfail(strict=True, reason=(
    "A Finance fork at turn 8 pickles the closures of every card's interceptors, those of cards in a library "
    "or a hand included (Game.create_object registers them in every zone): slower than a deep copy, and over "
    "15 ms of CPU on the Linux suite box. The core's fork pickler is a later core unit's (PLAN §4.13); remove "
    "this mark when the fork holds."))
def test_the_fork_is_cheap_at_turn_8(played):
    """PLAN §5: at turn 8 a fork is no slower than a deep copy of the same game and costs at most 15 ms of CPU."""
    _g, times, _at_8, _bots = played
    assert_fork_is_cheap(times[8])


def test_a_fork_taken_mid_turn_plays_on():
    """At a respond, a block and a choice decision: the fork's decision is the original's, and a random
    legal action applied to the fork is taken and leaves the original as it was."""
    met: set[str] = set()
    for seed in range(40, 80):
        g, bots = new_game(seed)
        while (d := A.decision(g)) is not None and g.state.turn_number <= 40:
            if d.kind in ("respond", "block", "choice") and d.kind not in met:
                before = digest(g)
                copy = fork(g)
                assert A.decision(copy) == d and digest(copy) == before
                enabled = [a for a in A.legal_actions(copy, d.seat) if a.disabled_reason is None]
                assert A.apply(copy, random.Random(seed).choice(enabled)).ok
                assert digest(g) == before
                met.add(d.kind)
            step(g, bots)
        if met == {"respond", "block", "choice"}:
            return
    pytest.fail(f"40 games met only {sorted(met)}")


def test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session():
    import cloudpickle
    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest
    from src.server.routes.match import create_match
    from src.server.session import GameSession, session_manager

    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="finance", ai_difficulty="medium",
                                       player_name="Person"),
            background_tasks=BackgroundTasks())
        session = session_manager.get_session(response.match_id)
        session.spectator_delay_ms = 0
        session.game.state.rng_seed = 5
        human = response.player_id

        async def loop():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(loop())
        try:
            while not (session._pending_action_future is not None and session._pending_player_id == human):
                assert not loop_task.done(), loop_task
                await asyncio.sleep(0.005)
            game = session.game
            pending = session._pending_action_future
            d = A.decision(game)
            assert d == A.FinDecision(human, "main", 1)
            tm = game.turn_manager
            assert tm.human_action_handler is not None  # the server's handlers sit on the turn manager
            with pytest.raises(TypeError, match="pickle"):
                cloudpickle.dumps(game)

            copy = fork(game)

            held = reachable(copy).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            handlers = [copy.turn_manager.human_action_handler, copy.turn_manager.human_choice_handler,
                        copy.turn_manager.action_log_handler]
            assert handlers == [None] * len(handlers)
            assert A.decision(copy) == d and digest(copy) == digest(game)
            assert A.apply(copy, A.FinAction("end", human)).ok
            assert A.decision(copy).kind == "attack"
            assert session.game is game and session._pending_action_future is pending and not pending.done()
            assert A.decision(game) == d
        finally:
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
            await session_manager.remove_session(session.id)

    asyncio.run(run())
