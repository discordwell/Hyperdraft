"""The shared "deal N to a target" effect (src/cards/minecraft/effects.py),
played the way a seat plays a card: ``turn_manager.execute_action`` with the
target named in the play. The engine checks the target against the card's
rule before the card is paid for (tests/test_minecraft_targets.py), and the
effect hits the target the play named.
"""

import asyncio

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import EventType, ZoneType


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


def _play(game, player_id, name, target_id):
    card = _hand(game, player_id, name)
    ok, msg, events = asyncio.run(game.turn_manager.execute_action(
        player_id, {"action_type": "MC_PLAY_CARD", "card_id": card.id, "target_id": target_id}))
    assert ok, msg
    return events


def test_tnt_blast_on_the_chosen_wall_destroys_it():
    game, human, bot = _game()
    wall = _wall(game, bot.id, 1)

    events = _play(game, human.id, "TNT Blast", wall.id)

    hits = [e for e in events if e.type == EventType.DAMAGE and e.payload["target"] == wall.id]
    assert [e.payload["amount"] for e in hits] == [4]
    assert wall.zone == ZoneType.GRAVEYARD
    assert wall.id not in [oid for row in game.state.minecraft_grid[bot.id] for oid in row]
    assert game.state.pending_choice is None
