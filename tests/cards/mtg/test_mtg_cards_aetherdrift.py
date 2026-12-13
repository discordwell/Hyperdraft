"""Aetherdrift cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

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
