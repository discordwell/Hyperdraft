"""Lorwyn Eclipsed cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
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
    t = Table()
    mine = t.card(*FLYER)
    bear = t.card(*GROUND, owner=t.opp)
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(hex_, [bear.id])
    with play(t.game):
        t.answer([mine.id])  # blight 1 as it is cast
    assert _minus(mine) == 1
    with play(t.game):
        t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 22)

    t = Table()
    t.card(*FLYER)
    bear = t.card(*GROUND, owner=t.opp)
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(hex_, [bear.id])
    t.answer(["none"])
    t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 20)


def test_requiting_hex_is_not_offered_without_a_creature_of_mana_value_2_or_less():
    t = Table()
    t.card(ECL, "Sear", ZoneType.GRAVEYARD)
    t.any_card("Serra Angel", owner=t.opp)  # mana value 5
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    assert t.offered(hex_) == []
