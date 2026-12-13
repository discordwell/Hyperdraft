"""A card's interceptors act from where the card is.

Every card registers its interceptors when it is created, in every zone
(``Game.create_object``). ``queries.interceptor_is_live`` is the one rule for
whether an interceptor applies: one with no duration, or
``while_on_battlefield``, applies while its card is on the battlefield, or to
its own card wherever it is. The pipeline, the queries and the cost queries
all read it.

Regression tests (each failed before the queries and the cost queries read the
rule): Finance cards in the deck changed Traders' numbers; Sorcerer's
Apprentices in a Hearthstone library made every card cost more for a human
Mage and every spell cost less for the bot.
"""
import asyncio
import copy

import pytest

from src.engine.cost_query import get_effective_mana_cost
from src.engine.game import Game
from src.engine.queries import get_power, get_toughness
from src.engine.types import (
    CardType, Characteristics, Event, EventType, Interceptor, InterceptorAction,
    InterceptorPriority, InterceptorResult, ZoneType, new_id,
)


def _make(game, card_def, owner_id, zone):
    return game.create_object(
        name=card_def.name, owner_id=owner_id, zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _move(game, obj, to_zone_type):
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        'object_id': obj.id,
        'from_zone_type': obj.zone,
        'to_zone_type': to_zone_type,
    }))
    assert obj.zone == to_zone_type


# --- Finance ----------------------------------------------------------------

def _finance_game():
    from src.engine.finance import setup_finance_player
    game = Game(mode="finance")
    human, bot = game.add_player("Human"), game.add_player("Bot")
    for player in (human, bot):
        setup_finance_player(game, player)
    return game, human, bot


def _finance_card(name):
    from src.cards.finance import FINANCE_CARDS
    return FINANCE_CARDS[name]


def test_hft_feed_colocation_in_the_library_does_not_pump_a_trader_in_play():
    game, human, _ = _finance_game()
    for _ in range(2):
        game.add_card_to_library(human.id, _finance_card("HFT Feed Colocation"))
    chaser = _make(game, _finance_card("Retail Flow Chaser"), human.id, ZoneType.BATTLEFIELD)

    assert (get_power(chaser, game.state), get_toughness(chaser, game.state)) == (1, 2)


def test_hft_feed_colocation_on_the_battlefield_still_pumps_a_trader():
    """Guard: the static works where it should."""
    game, human, _ = _finance_game()
    _make(game, _finance_card("HFT Feed Colocation"), human.id, ZoneType.BATTLEFIELD)
    game.add_card_to_library(human.id, _finance_card("HFT Feed Colocation"))
    chaser = _make(game, _finance_card("Retail Flow Chaser"), human.id, ZoneType.BATTLEFIELD)

    assert (get_power(chaser, game.state), get_toughness(chaser, game.state)) == (2, 2)


def test_risk_manager_reads_its_printed_numbers_with_the_quant_deck_in_library_and_hand():
    from src.cards.finance import FINANCE_DECKS
    game, _, bot = _finance_game()
    for card_def in FINANCE_DECKS["FINA_quant"]():
        game.add_card_to_library(bot.id, card_def)
    library = game.state.zones[f"library_{bot.id}"].objects
    for oid in list(library[:7]):
        _move(game, game.state.objects[oid], ZoneType.HAND)
    risk_manager = next(game.state.objects[oid] for oid in library
                        if game.state.objects[oid].name == "Risk Manager")
    _move(game, risk_manager, ZoneType.BATTLEFIELD)

    assert len(game.state.zones[f"hand_{bot.id}"].objects) == 7
    assert (get_power(risk_manager, game.state), get_toughness(risk_manager, game.state)) == (1, 4)


# --- Hearthstone ------------------------------------------------------------

def _mage_card(name):
    from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
    return next(c for c in HEARTHSTONE_DECKS["Mage"] if c.name == name)


