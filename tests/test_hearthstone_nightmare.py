"""Nightmare, cast on a minion, gives it +5/+5 and destroys it at the start of the caster's next turn.

Nightmare reaches a hand from Ysera's Dream. Its effect built a delayed interceptor
from names `classic.py` never imported, so casting it raised NameError.
"""
from src.cards.hearthstone.classic import CHILLWIND_YETI, NIGHTMARE
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.game import Game
from src.engine.hearthstone_legal_actions import apply_hearthstone_action
from src.engine.queries import get_power, get_toughness
from src.engine.types import Event, EventType, ZoneType


def _position():
    game = Game(mode="hearthstone")
    p1 = game.add_player("Player1", life=30)
    p2 = game.add_player("Player2", life=30)
    game.setup_hearthstone_player(p1, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(p2, HEROES["Warrior"], HERO_POWERS["Warrior"])
    for _ in range(10):
        game.mana_system.on_turn_start(p1.id)
        game.mana_system.on_turn_start(p2.id)
    yeti = game.create_object(name=CHILLWIND_YETI.name, owner_id=p2.id, zone=ZoneType.BATTLEFIELD,
                              characteristics=CHILLWIND_YETI.characteristics, card_def=CHILLWIND_YETI)
    nightmare = game.create_object(name=NIGHTMARE.name, owner_id=p1.id, zone=ZoneType.HAND,
                                   characteristics=NIGHTMARE.characteristics, card_def=NIGHTMARE)
    return game, p1, p2, yeti, nightmare


def _turn_start(game, player_id, turn_number):
    game.emit(Event(type=EventType.TURN_START, payload={"player": player_id, "turn_number": turn_number}))


async def test_nightmare_buffs_a_minion_then_destroys_it_at_the_casters_next_turn():
    game, p1, p2, yeti, nightmare = _position()

    await apply_hearthstone_action(game, p1.id, {
        "type": "HS_PLAY_CARD",
        "payload": {"card_id": nightmare.id, "targets": [yeti.id]},
    })
    assert (get_power(yeti, game.state), get_toughness(yeti, game.state)) == (9, 10)

    _turn_start(game, p2.id, 2)
    assert yeti.zone == ZoneType.BATTLEFIELD
    assert yeti.id in game.state.zones["battlefield"].objects

    _turn_start(game, p1.id, 3)
    assert yeti.zone == ZoneType.GRAVEYARD
    assert yeti.id in game.state.zones[f"graveyard_{p2.id}"].objects
