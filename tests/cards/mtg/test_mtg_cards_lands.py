"""Lands of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import re

from mtg_card_kit import MTG, Table
from mtg_small_cards import CARDS
from src.cards.card_factories import make_land
from src.engine.queries import get_power, get_toughness, is_creature
from src.engine.types import CardType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


def _play_land(t, name):
    land = t.card(name, ZoneType.HAND)
    t.play_land(land)
    t.resolve()
    return land


@card_test(MTG, "Ba Sing Se", text_sha="f98a8356a791e2a1331f85acde7843552ae7bd61e55f7641773cbc67841cc626")
@covers("This land enters tapped unless you control a basic land.", "{T}: Add {G}.", "{2}{G}, {T}: Earthbend 2.",
        "Activate only as a sorcery. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)")
def test_ba_sing_se_enters_tapped_without_a_basic_and_earthbends_2():
    from src.engine.queries import get_power, is_creature
    t = Table()
    assert _play_land(t, "Ba Sing Se").state.tapped

    t = Table()
    forests = t.lands("Forest", 3)
    city = _play_land(t, "Ba Sing Se")
    assert not city.state.tapped
    assert "Activate Ba Sing Se: {T}: Add {G}." in [la.description for la in t.offered(city)]
    with play(t.game):
        t.activate(city, "Earthbend 2")
        t.resolve(answers=[[forests[0].id]])
    assert is_creature(forests[0], t.state) and get_power(forests[0], t.state) == 2


@card_test(MTG, "Agna Qel'a", text_sha="088e87e7cbb624622f7bd99a35f33aed53a19a4a26a3b8c2f7f39204304fffbe")
@covers("This land enters tapped unless you control a basic land.", "{T}: Add {U}.",
        "{2}{U}, {T}: Draw a card, then discard a card.")
def test_agna_qela_enters_tapped_without_a_basic_and_loots():
    t = Table()
    assert _play_land(t, "Agna Qel'a").state.tapped

    t = Table()
    t.lands("Island", 2)
    t.card("Plains", ZoneType.LIBRARY)
    spare = t.card("Mountain", ZoneType.HAND)
    water = _play_land(t, "Agna Qel'a")
    assert not water.state.tapped
    assert "Activate Agna Qel'a: {T}: Add {U}." in [la.description for la in t.offered(water)]
    t.lands("Island", 1)
    with play(t.game):
        t.activate(water, "Draw a card")
        t.resolve(answers=[[spare.id]])
    assert [c.name for c in t.hand()] == ["Plains"] and spare.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Fabled Passage", text_sha="15665157865df6ac130e447ecf9d2111431b58fe506e1aad0c94d16472bdbe42")
@covers("{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        "Then if you control four or more lands, untap that land.")
def test_fabled_passage_fetches_a_basic_that_untaps_with_four_lands():
    for others, untapped in ((2, False), (3, True)):
        t = Table()
        t.lands("Forest", others)
        basic = t.card("Mountain", ZoneType.LIBRARY)
        passage = t.card("Fabled Passage")
        t.activate(passage, "Search")
        with play(t.game):
            t.resolve(answers=[[basic.id]])
        assert passage.zone == ZoneType.GRAVEYARD
        assert (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, not untapped), others


@card_test(MTG, "Promising Vein", text_sha="eb72b443a81e17b7f6d0ab733527f8b02f40c7f0e3bebd56fa9fb6b9d9797d46")
@covers("{T}: Add {C}.",
        "{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.")
def test_promising_vein_taps_for_colourless_and_cracks_for_a_basic():
    t = Table()
    vein = t.card("Promising Vein")
    t.lands("Forest", 1)
    basic = t.card("Forest", ZoneType.LIBRARY)
    t.card("Rockface Village", ZoneType.LIBRARY)  # not basic
    assert "Activate Promising Vein: {T}: Add {C}." in [la.description for la in t.offered(vein)]
    t.activate(vein, "Search")
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o.get("id") if isinstance(o, dict) else o for o in c.options) or [basic.id]])
    assert offered == [basic.id]
    assert vein.zone == ZoneType.GRAVEYARD and (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, True)


@card_test(MTG, "Multiversal Passage", text_sha="f43a5dbfe2e89b94d6000d2f2b0be4b38eeb359e6dd949df1a8e587739c6d257")
@covers("As this land enters, choose a basic land type.", "Then you may pay 2 life.",
        "If you don't, it enters tapped.", "This land is the chosen type.")
def test_multiversal_passage_becomes_the_chosen_type_and_enters_tapped_unless_you_pay():
    t = Table()
    passage = t.card("Multiversal Passage", ZoneType.HAND)
    with play(t.game):
        t.play_land(passage)
        t.answer([1], [True])  # Island; pay 2 life
    assert (passage.zone, passage.state.tapped, t.life()) == (ZoneType.BATTLEFIELD, False, 18)
    assert [la.description for la in t.offered(passage)] == ["Activate Multiversal Passage: {T}: Add {U}."]

    t = Table()
    passage = t.card("Multiversal Passage", ZoneType.HAND)
    t.play_land(passage)
    t.answer([4], [False])  # Forest; keep the life
    assert (passage.state.tapped, t.life()) == (True, 20)
    passage.state.tapped = False
    assert [la.description for la in t.offered(passage)] == ["Activate Multiversal Passage: {T}: Add {G}."]


@card_test(MTG, "Mistrise Village", text_sha="045052e7be9c8bb937410c811934ec65f9e11d23e0717bdbfda522d81ca265fa")
@covers("This land enters tapped unless you control a Mountain or a Forest.", "{T}: Add {U}.",
        "{U}, {T}: The next spell you cast this turn can't be countered.")
def test_mistrise_village_enters_tapped_without_mountain_or_forest_and_protects_the_next_spell():
    t = Table()
    village = t.card("Mistrise Village", ZoneType.HAND)
    t.play_land(village)
    assert village.state.tapped

    t = Table()
    t.lands("Forest", 2)
    village = t.card("Mistrise Village", ZoneType.HAND)
    t.play_land(village)
    assert not village.state.tapped
    assert "Activate Mistrise Village: {T}: Add {U}." in [la.description for la in t.offered(village)]
    t.lands("Island", 1)
    t.activate(village, "can't be countered")
    t.resolve()
    bear = t.card(GROUND, ZoneType.HAND)
    t.cast(bear)
    quench = t.card("It'll Quench Ya!", ZoneType.HAND, owner=t.opp)
    t.lands("Island", 2, owner=t.opp)
    t.cast(quench, [bear.id], player=t.opp)
    t.resolve()  # no {2} left to pay: countered, unless it can't be
    assert bear.zone == ZoneType.BATTLEFIELD

    bear2 = t.card(GROUND, ZoneType.HAND)  # the one after it can be countered
    t.lands("Forest", 2)
    t.cast(bear2)
    quench2 = t.card("It'll Quench Ya!", ZoneType.HAND, owner=t.opp)
    t.lands("Island", 2, owner=t.opp)
    t.cast(quench2, [bear2.id], player=t.opp)
    t.resolve()
    assert bear2.zone == ZoneType.GRAVEYARD


def _creature_land_attacks(name, cost, answers=(), setup=lambda t: None):
    """The land becomes a creature by its own ability and attacks; the table afterwards, and the land."""
    t = Table()
    setup(t)
    land = t.card(name)
    for basic, n in cost.items():
        t.lands(basic, n)
    assert not is_creature(land, t.state)
    t.activate(land, "becomes a")
    t.resolve()
    assert is_creature(land, t.state) and CardType.LAND in land.characteristics.types
    t.attack(land, answers=answers)
    return t, land


def test_restless_anchorage_flies_in_as_a_2_3_and_makes_a_map():
    t, land = _creature_land_attacks("Restless Anchorage", {"Plains": 2, "Island": 2})
    assert (get_power(land, t.state), get_toughness(land, t.state)) == (2, 3) and t.life(t.opp) == 18
    assert [o.name for o in t.battlefield(t.you) if o.state.is_token] == ["Map"]


def test_restless_reef_mills_the_player_it_is_told_to():
    t, _ = _creature_land_attacks("Restless Reef", {"Island": 2, "Swamp": 2}, [lambda choice: [choice.options[1]]],
                                  lambda t: [t.card("Forest", ZoneType.LIBRARY, t.opp) for _ in range(6)])
    assert t.life(t.opp) == 16 and (len(t.graveyard(t.opp)), len(t.library(t.opp))) == (4, 2)


def test_restless_cottage_makes_food_and_exiles_a_card_from_a_graveyard():
    t, _ = _creature_land_attacks("Restless Cottage", {"Swamp": 2, "Forest": 2}, [lambda choice: [choice.options[0]["id"]]],
                                  lambda t: t.card("Forest", ZoneType.GRAVEYARD, t.opp))
    assert t.life(t.opp) == 16 and t.graveyard(t.opp) == [] and [c.name for c in t.exile()] == ["Forest"]
    assert [o.name for o in t.battlefield(t.you) if o.state.is_token] == ["Food"]


def test_demolition_field_trades_itself_for_a_nonbasic_and_both_players_fetch():
    t = Table()
    theirs, basic = t.card("Restless Reef", owner=t.opp), t.card("Island", owner=t.opp)
    mine, yours = t.card("Forest", ZoneType.LIBRARY), t.card("Swamp", ZoneType.LIBRARY, t.opp)
    field = t.card("Demolition Field")
    t.lands("Plains", 2)
    t.activate(field, "Destroy target nonbasic land", [theirs.id])
    t.resolve(answers=[lambda c: c.options[:1]] * 2)
    assert (field.zone, theirs.zone, basic.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
    assert mine.zone == yours.zone == ZoneType.BATTLEFIELD


def test_a_land_that_is_a_creature_already_still_wakes_itself():
    """Reported 2026-12-24: a Soulstone Sanctuary that Badgermole Cub had made a creature had lost its {4}."""
    wakes = [name for name, card in CARDS.items() if "land becomes a" in (card.text or "")]
    assert {"Soulstone Sanctuary", "Restless Cottage", "Restless Anchorage", "Restless Reef"} <= set(wakes)
    for name in wakes:
        t = Table()
        land, city = t.card(name), t.card("Ba Sing Se")
        for basic in ("Plains", "Island", "Swamp", "Forest"):
            t.lands(basic, 4)
        t.activate(city, "Earthbend 2")
        t.resolve(answers=[[land.id]])
        assert (get_power(land, t.state), get_toughness(land, t.state)) == (2, 2)
        t.activate(land, "becomes a")
        t.resolve()
        power, toughness = CARDS[name].text.split("becomes a ")[1].split()[0].split("/")
        assert (get_power(land, t.state), get_toughness(land, t.state)) == (int(power) + 2, int(toughness) + 2), name
        assert not [la for la in t.offered(land) if "becomes a" in la.description], f"{name} is that creature already"


def test_what_taps_itself_for_its_ability_pays_none_of_the_mana():
    """Reported 2026-12-24: Demolition Field went off with one other land, its own mana paying for the second. Every card
    of the decks and every small one that can be tapped for mana and taps itself for an ability with a cost in mana."""
    rainbow, seen = make_land(name="Rainbow", text="{T}: Add one mana of any color."), set()

    def offered(name: str, nth: int, lands: int) -> bool:
        t = Table()
        thing = t.card(name)
        for other in (t.opp, t.you):  # to aim at, or to tap for the cost
            t.card(GROUND, owner=other)
            t.card("Restless Reef", owner=other).state.tapped = True
        for _ in range(lands):
            t.put(rainbow)
        return f"activated:{nth}" in [la.ability_id for la in t.offered(thing)]

    for name, card in CARDS.items():
        if not re.search(r"\}, \{T\}", card.text or ""):
            continue
        for nth, ability in enumerate(Table().card(name).state.activated_abilities):
            if ability.requires_tap and ability.mana_cost:
                needs = ability.mana_cost.mana_value
                assert offered(name, nth, needs), f"{name}: {needs} other lands pay for it"
                assert not offered(name, nth, needs - 1), f"{name}: {needs - 1} other lands do not"
                seen.add(name)
    assert {"Demolition Field", "Promising Vein", "Agna Qel'a", "Ba Sing Se", "Mistrise Village"} <= seen
