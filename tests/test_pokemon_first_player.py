"""The coin decides who plays the first turn of a served Pokémon match.

``PokemonTurnManager.setup_game`` flips the coin and orders the turns, but ``Game.start_game`` then set the
order again from the seats (the Pokémon engine adapter had ``delegates_start_to_session`` and not
``skips_turn_order_setup``), so the person always played turn 1: the log read "AI Opponent goes first." above
"Turn 1: Human.", and the first turn's rules (no draw, no Supporter, no attack) were applied to the bot's id while
the person played. Now a coin that picks the bot gives the bot turn 1 under those rules, and the person plays
turn 2 and draws.

Each test plays a match made by the match route (``tests.server.test_mode_loop.new_match``, seeded) up to the
person's first move.
"""

from __future__ import annotations

import asyncio

import pytest

import tests.server.test_mode_loop as mode_loop
from src.engine.types import EventType
from src.server.session import session_manager

# Served matches whose coin gives the bot the first turn, and the person (probed at the base: seeds 1-8).
BOT_FIRST_SEED = 7
PERSON_FIRST_SEED = 1


def _first_turns(monkeypatch, seed: int):
    """The event log up to the person's first move, and the two seats."""
    monkeypatch.setattr(mode_loop, "SEED", seed)

    async def run():
        session, human, bot = await mode_loop.new_match("pokemon")
        task = asyncio.ensure_future(_play(session))
        try:
            await mode_loop.wait_for_human_turn(session, human, task)
            return list(session.game.state.event_log), human, bot
        finally:
            task.cancel()
            session_manager.sessions.pop(session.id, None)

    return asyncio.run(run())


async def _play(session):
    await session.start_game()
    await session.run_until_human_input()


def _turn(log, start):
    """The events of the turn that starts at ``log[start]``."""
    end = next((k for k in range(start + 1, len(log)) if log[k].type == EventType.TURN_START), len(log))
    return log[start:end]


def test_a_coin_that_picks_the_bot_gives_the_bot_turn_1_under_the_first_turns_rules(monkeypatch):
    log, human, bot = _first_turns(monkeypatch, BOT_FIRST_SEED)
    setup = next(e for e in log if e.type == EventType.PKM_SETUP)
    assert setup.payload["first_player"] == bot
    starts = [k for k, e in enumerate(log) if e.type == EventType.TURN_START]
    assert [(log[k].payload["player"], log[k].payload["turn_number"]) for k in starts[:2]] == [(bot, 1), (human, 2)]

    first = _turn(log, starts[0])
    kinds = {e.type for e in first}
    assert EventType.DRAW not in kinds, "the player going first draws no card on turn 1"
    assert EventType.PKM_PLAY_SUPPORTER not in kinds and EventType.PKM_ATTACK_DECLARE not in kinds

    second = _turn(log, starts[1])
    assert [e.payload.get("player") for e in second if e.type == EventType.DRAW][:1] == [human]


def test_a_coin_that_picks_the_person_gives_the_person_turn_1(monkeypatch):
    log, human, bot = _first_turns(monkeypatch, PERSON_FIRST_SEED)
    setup = next(e for e in log if e.type == EventType.PKM_SETUP)
    assert setup.payload["first_player"] == human
    start = next(k for k, e in enumerate(log) if e.type == EventType.TURN_START)
    assert (log[start].payload["player"], log[start].payload["turn_number"]) == (human, 1)
    assert not [e for e in _turn(log, start) if e.type == EventType.DRAW]


@pytest.mark.parametrize("seed", [BOT_FIRST_SEED, PERSON_FIRST_SEED])
def test_the_log_says_who_goes_first_and_then_their_turn(monkeypatch, seed):
    """The two lines agree: "<seat> goes first." and "Turn 1: <seat>." name the same seat."""
    log, human, bot = _first_turns(monkeypatch, seed)
    setup = next(e for e in log if e.type == EventType.PKM_SETUP)
    first = next(e for e in log if e.type == EventType.TURN_START)
    assert first.payload["player"] == setup.payload["first_player"]
