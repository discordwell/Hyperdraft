"""The Big Score cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

BIG = "src.cards.the_big_score"
FDN = "src.cards.foundations"


@card_test(BIG, "Harvester of Misery", text_sha="efedca89c1a696744aa9c681281a3da1c1e75dcc601a9149b102ea90afed13f2")
@covers("When this creature enters, other creatures get -2/-2 until end of turn.",
        "{1}{B}, Discard this card: Target creature gets -2/-2 until end of turn.")
def test_harvester_of_misery_shrinks_every_other_creature_or_one_from_the_hand():
    t = Table()
    bears = [t.card(FDN, "Bear Cub"), t.card(FDN, "Bear Cub", owner=t.opp)]
    giant = t.any_card("Fire Elemental", owner=t.opp)  # a 5/4
    harvester = t.card(BIG, "Harvester of Misery", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(harvester)
    with play(t.game):
        t.resolve()
    assert all(b.zone == ZoneType.GRAVEYARD for b in bears)
    assert (get_power(giant, t.state), get_toughness(giant, t.state)) == (3, 2)
    assert (get_power(harvester, t.state), get_toughness(harvester, t.state)) == (5, 4)

    t = Table()
    bear = t.card(FDN, "Bear Cub", owner=t.opp)
    harvester = t.card(BIG, "Harvester of Misery", ZoneType.HAND)
    t.lands("Swamp", 2)
    with play(t.game):
        t.activate(harvester, "Discard this card", [bear.id])
        t.resolve()
    assert harvester.zone == ZoneType.GRAVEYARD and bear.zone == ZoneType.GRAVEYARD