def _mage_game(apprentices_in_library=2):
    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES
    game = Game(mode="hearthstone")
    mage, bot = game.add_player("Mage"), game.add_player("Bot")
    game.setup_hearthstone_player(mage, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(bot, HEROES["Warrior"], HERO_POWERS["Warrior"])
    for _ in range(apprentices_in_library):
        game.add_card_to_library(mage.id, _mage_card("Sorcerer's Apprentice"))
    game.state.active_player = mage.id
    return game, mage


def _play(game, card, player, mana):
    player.mana_crystals = player.mana_crystals_available = mana
    asyncio.run(game.turn_manager._execute_human_card_play(card.id, player.id))


def test_human_mage_casts_mana_wyrm_with_one_mana_while_apprentices_are_in_the_library():
    game, mage = _mage_game()
    wyrm = _make(game, _mage_card("Mana Wyrm"), mage.id, ZoneType.HAND)

    _play(game, wyrm, mage, mana=1)

    assert mage.cost_modifiers == []
    assert wyrm.zone == ZoneType.BATTLEFIELD
    assert mage.mana_crystals_available == 0


def test_bot_fireball_cost_follows_an_apprentice_in_and_out_of_play():
    from src.engine.hearthstone_legal_actions import _mana_cost
    game, mage = _mage_game()
    fireball = _make(game, _mage_card("Fireball"), mage.id, ZoneType.HAND)

    def cost():
        return _mana_cost(fireball, game.state, mage.id)

    assert cost() == 4  # two Apprentices in the library

    apprentice = _make(game, _mage_card("Sorcerer's Apprentice"), mage.id, ZoneType.HAND)
    _play(game, apprentice, mage, mana=2)
    assert apprentice.zone == ZoneType.BATTLEFIELD
    assert cost() == 3

    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': apprentice.id}))
    assert apprentice.zone == ZoneType.GRAVEYARD
    assert cost() == 4

    second = _make(game, _mage_card("Sorcerer's Apprentice"), mage.id, ZoneType.HAND)
    _play(game, second, mage, mana=2)
    assert cost() == 3
    _move(game, second, ZoneType.HAND)  # bounced
    assert cost() == 4
    _play(game, second, mage, mana=2)  # replayed
    assert second.zone == ZoneType.BATTLEFIELD
    assert cost() == 3


def test_a_minion_summoned_onto_the_battlefield_applies_its_cost_aura_once():
    game, mage = _mage_game(apprentices_in_library=0)
    apprentice = _make(game, _mage_card("Sorcerer's Apprentice"), mage.id, ZoneType.BATTLEFIELD)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        'object_id': apprentice.id,
        'from_zone_type': ZoneType.BATTLEFIELD,
        'to_zone_type': ZoneType.BATTLEFIELD,
    }))

    assert [m['source'] for m in mage.cost_modifiers] == [apprentice.id]


def test_a_card_with_two_cost_auras_keeps_both_modifiers():
    """Yuki Tsukumo's shape: instants and sorceries each cost 1 less."""
    from src.cards.interceptor_helpers import make_cost_reduction_aura
    from src.engine.types import CardDefinition

    def setup(obj, state):
        return (make_cost_reduction_aura(obj, CardType.INSTANT, 1, floor=1, state=state)
                + make_cost_reduction_aura(obj, CardType.SORCERY, 1, floor=1, state=state))

    card_def = CardDefinition(name="Two Auras", mana_cost="{3}", setup_interceptors=setup,
                              characteristics=Characteristics(types={CardType.CREATURE}, power=1, toughness=1))
    game = Game()
    player = game.add_player("P1")

    def kinds():
        return sorted(m['card_type'].name for m in player.cost_modifiers)

    in_play = _make(game, card_def, player.id, ZoneType.BATTLEFIELD)
    assert kinds() == ['INSTANT', 'SORCERY']
    _move(game, in_play, ZoneType.GRAVEYARD)
    assert kinds() == []
    in_hand = _make(game, card_def, player.id, ZoneType.HAND)
    assert kinds() == []
    _move(game, in_hand, ZoneType.BATTLEFIELD)
    assert kinds() == ['INSTANT', 'SORCERY']


# --- The rule, on hand-built interceptors -----------------------------------

def _mtg_game():
    game = Game()
    return game, game.add_player("P1"), game.add_player("P2")


def _creature(game, owner_id, zone=ZoneType.BATTLEFIELD, power=2, toughness=2):
    return game.create_object(
        name="Bear", owner_id=owner_id, zone=zone,
        characteristics=Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness),
    )


def _register(game, source, event_type, handler, duration):
    interceptor = Interceptor(
        id=new_id(), source=source.id, controller=source.controller,
        priority=InterceptorPriority.QUERY,
        filter=lambda event, state: event.type == event_type,
        handler=handler, duration=duration,
    )
    game.register_interceptor(interceptor, source)
    return interceptor


def _plus_power(n):
    def handler(event, state):
        new_event = event.copy()
        new_event.payload['value'] = event.payload['value'] + n
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)
    return handler


def _reduce_cost(n):
    def handler(event, state):
        new_event = event.copy()
        new_event.payload['reduction'] = event.payload['reduction'] + n
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)
    return handler


def test_an_end_of_turn_pump_from_a_resolved_instant_in_the_graveyard_still_applies():
    """Guard: a duration other than while_on_battlefield is live in any zone."""
    game, p1, _ = _mtg_game()
    bear = _creature(game, p1.id)
    instant = game.create_object(name="Giant Growth", owner_id=p1.id, zone=ZoneType.GRAVEYARD,
                                 characteristics=Characteristics(types={CardType.INSTANT}))
    _register(game, instant, EventType.QUERY_POWER, _plus_power(3), 'end_of_turn')

    assert get_power(bear, game.state) == 5


def test_a_power_query_from_a_card_in_hand_applies_to_that_card_and_no_other():
    game, p1, _ = _mtg_game()
    in_hand = _creature(game, p1.id, zone=ZoneType.HAND, power=1)
    in_play = _creature(game, p1.id, power=2)
    _register(game, in_hand, EventType.QUERY_POWER, _plus_power(4), 'while_on_battlefield')

    assert get_power(in_hand, game.state) == 5
    assert get_power(in_play, game.state) == 2


