"""One rule for a Hearthstone play on every path: a person's (through the
server), the legal list's ``apply_hearthstone_action`` and the legacy bot's.

Regression tests (each failed at 360f486bf): a spell resolved while it was
still in the hand, so Arcane Intellect with 9 cards burned its second draw; a
countered spell stayed in the hand and its effect still ran; Rift
Conflagration's free Hero Power was read by no path; a card returned to a full
hand made it 11; a minion returned from the graveyard kept its buffs; and the
first player came from the global ``random``, not the game's seed.
"""

from __future__ import annotations

import asyncio
import copy
import random
from types import SimpleNamespace

import pytest

from src.ai.hearthstone_adapter import HearthstoneAIAdapter
from src.cards.hearthstone import basic, classic, mage, riftclash, stormrift
from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.game import Game
from src.engine.hearthstone_legal_actions import apply_hearthstone_action, legal_hearthstone_actions
from src.engine.queries import get_power, get_toughness
from src.engine.types import CardType, Event, EventType, ZoneType
from src.server.models import PlayerActionRequest
from src.server.modes.hs import HearthstoneModeAdapter as ServerHearthstone

from tests.test_hearthstone_human_path import _human_turn

PATHS = ("human", "legal", "bot")
BOT = HearthstoneAIAdapter(difficulty="hard")


# --- Engine games -----------------------------------------------------------------

def _game(classes=("Mage", "Warrior")):
    game = Game(mode="hearthstone")
    game.state.rng_seed = 0
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_hearthstone_player(a, HEROES[classes[0]], HERO_POWERS[classes[0]])
    game.setup_hearthstone_player(b, HEROES[classes[1]], HERO_POWERS[classes[1]])
    game.turn_manager.set_turn_order([a.id, b.id])
    _activate(game, a.id)
    return game, a, b


def _activate(game, player_id):
    game.state.active_player = player_id
    game.turn_manager.hs_turn_state.active_player_id = player_id


