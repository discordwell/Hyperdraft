"""A seat that draws from an empty library loses, and the game says why.

The base mode adapter's ``handle_empty_library_draw`` (Magic, Yu-Gi-Oh!, Minecraft, SCP, Depths) used to
set ``has_lost`` and return nothing, so no ``PLAYER_LOSES`` reached the event log and no line named the
cause (MTG-9's report: 4 of 72 legacy Magic ladder games ended this way). It now returns one
``PLAYER_LOSES`` with the reason "empty library" on the draw that loses the game, and Magic's log writes
"<seat> lost: no cards to draw.". Hearthstone's fatigue is its own hook and does not change.
"""

from __future__ import annotations

from src.engine import Game
from src.engine.types import Event, EventType
from src.server.session import GameSession


def _losses(game: Game) -> list[Event]:
    return [e for e in game.state.event_log if e.type == EventType.PLAYER_LOSES]


def _draw(game: Game, player_id: str, count: int) -> None:
    game.emit(Event(type=EventType.DRAW, payload={"player": player_id, "count": count}))


def test_a_magic_draw_from_an_empty_library_loses_with_one_named_loss():
    game = Game(mode="mtg")
    seat = game.add_player("Human")
    game.add_player("AI Opponent")
    assert not game.state.zones[f"library_{seat.id}"].objects

    _draw(game, seat.id, 3)

    assert seat.has_lost
    assert [(e.payload["player"], e.payload["reason"]) for e in _losses(game)] == [(seat.id, "empty library")]


def test_a_second_draw_after_the_loss_writes_no_second_loss():
    game = Game(mode="mtg")
    seat = game.add_player("Human")
    game.add_player("AI Opponent")

    _draw(game, seat.id, 1)
    _draw(game, seat.id, 2)

    assert len(_losses(game)) == 1


def test_the_magic_log_names_the_cause():
    session = GameSession(id="empty-library", game=Game(mode="mtg"), mode="human_vs_bot")
    seat = session.add_player("Human")
    session.add_player("AI Opponent")

    _draw(session.game, seat, 1)

    lines = [(e.text, e.icon, e.player) for e in session.get_client_state(seat).game_log]
    assert ("Human lost: no cards to draw.", "death", seat) in lines


def test_the_magic_log_names_a_loss_at_zero_life():
    session = GameSession(id="life-loss", game=Game(mode="mtg"), mode="human_vs_bot")
    session.add_player("Human")
    bot = session.add_player("AI Opponent")
    session.game.state.players[bot].life = 0

    session.game.check_state_based_actions()

    texts = [e.text for e in session.get_client_state(bot).game_log]
    assert "AI Opponent lost at 0 life." in texts


def test_hearthstone_fatigue_is_unchanged():
    """Hearthstone overrides the hook: an empty deck deals fatigue (1, then 2), and nobody loses for it."""
    game = Game(mode="hearthstone")
    seat = game.add_player("Human")
    game.add_player("AI Opponent")
    game.state.zones[f"library_{seat.id}"].objects.clear()

    _draw(game, seat.id, 2)

    fatigue = [e.payload.get("amount") for e in game.state.event_log
               if e.type == EventType.DAMAGE and e.payload.get("source") == "fatigue"]
    assert fatigue == [1, 2]
    assert not seat.has_lost
    assert _losses(game) == []
