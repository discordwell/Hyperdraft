"""Depths turn manager and server mode, through the match route (DEP-3).

Regressions:

- "Surface (End)" answered End to the server's next two prompts, wherever
  they came from, so the human lost a whole turn and a main phase every few
  turns (``depths.play.md`` break 2). End now ends this turn only.
- The server wrote a log line before the engine looked at a move and then
  answered "Action accepted", so a refused play read as accepted and logged
  (break 5). The engine's answer now reaches the client, and only an accepted
  move is logged.
- A TypeError raised inside a card handler came back as a refusal, and one
  raised inside a bot method as "no answer", so a bug read as a bot that does
  nothing (DEP-1). Both now reach the caller.
- After an End Turn on which the bot then won, nothing released the waiting
  request, so it sat out its 30-second cap. Game over now releases it.
- The turn manager asks a bot for ``choose_regroup_action``, which the server's
  ``DepthsAIAdapter`` lacked, so a server bot never acted in its second main
  phase (DEP-1). It now plays it with its Maneuver policy.
"""

from __future__ import annotations

import asyncio
import contextlib
import copy

import pytest

from src.engine import depths
from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest


def _card_def(name: str):
    from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS

    for deck in SUBS_STARTER_DECKS.values():
        for card_def in deck():
            if card_def.name == name:
                return card_def
    raise LookupError(name)


def _put(game, owner_id: str, name: str, zone: ZoneType):
    card_def = _card_def(name)
    return game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )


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


# ---------------------------------------------------------------------------
# A refused move returns the engine's reason and writes no log line
# ---------------------------------------------------------------------------

async def _deploy_with(monkeypatch, torpedo_charges: list[int]):
    """Deploy a Coastal Raider ({2T}) once per entry, with that many Torpedo
    charges and no Sonar. Each move gives (server answer, engine answer,
    the card's zone, the log lines it added)."""
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        raider = _put(session.game, human, "Coastal Raider", ZoneType.HAND)
        assert raider.characteristics.mana_cost == "{2T}"
        player = session.game.state.players[human]

        returned = []
        deploy = depths.deploy_vessel

        def spy(*args, **kwargs):
            result = deploy(*args, **kwargs)
            returned.append(result[:2])
            return result

        monkeypatch.setattr(depths, "deploy_vessel", spy)
        request = PlayerActionRequest(action_type="DEPTHS_DEPLOY_VESSEL", player_id=human, card_id=raider.id)

        moves = []
        for tc in torpedo_charges:
            assert await _prompt(session, human, loop_task)
            player.tc, player.sc = tc, 0
            returned.clear()
            # Lines are written from the engine's events when a state is built (DEP-9),
            # so build the person's state before counting and before reading.
            session.get_client_state(human)
            log_before = len(session._game_log)
            answer = await session.handle_action(request)
            session.get_client_state(human)
            lines = [entry.text for entry in session._game_log[log_before:]]
            moves.append((answer, returned[-1] if returned else None, raider.zone, lines))
        return moves


def test_a_refused_move_returns_the_engine_reason_and_logs_nothing(monkeypatch):
    refused, accepted = _run(_deploy_with(monkeypatch, [1, 2]))

    answer, engine_said, zone, lines = refused
    assert engine_said is not None and engine_said[0] is False, f"the engine took the 2T card with 1T: {engine_said}"
    assert (answer, zone, lines) == (engine_said, ZoneType.HAND, [])

    answer, engine_said, zone, lines = accepted
    assert engine_said[0] is True
    assert (answer, zone, lines) == (engine_said, ZoneType.BATTLEFIELD, ["Human deployed Coastal Raider."])


# ---------------------------------------------------------------------------
# An error inside a handler reaches the caller
# ---------------------------------------------------------------------------

def _engine_game():
    """A Depths game with both seats set up and empty libraries, no server."""
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship
    from src.engine.game import Game

    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    for player in seats:
        depths.setup_depths_player(game, player, [], make_subs_flagship(f"{player.name} Flagship"))
    return game, seats[0].id, seats[1].id


