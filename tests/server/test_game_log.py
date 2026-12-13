"""One game log for both seats, built from what the engine did.

The Hearthstone log was empty in every game: its mode wrote no line and the
client state left the log out. Now the session passes each engine event
through the mode's ``log_line``, Hearthstone's templates describe both seats'
plays, attacks, damage and deaths, and every mode sends its log.
"""

from __future__ import annotations

import asyncio

from src.engine import Game
from src.engine.types import CardType, Event, EventType, ZoneType
from src.server.models import GameLogEntry, PlayerActionRequest
from src.server.session import GameSession

from tests.server.test_mode_loop import new_match


def _words(text: str) -> int:
    """Words that contain a letter (PLAN section 3.2 rule 7 allows 8)."""
    return sum(1 for word in text.split() if any(ch.isalpha() for ch in word))


async def _wait_for_prompt(session, human, loop_task, timeout: float = 120.0) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while True:
        if loop_task.done():
            loop_task.result()
            raise AssertionError("the game ended before the human was asked")
        future = session._pending_action_future
        if (future is not None and not future.done() and session._pending_player_id == human
                and session.game.get_active_player() == human):
            return
        assert loop.time() < deadline, "the human was never asked for a move"
        await asyncio.sleep(0.005)


def _minion_play(session, human):
    from src.engine.hearthstone_legal_actions import legal_hearthstone_actions

    for action in legal_hearthstone_actions(session.game, human):
        card_id = action.get("payload", {}).get("card_id")
        card = session.game.state.objects.get(card_id or "")
        if action["type"] == "HS_PLAY_CARD" and card and CardType.MINION in card.characteristics.types:
            return card_id
    return None


def test_hearthstone_log_shows_both_seats():
    async def run():
        session, human, bot = await new_match("hearthstone")
        loop_task = asyncio.ensure_future(_play(session))
        try:
            await _wait_for_prompt(session, human, loop_task)
            session.game.state.players[human].mana_crystals_available = 10
            played = _minion_play(session, human)
            assert played, "the human has no minion to play"
            ok, message = await session.handle_action(
                PlayerActionRequest(action_type="HS_PLAY_CARD", player_id=human, card_id=played))
            assert ok, message

            log: list = []
            for _ in range(4):  # one bot turn, or a few if the bot passes
                await session.handle_action(PlayerActionRequest(action_type="HS_END_TURN", player_id=human))
                await _wait_for_prompt(session, human, loop_task)
                log = session.get_client_state(human).game_log
                if any(entry.player == bot for entry in log):
                    break
        finally:
            loop_task.cancel()

        seats = {entry.player for entry in log}
        assert {human, bot} <= seats, [entry.text for entry in log]
        assert any(played in entry.card_ids and entry.player == human for entry in log)
        for entry in log:
            assert entry.icon, entry
            assert entry.card_ids, entry
            assert _words(entry.text) <= 8, entry.text

    asyncio.run(run())


async def _play(session):
    await session.start_game()
    await session.run_until_human_input()


def test_a_secret_is_logged_without_its_name():
    async def run():
        session, human, bot = await new_match("hearthstone")
        secret_def = next(
            cd for cd in _all_hearthstone_cards() if CardType.SECRET in cd.characteristics.types
        )
        secret = session.game.create_object(
            name=secret_def.name, owner_id=bot, zone=ZoneType.HAND,
            characteristics=secret_def.characteristics, card_def=secret_def,
        )
        session.game.emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={"object_id": secret.id, "from_zone": f"hand_{bot}", "from_zone_type": ZoneType.HAND,
                     "to_zone": "battlefield", "to_zone_type": ZoneType.BATTLEFIELD},
            source=secret.id,
        ))
        log = session.get_client_state(human).game_log
        lines = [entry for entry in log if entry.icon == "set"]
        assert [entry.text for entry in lines] == ["AI Opponent set a secret."]
        assert secret_def.name not in " ".join(entry.text for entry in log)
        assert secret.id not in [cid for entry in log for cid in entry.card_ids]

    asyncio.run(run())


def _all_hearthstone_cards():
    from src.cards.hearthstone import mage

    return [value for value in vars(mage).values() if hasattr(value, "characteristics")]


def test_reading_the_state_twice_adds_no_line():
    async def run():
        session, human, bot = await new_match("hearthstone")
        minion_def = next(cd for cd in session.deck_card_defs_by_player[human]
                          if CardType.MINION in cd.characteristics.types)
        minion = session.game.create_object(
            name=minion_def.name, owner_id=human, zone=ZoneType.HAND,
            characteristics=minion_def.characteristics, card_def=minion_def,
        )
        session.game.emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={"object_id": minion.id, "from_zone": f"hand_{human}", "from_zone_type": ZoneType.HAND,
                     "to_zone": "battlefield", "to_zone_type": ZoneType.BATTLEFIELD},
            source=minion.id,
        ))
        first = session.get_client_state(human).game_log
        second = session.get_client_state(bot).game_log
        assert [entry.text for entry in first] == [f"Human played {minion_def.name}."]
        assert first == second

    asyncio.run(run())


def test_every_mode_sends_its_log():
    """Magic's mode wrote lines the client state left out."""
    session = GameSession(id="log", game=Game(mode="mtg"), mode="human_vs_bot")
    pid = session.add_player("Human")
    session._game_log.append(GameLogEntry(turn=1, text="Human played a land.", event_type="play", player=pid))
    assert [entry.text for entry in session.get_client_state(pid).game_log] == ["Human played a land."]
