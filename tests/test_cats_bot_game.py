"""Cats bot games play Cats: Watch bot vs bot runs nine rounds.

Regression for cats.play.md break 6: the spectate page ended with "Game over ·
Draw · total turns: 101" while the board still read "Round 1 of 9". The bot
game looped the Magic turn manager, which plays no Cats round, to its 100-turn
limit.
"""

from __future__ import annotations

import asyncio
import random

from fastapi import BackgroundTasks

from src.engine.cats import CATS_TOTAL_ROUNDS
from src.server.models import AIDifficulty, StartBotGameRequest
from src.server.routes.bot_game import (
    active_bot_games,
    completed_replays,
    get_bot_game_status,
    run_bot_game,
    start_bot_game,
)
from src.server.session import session_manager

SEEDS = range(12)
LEVELS = (AIDifficulty.EASY, AIDifficulty.MEDIUM, AIDifficulty.HARD)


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
        state = session.game.state
        status = await get_bot_game_status(game_id)
        replay = completed_replays.get(game_id)
        return {
            "session": session,
            "state": state,
            "status": status,
            "replay": replay,
            "frames": [frame.action for frame in session.replay_frames],
            "cards_claimed": sum(
                len(cards) for piles in state.cats_piles.values() for cards in piles.values()
            ),
        }
    finally:
        active_bot_games.pop(game_id, None)
        completed_replays.pop(game_id, None)
        await session_manager.remove_session(game_id)


def _expected_winner(session, state):
    """The seat with the higher final total, Attention breaking a tie; None for a full tie."""
    scores = state.cats_final_scores
    a, b = session.player_ids

    def rank(pid):
        return (scores[pid]["total"], scores[pid]["attention"])

    if rank(a) == rank(b):
        return None
    return max((a, b), key=rank)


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
        where = f"seed {seed}: round {state.cats_round_number}"
        assert state.cats_game_over and session.is_finished, where
        round_ends = [
            a["data"]["round_number"]
            for a in game["frames"]
            if a and a.get("action_type") == "CATS_ROUND_END"
        ]
        assert round_ends == list(range(1, CATS_TOTAL_ROUNDS + 1)), where
        assert game["frames"][0] is None and len(game["frames"]) == CATS_TOTAL_ROUNDS + 1, where
        assert game["cards_claimed"] == 2 * CATS_TOTAL_ROUNDS, where
        assert game["replay"] is not None and game["replay"].total_turns == CATS_TOTAL_ROUNDS, where
        assert game["status"].status == "finished", where
        assert game["status"].turn == CATS_TOTAL_ROUNDS, where
        assert session.winner_id == _expected_winner(session, state), where
        assert session.game.turn_manager.turn_number == 0, where
