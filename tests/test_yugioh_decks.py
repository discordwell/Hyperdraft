"""The Yu-Gi-Oh! cards and the eight offered decks.

Each card name has one definition, whichever deck holds it; the deckbuilder's
pool is exactly the cards of the eight decks. Every offered deck is legal and
has an empty Extra Deck, since nothing in play summons from it.
"""
from __future__ import annotations

from collections import Counter

import pytest

import src.cards.yugioh.ygo_classic as ygo_classic
import src.cards.yugioh.ygo_optimized as ygo_optimized
import src.cards.yugioh.ygo_starter as ygo_starter
from src.cards.yugioh import ALL_YGO_CARDS
from src.cards.yugioh.decks import YGO_DECKS
from src.engine.game import Game
from src.engine.types import CardDefinition, ZoneType
from src.server.services import game_registry


def _deck_cards():
    for deck in YGO_DECKS.values():
        yield from deck.main
        yield from deck.extra


def test_each_card_name_has_one_definition():
    module_defs = [value for module in (ygo_starter, ygo_classic, ygo_optimized)
                   for value in vars(module).values() if isinstance(value, CardDefinition)]
    objects_by_name: dict[str, set[int]] = {}
    for card in [*module_defs, *_deck_cards(), *ALL_YGO_CARDS.values()]:
        objects_by_name.setdefault(card.name, set()).add(id(card))
    assert sorted(name for name, objects in objects_by_name.items() if len(objects) > 1) == []
    for card in _deck_cards():
        assert ALL_YGO_CARDS[card.name] is card


def test_the_deckbuilder_pool_is_the_cards_of_the_eight_decks():
    assert set(ALL_YGO_CARDS) == {card.name for card in _deck_cards()}


def _hand_card(game, player, card_def):
    return game.create_object(card_def.name, player.id, ZoneType.HAND,
                              characteristics=card_def.characteristics, card_def=card_def)


def test_goat_controls_swords_of_revealing_light_flips_face_down_monsters():
    swords = next(card for card in YGO_DECKS["goat_control"].main if card.name == "Swords of Revealing Light")
    game = Game(mode="yugioh")
    p1, p2 = game.add_player("P1"), game.add_player("P2")
    turn_manager = game.turn_manager
    monster = _hand_card(game, p2, ygo_starter.BATTLE_OX)
    turn_manager._execute_action(p2.id, {"action_type": "set_monster", "card_id": monster.id})
    assert (monster.zone, monster.state.face_down) == (ZoneType.MONSTER_ZONE, True)

    card = _hand_card(game, p1, swords)
    turn_manager._execute_action(p1.id, {"action_type": "activate_spell", "card_id": card.id, "targets": []})

    assert (card.zone, monster.state.face_down, monster.state.ygo_position) == (
        ZoneType.SPELL_TRAP_ZONE, False, "face_up_def")


@pytest.mark.parametrize("deck_id", list(YGO_DECKS))
def test_every_offered_deck_is_legal(deck_id):
    deck = YGO_DECKS[deck_id]
    counts = Counter(card.name for card in deck.main)
    assert game_registry.validate("yugioh", [{"card": n, "qty": q} for n, q in counts.items()], []) == (True, [])
    assert len(deck.main) == 40
    assert deck.extra == []



def test_the_deckbuilder_reads_each_cards_numbers():
    pool = game_registry.get_card_pool("yugioh")
    assert game_registry.card_to_data("yugioh", "Dark Magician", pool["Dark Magician"])["extras"] == {
        "attribute": "DARK", "monster_type": "Normal", "level": 7, "atk": 2500, "def": 2100,
        "spell_trap_kind": None}
    for name, card_def in pool.items():
        extras = game_registry.card_to_data("yugioh", name, card_def)["extras"]
        if card_def.ygo_spell_type or card_def.ygo_trap_type:
            assert extras["spell_trap_kind"], name
        else:
            assert None not in (extras["attribute"], extras["level"], extras["atk"], extras["def"]), name
    goat = Counter(card.name for card in YGO_DECKS["goat_control"].main)
    stats = game_registry.compute_stats("yugioh", [{"card": n, "qty": q} for n, q in goat.items()], [])
    assert stats["extras"]["attribute_distribution"]
