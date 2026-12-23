"""Marvel's Spider-Man cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

from mtg_card_kit import Table

from src.engine import AttackDeclaration
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

SPM = "src.cards.spider_man"
FDN = "src.cards.foundations"
EOE = "src.cards.edge_of_eternities"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")
MENACE = (EOE, "Rust Harvester")  # Menace printed only in its rules text


def _attack(t, *attackers):
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(a.id, t.opp.id) for a in attackers])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    asyncio.run(t.game.combat_manager.run_combat())


def _treasures(t):
    return [o for o in t.battlefield(t.you) if "Treasure" in o.characteristics.subtypes]


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_j_jonah_jameson_makes_a_treasure_when_a_printed_menace_creature_attacks():
    t = Table()
    t.card(SPM, "J. Jonah Jameson")
    _attack(t, t.card(*GROUND))
    assert _treasures(t) == []
    t = Table()
    t.card(SPM, "J. Jonah Jameson")
    _attack(t, t.card(*MENACE))
    assert len(_treasures(t)) == 1


def test_scout_the_city_brings_down_a_printed_flyer_and_offers_no_ground_creature():
    t = Table()
    flyer = t.card(*FLYER, owner=t.opp)
    bear = t.card(*GROUND, owner=t.opp)
    scout = t.card(SPM, "Scout the City", ZoneType.HAND)
    t.lands("Forest", 2)
    t.cast(scout)
    offered = []
    t.resolve(answers=[[1], lambda choice: offered.extend(choice.options) or [flyer.id]])
    assert offered == [flyer.id]
    assert (flyer.zone, bear.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)


# --- Cards wired by MTG-6 ------------------------------------------------------

@card_test(SPM, "Multiversal Passage", text_sha="f43a5dbfe2e89b94d6000d2f2b0be4b38eeb359e6dd949df1a8e587739c6d257")
@covers("As this land enters, choose a basic land type.", "Then you may pay 2 life.",
        "If you don't, it enters tapped.", "This land is the chosen type.")
def test_multiversal_passage_becomes_the_chosen_type_and_enters_tapped_unless_you_pay():
    t = Table()
    passage = t.card(SPM, "Multiversal Passage", ZoneType.HAND)
    with play(t.game):
        t.play_land(passage)
        t.answer([1], [True])  # Island; pay 2 life
    assert (passage.zone, passage.state.tapped, t.life()) == (ZoneType.BATTLEFIELD, False, 18)
    assert [la.description for la in t.offered(passage)] == ["Activate Multiversal Passage: {T}: Add {U}."]

    t = Table()
    passage = t.card(SPM, "Multiversal Passage", ZoneType.HAND)
    t.play_land(passage)
    t.answer([4], [False])  # Forest; keep the life
    assert (passage.state.tapped, t.life()) == (True, 20)
    passage.state.tapped = False
    assert [la.description for la in t.offered(passage)] == ["Activate Multiversal Passage: {T}: Add {G}."]


@card_test(SPM, "Shock", text_sha="a7b357197a4c544b56984802625f09764893a30f06241be624c13c722ada0fd4")
@covers("Shock deals 2 damage to any target.")
def test_shock_deals_2_to_a_creature_or_a_player_and_needs_a_target():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    shock = t.card(SPM, "Shock", ZoneType.HAND)
    t.lands("Mountain", 1)
    t.cast(shock, [bear.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD

    t = Table()
    shock = t.card(SPM, "Shock", ZoneType.HAND)
    t.lands("Mountain", 1)
    t.cast(shock, [t.opp.id])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 18