def _make(game, card_def, owner_id, zone):
    return game.create_object(
        name=card_def.name, owner_id=owner_id, zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _zone(game, kind, pid):
    return game.state.zones[f"{kind}_{pid}"].objects


def _set_mana(player, mana):
    player.mana_crystals = player.mana_crystals_available = mana


def _apply_listed(game, pid, card):
    action = next(a for a in legal_hearthstone_actions(game, pid)
                  if a["type"] == "HS_PLAY_CARD" and a["payload"]["card_id"] == card.id)
    asyncio.run(apply_hearthstone_action(game, pid, action))


def _bot_plays(game, card):
    asyncio.run(BOT._execute_card_play({"card_id": card.id, "card": card}, game.state, game))


def _engine_play(path, game, pid, card):
    if path == "legal":
        _apply_listed(game, pid, card)
    else:
        _bot_plays(game, card)


# --- A server match, for the human path ---------------------------------------------

def _human_match(test):
    """Run ``test(game, human, bot, play)`` at the human's first turn of a real
    match; ``play(card, targets)`` submits it through ``session.handle_action``."""
    async def run():
        session, human, bot, loop_task = await _human_turn()

        async def play(card, targets=()):
            return await session.handle_action(PlayerActionRequest(
                action_type="HS_PLAY_CARD", player_id=human, card_id=card.id, targets=list(targets)))

        try:
            await test(session.game, human, bot, play)
        finally:
            loop_task.cancel()

    asyncio.run(run())


# --- 6. Arcane Intellect ------------------------------------------------------------

def _nine_cards_five_in_library(game, pid):
    _zone(game, "hand", pid).clear()
    _zone(game, "library", pid).clear()
    intellect = _make(game, classic.ARCANE_INTELLECT, pid, ZoneType.HAND)
    for _ in range(8):
        _make(game, classic.CHILLWIND_YETI, pid, ZoneType.HAND)
    for _ in range(5):
        _make(game, classic.CHILLWIND_YETI, pid, ZoneType.LIBRARY)
    _set_mana(game.state.players[pid], 3)
    return intellect


def _drew_two(game, pid, intellect, graveyard_before):
    assert len(_zone(game, "hand", pid)) == 10
    assert len(_zone(game, "library", pid)) == 3
    assert [oid for oid in _zone(game, "graveyard", pid) if oid not in graveyard_before] == [intellect.id]


@pytest.mark.parametrize("path", PATHS)
def test_arcane_intellect_with_nine_cards_draws_two(path):
    if path == "human":
        async def test(game, human, bot, play):
            intellect = _nine_cards_five_in_library(game, human)
            graveyard = list(_zone(game, "graveyard", human))
            ok, message = await play(intellect)
            assert ok, message
            _drew_two(game, human, intellect, graveyard)

        _human_match(test)
        return
    game, a, _ = _game()
    intellect = _nine_cards_five_in_library(game, a.id)
    _engine_play(path, game, a.id, intellect)
    _drew_two(game, a.id, intellect, [])


# --- 7. Rift Conflagration's free Hero Power ---------------------------------------

def _hero_power_offered_at(game, player):
    offered = []
    for mana in range(4):
        _set_mana(player, mana)
        if any(x["type"] == "HS_HERO_POWER" for x in legal_hearthstone_actions(game, player.id)):
            offered.append(mana)
    return offered


def _server_cost(game, player):
    return ServerHearthstone().get_hero_power_cost(SimpleNamespace(game=game), player)


def _after_rift_conflagration():
    game, a, _ = _game()
    conflagration = _make(game, riftclash.RIFT_CONFLAGRATION, a.id, ZoneType.HAND)
    _set_mana(a, 7)
    _apply_listed(game, a.id, conflagration)
    assert conflagration.zone == ZoneType.GRAVEYARD
    return game, a


def _enemy_hero(game, player):
    return next(p.hero_id for pid, p in game.state.players.items() if pid != player.id)


def _costs_two(game, a):
    assert _hero_power_offered_at(game, a) == [2, 3]
    _set_mana(a, 1)
    assert BOT._should_use_hero_power(game.state, a.id) is False
    assert _server_cost(game, a) == 2
    assert asyncio.run(game.use_hero_power(a.id, _enemy_hero(game, a))) is False
    assert a.mana_crystals_available == 1 and not a.hero_power_used


def test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path():
    game, a = _after_rift_conflagration()
    assert _hero_power_offered_at(game, a) == [0, 1, 2, 3]
    _set_mana(a, 0)
    assert BOT._should_use_hero_power(game.state, a.id) is True
    assert _server_cost(game, a) == 0

    assert asyncio.run(game.use_hero_power(a.id, _enemy_hero(game, a))) is True
    assert a.mana_crystals_available == 0 and a.hero_power_used
    assert [m for m in a.cost_modifiers if m["card_type"] == CardType.HERO_POWER] == []

    # The discount is gone after the turn's end phase.
    game, a = _after_rift_conflagration()
    asyncio.run(game.turn_manager._run_end_phase())
    _costs_two(game, a)


def test_with_no_rift_conflagration_the_hero_power_costs_2_on_every_path():
    game, a, _ = _game()
    _costs_two(game, a)


# --- 8. A full hand -------------------------------------------------------------------

def _ten_in_hand(game, pid, n=10):
    for _ in range(n - len(_zone(game, "hand", pid))):
        _make(game, classic.CHILLWIND_YETI, pid, ZoneType.HAND)


def _harvest_golem_tokens(game):
    return [oid for oid in game.state.zones["battlefield"].objects
            if game.state.objects[oid].name == "Damaged Golem"]


def test_a_card_returned_to_a_full_hand_goes_to_the_graveyard():
    game, a, _ = _game()
    _ten_in_hand(game, a.id)
    hand = list(_zone(game, "hand", a.id))

    golem = _make(game, classic.HARVEST_GOLEM, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": golem.id}))
    bounced = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.BOUNCE, payload={"object_id": bounced.id}))
    dreamed = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": dreamed.id, "from_zone_type": ZoneType.BATTLEFIELD,
        "to_zone_type": ZoneType.HAND, "to_zone": f"hand_{a.id}"}))

    for minion in (golem, bounced, dreamed):
        assert minion.zone == ZoneType.GRAVEYARD, minion.name
        assert minion.id in _zone(game, "graveyard", a.id)
    assert _zone(game, "hand", a.id) == hand
    assert _harvest_golem_tokens(game) == [], "a burned minion does not die: no Deathrattle"

    throne = _make(game, riftclash.RIFTCLASH_THRONE, a.id, ZoneType.HAND)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": throne.id, "from_zone_type": ZoneType.HAND, "to_zone_type": ZoneType.BATTLEFIELD}))
    dies = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": dies.id}))
    assert dies.zone == ZoneType.GRAVEYARD
    assert _zone(game, "hand", a.id) == hand

    _zone(game, "hand", a.id).pop()
    returned = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": returned.id}))
    assert returned.zone == ZoneType.HAND
    assert len(_zone(game, "hand", a.id)) == 10


# --- 9. Back from the graveyard, as printed ----------------------------------------

