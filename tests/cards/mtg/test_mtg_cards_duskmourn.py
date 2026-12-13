"""Duskmourn cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

DSK = "src.cards.duskmourn"
FDN = "src.cards.foundations"


@card_test(DSK, "Get Out", text_sha="5397663433c03620dddc373b58e8fe0c0b4565b25e32b902867688c929d1f79e")
@covers("• Counter target creature or enchantment spell.",
        "• Return one or two target creatures and/or enchantments you own to your hand.")
def test_get_out_counters_a_creature_spell_or_saves_two_of_yours():
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    bear = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.cast(bear, player=t.opp)
    t.lands("Island", 4)
    t.cast(t.card(DSK, "Get Out", ZoneType.HAND))
    t.resolve(answers=[[0], [bear.id]])
    assert bear.zone == ZoneType.GRAVEYARD

    mine = [t.card(FDN, "Bear Cub") for _ in range(2)]
    t.card(FDN, "Bear Cub", owner=t.opp)
    t.cast(t.card(DSK, "Get Out", ZoneType.HAND))
    offered = []
    with play(t.game):
        t.resolve(answers=[[1], lambda c: offered.extend(o["id"] for o in c.options) or [mine[0].id],
                           [mine[1].id]])
    assert set(offered) == {m.id for m in mine}  # only yours
    assert all(m.zone == ZoneType.HAND for m in mine)
