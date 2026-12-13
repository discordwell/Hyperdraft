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


@card_test(TKR, "Nature's Rhythm", text_sha="3800471b90e98e348333141a7752d906d0c13aae4c502e31b318dde6ca59a405")
@covers("Search your library for a creature card with mana value X or less, put it onto the battlefield, then shuffle.",
        "Harmonize {X}{G}{G}{G}{G} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by an amount of generic mana equal to its power. Then exile this spell.)")
def test_natures_rhythm_fetches_a_creature_of_mana_value_x_or_less_and_harmonizes():
    t = Table()
    bear = t.card(*GROUND, ZoneType.LIBRARY)  # mana value 2
    t.any_card("Fire Elemental", ZoneType.LIBRARY)  # mana value 5
    rhythm = t.card(TKR, "Nature's Rhythm", ZoneType.HAND)
    t.lands("Forest", 4)
    t.cast(rhythm, x=2)
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o.get("id", o) if isinstance(o, dict) else o for o in c.options) or [bear.id]])
    assert offered == [bear.id]
    assert bear.zone == ZoneType.BATTLEFIELD and rhythm.zone == ZoneType.GRAVEYARD

    # Harmonize from the graveyard: X=0 finds a creature of mana value 0 or less.
    for land in t.battlefield(t.you):
        land.state.tapped = False
    t.lands("Forest", 2)
    casts = [la.description for la in t.offered(rhythm)]
    assert any("harmonize" in d.lower() for d in casts), casts
    t.cast(rhythm, x=0)
    with play(t.game):
        t.resolve()
    assert rhythm.zone == ZoneType.EXILE
