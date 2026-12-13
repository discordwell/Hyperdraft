"""One price for a Hearthstone card on every path (``src/engine/hearthstone_cost.py``).

A card is played on three paths: the human path
(``HearthstoneTurnManager._execute_human_card_play``), the legal list and
``apply_hearthstone_action``, and the legacy bot
(``HearthstoneAIAdapter._get_mana_cost`` and ``_execute_card_play``). Each
prices it with ``effective_cost`` and spends the modifiers that priced it.

Regression tests (each failed at 7851c1f6f): the human path added every
modifier with the wrong sign to every card type and spent none; the legal list
and the bot spent Preparation's discount on Preparation itself; the Throne and
Void Matrix wrote string card types that only the human path read; Void Matrix
leaked after a return to the hand and doubled on a replay; Void Anchor, Mana
Wraith and Pint-Sized Summoner changed costs from the hand or the library.
"""
import asyncio
import copy

import pytest

from src.ai.hearthstone_adapter import HearthstoneAIAdapter
from src.cards.hearthstone import classic
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.game import Game, make_minion, make_spell
from src.engine.hearthstone_cost import (
    cost_aura,
    effective_cost,
    pricing_modifiers,
    printed_cost,
    spend_modifiers,
)
from src.engine.hearthstone_legal_actions import apply_hearthstone_action, legal_hearthstone_actions
from src.engine.types import CardType, Event, EventType, ZoneType

PATHS = ("human", "legal", "bot")
BOT = HearthstoneAIAdapter(difficulty="hard")
YETI, FIREBALL = classic.CHILLWIND_YETI, classic.FIREBALL


# --- Games ------------------------------------------------------------------

def _game(heroes=HEROES, powers=HERO_POWERS, classes=("Mage", "Warrior"), install=None):
    game = Game(mode="hearthstone")
    game.state.rng_seed = 0
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_hearthstone_player(a, heroes[classes[0]], powers[classes[0]])
    game.setup_hearthstone_player(b, heroes[classes[1]], powers[classes[1]])
    if install is not None:
        install(game)
    game.turn_manager.set_turn_order([a.id, b.id])
    _activate(game, a)
    return game, a, b


def _activate(game, player):
    game.state.active_player = player.id
    game.turn_manager.hs_turn_state.active_player_id = player.id


def _make(game, card_def, owner_id, zone):
    return game.create_object(
        name=card_def.name, owner_id=owner_id, zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _move(game, obj, to_zone_type):
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": obj.id, "from_zone_type": obj.zone, "to_zone_type": to_zone_type,
    }))
    assert obj.zone == to_zone_type


def _destroy(game, obj):
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": obj.id}))
    assert obj.zone == ZoneType.GRAVEYARD


def _turn_start(game, player):
    _activate(game, player)
    game.emit(Event(type=EventType.TURN_START, payload={"player": player.id}))


def _end_turn(game, player):
    _activate(game, player)
    asyncio.run(game.turn_manager._run_end_phase())


def _set_mana(player, mana):
    player.mana_crystals = player.mana_crystals_available = mana


def _take_out_of_hand(game, card):
    game.state.zones[f"hand_{card.owner}"].objects.remove(card.id)


# --- The three paths ----------------------------------------------------------

def _offer(game, card, player):
    return next((a for a in legal_hearthstone_actions(game, player.id)
                 if a["type"] == "HS_PLAY_CARD" and a["payload"]["card_id"] == card.id), None)


def _human_plays(game, card, player, mana) -> bool:
    _set_mana(player, mana)
    asyncio.run(game.turn_manager._execute_human_card_play(card.id, player.id))
    return card.zone != ZoneType.HAND


def _play(path, game, card_def, player, card=None):
    """The least mana with which ``path`` plays a fresh copy of ``card_def`` (or
    ``card``, already in the hand) for ``player``. It is played with exactly
    that mana: it leaves the hand and all of the mana is spent."""
    _activate(game, player)
    card = card or _make(game, card_def, player.id, ZoneType.HAND)
    if path == "human":
        mana = 0
        while not _human_plays(game, card, player, mana):
            assert player.mana_crystals_available == mana, "a refused card spent mana"
            assert mana < 12, f"the human path refused {card_def.name} with 12 mana"
            mana += 1
    elif path == "legal":
        for mana in range(13):
            _set_mana(player, mana)
            action = _offer(game, card, player)
            if action:
                break
        else:
            raise AssertionError(f"the legal list never offered {card_def.name}")
        asyncio.run(apply_hearthstone_action(game, player.id, action))
    else:
        mana = BOT._get_mana_cost(card, game.state, player.id)
        _set_mana(player, mana)
        asyncio.run(BOT._execute_card_play({"card_id": card.id, "card": card}, game.state, game))
    assert card.zone != ZoneType.HAND, f"{path} did not play {card_def.name}"
    assert player.mana_crystals_available == 0, f"{path} spent {mana - player.mana_crystals_available} of {mana}"
    return mana


def _play_on_battlefield(path, game, card_def, player):
    """Play a card through ``path`` and return its object on the battlefield."""
    before = set(game.state.zones["battlefield"].objects)
    _play(path, game, card_def, player)
    (obj_id,) = [oid for oid in game.state.zones["battlefield"].objects
                 if oid not in before and game.state.objects[oid].name == card_def.name]
    return game.state.objects[obj_id]


# --- The module ----------------------------------------------------------------

