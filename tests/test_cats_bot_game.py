"""Cats bot games play Cats, at every level.

Regressions:
- cats.play.md break 6: Watch bot vs bot ended with "Game over · Draw · total
  turns: 101" while the board still read "Round 1 of 9". The bot game looped
  the Magic turn manager, which plays no Cats round, to its 100-turn limit.
- A Cats match at Ultra never started: ``CatsAIAdapter("ultra")`` raised
  ``ValueError: Unknown difficulty: ultra`` in ``setup_game``. Ultra now plays
  the Hard logic, and a Cats seat with the Claude Code brain starts no agent.

Every test patches ``_spawn_ultra_subprocess`` with a recorder: a real call
starts ``scripts/launch_ultra_agent.sh``.
"""

from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks

import src.engine.cats_core as C
from src.server.models import AIDifficulty, BotBrain, StartBotGameRequest
from src.server.modes.cats import cats_state
from src.server.routes import match as match_routes
from src.server.routes.bot_game import (
    active_bot_games,
    completed_replays,
    get_bot_game_status,
    run_bot_game,
    start_bot_game,
)
from src.server.session import session_manager
from tests.test_cats_softlock import _play_game, round_outcomes

SEEDS = range(12)
LEVELS = (AIDifficulty.EASY, AIDifficulty.MEDIUM, AIDifficulty.HARD)


@pytest.fixture(autouse=True)
def agent_spawns(monkeypatch):
    """Record every external-agent spawn instead of starting one."""
    calls: list[dict] = []

    async def _record(**kwargs):
        calls.append(kwargs)
        return True

    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _record)
    return calls


async def _watch_bot_game(seed: int, **request_fields) -> dict:
    """Start a Cats bot game and run it to the end the way the background task does."""
    random.seed(seed)
    response = await start_bot_game(
        StartBotGameRequest(mode="cats", delay_ms=0, **request_fields), BackgroundTasks()
    )
    game_id = response.game_id
    session = active_bot_games[game_id]
    try:
        await run_bot_game(session)
        status = await get_bot_game_status(game_id)
        replay = completed_replays.get(game_id)
        return {
            "session": session,
            "state": cats_state(session),
            "status": status,
            "replay": replay,
            "frames": [frame.action for frame in session.replay_frames],
            "rounds": round_outcomes(session),
        }
    finally:
        active_bot_games.pop(game_id, None)
        completed_replays.pop(game_id, None)
        await session_manager.remove_session(game_id)


def _expected_winner(session, state):
    """The seat with the higher final total, Attention breaking a tie; None for a full tie."""
    ranks = [(C.score(state, seat).total, C.score(state, seat).attention) for seat in (0, 1)]
    if ranks[0] == ranks[1]:
        return None
    return session.player_ids[0 if ranks[0] > ranks[1] else 1]


def test_watch_bot_plays_nine_rounds_and_names_the_result():
    async def _run():
        return [
            await _watch_bot_game(
                seed,
                bot1_difficulty=LEVELS[seed % 3],
                bot2_difficulty=LEVELS[(seed // 3) % 3],
            )
            for seed in SEEDS
        ]

    for seed, game in zip(SEEDS, asyncio.run(_run())):
        session, state = game["session"], game["state"]
        where = f"seed {seed}: round {state.round}"
        assert state.phase == C.OVER and session.is_finished, where
        round_ends = [
            a["data"]["round_number"]
            for a in game["frames"]
            if a and a.get("action_type") == "CATS_ROUND_END"
        ]
        assert round_ends == list(range(1, C.ROUNDS + 1)), where
        assert game["frames"][0] is None and len(game["frames"]) == C.ROUNDS + 1, where
        assert "nothing" not in game["rounds"], where
        assert game["replay"] is not None and game["replay"].total_turns == C.ROUNDS, where
        assert game["status"].status == "finished", where
        assert game["status"].turn == C.ROUNDS, where
        assert session.winner_id == _expected_winner(session, state), where
        assert session.game.turn_manager.turn_number == 0, where


@pytest.mark.parametrize("level", ["ultra", "hard"])
def test_human_vs_bot_match_at_ultra_plays_the_hard_logic_to_round_9(level):
    async def _run():
        return [await _play_game(seed, difficulty=level) for seed in range(4)]

    for result in asyncio.run(_run()):
        assert list(result["bot_logic"].values()) == ["hard"], result["bot_logic"]
        assert result["finished"] and result["rounds_played"] == C.ROUNDS, result["waiting"]
        assert "nothing" not in result["rounds"], result["rounds"]


def test_claude_code_brain_on_cats_plays_hard_in_process(agent_spawns):
    game = asyncio.run(_watch_bot_game(3, bot1_brain=BotBrain.CLAUDE_CODE))
    session, state = game["session"], game["state"]
    bot1 = session.player_ids[0]

    assert agent_spawns == []
    assert session._cats_ai_adapters[bot1].difficulty == "hard"
    assert state.phase == C.OVER and state.round == C.ROUNDS + 1
    assert "nothing" not in game["rounds"]
