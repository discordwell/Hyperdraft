"""Tarkir: Dragonstorm cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

TKR = "src.cards.tarkir_dragonstorm"
FDN = "src.cards.foundations"
GROUND = (FDN, "Bear Cub")


def _jeskai_lands(t, n_each=3):
    for name in ("Island", "Mountain", "Plains"):
        t.lands(name, n_each)


@card_test(TKR, "Jeskai Revelation", text_sha="a93c74e8362b6c77efcbfd9793396c673da4a7505cf1291950c6b6d9100951d7")
@covers("Return target spell or permanent to its owner's hand.", "Jeskai Revelation deals 4 damage to any target.",
        "Create two 1/1 white Monk creature tokens with prowess.", "Draw two cards.", "You gain 4 life.")
def test_jeskai_revelation_does_all_five_things():
    t = Table()
    for _ in range(2):
        t.any_card("Island", ZoneType.LIBRARY)
    bear = t.card(*GROUND, owner=t.opp)
    revelation = t.card(TKR, "Jeskai Revelation", ZoneType.HAND)
    _jeskai_lands(t)
    t.cast(revelation, [bear.id], [t.opp.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.HAND and t.life(t.opp) == 16
    monks = [o for o in t.battlefield(t.you) if "Monk" in o.characteristics.subtypes]
    assert len(monks) == 2 and all(o.characteristics.power == 1 for o in monks)
    assert len(t.hand()) == 2 and t.life() == 24


def test_jeskai_revelation_returns_a_spell_to_its_owners_hand():
    t = Table()
    spell = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.cast(spell, player=t.opp)
    revelation = t.card(TKR, "Jeskai Revelation", ZoneType.HAND)
    _jeskai_lands(t)
    t.cast(revelation, [spell.id], [t.opp.id])
    t.resolve()
    assert spell.zone == ZoneType.HAND and t.battlefield(t.opp) == [o for o in t.battlefield(t.opp) if o.name == "Forest"]