def test_a_cost_reduction_from_a_card_in_the_library_lowers_only_that_cards_cost():
    game, p1, _ = _mtg_game()
    in_library = game.create_object(name="Reducer", owner_id=p1.id, zone=ZoneType.LIBRARY,
                                    characteristics=Characteristics(types={CardType.CREATURE}, mana_cost="{3}{R}"))
    other = game.create_object(name="Other", owner_id=p1.id, zone=ZoneType.HAND,
                               characteristics=Characteristics(types={CardType.CREATURE}, mana_cost="{3}{R}"))
    _register(game, in_library, EventType.QUERY_COST, _reduce_cost(2), 'while_on_battlefield')

    assert get_effective_mana_cost(other, p1.id, game.state).generic == 3
    assert get_effective_mana_cost(in_library, p1.id, game.state).generic == 1


@pytest.mark.parametrize("duration", [None, '', 'while_on_battlefield', 'forever', 'end_of_turn',
                                      'until_leaves', 'permanent'])
@pytest.mark.parametrize("where", ['battlefield', 'library', 'gone'])
def test_with_no_subject_the_rule_is_the_pipelines_old_gate(duration, where):
    """What must not change: the pipeline picks TRANSFORM, PREVENT and REACT
    interceptors as it did before the rule moved to ``queries``."""
    from src.engine.queries import interceptor_is_live
    game, p1, _ = _mtg_game()
    source = _creature(game, p1.id, zone=ZoneType.LIBRARY if where == 'library' else ZoneType.BATTLEFIELD)
    interceptor = Interceptor(id=new_id(), source=source.id, controller=p1.id,
                              priority=InterceptorPriority.REACT, filter=lambda e, s: True,
                              handler=lambda e, s: None, duration=duration)
    if where == 'gone':
        del game.state.objects[source.id]

    old_is_active = (duration or 'while_on_battlefield') != 'while_on_battlefield' or where == 'battlefield'
    assert interceptor_is_live(interceptor, game.state) == old_is_active


# --- Temporal Horizons suspend cards (a guard) ------------------------------

def test_temporal_horizons_cards_in_a_library_run_no_handler():
    """Guard, not a regression test: probed at the wave base, the pipeline
    already idled these. The CORE-1 fixture decks hold 10 Temporal Horizons
    cards that register 34 REACT interceptors from the library. Five of them
    (Chrono-Berserker, Entropy Wraith, Rift Elemental, Suspended Island, Time
    Rager) have filters that accept the events below; none may act."""
    from src.cards import ALL_CARDS
    from src.decks import standard_decks
    from src.decks.deck import load_deck

    game, p1, p2 = _mtg_game()
    for card in load_deck(ALL_CARDS, standard_decks.MONO_RED_AGGRO):
        game.add_card_to_library(p1.id, card)
    for card in load_deck(ALL_CARDS, standard_decks.DIMIR_CONTROL):
        game.add_card_to_library(p2.id, card)
    state = game.state

    in_library = [i for i in state.interceptors.values()
                  if i.source in state.objects and state.objects[i.source].zone == ZoneType.LIBRARY]
    assert len({state.objects[i.source].name for i in in_library}) >= 10

    ran = []
    for interceptor in in_library:
        def record(event, s, _name=state.objects[interceptor.source].name):
            ran.append((_name, event.type))
            return InterceptorResult(action=InterceptorAction.PASS)
        interceptor.handler = record
        interceptor.effect_fn = lambda event, s, _name=state.objects[interceptor.source].name: ran.append(_name) or []

    accepted = set()
    for pid in (p1.id, p2.id):
        entering = _creature(game, pid, zone=ZoneType.HAND)
        timed = _creature(game, pid)
        timed.state.counters['time'] = 3
        exiled = _creature(game, pid, zone=ZoneType.EXILE)
        events = [
            Event(type=EventType.ZONE_CHANGE, payload={'object_id': entering.id, 'from_zone_type': ZoneType.HAND,
                                                       'to_zone_type': ZoneType.BATTLEFIELD}),
            Event(type=EventType.COUNTER_REMOVED, payload={'object_id': timed.id, 'counter_type': 'time', 'amount': 1}),
            Event(type=EventType.SPELL_CAST, payload={'spell_id': exiled.id, 'caster': pid, 'controller': pid,
                                                      'from_zone': ZoneType.EXILE}, controller=pid),
            Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': entering.id}),
            Event(type=EventType.PHASE_START, payload={'phase': 'upkeep', 'player': pid}),
            Event(type=EventType.PHASE_START, payload={'phase': 'end_step', 'player': pid}),
        ]
        state.active_player = pid
        for event in events:
            accepted |= {state.objects[i.source].name for i in in_library if _accepts(i, event, state)}
            game.emit(event)

    assert accepted >= {"Chrono-Berserker", "Entropy Wraith", "Rift Elemental", "Suspended Island", "Time Rager"}
    assert ran == []


def _accepts(interceptor, event, state):
    try:
        return bool(interceptor.filter(event, state))
    except Exception:
        return False
