"""Lorwyn Eclipsed cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import pytest
from mtg_card_kit import Table

from src.engine.stack import TriggeredStackItem
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

ECL = "src.cards.lorwyn_eclipsed"
FDN = "src.cards.foundations"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_unforgiving_aim_destroys_a_printed_flyer_and_offers_no_ground_creature():
    t = Table()
    flyer = t.card(*FLYER, owner=t.opp)
    bear = t.card(*GROUND, owner=t.opp)
    aim = t.card(ECL, "Unforgiving Aim", ZoneType.HAND)
    t.lands("Forest", 3)
    t.cast(aim)
    offered = []
    t.resolve(answers=[[0], lambda choice: offered.extend(choice.options) or [flyer.id]])
    assert offered == [flyer.id]
    assert (flyer.zone, bear.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)


# --- Cards wired by MTG-6 ------------------------------------------------------

def _minus(obj) -> int:
    return obj.state.counters.get("-1/-1", 0)


@card_test(ECL, "Requiting Hex", text_sha="4295850bf1bbd8048f4fa5180f560f23cd65977e0f05244a07b975ae4094f099")
@covers("As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)",
        "Destroy target creature with mana value 2 or less.",
        "If this spell's additional cost was paid, you gain 2 life.")
def test_requiting_hex_destroys_a_two_drop_and_gains_2_when_blighted():
    """The blighted cast is its own action; which creature of yours takes the
    counter is asked as it is cast."""
    t = Table()
    mine, other = t.card(*FLYER), t.card(*GROUND)
    bear = t.card(*GROUND, owner=t.opp)
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    assert [la.description for la in t.offered(hex_)] == ["Cast Requiting Hex", "Cast Requiting Hex (blight 1)"]
    t.cast(hex_, [bear.id], ability_id="hand:additional")
    with play(t.game):
        t.answer([mine.id])  # blight 1 as it is cast
    assert (_minus(mine), _minus(other)) == (1, 0)
    with play(t.game):
        t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 22)

    t = Table()
    t.card(*FLYER)
    bear = t.card(*GROUND, owner=t.opp)
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(hex_, [bear.id])  # the plain cast asks nothing
    assert t.state.pending_choice is None
    t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 20)


def test_requiting_hex_is_not_offered_without_a_creature_of_mana_value_2_or_less():
    t = Table()
    t.card(ECL, "Sear", ZoneType.GRAVEYARD)
    t.any_card("Serra Angel", owner=t.opp)  # mana value 5
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    assert t.offered(hex_) == []


TLA = "src.cards.avatar_tla"


def _their_turn_cast(t, module, name, *targets, lands="Mountain", n=2):
    """The opponent casts `name` with its own lands."""
    spell = t.card(module, name, ZoneType.HAND, owner=t.opp)
    for _ in range(n):
        t.any_card(lands, owner=t.opp)
    t.cast(spell, *targets, player=t.opp)
    return spell


@card_test(ECL, "Hexing Squelcher", text_sha="5740fb631b40db863c407f822fa725a26543381f03e40476c805dbabd539470d")
@covers("This spell can't be countered.", "Ward—Pay 2 life.", "Spells you control can't be countered.",
        'Other creatures you control have "Ward—Pay 2 life."')
def test_hexing_squelcher_cannot_be_countered_and_wards_your_creatures_for_2_life():
    # This spell can't be countered.
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    squelcher = _their_turn_cast(t, ECL, "Hexing Squelcher")
    t.lands("Island", 2)
    t.cast(t.card(TLA, "It'll Quench Ya!", ZoneType.HAND), [squelcher.id])
    t.resolve()
    assert squelcher.zone == ZoneType.BATTLEFIELD

    # Spells you control can't be countered (while it is on the battlefield).
    t = Table()
    t.card(ECL, "Hexing Squelcher")
    bear = t.card(*GROUND, ZoneType.HAND)
    t.lands("Forest", 2)
    t.cast(bear)
    _their_turn_cast(t, TLA, "It'll Quench Ya!", [bear.id], lands="Island")
    t.resolve()
    assert bear.zone == ZoneType.BATTLEFIELD

    # Ward—Pay 2 life, on it and on your other creatures: paid, the spell resolves; not paid, it is countered.
    for warded, pays in (("squelcher", True), ("squelcher", False), ("bear", False)):
        t = Table()
        squelcher = t.card(ECL, "Hexing Squelcher")
        bear = t.card(*GROUND)
        target = squelcher if warded == "squelcher" else bear
        strike = _their_turn_cast(t, TLA, "Lightning Strike", [target.id])
        with play(t.game):
            t.answer(["pay" if pays else "decline"])
            t.resolve()
        assert target.zone == (ZoneType.GRAVEYARD if pays else ZoneType.BATTLEFIELD), (warded, pays)
        assert t.life(t.opp) == (18 if pays else 20)
        assert strike.zone == ZoneType.GRAVEYARD


@card_test(ECL, "Sapling Nursery", text_sha="02fa2d8fd6c2c4dca8a31719be281c9561afa8665d7770cfd8d5373fe6a4504a")
@covers("Affinity for Forests (This spell costs {1} less to cast for each Forest you control.)",
        "Landfall — Whenever a land you control enters, create a 3/4 green Treefolk creature token with reach.",
        "{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.")
def test_sapling_nursery_costs_less_per_forest_makes_treefolk_and_hardens_them():
    from src.engine.queries import has_ability
    t = Table()
    nursery = t.card(ECL, "Sapling Nursery", ZoneType.HAND)  # {6}{G}{G}
    forests = t.lands("Forest", 6)
    t.cast(nursery)  # {G}{G} after six Forests
    t.resolve()
    assert nursery.zone == ZoneType.BATTLEFIELD

    land = t.any_card("Forest", ZoneType.HAND)
    with play(t.game):
        t.enter(land)
        t.resolve()
    treefolk = [o for o in t.battlefield(t.you) if "Treefolk" in o.characteristics.subtypes]
    assert len(treefolk) == 1 and (treefolk[0].characteristics.power, treefolk[0].characteristics.toughness) == (3, 4)
    assert has_ability(treefolk[0], "reach", t.state)

    bear = t.card(*GROUND)
    with play(t.game):
        t.activate(nursery, "Exile this enchantment")
        t.resolve()
    assert nursery.zone == ZoneType.EXILE
    assert all(has_ability(o, "indestructible", t.state) for o in treefolk + forests)
    assert not has_ability(bear, "indestructible", t.state)


def test_sapling_nursery_is_exiled_to_pay_its_printed_cost():
    """A guard (it passes at the base too): its ability is registered with the
    printed cost "{1}{G}, Exile this enchantment", which the cost parser reads
    since MTG-19, in place of "Exile this card"."""
    t = Table()
    nursery = t.card(ECL, "Sapling Nursery")
    t.lands("Forest", 2)
    offers = [la for la in t.offered(nursery) if la.type.name == "ACTIVATE_ABILITY"]
    assert [la.description for la in offers] == [
        "Activate Sapling Nursery: {1}{G}, Exile this enchantment: Treefolk and Forests you control gain "
        "indestructible until end of turn."]
    t.activate(nursery, "Exile this enchantment")
    assert nursery.zone == ZoneType.EXILE and all(land.state.tapped for land in t.battlefield(t.you))


@card_test(ECL, "Sear", text_sha="77dbe1bd7f48f593cd0161b8a17e89386814fb5c956092e577550e198977d4ee")
@covers("Sear deals 4 damage to target creature or planeswalker.")
def test_sear_deals_4_to_a_creature_and_is_not_offered_without_one():
    t = Table()
    sear = t.card(ECL, "Sear", ZoneType.HAND)
    t.lands("Mountain", 2)
    assert t.offered(sear) == []  # mtg.play.md break 9: no creature or planeswalker, no Sear
    giant = t.any_card("Fire Elemental", owner=t.opp)  # a 5/4
    assert [la.description for la in t.offered(sear)] == ["Cast Sear"]
    t.cast(sear)  # no target given: the engine asks, and offers no player
    assert [o["id"] for o in t.state.pending_choice.options] == [giant.id]
    t.answer([giant.id])
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.GRAVEYARD


@card_test(ECL, "Spell Snare", text_sha="11e44ff4907ec02e915951fe5a1813d3d9ed702037abb5e3422ca8d30fbdbba8")
@covers("Counter target spell with mana value 2.")
def test_spell_snare_counters_only_a_two_mana_spell():
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    bear = _their_turn_cast(t, FDN, "Bear Cub", lands="Forest")  # mana value 2
    snare = t.card(ECL, "Spell Snare", ZoneType.HAND)
    t.lands("Island", 1)
    t.cast(snare, [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD

    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    elemental = t.any_card("Fire Elemental", ZoneType.HAND, owner=t.opp)  # mana value 5
    t.lands("Mountain", 5, owner=t.opp)
    t.cast(elemental, player=t.opp)
    snare = t.card(ECL, "Spell Snare", ZoneType.HAND)
    t.lands("Island", 1)
    assert t.offered(snare) == []  # only a mana value 5 spell on the stack


@card_test(ECL, "Formidable Speaker", text_sha="f8fda61d169ddd592f7cb0cb970f7379bea7289520a2015147485856743f8d90")
@covers("When this creature enters, you may discard a card.",
        "If you do, search your library for a creature card, reveal it, put it into your hand, then shuffle.",
        "{1}, {T}: Untap another target permanent.")
def test_formidable_speaker_trades_a_discard_for_a_creature_and_untaps():
    t = Table()
    bear = t.card(*GROUND, ZoneType.LIBRARY)
    t.any_card("Island", ZoneType.LIBRARY)
    spare = t.any_card("Mountain", ZoneType.HAND)
    speaker = t.card(ECL, "Formidable Speaker", ZoneType.HAND)
    forests = t.lands("Forest", 4)
    t.cast(speaker)
    with play(t.game):
        t.resolve(answers=[[spare.id], [bear.id]])
    assert spare.zone == ZoneType.GRAVEYARD and bear.zone == ZoneType.HAND

    speaker.entered_zone_at = -1
    speaker.state.summoning_sickness = False
    tapped = forests[0]
    assert tapped.state.tapped
    t.activate(speaker, "Untap", [tapped.id])
    t.resolve()
    assert not tapped.state.tapped and speaker.state.tapped


# --- Cards that walk the stack --------------------------------------------------

@pytest.mark.parametrize("module, name", [(ECL, "Hexing Squelcher"), ("src.cards.tarkir_dragonstorm", "Mistrise Village")])
def test_a_spell_cast_while_a_triggered_ability_waits_cant_be_countered(module, name):
    """Regression: these cards read every item on the stack, and a triggered ability had no card to read. A match on
    the site died there with Hexing Squelcher in play and any ability waiting."""
    t = Table()
    source = t.card(module, name)
    waiting = TriggeredStackItem(id="", controller=t.you.id, source_id=source.id, source_card_name=name,
                                 trigger_event=Event(type=EventType.TURN_START), effect_fn=lambda event, state: [])
    t.game.stack.push(waiting)
    t.lands("Mountain", 1)
    if name == "Mistrise Village":
        t.lands("Island", 1)
        t.activate(source, "can't be countered")
        t.resolve()
        t.game.stack.push(waiting)
    shock = t.any_card("Shock", ZoneType.HAND)
    t.cast(shock, [t.opp.id])
    assert [item.can_be_countered for item in t.game.stack.items if item.card_id == shock.id] == [False]


def test_jeskai_revelation_returns_a_spell_from_a_stack_with_a_triggered_ability_on_it():
    from src.cards.tarkir_dragonstorm import _return_to_owners_hand

    t = Table()
    bear = t.card(*GROUND)
    waiting = TriggeredStackItem(id="", controller=t.you.id, source_id=bear.id, source_card_name="Bear Cub",
                                 trigger_event=Event(type=EventType.TURN_START), effect_fn=lambda event, state: [])
    t.lands("Mountain", 1, owner=t.opp)
    shock = t.any_card("Shock", ZoneType.HAND, owner=t.opp)
    t.game.stack.push(waiting)
    t.cast(shock, [t.you.id], player=t.opp)
    for event in _return_to_owners_hand(shock.id, t.state, "x"):
        t.game.emit(event)
    assert shock.zone == ZoneType.HAND and t.game.stack.items == [waiting]
