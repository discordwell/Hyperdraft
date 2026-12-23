"""Colourless cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import MTG, Table
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


def _registered(t, obj, starts):
    return [la for la in t.offered(obj) if (la.ability_id or "").startswith("activated:") and starts in la.description]


@card_test(MTG, "Monument to Endurance", text_sha="8ba490d89d282a2092f5a6877b9953d1f86927b0991da37f2fb4fbf1d2c8c08d")
@covers("Whenever you discard a card, choose one that hasn't been chosen this turn —",
        "• Draw a card.", "• Create a Treasure token.", "• Each opponent loses 3 life.")
def test_monument_to_endurance_gives_each_mode_once_a_turn_per_discard():
    t = Table()
    t.card("Monument to Endurance")
    t.card("Island", ZoneType.LIBRARY)
    cards = [t.card("Mountain", ZoneType.HAND) for _ in range(4)]

    def discard(card, answer):
        offered = []
        with play(t.game):
            t.happen(Event(type=EventType.DISCARD, payload={"player": t.you.id, "object_id": card.id}))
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


@card_test(MTG, "Monument to Endurance", text_sha="8ba490d89d282a2092f5a6877b9953d1f86927b0991da37f2fb4fbf1d2c8c08d")
@covers("• Create a Treasure token.")
def test_monument_to_endurances_treasure_is_sacrificed_for_one_mana_of_the_colour_chosen():
    from src.engine.mana import ManaType
    t = Table()
    t.card("Monument to Endurance")
    card = t.card("Mountain", ZoneType.HAND)
    with play(t.game):
        t.happen(Event(type=EventType.DISCARD, payload={"player": t.you.id, "object_id": card.id}))
        t.answer([1])  # "Create a Treasure token."
    treasure, = [o for o in t.battlefield(t.you) if o.name == "Treasure"]
    assert [la.ability_id for la in t.offered(treasure)] == ["mana:0:W", "mana:0:U", "mana:0:B", "mana:0:R", "mana:0:G"]
    assert not t.game.mana_system.taps_when_paying(treasure)  # auto-pay never sacrifices it
    t.activate(treasure, "Add {U}")
    assert treasure.zone != ZoneType.BATTLEFIELD
    pool = t.game.mana_system.get_pool(t.you.id)
    assert (pool.get_count(ManaType.BLUE), pool.get_count(ManaType.RED)) == (1, 0)


@card_test(MTG, "Soul-Guide Lantern", text_sha="1b2bcecda3ffe785e74d4d279b5356a914d9b68eaec1df32b6153f5db9cba72b")
@covers("When this artifact enters, exile target card from a graveyard.",
        "{T}, Sacrifice this artifact: Exile each opponent's graveyard.",
        "{1}, {T}, Sacrifice this artifact: Draw a card.")
def test_soul_guide_lantern_exiles_graveyard_cards_or_cycles():
    t = Table()
    theirs = [t.card("Mountain", ZoneType.GRAVEYARD, owner=t.opp) for _ in range(3)]
    lantern = t.card("Soul-Guide Lantern", ZoneType.HAND)
    t.lands("Plains", 1)
    t.cast(lantern)
    with play(t.game):
        t.resolve(answers=[[theirs[0].id]])
    assert theirs[0].zone == ZoneType.EXILE and lantern.zone == ZoneType.BATTLEFIELD
    with play(t.game):
        t.activate(lantern, "Exile each opponent's graveyard")
        t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in theirs) and lantern.zone == ZoneType.GRAVEYARD

    t = Table()
    t.card("Island", ZoneType.LIBRARY)
    lantern = t.card("Soul-Guide Lantern")
    t.lands("Plains", 1)
    with play(t.game):
        t.activate(lantern, "Draw a card")
        t.resolve()
    assert len(t.hand()) == 1 and lantern.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Ugin, Eye of the Storms", text_sha="ed1e85cc7585d6ab4e1a7677029476ac309f88bca6b87d09f065952230574d1e")
@covers("[Loyalty: 7] When you cast this spell, exile up to one target permanent that's one or more colors.",
        "Whenever you cast a colorless spell, exile up to one target permanent that's one or more colors.",
        "+2: You gain 3 life and draw a card.", "0: Add {C}{C}{C}.",
        "−11: Search your library for any number of colorless nonland cards, exile them, then shuffle.",
        "Until end of turn, you may cast those cards without paying their mana costs.")
def test_ugin_exiles_on_casts_and_runs_its_registered_loyalty_abilities():
    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    t.card("Island", ZoneType.LIBRARY)
    ugin = t.card("Ugin, Eye of the Storms", ZoneType.HAND)
    t.lands("Wastes", 7)
    t.cast(ugin)
    with play(t.game):
        t.answer([bear.id])  # as it is cast
    assert bear.zone == ZoneType.EXILE
    t.resolve()
    assert ugin.zone == ZoneType.BATTLEFIELD and ugin.state.counters.get("loyalty") == 7

    # +2 through the registered ability (not the text path): 7 -> 9, 3 life, a card.
    plus = _registered(t, ugin, "+2")
    assert plus, [la.description for la in t.offered(ugin)]
    with play(t.game):
        t.activate(ugin, "+2: You gain 3 life")
        t.resolve()
    assert (ugin.state.counters.get("loyalty"), t.life(), len(t.hand())) == (9, 23, 1)

    # A colourless spell exiles a coloured permanent; the 0 adds {C}{C}{C}.
    t.state.turn_number += 1
    other = t.card(GROUND, owner=t.opp)
    lantern = t.card("Soul-Guide Lantern", ZoneType.HAND)
    t.lands("Wastes", 1)
    t.cast(lantern)
    with play(t.game):
        t.answer([other.id])
    assert other.zone == ZoneType.EXILE
    t.resolve()
    t.activate(ugin, "0: Add")
    t.resolve()
    assert ugin.state.counters.get("loyalty") == 9
    assert t.game.priority_system.mana_system.get_pool(t.you.id).can_pay(
        __import__("src.engine.mana", fromlist=["ManaCost"]).ManaCost.parse("{3}"))

    # −11: colourless nonland cards from the library to exile, then cast free this turn.
    t.state.turn_number += 1
    ugin.state.counters["loyalty"] = 11
    relic = t.card("Soul-Guide Lantern", ZoneType.LIBRARY)
    t.card("Island", ZoneType.LIBRARY)
    with play(t.game):
        t.activate(ugin, "−11")
        t.resolve(answers=[[relic.id]])
    assert relic.zone == ZoneType.EXILE and ugin.zone != ZoneType.BATTLEFIELD
    for land in t.battlefield(t.you):
        land.state.tapped = True
    assert any(la.card_id == relic.id for la in t.legal())  # free: no mana open


@card_test(MTG, "Elixir", text_sha="58cb5030b3aa66425771f4bbd407218c3f65efb3ed855d921e69fdb71d9f7936")
@covers("This artifact enters tapped.",
        "{5}, {T}, Exile this artifact: Shuffle all nonland cards from your graveyard into your library.",
        "You gain life equal to the number of cards shuffled into your library this way.")
def test_elixir_enters_tapped_and_shuffles_the_graveyards_spells_back_for_a_life_each():
    t = Table()
    t.lands("Island", 6)
    spells, land = [t.card(GROUND, ZoneType.GRAVEYARD) for _ in range(3)], t.card("Island", ZoneType.GRAVEYARD)
    theirs = t.card(GROUND, ZoneType.GRAVEYARD, owner=t.opp)
    t.cast(t.card("Elixir", ZoneType.HAND))
    with play(t.game):
        t.resolve()
    elixir = next(o for o in t.battlefield(t.you) if o.name == "Elixir")
    assert elixir.state.tapped
    elixir.state.tapped = False
    with play(t.game):
        t.activate(elixir, "{5}")
        t.resolve()
    assert {c.id for c in spells} <= set(t.state.zones[f"library_{t.you.id}"].objects)
    assert (land.zone, theirs.zone, elixir.zone, t.life()) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, ZoneType.EXILE, 23)


@card_test(MTG, "Feldon's Cane", text_sha="99afee826dc2e4cab4a401763a84f3597abd82efb5f29e78b38f7c5658891706")
@covers("{T}, Exile this artifact: Shuffle your graveyard into your library.")
def test_feldons_cane_shuffles_the_whole_graveyard_back():
    t = Table()
    cane = t.card("Feldon's Cane")
    mine, theirs = [t.card(name, ZoneType.GRAVEYARD) for name in (GROUND, "Island")], t.card(GROUND, ZoneType.GRAVEYARD, owner=t.opp)
    with play(t.game):
        t.activate(cane, "{T}")
        t.resolve()
    assert [c.zone for c in mine] == [ZoneType.LIBRARY] * 2 and theirs.zone == ZoneType.GRAVEYARD and cane.zone == ZoneType.EXILE
