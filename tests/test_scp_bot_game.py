"""SCP bot against bot through ``/bot-game`` (SCP-8 step 6): the match plays through the SCP mode's own turns.

``run_bot_game`` hands SCP to ``SCPModeAdapter.run_game_loop``, which asks each seat's own bot each decision of
that seat's (its turn, the rezzes of the layers a run meets, its discards), paced by ``spectator_delay_ms``, and
records a replay frame per turn.
"""
from __future__ import annotations

import asyncio
import random
from collections import Counter

import pytest
from fastapi import BackgroundTasks, HTTPException

from src.engine import scp
from src.engine.scp_turn import SCPTurnManager
from src.server.models import StartBotGameRequest
from src.server.modes import scp as scp_mode
from src.server.routes import bot_game as bot_routes
from src.server.session import session_manager


def _asks(monkeypatch, asked: list):
    """Record each rez and discard a legacy bot is asked: (the bot, what, the seat it answers for)."""
    from src.ai.scp_adapter import SCPAIAdapter

    real_rez, real_discard = SCPAIAdapter.rez_policy, SCPAIAdapter.discard

    def rez_policy(self, game, runner):
        asked.append((id(self), "rez", scp.foundation_id(game.state)))
        return real_rez(self, game, runner)

    def discard(self, game, player_id):
        asked.append((id(self), "discard", player_id))
        return real_discard(self, game, player_id)
    monkeypatch.setattr(SCPAIAdapter, "rez_policy", rez_policy)
    monkeypatch.setattr(SCPAIAdapter, "discard", discard)


async def _start(seed: int, **fields):
    random.seed(seed)
    response = await bot_routes.start_bot_game(StartBotGameRequest(mode="scp", delay_ms=0, **fields), BackgroundTasks())
    return bot_routes.active_bot_games[response.game_id]


def test_a_bot_game_plays_through_the_scp_mode_and_asks_each_seat_its_own_decisions(monkeypatch):
    """Regression (PLAN §4.10 item 16): /bot-game played SCP through the generic ``run_turn``, where the
    Insurgency's legacy bot answered the Foundation's rezzes itself and no seat's own bot was asked."""
    turns = Counter()
    real_run_turn = SCPTurnManager.run_turn

    async def counted(self, *args, **kwargs):
        turns["run_turn"] += 1
        return await real_run_turn(self, *args, **kwargs)
    monkeypatch.setattr(SCPTurnManager, "run_turn", counted)
    asked: list = []
    _asks(monkeypatch, asked)

    async def run():
        kinds = Counter()
        for seed in (12, 21):
            asked.clear()
            session = await _start(seed)
            await bot_routes.run_bot_game(session)
            state = session.game.state
            seat_of = {id(bot): seat for seat, bot in scp_mode.seat_bots(session).items()}
            assert session.is_finished and session.game.is_game_over() and state.turn_number > 2
            for bot, kind, seat in asked:
                assert seat_of[bot] == seat, f"a {kind} of {seat} was asked of {seat_of[bot]}'s bot"
                kinds[kind] += 1
            frames = [f for f in session.replay_frames if (f.action or {}).get("action_type") == "SCP_TURN_COMPLETE"]
            assert len(frames) == state.turn_number, "a replay frame per turn played"
            assert bot_routes.completed_replays[session.id].frames == session.replay_frames
            bot_routes.active_bot_games.pop(session.id, None)
            await session_manager.remove_session(session.id)
        assert turns["run_turn"] == 0, "the generic loop never runs an SCP turn"
        assert kinds["rez"] > 0 and kinds["discard"] > 0, kinds

    asyncio.run(run())


def test_two_picks_of_one_faction_are_refused_and_leave_no_session():
    async def run():
        before = set(session_manager.sessions)
        with pytest.raises(HTTPException) as refused:
            await _start(1, bot1_deck_id="SCP_black_queen_cell", bot2_deck_id="SCP_black_lodge_cell")
        assert (refused.value.status_code, refused.value.detail) == (
            400, "Pick one Foundation deck and one Insurgency deck")
        assert set(session_manager.sessions) == before

    asyncio.run(run())


def test_each_seat_takes_the_pick_of_its_faction_whichever_bot_it_was_asked_for():
    async def run():
        session = await _start(1, bot1_deck_id="SCP_discordwell_gambit", bot2_deck_id="SCP_dr_light")
        first, second = session.player_ids
        assert session.deck_id_by_player == {first: "SCP_dr_light", second: "SCP_discordwell_gambit"}
        await session.start_game()
        assert scp.faction_of(session.game.state, first) == scp.FOUNDATION
        await session_manager.remove_session(session.id)
        bot_routes.active_bot_games.pop(session.id, None)

    asyncio.run(run())


def test_a_watched_bot_game_waits_the_spectator_delay_before_each_bot_action(monkeypatch):
    waits = []
    real_sleep = asyncio.sleep

    async def sleep(delay, *args, **kwargs):
        waits.append(delay)
        return await real_sleep(0)
    monkeypatch.setattr(scp_mode.asyncio, "sleep", sleep)

    async def run():
        session = await _start(12)
        session.spectator_delay_ms = 1500
        await session.start_game()
        scp_mode.MAX_TURNS, cap = 2, scp_mode.MAX_TURNS
        try:
            await session.mode_adapter.run_game_loop(session)
        finally:
            scp_mode.MAX_TURNS = cap
        assert waits and set(waits) == {1.5}
        assert session.is_finished
        bot_routes.active_bot_games.pop(session.id, None)
        await session_manager.remove_session(session.id)

    asyncio.run(run())
