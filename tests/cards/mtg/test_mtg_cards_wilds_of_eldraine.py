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


def _the_end_at_a_bear(t):
    """The opponent's Grizzly Bears, with one more in their hand, graveyard and library."""
    bear = t.any_card("Grizzly Bears", owner=t.opp)
    copies = {zone: t.any_card("Grizzly Bears", zone, t.opp)
              for zone in (ZoneType.HAND, ZoneType.GRAVEYARD, ZoneType.LIBRARY)}
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY, t.opp)
    return bear, copies


@card_test(WOE, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("Exile target creature or planeswalker.",
        "Search its controller's graveyard, hand, and library for any number of cards with the same name as that "
        "permanent and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_the_end_exiles_the_namesakes_its_caster_chooses_and_their_controller_draws_for_those_from_hand():
    t = Table()
    bear, copies = _the_end_at_a_bear(t)
    t.lands("Swamp", 4)
    t.cast(t.card(WOE, "The End", ZoneType.HAND), [bear.id])
    found, library = [], [c.id for c in t.library(t.opp)]
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o["id"] for o in c.options)
                           or [copies[ZoneType.HAND].id, copies[ZoneType.GRAVEYARD].id]])
    assert (t.asked[0].player, sorted(found)) == (t.you.id, sorted(c.id for c in copies.values()))
    assert [bear.zone, copies[ZoneType.HAND].zone, copies[ZoneType.GRAVEYARD].zone] == [ZoneType.EXILE] * 3
    assert copies[ZoneType.LIBRARY].zone != ZoneType.EXILE  # not chosen
    [drawn] = t.hand(t.opp)  # one card drawn, for the one exiled from the hand
    assert drawn.id in library

    # A bot caster exiles every copy found; none from the hand, none drawn.
    t = Table()
    t.game.priority_system.ai_players.add(t.you.id)
    bear, copies = _the_end_at_a_bear(t)
    t.state.zones[f"hand_{t.opp.id}"].objects.remove(copies[ZoneType.HAND].id)
    t.state.zones[f"library_{t.opp.id}"].objects.append(copies[ZoneType.HAND].id)
    copies[ZoneType.HAND].zone = ZoneType.LIBRARY
    t.lands("Swamp", 4)
    t.cast(t.card(WOE, "The End", ZoneType.HAND), [bear.id])
    t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in [bear, *copies.values()]) and t.hand(t.opp) == []


@card_test(WOE, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("This spell costs {2} less to cast if your life total is 5 or less.")
def test_the_end_costs_two_less_at_five_life_or_less():
    for life, offered in ((6, False), (5, True)):
        t = Table()
        t.state.players[t.you.id].life = life
        bear = t.any_card("Grizzly Bears", owner=t.opp)
        swamps = t.lands("Swamp", 2)
        the_end = t.card(WOE, "The End", ZoneType.HAND)
        assert bool(t.offered(the_end)) is offered, life
    t.cast(the_end, [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.EXILE and all(s.state.tapped for s in swamps)


def test_johann_casts_an_instant_from_the_top_of_the_library_but_no_creature():
    t = Table()
    t.card(WOE, "Johann, Apprentice Sorcerer")
    t.lands("Mountain", 3)
    t.lands("Forest", 3)
    bear = t.any_card("Bear Cub", ZoneType.LIBRARY)
    t.state.zones[f"library_{t.you.id}"].objects = [bear.id]
    assert t.offered(bear) == []
    shock = t.any_card("Shock", ZoneType.LIBRARY)
    t.state.zones[f"library_{t.you.id}"].objects = [shock.id, bear.id]
    t.cast(shock, [t.opp.id])
    t.resolve()
    assert t.life(t.opp) == 18


def test_johann_gives_one_cast_from_the_top_each_turn_whatever_else_is_cast():
    t = Table()
    t.card(WOE, "Johann, Apprentice Sorcerer")
    t.lands("Mountain", 4)
    first, second = t.any_card("Shock", ZoneType.LIBRARY), t.any_card("Shock", ZoneType.LIBRARY)
    t.state.zones[f"library_{t.you.id}"].objects = [first.id, second.id]
    t.cast(t.any_card("Shock", ZoneType.HAND), [t.opp.id])  # from the hand: Johann's is still there
    t.resolve()
    t.cast(first, [t.opp.id])
    t.resolve()
    assert t.life(t.opp) == 16 and t.offered(second) == []
