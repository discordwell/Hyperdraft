"""Hearthstone's bot on every position of the puzzle file (PUZ-schema, "How a bot passes a position"): its first
action matches one ``expect`` pattern when there is one, and no ``avoid`` pattern, and the positions of a
``twin`` group get one action. The positions are the puzzle file's, unchanged; the bot is asked through ``PORT``.

The bot's seed is ``seed_for(1, key, s)``, the key being the position's id, or its twin group's name for a twin
(the twin rule asks whether two true states the seat cannot tell apart get one action, so both are asked with
one seed). Hard is asked at bot seed 0 and at seeds 1 to 4, Regular at seed 0. PLAN §1.10 criterion 4 asks every
blunder position and at least 90% of the play-well ones at Hard; this file asks every position at Hard, at
each seed, and at Regular, and prints each answer and its time with ``-rA``/``-s``.
"""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import PORT
from tests.ai.hearthstone.puzzle_setup import _ref, build, load_positions, matches

POSITIONS = load_positions()
TWINS = sorted({p["twin"] for p in POSITIONS if p.get("twin")})


def normalized(built, action) -> dict:
    """PUZ-schema's normalized action of a port ``Action``, each hero written as its seat (``@p1``, ``@p2``)."""
    return {"kind": action.kind, "source": None if action.kind == "hero_power" else _ref(built, action.source),
            "targets": tuple(_ref(built, t) for t in action.targets), "modes": tuple(action.modes),
            "placement": None if action.placement is None else int(action.placement), "x": None,
            "attackers": frozenset(), "blocks": {}}


def first_action(position: dict, difficulty: str = "hard", bot_seed: int = 0):
    built = build(position)
    decision = PORT.decision(built.game)
    assert decision is not None and decision.seat == built.seat and decision.kind == "main"
    key = position.get("twin") or position["id"]
    bot = Bot(built.seat, difficulty, bot_rng(seed_for(1, key, bot_seed)))
    return normalized(built, bot.decide(built.game, decision, PORT)), built


def named(action: dict, built) -> dict:
    """The action with card names in place of ids, to compare two builds."""
    state = built.game.state
    name = lambda oid: state.objects[oid].name if oid in state.objects else oid  # noqa: E731
    return {**action, "source": name(action["source"]), "targets": tuple(name(t) for t in action["targets"])}


def passes(action: dict, position: dict, built) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(action, pattern, built) for pattern in expect):
        return False
    return not any(matches(action, pattern, built) for pattern in avoid)


def _check(position, difficulty="hard", bot_seed=0):
    start = time.process_time()
    action, built = first_action(position, difficulty, bot_seed)
    shown = named(action, built)
    print(f"\n{position['id']} ({difficulty}, seed {bot_seed}): {shown['kind']} {shown['source'] or ''} "
          f"{list(shown['targets'])} {shown['placement'] if shown['placement'] is not None else ''} "
          f"in {time.process_time() - start:.2f} s of CPU")
    assert passes(action, position, built), shown


@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_hard_plays_the_position(position):
    _check(position)


@pytest.mark.parametrize("bot_seed", [1, 2, 3, 4])
@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_hard_plays_the_position_at_other_seeds(position, bot_seed):
    _check(position, "hard", bot_seed)


@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_regular_plays_the_position(position):
    _check(position, "regular")


@pytest.mark.parametrize("twin", TWINS)
def test_a_twin_group_gets_one_action(twin):
    group = [p for p in POSITIONS if p.get("twin") == twin]
    assert len(group) >= 2
    chosen = [named(*first_action(p)) for p in group]
    assert all(c == chosen[0] for c in chosen), chosen
