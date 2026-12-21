"""Depths' bot on every position of the puzzle file (PUZ-schema, "How a bot passes a position"): its first
action, normalized, matches one ``expect`` pattern when there is one and no ``avoid`` pattern, and the
positions of a ``twin`` group get one action. The positions are the puzzle file's, unchanged; the bot is asked
through ``PORT`` at the decision the loader poses.

Hard is asked over bot seeds 0 to 4 (``seed_for(1, key, k)``, the key being the position's id, or its twin
group's name for a twin, so both twins are asked with one seed), Regular with seed 0. Criterion 4 of the bar
(PLAN §1.10) asks both ``blunder`` positions and at least 12 of the 13 ``play_well`` ones at Hard.
"""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT
from tests.ai.depths.puzzle_setup import build, load_positions, matches, normalised

POSITIONS = load_positions()
IDS = [p["id"] for p in POSITIONS]
TWINS = sorted({p["twin"] for p in POSITIONS if p.get("twin")})
SEEDS = range(5)


def first_action(position: dict, difficulty: str = "hard", bot_seed: int = 0):
    built = build(position)
    game = built.game
    decision = PORT.decision(game)
    assert decision is not None and decision.seat == built.seat
    key = position.get("twin") or position["id"]
    bot = Bot(built.seat, difficulty, bot_rng(seed_for(1, key, bot_seed)))
    chosen = bot.decide(game, decision, PORT)
    return normalised(chosen, game), built, chosen


def named(action: dict, built) -> dict:
    """The action with card names in place of ids, to show it and to compare two builds."""
    names = {oid: built.game.state.objects[oid].name for oid in built.game.state.objects}
    return {key: (names.get(value, value) if isinstance(value, str) else
                  tuple(names.get(v, v) for v in value) if isinstance(value, tuple) else
                  sorted(names.get(v, v) for v in value) if isinstance(value, frozenset) else
                  {names.get(k, k): names.get(v, v) if isinstance(v, str) else v for k, v in value.items()}
                  if isinstance(value, dict) else value)
            for key, value in action.items()}


def passes(action: dict, position: dict, built) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(action, pattern, built) for pattern in expect):
        return False
    return not any(matches(action, pattern, built) for pattern in avoid)


def _check(position: dict, difficulty: str, bot_seed: int) -> None:
    start = time.perf_counter()
    action, built, chosen = first_action(position, difficulty, bot_seed)
    print(f"\n{position['id']} [{difficulty} seed {bot_seed}]: {chosen.label} "
          f"in {time.perf_counter() - start:.2f} s")
    assert passes(action, position, built), named(action, built)


@pytest.mark.parametrize("bot_seed", SEEDS)
@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_hard_plays_the_position(position, bot_seed):
    _check(position, "hard", bot_seed)


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_regular_plays_the_position(position):
    _check(position, "regular", 0)


@pytest.mark.parametrize("twin", TWINS)
def test_a_twin_group_gets_one_action(twin):
    group = [p for p in POSITIONS if p.get("twin") == twin]
    assert len(group) >= 2
    chosen = [named(*first_action(p)[:2]) for p in group]
    assert all(c == chosen[0] for c in chosen), chosen