def _minion(cost, name="Test Minion"):
    return make_minion(name=name, attack=1, health=1, mana_cost=f"{{{cost}}}")


def test_printed_cost_sums_the_numbers_in_braces():
    game, a, _ = _game()
    assert printed_cost(_make(game, YETI, a.id, ZoneType.HAND)) == 4
    assert printed_cost(_make(game, make_spell(name="Free", mana_cost=""), a.id, ZoneType.HAND)) == 0
    assert printed_cost(_make(game, make_spell(name="Odd", mana_cost="{2}{1}"), a.id, ZoneType.HAND)) == 3


def test_a_floor_limits_only_how_far_the_discounts_go():
    game, a, _ = _game()
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 2, "floor": 1})  # Summoning Portal
    assert [effective_cost(_make(game, _minion(n), a.id, ZoneType.HAND), a.id, game.state)
            for n in (0, 1, 2, 3, 5)] == [0, 1, 1, 1, 3]
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": -3})  # Venture Co. Mercenary
    assert effective_cost(_make(game, _minion(4), a.id, ZoneType.HAND), a.id, game.state) == 5
    assert effective_cost(_make(game, FIREBALL, a.id, ZoneType.HAND), a.id, game.state) == 4


def test_effective_cost_starts_from_a_dynamic_cost_and_never_goes_below_zero():
    game, a, _ = _game()
    giant = _make(game, classic.MOUNTAIN_GIANT, a.id, ZoneType.HAND)
    for _ in range(4):
        _make(game, YETI, a.id, ZoneType.HAND)
    assert effective_cost(giant, a.id, game.state) == 12 - 4
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 1})
    assert effective_cost(giant, a.id, game.state) == 12 - 4 - 1
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 99})
    assert effective_cost(giant, a.id, game.state) == 0


def test_only_modifiers_of_the_cards_types_and_its_players_price_it():
    game, a, b = _game()
    fireball = _make(game, FIREBALL, a.id, ZoneType.HAND)
    spell = {"card_type": CardType.SPELL, "amount": 1}
    a.cost_modifiers += [spell, {"card_type": CardType.MINION, "amount": 1}, {"card_type": "spell", "amount": 3}]
    b.cost_modifiers.append({"card_type": CardType.SPELL, "amount": 2})
    assert pricing_modifiers(fireball, a.id, game.state) == [spell]
    assert effective_cost(fireball, a.id, game.state) == 3


def test_spending_spends_only_the_modifiers_that_priced_the_card():
    game, a, _ = _game()
    once = {"card_type": CardType.SPELL, "amount": 3, "uses_remaining": 1}
    twice = {"card_type": CardType.SPELL, "amount": 1, "uses_remaining": 2}
    always = {"card_type": CardType.SPELL, "amount": 1}
    minion_once = {"card_type": CardType.MINION, "amount": 1, "uses_remaining": 1}
    a.cost_modifiers += [once, twice, always, minion_once]
    priced = pricing_modifiers(_make(game, FIREBALL, a.id, ZoneType.HAND), a.id, game.state)
    written_by_the_card = {"card_type": CardType.SPELL, "amount": 3, "uses_remaining": 1}
    a.cost_modifiers.append(written_by_the_card)

    spend_modifiers(a, priced)

    assert a.cost_modifiers == [twice, always, minion_once, written_by_the_card]
    assert twice["uses_remaining"] == 1 and written_by_the_card["uses_remaining"] == 1


@pytest.mark.parametrize("seats, a_mods, b_mods", [("you", 1, 0), ("enemies", 0, 1), ("all", 1, 1)])
def test_a_cost_aura_writes_once_for_each_named_seat_while_on_the_battlefield(seats, a_mods, b_mods):
    game, a, b = _game()
    source = _make(game, _minion(2, "Aura"), a.id, ZoneType.HAND)
    for interceptor in cost_aura(source, CardType.MINION, 1, seats=seats, state=game.state):
        game.register_interceptor(interceptor, source)
    assert a.cost_modifiers == b.cost_modifiers == []

    _move(game, source, ZoneType.BATTLEFIELD)
    _move(game, source, ZoneType.BATTLEFIELD)
    assert (len(a.cost_modifiers), len(b.cost_modifiers)) == (a_mods, b_mods)
    assert all(m["card_type"] is CardType.MINION and m["amount"] == 1
               for m in a.cost_modifiers + b.cost_modifiers)

    _move(game, source, ZoneType.HAND)
    assert a.cost_modifiers == b.cost_modifiers == []


def test_a_first_each_turn_aura_writes_at_each_named_seats_turn_start():
    game, a, b = _game()
    source = _make(game, _minion(2, "Aura"), a.id, ZoneType.BATTLEFIELD)
    for interceptor in cost_aura(source, CardType.SPELL, 2, seats="all", state=game.state,
                                 first_each_turn=True):
        game.register_interceptor(interceptor, source)
    assert a.cost_modifiers == b.cost_modifiers == []

    _turn_start(game, a)
    assert [(m["amount"], m["uses_remaining"], m["duration"]) for m in a.cost_modifiers] == [(2, 1, "this_turn")]
    assert b.cost_modifiers == []
    _turn_start(game, a)
    assert len(a.cost_modifiers) == 1
    _turn_start(game, b)
    assert len(b.cost_modifiers) == 1

    _destroy(game, source)
    assert a.cost_modifiers == b.cost_modifiers == []