def test_a_minion_returned_from_the_graveyard_is_as_printed():
    game, a, _ = _game()
    throne = _make(game, riftclash.RIFTCLASH_THRONE, a.id, ZoneType.HAND)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": throne.id, "from_zone_type": ZoneType.HAND, "to_zone_type": ZoneType.BATTLEFIELD}))
    channeler = _make(game, stormrift.EMBER_CHANNELER, a.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.PT_MODIFICATION, payload={
        "object_id": channeler.id, "power_mod": 6, "toughness_mod": 0, "duration": "permanent"},
        source=channeler.id))
    assert get_power(channeler, game.state) == 8
    _ten_in_hand(game, a.id, 5)

    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": channeler.id}))

    assert channeler.zone == ZoneType.HAND
    assert (get_power(channeler, game.state), get_toughness(channeler, game.state)) == (2, 4)
    assert list(getattr(channeler.state, "pt_modifiers", [])) == []

    _set_mana(a, 10)
    _apply_listed(game, a.id, channeler)
    assert channeler.zone == ZoneType.BATTLEFIELD
    assert (get_power(channeler, game.state), get_toughness(channeler, game.state)) == (2, 4)
    _apply_listed(game, a.id, _make(game, basic.THE_COIN, a.id, ZoneType.HAND))
    assert get_power(channeler, game.state) == 3


# --- 10. Who goes first ---------------------------------------------------------------

def _first_seat(rng_seed: int, global_seed: int) -> str:
    game = Game(mode="hearthstone")
    game.state.rng_seed = rng_seed
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_hearthstone_player(a, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(b, HEROES["Warrior"], HERO_POWERS["Warrior"])
    for card in HEARTHSTONE_DECKS["Mage"]:
        game.add_card_to_library(a.id, card)
    for card in HEARTHSTONE_DECKS["Warrior"]:
        game.add_card_to_library(b.id, card)
    saved = random.getstate()
    try:
        random.seed(global_seed)
        asyncio.run(game.start_game())
    finally:
        random.setstate(saved)
    first = game.turn_manager.turn_order[0]
    coin_holder = next(pid for pid in (a.id, b.id)
                       if any(game.state.objects[oid].name == "The Coin" for oid in _zone(game, "hand", pid)))
    assert coin_holder != first
    return "A" if first == a.id else "B"


def test_the_first_player_comes_from_the_games_seed():
    assert len({_first_seat(7, global_seed) for global_seed in range(6)}) == 1


def test_each_seat_goes_first_for_some_seed():
    assert {_first_seat(seed, seed) for seed in range(20)} == {"A", "B"}


# --- 11. A countered spell -------------------------------------------------------------

def _counterspell(game, owner):
    return _make(game, mage.COUNTERSPELL, owner, ZoneType.BATTLEFIELD)


def _hero_power_modifiers(player):
    return [m for m in player.cost_modifiers if m["card_type"] == CardType.HERO_POWER]


def _check_countered(game, caster, enemy, fireball, yeti, conflagration, life):
    assert fireball.zone == ZoneType.GRAVEYARD
    assert conflagration.zone == ZoneType.GRAVEYARD
    assert yeti.state.damage == 0
    assert enemy.life == life
    assert _hero_power_modifiers(caster) == []


@pytest.mark.parametrize("path", PATHS)
def test_a_countered_spell_goes_to_the_graveyard_and_does_nothing(path):
    if path == "human":
        async def test(game, human, bot, play):
            caster, enemy = game.state.players[human], game.state.players[bot]
            yeti = _make(game, classic.CHILLWIND_YETI, bot, ZoneType.BATTLEFIELD)
            life = enemy.life

            _counterspell(game, bot)
            fireball = _make(game, classic.FIREBALL, human, ZoneType.HAND)
            caster.mana_crystals_available = 4
            ok, message = await play(fireball, [[yeti.id]])
            assert ok, message
            assert caster.mana_crystals_available == 0

            _counterspell(game, bot)
            conflagration = _make(game, riftclash.RIFT_CONFLAGRATION, human, ZoneType.HAND)
            caster.mana_crystals_available = 7
            ok, message = await play(conflagration)
            assert ok, message
            assert caster.mana_crystals_available == 0
            _check_countered(game, caster, enemy, fireball, yeti, conflagration, life)

        _human_match(test)
        return

    game, a, b = _game(("Mage", "Mage"))
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    life = b.life

    _counterspell(game, b.id)
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    _set_mana(a, 4)
    _engine_play(path, game, a.id, fireball)
    assert a.mana_crystals_available == 0

    _counterspell(game, b.id)
    conflagration = _make(game, riftclash.RIFT_CONFLAGRATION, a.id, ZoneType.HAND)
    _set_mana(a, 7)
    _engine_play(path, game, a.id, conflagration)
    assert a.mana_crystals_available == 0
    _check_countered(game, a, b, fireball, yeti, conflagration, life)
