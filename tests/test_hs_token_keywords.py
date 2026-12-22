"""
Tokens made by CREATE_TOKEN carry the keywords their payload names.

Mirror Image's 0/2s, Feral Spirit's wolves, Misha, Huffer and the Hounds put
their keywords under ``token['keywords']``. The CREATE_TOKEN handler read only
``token['abilities']``, so the tokens came out bare: in a played game the bot
hit the Mage's hero for 4 twice while two "Taunt" Mirror Images stood
(docs/draft-door/games/hearthstone.play.md, break 4).
"""

import asyncio

import pytest

from src.ai.hearthstone_adapter import HearthstoneAIAdapter
from src.cards.hearthstone.basic import BLOODFEN_RAPTOR
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.cards.hearthstone.hunter import UNLEASH_THE_HOUNDS
from src.cards.hearthstone.mage import MIRROR_IMAGE
from src.engine.game import Game
from src.engine.hearthstone_play import play_card
from src.engine.queries import has_ability
from src.engine.types import CardType, Event, EventType, ZoneType


def _scene(p1_class: str, p2_class: str = "Warrior"):
    game = Game(mode="hearthstone")
    p1 = game.add_player("Player1", life=30)
    p2 = game.add_player("Player2", life=30)
    game.setup_hearthstone_player(p1, HEROES[p1_class], HERO_POWERS[p1_class])
    game.setup_hearthstone_player(p2, HEROES[p2_class], HERO_POWERS[p2_class])
    game.turn_manager.set_turn_order([p1.id, p2.id])
    return game, p1, p2


def _set_active(game: Game, player_id: str) -> None:
    game.state.active_player = player_id
    game.turn_manager.hs_turn_state.active_player_id = player_id


def _put(game: Game, owner, card_def, zone: ZoneType):
    return game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )


def _ready_raptor(game: Game, owner):
    raptor = _put(game, owner, BLOODFEN_RAPTOR, ZoneType.BATTLEFIELD)
    raptor.state.summoning_sickness = False
    return raptor


def _tokens_named(game: Game, name: str, controller_id: str):
    return [
        game.state.objects[oid]
        for oid in game.state.zones["battlefield"].objects
        if game.state.objects[oid].name == name
        and game.state.objects[oid].controller == controller_id
    ]


async def _play_as_human(game: Game, player_id: str, card_id: str):
    return play_card(game, player_id, card_id).events


async def _play_as_bot(game: Game, player_id: str, card_id: str):
    card = game.state.objects[card_id]
    return await HearthstoneAIAdapter(difficulty="hard")._execute_card_play(
        {"card_id": card_id, "card": card}, game.state, game)


@pytest.mark.parametrize("play", [_play_as_human, _play_as_bot], ids=["human_path", "bot_path"])
def test_mirror_image_tokens_have_taunt_and_guard_the_mage(play):
    game, mage, warrior = _scene("Mage")
    _set_active(game, mage.id)
    mage.mana_crystals = mage.mana_crystals_available = 1
    card = _put(game, mage, MIRROR_IMAGE, ZoneType.HAND)

    asyncio.run(play(game, mage.id, card.id))

    images = _tokens_named(game, "Mirror Image", mage.id)
    assert len(images) == 2
    for image in images:
        assert has_ability(image, "taunt", game.state)
        assert "taunt" in image.characteristics.keywords

    # The Warrior's turn: an attack at the Mage's hero is refused while they stand.
    _set_active(game, warrior.id)
    raptor = _ready_raptor(game, warrior)
    life_before = mage.life
    asyncio.run(game.combat_manager.declare_attack(raptor.id, mage.hero_id))
    assert mage.life == life_before
    assert raptor.state.attacks_this_turn == 0

    # Attacking a Mirror Image is allowed.
    asyncio.run(game.combat_manager.declare_attack(raptor.id, images[0].id))
    assert raptor.state.attacks_this_turn == 1


def test_unleash_the_hounds_hounds_have_charge():
    game, hunter, warrior = _scene("Hunter")
    _set_active(game, hunter.id)
    hunter.mana_crystals = hunter.mana_crystals_available = 3
    enemy = _ready_raptor(game, warrior)
    card = _put(game, hunter, UNLEASH_THE_HOUNDS, ZoneType.HAND)

    asyncio.run(_play_as_human(game, hunter.id, card.id))

    hounds = _tokens_named(game, "Hound", hunter.id)
    assert len(hounds) == 1
    hound = hounds[0]
    assert has_ability(hound, "charge", game.state)

    # Charge: the Hound attacks the turn it lands.
    asyncio.run(game.combat_manager.declare_attack(hound.id, enemy.id))
    assert hound.state.attacks_this_turn == 1


def test_create_token_keywords_follow_the_object_created_rule():
    """`abilities` wins when both are given; each token gets its own list."""
    game, p1, _p2 = _scene("Mage")
    shared_keywords = ["divine_shield", "taunt"]
    events = game.emit(Event(type=EventType.CREATE_TOKEN, payload={
        "controller": p1.id,
        "count": 2,
        "token": {"name": "Squire", "power": 1, "toughness": 1,
                  "types": {CardType.MINION}, "keywords": shared_keywords},
    }))
    ids = next(e for e in events if e.type == EventType.CREATE_TOKEN).payload["object_ids"]
    first, second = (game.state.objects[i] for i in ids)
    assert first.characteristics.abilities == [{"keyword": "divine_shield"}, {"keyword": "taunt"}]
    assert first.state.divine_shield
    assert first.characteristics.abilities is not second.characteristics.abilities

    game.emit(Event(type=EventType.CREATE_TOKEN, payload={
        "controller": p1.id,
        "token": {"name": "Both", "power": 1, "toughness": 1, "types": {CardType.MINION},
                  "abilities": [{"keyword": "stealth"}], "keywords": ["taunt"]},
    }))
    both = _tokens_named(game, "Both", p1.id)[0]
    assert both.characteristics.abilities == [{"keyword": "stealth"}]