def test_a_type_error_inside_a_card_handler_reaches_the_caller(monkeypatch):
    game, seat, _other = _engine_game()

    def deploy_vessel(*args, **kwargs):
        raise TypeError("boom")

    monkeypatch.setattr(depths, "deploy_vessel", deploy_vessel)
    action = {"action_type": "DEPTHS_DEPLOY_VESSEL", "card_id": "any"}

    with pytest.raises(TypeError, match="boom"):
        print(asyncio.run(game.turn_manager.execute_action(seat, action)))


def test_a_type_error_inside_a_bot_reaches_the_turn():
    game, seat, _other = _engine_game()
    # Empty libraries leave both seats lost, and a finished game owes no decision (DEP-8).
    for player in game.state.players.values():
        player.has_lost = False

    class Broken:
        def choose_attackers(self, state, player_id):
            raise TypeError("boom")

    tm = game.turn_manager
    tm.set_ai_handler(Broken(), seat)
    tm.set_ai_player(seat)

    with pytest.raises(TypeError, match="boom"):
        print(asyncio.run(tm.phase_engagement(game, seat)))


# ---------------------------------------------------------------------------
# The End Turn after which the bot wins returns at once
# ---------------------------------------------------------------------------

async def _end_turn_into_a_bot_win():
    async with _running() as (session, human, bot, loop_task):
        game = session.game
        # One End first: at the base the human's next prompt was then its
        # Regroup, after which no prompt of the human's came before the bot won.
        assert await _prompt(session, human, loop_task)
        await session.handle_action(_end(human))
        assert await _prompt(session, human, loop_task)

        flagship = depths.get_flagship(human, game.state)
        flagship.state.damage = flagship.characteristics.toughness - 1
        raider = _put(game, bot, "Coastal Raider", ZoneType.BATTLEFIELD)
        raider.state.depth_band = depths.DepthBand.PERISCOPE
        raider.state.summoning_sickness = False

        loop = asyncio.get_running_loop()
        start = loop.time()
        result = await session.handle_action(_end(human))
        return result, loop.time() - start, session.is_finished, session.winner_id == bot


def test_the_end_turn_after_which_the_bot_wins_returns_at_once():
    result, seconds, finished, bot_won = _run(_end_turn_into_a_bot_win(), timeout=90)
    print(f"End Turn returned {result} in {seconds:.2f} s; finished={finished}, bot won={bot_won}")

    assert (finished, bot_won) == (True, True)
    assert result[0] is True, result
    assert seconds < 2, f"End Turn took {seconds:.1f} s and returned {result}"


# ---------------------------------------------------------------------------
# A server bot plays its REGROUP
# ---------------------------------------------------------------------------

async def _server_bot_regroup():
    from src.server.session import session_manager

    response, session = await _match()
    try:
        await session.start_game()
        game, bot = session.game, response.opponent_id
        state = game.state
        # The bot holds only a Coastal Raider ({2T}, 3/1), which the medium
        # policy deploys, and exactly the charges to pay for it.
        hand, library = state.zones[f"hand_{bot}"], state.zones[f"library_{bot}"]
        for oid in list(hand.objects):
            hand.objects.remove(oid)
            library.objects.append(oid)
            state.objects[oid].zone = ZoneType.LIBRARY
        raider = _put(game, bot, "Coastal Raider", ZoneType.HAND)
        player = state.players[bot]
        player.tc, player.sc = 2, 0

        events = await game.turn_manager.phase_regroup(game, bot)
        return raider.zone, [ev.type.name for ev in events]
    finally:
        await session_manager.remove_session(response.match_id)


def test_a_server_bot_plays_its_regroup():
    zone, events = _run(_server_bot_regroup())

    assert zone == ZoneType.BATTLEFIELD, f"REGROUP events: {events}"
