"""Duskmourn cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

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
        t.resolve(answers=[[1], lambda c: offered.extend(o["id"] for o in c.options) or [m.id for m in mine]])
    assert set(offered) == {m.id for m in mine}  # only yours, both in one pick
    assert all(m.zone == ZoneType.HAND for m in mine)


def _libraries(t, size=20):
    """``size`` cards in each player's library, top first."""
    return {p.id: [t.any_card("Island" if i % 2 else "Swamp", ZoneType.LIBRARY, p).id for i in range(size)]
            for p in (t.you, t.opp)}


@card_test(DSK, "Doomsday Excruciator", text_sha="a1f907d7559cbdca67b0c9f8afdfe684f9aa29597e3fb87f502c3891d551dd0f")
@covers("When this creature enters, if it was cast, each player exiles all but the bottom six cards of their library "
        "face down.")
def test_doomsday_excruciator_cast_leaves_each_library_its_bottom_six_and_exiles_the_rest_face_down():
    t = Table()
    libraries = _libraries(t)
    t.lands("Swamp", 6)
    t.cast(t.card(DSK, "Doomsday Excruciator", ZoneType.HAND))
    with play(t.game):
        t.resolve()
    for player in (t.you, t.opp):
        before = libraries[player.id]
        assert [c.id for c in t.library(player)] == before[-6:]  # the bottom six, in order
        gone = [t.state.objects[oid] for oid in before[:-6]]
        assert all(c.zone == ZoneType.EXILE and c.state.face_down for c in gone)

    # Six or fewer: nothing to exile.
    t = Table()
    short = _libraries(t, size=6)
    t.lands("Swamp", 6)
    t.cast(t.card(DSK, "Doomsday Excruciator", ZoneType.HAND))
    t.resolve()
    assert {p.id: [c.id for c in t.library(p)] for p in (t.you, t.opp)} == short and t.exile() == []


@card_test(DSK, "Doomsday Excruciator", text_sha="a1f907d7559cbdca67b0c9f8afdfe684f9aa29597e3fb87f502c3891d551dd0f")
@covers("Flying", "At the beginning of your upkeep, draw a card.")
def test_doomsday_excruciator_put_onto_the_battlefield_exiles_nothing_flies_and_draws_at_upkeep():
    from src.engine.turn import Step
    t = Table()
    libraries = _libraries(t)
    doomsday = t.card(DSK, "Doomsday Excruciator", ZoneType.HAND)
    t.enter(doomsday)  # not cast
    assert doomsday.zone == ZoneType.BATTLEFIELD
    assert {p.id: [c.id for c in t.library(p)] for p in (t.you, t.opp)} == libraries and t.exile() == []

    bear = t.card(FDN, "Bear Cub", owner=t.opp)
    assert t.game.combat_manager._block_refusal(bear.id, doomsday.id, t.opp.id) == \
        "Doomsday Excruciator has flying: only a creature with flying or reach can block it"

    t.game.turn_manager.turn_state.step = Step.UPKEEP
    with play(t.game):
        asyncio.run(t.game.turn_manager._emit_step_start())
        t.settle()
    assert [c.id for c in t.hand()] == [libraries[t.you.id][0]]
