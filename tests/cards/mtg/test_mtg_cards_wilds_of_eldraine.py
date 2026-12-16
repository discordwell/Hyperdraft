"""Wilds of Eldraine cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

WOE = "src.cards.wilds_of_eldraine"
FDN = "src.cards.foundations"


@card_test(WOE, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("Exile target creature or planeswalker.")
def test_the_end_exiles_the_target_it_was_cast_at_and_asks_no_other():
    t = Table()
    theirs, mine = t.card(FDN, "Bear Cub", owner=t.opp), t.card(FDN, "Bear Cub")
    t.lands("Swamp", 4)
    t.cast(t.card(WOE, "The End", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.EXILE, ZoneType.BATTLEFIELD)


@card_test(WOE, "Disdainful Stroke", text_sha="1bb148215e11596f35a118f9fb56bcb29e06fe0c42cf824ec69a6f040ee92194")
@covers("Counter target spell with mana value 4 or greater.")
def test_disdainful_stroke_counters_the_spell_it_was_cast_at_and_only_one_of_mana_value_four_or_more():
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    angel = t.any_card("Serra Angel", ZoneType.HAND, owner=t.opp)
    shock = t.any_card("Shock", ZoneType.HAND, owner=t.opp)
    t.lands("Plains", 5, owner=t.opp)
    t.lands("Mountain", 1, owner=t.opp)
    t.cast(angel, player=t.opp)
    t.cast(shock, [t.you.id], player=t.opp)
    t.lands("Island", 2)
    t.cast(t.card(WOE, "Disdainful Stroke", ZoneType.HAND))  # its target is asked as it is cast
    offered = []
    t.answer(lambda c: offered.extend(o.get("id") if isinstance(o, dict) else o for o in c.options) or [angel.id])
    assert offered == [angel.id]  # not Shock, of mana value 1
    t.resolve()
    assert (angel.zone, shock.zone, t.life()) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, 18)
