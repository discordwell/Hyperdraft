"""Bloomburrow cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

from mtg_card_kit import Table

from src.engine import AttackDeclaration, Event, EventType
from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

BLB = "src.cards.bloomburrow"
FDN = "src.cards.foundations"
TLA = "src.cards.avatar_tla"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _counters(obj) -> int:
    return obj.state.counters.get("+1/+1", 0)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_plumecreed_mentor_hears_a_printed_flyer_enter_and_skips_flyers():
    t = Table()
    mentor = t.card(BLB, "Plumecreed Mentor")  # prints Flying: never the counter's target
    bear = t.card(*GROUND)
    flyer = t.card(*FLYER, ZoneType.HAND)
    t.enter(flyer)
    assert (_counters(bear), _counters(mentor), _counters(flyer)) == (1, 0, 0)

    t = Table()
    t.card(BLB, "Plumecreed Mentor")
    bear = t.card(*GROUND)
    other = t.card(*GROUND, ZoneType.HAND)
    t.enter(other)  # a creature without flying: no trigger
    assert (_counters(bear), _counters(other)) == (0, 0)


def test_pileated_provisioner_offers_only_creatures_without_printed_flying():
    t = Table()
    skyhunter = t.card(*FLYER)
    bear = t.card(*GROUND)
    provisioner = t.card(BLB, "Pileated Provisioner", ZoneType.HAND)
    t.enter(provisioner)
    assert t.state.pending_choice.options == [bear.id]
    t.answer([bear.id])
    assert (_counters(bear), _counters(skyhunter)) == (1, 0)


def _dies(t, creature, answers=()):
    # Jackdaw Savior's filter hears a ZONE_CHANGE from the battlefield to a
    # graveyard (a sacrifice); a destroy moves the card without one.
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": creature.id, "from_zone_type": ZoneType.BATTLEFIELD, "to_zone_type": ZoneType.GRAVEYARD}))
    t.resolve(answers)  # a death trigger goes on the stack and resolves


def test_jackdaw_savior_hears_a_printed_flyer_die():
    t = Table()
    t.card(BLB, "Jackdaw Savior")
    fallen = t.card(*GROUND, ZoneType.GRAVEYARD)
    flyer = t.card(*FLYER)
    _dies(t, flyer, answers=[[fallen.id]])
    assert flyer.zone == ZoneType.GRAVEYARD
    assert fallen.zone == ZoneType.BATTLEFIELD

    t = Table()
    t.card(BLB, "Jackdaw Savior")
    fallen = t.card(*GROUND, ZoneType.GRAVEYARD)
    bear = t.card(*GROUND)
    _dies(t, bear)
    assert bear.zone == ZoneType.GRAVEYARD
    assert fallen.zone == ZoneType.GRAVEYARD


def test_salvation_swan_offers_only_creatures_without_printed_flying():
    t = Table()
    t.card(*FLYER)
    bear = t.card(*GROUND)
    swan = t.card(BLB, "Salvation Swan", ZoneType.HAND)
    t.enter(swan)
    assert t.state.pending_choice.options == [bear.id]


def test_seedpod_squire_pumps_a_creature_without_printed_flying():
    t = Table()
    squire = t.card(BLB, "Seedpod Squire")  # prints Flying, and comes first
    bear = t.card(*GROUND)
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(squire.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    asyncio.run(t.game.combat_manager.run_combat())
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (3, 3)
    assert get_power(squire, t.state) == squire.characteristics.power


# --- Cards wired by MTG-6 ------------------------------------------------------

def _offered(t, obj):
    return [la.description for la in t.offered(obj)]


@card_test(BLB, "Artist's Talent", text_sha="21148f4d309b39ab8c2d7baa1d3f9d1635835ab9ef3f299b4c08ec0c2aa38d7e")
@covers("(Gain the next level as a sorcery to add its ability.)",
        "Whenever you cast a noncreature spell, you may discard a card.", "If you do, draw a card.",
        "{2}{R}: Level 2", "Noncreature spells you cast cost {1} less to cast.",
        "{2}{R}: Level 3",
        "If a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.")
def test_artists_talent_loots_then_levels_to_cheaper_spells_and_bigger_burn():
    t = Table()
    talent = t.card(BLB, "Artist's Talent")
    for _ in range(4):
        t.any_card("Island", ZoneType.LIBRARY)
    spare = t.any_card("Plains", ZoneType.HAND)
    mountains = t.lands("Mountain", 6)

    def untap(n):
        for i, land in enumerate(mountains):
            land.state.tapped = i >= n

    assert _offered(t, talent) == ["Activate Artist's Talent: {2}{R}: Level 2"]  # not Level 3 yet

    # Level 1: a noncreature spell loots.
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.opp.id])
    with play(t.game):
        t.answer([spare.id])
    assert spare.zone == ZoneType.GRAVEYARD and [c.name for c in t.hand()] == ["Island"]
    t.resolve()
    assert t.life(t.opp) == 17

    # Level 2: noncreature spells cost {1} less, so Lightning Strike costs {R}.
    untap(6)
    t.activate(talent, "Level 2")
    t.resolve()
    assert _offered(t, talent) == ["Activate Artist's Talent: {2}{R}: Level 3"]
    untap(1)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND)
    t.cast(strike, [t.opp.id])
    t.answer(["none"])
    t.resolve()
    assert t.life(t.opp) == 14

    # Level 3: noncombat damage to an opponent or their permanent is +2; not to you.
    untap(6)
    t.activate(talent, "Level 3")
    t.resolve()
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.opp.id])
    t.answer(["none"])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 9
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.you.id])
    t.answer(["none"])
    t.resolve()
    assert t.life() == 17


@card_test(BLB, "Fabled Passage", text_sha="15665157865df6ac130e447ecf9d2111431b58fe506e1aad0c94d16472bdbe42")
@covers("{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        "Then if you control four or more lands, untap that land.")
def test_fabled_passage_fetches_a_basic_that_untaps_with_four_lands():
    for others, untapped in ((2, False), (3, True)):
        t = Table()
        t.lands("Forest", others)
        basic = t.any_card("Mountain", ZoneType.LIBRARY)
        passage = t.card(BLB, "Fabled Passage")
        t.activate(passage, "Search")
        with play(t.game):
            t.resolve(answers=[[basic.id]])
        assert passage.zone == ZoneType.GRAVEYARD
        assert (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, not untapped), others
