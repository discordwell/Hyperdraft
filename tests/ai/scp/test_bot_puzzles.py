"""SCP's bot at Hard on every position of the puzzle file (PUZ-schema, "How a bot passes a position"): its
first action matches one ``expect`` pattern when there is one, and no ``avoid`` pattern, and the positions of a
``twin`` group get one action. The positions are the puzzle file's, unchanged; the bot is asked through ``PORT``.

The bot's seed is ``seed_for(1, key, 0)``, the key being the position's id, or its twin group's name for a
twin: the twin rule asks whether two true states the seat cannot tell apart get one action, so both are asked
with one seed, as the rest of the bot is one bot.
"""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.scp.bot import Bot
from src.ai.scp.port import PORT
from tests.ai.scp.puzzle_setup import build, load_positions, matches
from tests.ai.scp.test_port import normalized

FOUNDATION = [p for p in load_positions() if p["seat"] == "p1"]
INSURGENCY = [p for p in load_positions() if p["seat"] == "p2"]
TWINS = sorted({p["twin"] for p in load_positions() if p.get("twin")})


def first_action(position: dict, difficulty: str = "hard", bot_seed: int = 0) -> tuple[dict, object]:
    built = build(position)
    game = built.game
    decision = PORT.decision(game)
    assert decision is not None and decision.seat == built.seat and decision.kind == "main"
    key = position.get("twin") or position["id"]
    bot = Bot(built.seat, difficulty, bot_rng(seed_for(1, key, bot_seed)))
    return normalized(bot.decide(game, decision, PORT)), built


def named(action: dict, built) -> dict:
    """The action with its card's name in place of its id, to compare two builds."""
    names = {oid: built.game.state.objects[oid].name for oid in built.game.state.objects}
    return {**action, "source": names.get(action["source"], action["source"])}


def passes(action: dict, position: dict, built) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(action, pattern, built) for pattern in expect):
        return False
    return not any(matches(action, pattern, built) for pattern in avoid)


def test_there_are_nine_foundation_positions():
    assert len(FOUNDATION) == 9


def _check(position):
    start = time.perf_counter()
    action, built = first_action(position)
    shown = named(action, built)
    print(f"\n{position['id']}: {shown['kind']} {shown['source'] or ''} {shown['placement'] or ''} "
          f"in {time.perf_counter() - start:.2f} s")
    assert passes(action, position, built), shown


@pytest.mark.parametrize("position", FOUNDATION, ids=[p["id"] for p in FOUNDATION])
def test_hard_plays_the_foundation_position(position):
    _check(position)


def test_there_are_nine_insurgency_positions():
    assert len(INSURGENCY) == 9


@pytest.mark.parametrize("position", INSURGENCY, ids=[p["id"] for p in INSURGENCY])
def test_hard_plays_the_insurgency_position(position):
    _check(position)


@pytest.mark.parametrize("twin", TWINS)
def test_a_twin_group_gets_one_action(twin):
    group = [p for p in load_positions() if p.get("twin") == twin]
    assert len(group) >= 2
    chosen = [named(*first_action(p)) for p in group]
    assert all(c == chosen[0] for c in chosen), chosen
