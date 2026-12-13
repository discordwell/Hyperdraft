"""Lorwyn Eclipsed cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType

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
