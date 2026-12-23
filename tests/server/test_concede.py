"""Concede ends the match at once, in every mode.

``POST /api/match/{id}/concede`` finishes the session the way the game's own
end does (``GameSession.finish_match`` releases every wait on a move and
cancels the prompt the game loop waits on), names the other seat the winner
and sends every seat the final state. Each case is a human-against-bot match
made as the client-state recorder makes it, its loop started as the server
starts it, conceded once the server waits on the human.
"""
from __future__ import annotations

import asyncio
import contextlib
import random

import pytest

from src.server.routes.match import concede_match
from src.server.session import session_manager
from tests.server import snapshot_recorder as recorder

# The longest a concede, or the loop's end after it, may take.
PROMPT_S = 1.0


async def _wait_for_human(session, human, loop_task) -> None:
    """Return once the server waits on the human for an action, or the loop has ended.

    A Minecraft opening hand is kept and a choice answered with its first
    options, as the recorder answers them."""
    while True:
        waiting = await recorder._settle(session, human, loop_task)
        if waiting in (None, "action"):
            return
        if waiting == "mulligan":
            await recorder._submit(session.handle_action(recorder._request(
                action_type="MC_MULLIGAN_DECISION", player_id=human, keep=True)), loop_task)
        else:
            choice = session.game.get_pending_choice_for_player(human)
            selected = [o.get("id", o.get("index", o)) if isinstance(o, dict) else o
                        for o in (choice.options or [])[: max(choice.min_choices, 0)]]
            await recorder._submit(session.handle_choice(choice.id, human, selected), loop_task)


@pytest.mark.parametrize("mode", recorder.MODES)
async def test_concede_ends_the_match_at_once(mode):
    random.seed(recorder.SEED)
    session, human, bot = await recorder._new_session(mode, recorder.SEED)
    loop_task = asyncio.ensure_future(recorder._run_session(session))
    try:
        await _wait_for_human(session, human, loop_task)

        sent: list[tuple[str, dict]] = []

        async def on_state_change(pid, state):
            sent.append((pid, state))

        session.on_state_change = on_state_change

        answer = await asyncio.wait_for(concede_match(session.id, human), PROMPT_S)
        done, _ = await asyncio.wait({loop_task}, timeout=PROMPT_S)

        assert answer == {"status": "conceded", "winner": bot}
        assert loop_task in done, f"{mode}: the game loop still runs {PROMPT_S} s after the concede"
        assert loop_task.exception() is None
        assert session.is_finished
        assert session.winner_id == bot
        view = session.get_client_state(human)
        assert view.is_game_over and view.winner == bot
        finals = {pid for pid, state in sent if state["is_game_over"] and state["winner"] == bot}
        assert finals == set(session.player_ids)
        assert await session.handle_action(recorder._request(action_type="PASS", player_id=human)) == (
            False, "Game is already over.")
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(session.id)
