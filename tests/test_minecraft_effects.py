"""The shared "deal N to a target" effect (src/cards/minecraft/effects.py),
played the way a seat plays a card: ``turn_manager.execute_action`` with no
target, the human's answer through ``game.submit_choice``, and the prompt as
the client receives it from ``GameSession.get_client_state``.

A human who names no target is asked whenever the opponent has a grid card,
in every set: Alpha, Horror and Phyrexia used to pick the first frontmost card
for them. With the opponent's grid empty the avatar is hit with no prompt;
MCT used to show a prompt with that one choice. A bot seat still takes the
first frontmost card.
"""

import asyncio

import pytest

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import EventType, ZoneType

# Cards from Alpha, Phyrexia and Horror whose text deals N to "a target".
OLD_AUTO_PICK = [("TNT Blast", 4), ("Disfigure", 3), ("Voltage Surge", 2), ("Wither Skull", 3)]


def _game():
    """A human seat and a bot seat, both with materials to spare."""
    game = Game(mode="minecraft")
    human = game.add_player("Human")
    bot = game.add_player("Bot")
    game.setup_minecraft_player(human, [])
    game.setup_minecraft_player(bot, [])
    game.set_ai_player(bot.id)
    for player in (human, bot):
        player.mc_materials.update({m: 10 for m in mc.MATERIALS})
    return game, human, bot


def _hand(game, player_id, name):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(name=name, owner_id=player_id, zone=ZoneType.HAND,
                             characteristics=card.characteristics, card_def=card)
    obj.controller = player_id
    return obj


def _wall(game, player_id, x):
    wall = _hand(game, player_id, "Cobblestone Wall")
    ok, msg, _ = mc.play_card(game, player_id, wall.id, cell={"x": x, "y": 2})
    assert ok, msg
    return wall


def _play(game, player_id, name):
    card = _hand(game, player_id, name)
    ok, msg, events = asyncio.run(game.turn_manager.execute_action(
        player_id, {"action_type": "MC_PLAY_CARD", "card_id": card.id}))
    assert ok, msg
    return events


@pytest.mark.parametrize("name,amount", OLD_AUTO_PICK)
def test_human_is_asked_and_the_wall_waits_for_the_answer(name, amount):
    game, human, bot = _game()
    wall = _wall(game, bot.id, 1)
    life = bot.life

    _play(game, human.id, name)

    choice = game.state.pending_choice
    assert choice is not None and choice.player == human.id
    assert choice.prompt == f"Deal {amount} damage to which target?"
    assert {opt["id"] for opt in choice.options} == {wall.id, bot.id}
    assert wall.state.damage == 0 and bot.life == life

    ok, msg, _ = game.submit_choice(choice.id, human.id, [bot.id])
    assert ok, msg
    assert bot.life == life - amount
    assert wall.state.damage == 0 and wall.zone == ZoneType.BATTLEFIELD
    assert game.state.pending_choice is None


def test_tnt_blast_on_the_chosen_wall_destroys_it():
    game, human, bot = _game()
    wall = _wall(game, bot.id, 1)

    _play(game, human.id, "TNT Blast")
    choice = game.state.pending_choice
    ok, msg, events = game.submit_choice(choice.id, human.id, [wall.id])

    assert ok, msg
    hits = [e for e in events if e.type == EventType.DAMAGE and e.payload["target"] == wall.id]
    assert [e.payload["amount"] for e in hits] == [4]
    assert wall.zone == ZoneType.GRAVEYARD
    assert wall.id not in [oid for row in game.state.minecraft_grid[bot.id] for oid in row]


@pytest.mark.parametrize("name,amount", [("Disfigure", 3), ("Breeze Charge", 2)])
def test_human_hits_the_avatar_at_once_when_the_grid_is_empty(name, amount):
    game, human, bot = _game()
    life = bot.life

    _play(game, human.id, name)

    assert game.state.pending_choice is None
    assert bot.life == life - amount


@pytest.mark.parametrize("name,amount", OLD_AUTO_PICK + [("Breeze Charge", 2)])
def test_bot_seat_hits_the_first_frontmost_card(name, amount):
    """Unchanged behavior, so this passes at the base too: a bot seat that
    names no target hits the frontmost card of the leftmost occupied column."""
    game, human, bot = _game()
    first = _wall(game, human.id, 1)
    second = _wall(game, human.id, 2)
    life = human.life

    _play(game, bot.id, name)

    assert game.state.pending_choice is None
    assert human.life == life
    assert second.state.damage == 0 and second.zone == ZoneType.BATTLEFIELD
    if name == "TNT Blast":
        assert first.zone == ZoneType.GRAVEYARD
    else:
        assert first.state.damage == amount


def test_the_prompt_reaches_only_the_human_client():
    from src.server.session import GameSession

    game, human, bot = _game()
    session = GameSession(id="t-mc-target", game=game, mode="human_vs_bot")
    session.player_ids = [human.id, bot.id]
    session.player_names = {human.id: "Human", bot.id: "Bot"}
    session.human_players.add(human.id)
    _wall(game, bot.id, 1)

    _play(game, human.id, "TNT Blast")

    shown = session.get_client_state(human.id).pending_choice
    assert shown is not None
    assert [opt["label"] for opt in shown.options] == ["Cobblestone Wall", "Bot (Avatar)"]
    assert session.get_client_state(bot.id).pending_choice is None
