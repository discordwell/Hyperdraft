"""Murders at Karlov Manor cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

MKM = "src.cards.murders_karlov_manor"
FDN = "src.cards.foundations"


def _graveyard(t, names, player=None):
    return [t.any_card(name, ZoneType.GRAVEYARD, player) for name in names]


@card_test(MKM, "Analyze the Pollen", text_sha="45b891584ac16d2fbb952d2cd01571ea39682ce4d78ea755ba1da75c51807e7d")
@covers("As an additional cost to cast this spell, you may collect evidence 8. "
        "(Exile cards with total mana value 8 or greater from your graveyard.)",
        "Search your library for a basic land card.",
        "If evidence was collected, instead search your library for a creature or land card.",
        "Reveal that card, put it into your hand, then shuffle.")
def test_analyze_the_pollen_finds_a_creature_when_evidence_was_collected():
    """The optional collect evidence is asked as it is cast (its own CAST,
    optional_evidence_on_cast); the cast path's own offer of it is MTG-20's."""
    # Evidence collected: a creature card can be found.
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])  # mana value 8
    bear = t.card(FDN, "Bear Cub", ZoneType.LIBRARY)
    t.any_card("Forest", ZoneType.LIBRARY)
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen)
    offered = []
    with play(t.game):
        t.answer(lambda c: offered.extend(o["id"] for o in c.options) or [evidence[0].id])
    assert offered == [evidence[0].id] and evidence[0].zone == ZoneType.EXILE
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [bear.id]])
    assert bear.id in found and bear.zone == ZoneType.HAND

    # No evidence (declined): a basic land only.
    t = Table()
    _graveyard(t, ["Craterhoof Behemoth"])
    t.card(FDN, "Bear Cub", ZoneType.LIBRARY)
    forest = t.any_card("Forest", ZoneType.LIBRARY)
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen)
    t.answer([])
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [forest.id]])
    assert found == [forest.id] and forest.zone == ZoneType.HAND

    # Too little in the graveyard: nothing is asked.
    t = Table()
    _graveyard(t, ["Bear Cub"])
    t.any_card("Forest", ZoneType.LIBRARY)
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen)
    assert t.state.pending_choice is None

