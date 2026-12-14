"""Aetherdrift cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine import Event, EventType
from src.engine.queries import get_power, has_ability
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

DFT = "src.cards.aetherdrift"


def _library(t, names, player=None):
    """Put cards in the library, the first named on top."""
    cards = [t.any_card(name, ZoneType.LIBRARY, player) for name in names]
    library = t.state.zones[f"library_{(player or t.you).id}"]
    library.objects[:] = [c.id for c in cards] + [oid for oid in library.objects if oid not in {c.id for c in cards}]
    return cards


@card_test(DFT, "Stock Up", text_sha="054baec080156c1404f40368bda1198dfa594551a7a90f8f61fd7a5e946e184e")
@covers("Look at the top five cards of your library.",
        "Put two of them into your hand and the rest on the bottom of your library in any order.")
def test_stock_up_takes_two_of_the_top_five_and_bottoms_the_rest():
    t = Table()
    deck = _library(t, ["Island", "Forest", "Swamp", "Mountain", "Plains", "Wastes"])
    stock_up = t.card(DFT, "Stock Up", ZoneType.HAND)
    t.lands("Island", 3)
    t.cast(stock_up)
    shown = []
    with play(t.game):
        t.resolve(answers=[lambda choice: shown.extend(o["id"] for o in choice.options) or [deck[1].id, deck[3].id]])
    assert shown == [c.id for c in deck[:5]]
    assert [c.name for c in t.hand()] == ["Forest", "Mountain"]
    assert [c.name for c in t.library()] == ["Wastes", "Island", "Swamp", "Plains"]
    assert stock_up.zone == ZoneType.GRAVEYARD


def _speed(t, player=None):
    return getattr(t.state.players[(player or t.you).id], "speed", 0)


def _opponent_loses(t, amount=1):
    t.game.emit(Event(type=EventType.DAMAGE, payload={"target": t.opp.id, "amount": amount, "is_combat": True}))


@card_test(DFT, "Burnout Bashtronaut", text_sha="d666bcd65e0e0908ca876ab8ada34457d78fa1bbb9424f234bf16adf2bb34a67")
@covers("Start your engines! (If you have no speed, it starts at 1. It increases once on each of your turns when an opponent loses life. Max speed is 4.)",
        "{2}: This creature gets +1/+0 until end of turn.",
        "Max speed — This creature has double strike.")
def test_burnout_bashtronaut_revs_to_max_speed_and_gains_double_strike():
    t = Table()
    bash = t.card(DFT, "Burnout Bashtronaut", ZoneType.HAND)
    t.lands("Mountain", 3)
    assert _speed(t) == 0
    t.cast(bash)
    t.resolve()
    assert _speed(t) == 1

    with play(t.game):
        _opponent_loses(t)
    _opponent_loses(t)  # once each turn
    assert _speed(t) == 2
    t.state.active_player = t.opp.id
    t.state.turn_number += 1
    _opponent_loses(t)  # not on their turn
    assert _speed(t) == 2
    t.state.active_player = t.you.id
    for speed in (3, 4, 4):  # 4 is the most
        assert not has_ability(bash, "double_strike", t.state) or speed == 4
        t.state.turn_number += 1
        t.game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": -1}))
        assert _speed(t) == speed
    assert has_ability(bash, "double_strike", t.state)

    bash.state.summoning_sickness = False
    t.activate(bash, "{2}")
    with play(t.game):
        t.resolve()
    assert get_power(bash, t.state) == 2


@card_test(DFT, "Monument to Endurance", text_sha="8ba490d89d282a2092f5a6877b9953d1f86927b0991da37f2fb4fbf1d2c8c08d")
@covers("Whenever you discard a card, choose one that hasn't been chosen this turn —",
        "• Draw a card.", "• Create a Treasure token.", "• Each opponent loses 3 life.")
def test_monument_to_endurance_gives_each_mode_once_a_turn_per_discard():
    t = Table()
    t.card(DFT, "Monument to Endurance")
    t.any_card("Island", ZoneType.LIBRARY)
    cards = [t.any_card("Mountain", ZoneType.HAND) for _ in range(4)]

    def discard(card, answer):
        offered = []
        with play(t.game):
            t.game.emit(Event(type=EventType.DISCARD, payload={"player": t.you.id, "object_id": card.id}))
            if answer is not None:
                t.answer(lambda c: offered.extend(o["index"] for o in c.options) or [answer])
        return offered

    assert discard(cards[0], 0) == [0, 1, 2]
    assert [c.name for c in t.hand()].count("Island") == 1  # drew
    assert discard(cards[1], 1) == [1, 2]
    assert [o.name for o in t.battlefield(t.you)] == ["Monument to Endurance", "Treasure"]
    assert discard(cards[2], 2) == [2]
    assert t.life(t.opp) == 17
    discard(cards[3], None)  # all three chosen this turn: nothing asked
    assert t.state.pending_choice is None

    t.state.turn_data.clear()  # a new turn
    t.state.turn_number += 1
    assert discard(t.hand()[0], 2) == [0, 1, 2]


@card_test(DFT, "Monument to Endurance", text_sha="8ba490d89d282a2092f5a6877b9953d1f86927b0991da37f2fb4fbf1d2c8c08d")
@covers("• Create a Treasure token.")
def test_monument_to_endurances_treasure_is_sacrificed_for_one_mana_of_the_colour_chosen():
    from src.engine.mana import ManaType
    t = Table()
    t.card(DFT, "Monument to Endurance")
    card = t.any_card("Mountain", ZoneType.HAND)
    with play(t.game):
        t.game.emit(Event(type=EventType.DISCARD, payload={"player": t.you.id, "object_id": card.id}))
        t.answer([1])  # "Create a Treasure token."
    treasure, = [o for o in t.battlefield(t.you) if o.name == "Treasure"]
    assert [la.ability_id for la in t.offered(treasure)] == ["mana:0:W", "mana:0:U", "mana:0:B", "mana:0:R", "mana:0:G"]
    assert not t.game.mana_system.taps_when_paying(treasure)  # auto-pay never sacrifices it
    t.activate(treasure, "Add {U}")
    assert treasure.zone != ZoneType.BATTLEFIELD
    pool = t.game.mana_system.get_pool(t.you.id)
    assert (pool.get_count(ManaType.BLUE), pool.get_count(ManaType.RED)) == (1, 0)
