"""A move's answer is the engine's, and its log line is written only when the
engine takes it.

The server used to answer "Action accepted" to every move it handed on,
whatever the engine then did, and to write the move's log line before the
engine decided. A turn manager that reports defines ``human_action_result``
and stores ``(ok, reason)`` after it applies each move. These tests give a
real Pokemon session such a turn manager (its turn replaced by one that only
asks for moves and stores a set answer) and submit an attack.

Pokemon writes its lines from the engine's events (PKM-6), and the stub
applies no move, so an attack sent the person's way writes no line in any
case. The rule for a mode that passes its lines with the move (Minecraft,
Yu-Gi-Oh!, a Finance ability) is held by handing ``submit_human_action`` a
line on the same stub.
"""

from __future__ import annotations

import asyncio

import pytest
from fastapi import BackgroundTasks

from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes.base import log_entry
from src.server.routes.match import create_match, submit_action
from src.server.session import session_manager

ABSENT = object()


async def _reporting_session(stored):
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="pokemon", player_name="Human"),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    human = response.player_id
    # The human chooses their opening Active and Bench inside start_game:
    # each choice is answered with its first options.
    starting = asyncio.ensure_future(session.start_game())
    while not starting.done():
        waiting, choice = session._pending_choice_future, session.game.get_pending_choice_for_player(human)
        if waiting is not None and not waiting.done() and choice:
            first = [o.get("id") if isinstance(o, dict) else o for o in choice.options[:choice.min_choices]]
            await session.handle_choice(choice.id, human, first)
        await asyncio.sleep(0.005)
    starting.result()

    tm = session.game.turn_manager
    tm.pkm_turn_state.active_player_id = human
    if stored is not ABSENT:
        tm.human_action_result = None
    else:
        # The Pokemon turn manager reports; this case models one that does not.
        del tm.human_action_result

    async def run_turn():
        # Ask for a move, "apply" it by storing the set answer, ask again.
        while True:
            await tm.human_action_handler(human, tm.state)
            if stored is not ABSENT and stored is not None:
                tm.human_action_result = stored

    tm.run_turn = run_turn
    loop_task = asyncio.ensure_future(session.run_until_human_input())
    while session._pending_action_future is None or session._pending_action_future.done():
        await asyncio.sleep(0.005)
    return session, human, loop_task


def _attack(human):
    return PlayerActionRequest(action_type="PKM_ATTACK", player_id=human, targets=[["0"]])


def _attack_lines(session):
    return [entry for entry in session._game_log if entry.event_type == "attack"]


CASES = [
    ((False, "Needs 2 Energy"), (False, "Needs 2 Energy"), False),
    ((True, ""), (True, ""), True),
    (None, (False, "The game did not take the move"), False),
    (ABSENT, (True, "Action accepted"), True),
]
CASE_IDS = ["refused", "taken", "defined-but-empty", "not-reporting"]


@pytest.mark.parametrize("stored,answer,logged", CASES, ids=CASE_IDS)
def test_the_answer_is_the_engines(stored, answer, logged):
    async def run():
        session, human, loop_task = await _reporting_session(stored)
        try:
            assert await session.handle_action(_attack(human)) == answer
            assert _attack_lines(session) == []
        finally:
            loop_task.cancel()

    asyncio.run(run())


@pytest.mark.parametrize("stored,answer,logged", CASES, ids=CASE_IDS)
def test_a_line_passed_with_the_move_is_written_only_when_the_engine_takes_it(stored, answer, logged):
    async def run():
        session, human, loop_task = await _reporting_session(stored)
        try:
            line = log_entry(session, "Human attacked.", "attack", human)
            sent = await session.mode_adapter.submit_human_action(
                session, _attack(human), {"action_type": "PKM_ATTACK", "attack_index": 0}, [line])
            assert sent == answer
            assert bool(_attack_lines(session)) == logged
        finally:
            loop_task.cancel()

    asyncio.run(run())


def test_the_route_reports_a_refusal():
    async def run():
        session, human, loop_task = await _reporting_session((False, "Needs 2 Energy"))
        try:
            response = await submit_action(session.id, _attack(human))
            assert response.success is False
            assert response.message == "Needs 2 Energy"
            assert _attack_lines(session) == []
        finally:
            loop_task.cancel()

    asyncio.run(run())
