"""Lost Caverns of Ixalan cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

LCI = "src.cards.lost_caverns_ixalan"


@card_test(LCI, "Promising Vein", text_sha="eb72b443a81e17b7f6d0ab733527f8b02f40c7f0e3bebd56fa9fb6b9d9797d46")
@covers("{T}: Add {C}.",
        "{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.")
def test_promising_vein_taps_for_colourless_and_cracks_for_a_basic():
    t = Table()
    vein = t.card(LCI, "Promising Vein")
    t.lands("Forest", 1)
    basic = t.any_card("Forest", ZoneType.LIBRARY)
    t.any_card("Rockface Village", ZoneType.LIBRARY)  # not basic
    assert "Activate Promising Vein: {T}: Add {C}." in [la.description for la in t.offered(vein)]
    t.activate(vein, "Search")
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o.get("id") if isinstance(o, dict) else o for o in c.options) or [basic.id]])
    assert offered == [basic.id]
    assert vein.zone == ZoneType.GRAVEYARD and (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, True)
