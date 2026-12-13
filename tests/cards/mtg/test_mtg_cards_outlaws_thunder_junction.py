"""Outlaws of Thunder Junction cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

OTJ = "src.cards.outlaws_thunder_junction"
FDN = "src.cards.foundations"


@card_test(OTJ, "Bristly Bill, Spine Sower", text_sha="8ae4c53943509bfa4a60afba8d10a110d8cc39c6e65c1cec6374cc6bc092253a")
@covers("Landfall — Whenever a land you control enters, put a +1/+1 counter on target creature.",
        "{3}{G}{G}: Double the number of +1/+1 counters on each creature you control.")
def test_bristly_bill_grows_a_creature_you_choose_and_doubles_the_counters():
    t = Table()
    bill = t.card(OTJ, "Bristly Bill, Spine Sower")
    bear = t.card(FDN, "Bear Cub")
    land = t.any_card("Forest", ZoneType.HAND)
    with play(t.game):
        t.enter(land)
        t.answer([bear.id])
    assert bear.state.counters.get("+1/+1") == 1 and not bill.state.counters.get("+1/+1")

    for _ in range(5):
        t.any_card("Forest")
    bill.state.counters["+1/+1"] = 2
    with play(t.game):
        t.activate(bill, "Double")
        t.resolve()
    assert (bear.state.counters.get("+1/+1"), bill.state.counters.get("+1/+1")) == (2, 4)
