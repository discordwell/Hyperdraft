"""A match of the old sessions, for the tests in `tests/` that still play one. It goes when they are gone."""
from __future__ import annotations

import asyncio
import random
import time

from fastapi import BackgroundTasks

from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261213

# The answer a mode gives when the human is asked while the bot is active.
_OFF_TURN_ANSWER = {"minecraft": "MC_DECLARE_BLOCKERS", "finance": "FIN_DECLARE_BLOCKERS"}


async def new_match(game_mode: str, **fields):
    """A human-vs-bot session made by the match route, with seeded decks."""
    random.seed(SEED)
    original = session_manager.create_session

    async def seeded(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = SEED
        return made

    session_manager.create_session = seeded  # type: ignore[method-assign]
    try:
        response = await create_match(
            request=CreateMatchRequest(
                mode="human_vs_bot", game_mode=game_mode, player_name="Human",
                ai_difficulty=fields.pop("ai_difficulty", "medium"), **fields,
            ),
            background_tasks=BackgroundTasks(),
        )
    finally:
        session_manager.create_session = original  # type: ignore[method-assign]
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    return session, response.player_id, response.opponent_id


async def wait_for_human_turn(session, human, loop_task, timeout: float = 120.0) -> None:
    """Wait until the engine asks the human for a move on the human's turn.

    A choice the engine puts to the human meanwhile (a Pokémon opening or
    promotion) is answered with its first options, as the recorder does.
    """
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while True:
        if loop_task.done():
            loop_task.result()
            raise AssertionError("the game loop ended before the human was asked")
        mulligan = session._pending_mulligan_futures.get(human)
        if mulligan is not None and not mulligan.done():
            await session.handle_action(
                PlayerActionRequest(action_type="MC_MULLIGAN_DECISION", player_id=human, keep=True))
        waiting, choice = session._pending_choice_future, session.game.get_pending_choice_for_player(human)
        if waiting is not None and not waiting.done() and session._pending_choice_player_id == human and choice:
            first = [o.get("id") if isinstance(o, dict) else o for o in choice.options[:choice.min_choices]]
            await session.handle_choice(choice.id, human, first)
        future = session._pending_action_future
        if future is not None and not future.done() and session._pending_player_id == human:
            if session.game.get_active_player() == human:
                return
            answer = _OFF_TURN_ANSWER[session.game.state.game_mode]
            await session.handle_action(PlayerActionRequest(action_type=answer, player_id=human))
        if loop.time() > deadline:
            raise AssertionError("the human was never asked for a move")
        await asyncio.sleep(0.005)


def put_on_battlefield(session, owner, card_def):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj
