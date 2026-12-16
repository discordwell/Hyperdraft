"""A Minecraft card does what it prints.

Before: Hex Parasite destroyed the mob it printed 2 damage to; a token lost
its printed keywords and deathrattle; a weapon's Siege and Infect and an
armor's Aerial and Climb did nothing on the avatar's attack; Alex's Scout
could not mine the turn she was played; Wardens Warning destroyed a mob that
was never hit; a Ravager's Siege took two Blocks a swing; and thirteen cards
that may hit a mob, a front card or the avatar printed "Deal N." or a
placeholder.
"""

from __future__ import annotations

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import ZoneType


def _new_game():
    game = Game(mode="minecraft")
    me = game.add_player("A")
    them = game.add_player("D")
    game.setup_minecraft_player(me, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.setup_minecraft_player(them, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.turn_manager.set_turn_order([me.id, them.id])
    game.state.active_player = me.id
    for material in mc.MATERIALS:
        me.mc_materials[material] = 9
        them.mc_materials[material] = 9
    return game, me, them


def _object(game, player, name, zone=ZoneType.BATTLEFIELD):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(
        name=card.name, owner_id=player.id, zone=zone,
        characteristics=card.characteristics, card_def=card,
    )
    obj.controller = player.id
    obj.state.summoning_sickness = False
    return obj


def _play(game, player, name, target=None):
    card = _object(game, player, name, ZoneType.HAND)
    result = mc.play_card(game, player.id, card.id, target_id=target)
    return card, result[:2]


# ---------------------------------------------------------------------------
# Hex Parasite
# ---------------------------------------------------------------------------

def test_hex_parasite_deals_2_to_a_3_toughness_mob_which_lives():
    game, me, them = _new_game()
    mason = _object(game, them, "Villager Mason")  # 1/3

    _, result = _play(game, me, "Hex Parasite", target=mason.id)

    assert result == (True, "Card played")
    assert mason.zone == ZoneType.BATTLEFIELD
    assert mason.state.damage == 2
