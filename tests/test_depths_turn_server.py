"""Depths turn manager and server mode, through the match route (DEP-3).

Regressions:

- "Surface (End)" answered End to the server's next two prompts, wherever
  they came from, so the human lost a whole turn and a main phase every few
  turns (``depths.play.md`` break 2). End now ends this turn only.
"""

from __future__ import annotations

import asyncio
import contextlib

from src.server.models import CreateMatchRequest, PlayerActionRequest


async def _match(seed: int = 7):
    """A human-vs-bot Depths match made by the match route, not yet started."""
    import random

    from fastapi import BackgroundTasks

    from src.server.routes.match import create_match
    from src.server.session import session_manager

    random.seed(seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="depths", player_name="Human"),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    session.game.state.rng_seed = seed
    return response, session


@contextlib.asynccontextmanager
async def _running(seed: int = 7):
    """Yield ``(session, human, bot, loop_task)`` with the server's game loop running."""
    from src.server.session import session_manager

    response, session = await _match(seed)

    async def run():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(run())
    try:
        yield session, response.player_id, response.opponent_id, loop_task
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(response.match_id)


async def _prompt(session, human, loop_task) -> bool:
    """Wait until the server waits on the human; False if the game loop ended first."""
    while True:
        if loop_task.done():
            loop_task.result()
            return False
        pending = session._pending_action_future
        if pending is not None and not pending.done() and session._pending_player_id == human:
            return True
        await asyncio.sleep(0.002)


def _end(human):
    return PlayerActionRequest(action_type="DEPTHS_END_TURN", player_id=human)


def _run(coro, timeout: float = 120):
    """Run ``coro`` with a cap, so a hang fails instead of stalling."""
    return asyncio.run(asyncio.wait_for(coro, timeout=timeout))


# ---------------------------------------------------------------------------
# End ends this turn only
# ---------------------------------------------------------------------------

async def _prompts_while_ending(count: int) -> list[tuple[int, str]]:
    async with _running() as (session, human, _bot, loop_task):
        tm = session.game.turn_manager
        seen = []
        for _ in range(count):
            assert await _prompt(session, human, loop_task), f"the game ended after {seen}"
            seen.append((tm.turn_number, tm.turn_state.phase.name))
            await session.handle_action(_end(human))
        return seen


def test_end_in_maneuver_ends_only_this_turn():
    seen = _run(_prompts_while_ending(3))

    first = seen[0][0]
    assert seen == [
        (first, "PRECOMBAT_MAIN"),
        (first + 2, "PRECOMBAT_MAIN"),
        (first + 4, "PRECOMBAT_MAIN"),
    ], f"the human was prompted at {seen}"
