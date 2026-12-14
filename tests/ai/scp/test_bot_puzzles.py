"""The Foundation bot at Hard on every Foundation position of the puzzle file (PUZ-schema, "How a bot
passes a position"): its first action matches one ``expect`` pattern when there is one, and no ``avoid``
pattern. The positions are the puzzle file's, unchanged; the bot is asked through ``PORT``."""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.scp.bot import Bot
from src.ai.scp.port import PORT
from tests.ai.scp.puzzle_setup import build, load_positions, matches
from tests.ai.scp.test_port import normalized

FOUNDATION = [p for p in load_positions() if p["seat"] == "p1"]


def first_action(position: dict, difficulty: str = "hard", bot_seed: int = 0) -> tuple[dict, object]:
    built = build(position)
    game = built.game
    decision = PORT.decision(game)
    assert decision is not None and decision.seat == built.seat and decision.kind == "main"
    bot = Bot(built.seat, difficulty, bot_rng(seed_for(1, position["id"], bot_seed)))
    return normalized(bot.decide(game, decision, PORT)), built


def passes(action: dict, position: dict, built) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(action, pattern, built) for pattern in expect):
        return False
    return not any(matches(action, pattern, built) for pattern in avoid)


def test_there_are_nine_foundation_positions():
    assert len(FOUNDATION) == 9


@pytest.mark.parametrize("position", FOUNDATION, ids=[p["id"] for p in FOUNDATION])
def test_hard_plays_the_foundation_position(position):
    start = time.perf_counter()
    action, built = first_action(position)
    names = {oid: built.game.state.objects[oid].name for oid in built.game.state.objects}
    shown = {**action, "source": names.get(action["source"], action["source"])}
    print(f"\n{position['id']}: {shown['kind']} {shown['source'] or ''} {shown['placement'] or ''} "
          f"in {time.perf_counter() - start:.2f} s")
    assert passes(action, position, built), shown
