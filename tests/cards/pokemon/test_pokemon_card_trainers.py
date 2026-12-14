"""The Trainer cards of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves.
"""

from __future__ import annotations

import asyncio

from pokemon_card_rig import Table
from src.engine.types import EventType, ZoneType


def test_professors_research_discards_the_hand_and_draws_7():
    """Professor's Research: "Discard your hand and draw 7 cards." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    research = table.card("Professor's Research", ZoneType.HAND)
    held = [table.card(name, ZoneType.HAND) for name in ("Potion", "Water Energy")]
    for _ in range(9):
        table.card("Water Energy", ZoneType.LIBRARY)

    table.play(research, "PKM_PLAY_SUPPORTER")

    assert len(table.zone("hand")) == 7 and len(table.zone("library")) == 2
    assert table.zone("graveyard") == [held[0].id, held[1].id, research.id]


def test_professors_research_with_3_cards_left_draws_3_and_the_game_goes_on():
    """A card that draws past the deck draws what is there; only the turn's own
    draw from an empty deck loses the game."""
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    research = table.card("Professor's Research", ZoneType.HAND)
    for _ in range(3):
        table.card("Water Energy", ZoneType.LIBRARY)

    table.play(research, "PKM_PLAY_SUPPORTER")

    assert len(table.zone("hand")) == 3 and table.zone("library") == []
    assert not table.state.players[table.me].has_lost
    assert not table.game.is_game_over()
    [partial] = table.logged(EventType.PKM_REVEAL, result="professors_research_partial_draw")
    assert (partial.payload["requested"], partial.payload["available"]) == (7, 3)

    asyncio.run(table.turns.run_turn(table.them))  # their turn: they draw from their own empty deck

    assert table.state.players[table.them].has_lost
    assert table.game.is_game_over()


def test_judge_each_player_shuffles_their_hand_into_their_deck_and_draws_4():
    """Judge: "Each player shuffles their hand into their deck and draws 4 cards." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    judge = table.card("Judge", ZoneType.HAND)
    mine = [table.card("Potion", ZoneType.HAND) for _ in range(2)]
    theirs = [table.card("Switch", ZoneType.HAND, owner=table.them) for _ in range(6)]
    for pid in (table.me, table.them):
        for _ in range(3):
            table.card("Water Energy", ZoneType.LIBRARY, owner=pid)

    table.play(judge, "PKM_PLAY_SUPPORTER")

    assert (len(table.zone("hand")), len(table.zone("hand", table.them))) == (4, 4)
    assert (len(table.zone("library")), len(table.zone("library", table.them))) == (1, 5)
    assert table.zone("graveyard") == [judge.id]
    in_game = set(table.zone("hand")) | set(table.zone("library"))
    assert {card.id for card in mine} <= in_game
    assert {card.id for card in theirs} <= set(table.zone("hand", table.them)) | set(table.zone("library", table.them))
    draws = [(e.payload["player"], e.payload["count"]) for e in table.logged(EventType.DRAW)]
    assert draws == [(table.me, 4), (table.them, 4)]


def _belted_squirtle(defender: str):
    table = Table()
    squirtle = table.card("Squirtle", ZoneType.ACTIVE_SPOT)
    table.power(squirtle, 0)
    belt = table.card("Choice Belt", ZoneType.HAND)
    table.play(belt)  # one Pokémon to hold it: it attaches at once
    assert squirtle.state.attached_tool == belt.id
    target = table.card(defender, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card("Pidgey", ZoneType.BENCH, owner=table.them)
    table.attack(0)
    [placed] = table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=target.id)
    return placed.payload["count"]


def test_choice_belt_does_30_more_to_the_opponents_active_pokemon_ex():
    """Choice Belt: "The attacks of the Pokemon this card is attached to do 30 more
    damage to your opponent's Active Pokemon ex." Water Gun's 20 + 30, doubled by Weakness."""
    assert _belted_squirtle("Charizard ex") == (20 + 30) * 2 // 10


def test_choice_belt_does_nothing_more_to_a_pokemon_that_is_not_ex():
    assert _belted_squirtle("Charmander") == 20 * 2 // 10


USE_STADIUM = {"action_type": "PKM_USE_STADIUM"}


def _artazon_table():
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Charmander", ZoneType.ACTIVE_SPOT, owner=table.them)
    artazon = table.card("Artazon", ZoneType.HAND, owner=table.them)
    table.zone("hand", table.them).remove(artazon.id)  # played by the opponent on their turn
    table.state.zones["stadium_zone"].objects.append(artazon.id)
    artazon.zone = ZoneType.STADIUM_ZONE
    return table, artazon


def test_artazon_once_during_each_players_turn_benches_a_basic_without_a_rule_box():
    """Artazon: "Once during each player's turn, that player may search their deck for
    a Basic Pokemon that doesn't have a Rule Box and put it onto their Bench. Then,
    that player shuffles their deck." """
    from src.engine.game import make_pokemon

    table, artazon = _artazon_table()
    basic_ex = make_pokemon(name="Test Basic ex", hp=200, pokemon_type="C", evolution_stage="Basic", is_ex=True)
    squirtle = table.card("Squirtle", ZoneType.LIBRARY)
    table.card("Wartortle", ZoneType.LIBRARY)  # a Stage 1
    table.card(basic_ex, ZoneType.LIBRARY)      # a Rule Box
    pidgey = table.card("Pidgey", ZoneType.LIBRARY)
    table.card("Pidgey", ZoneType.LIBRARY)      # listed once by name
    assert [a["label"] for a in table.legal() if a["type"] == "PKM_USE_STADIUM"] == ["Use Artazon"]

    table.act(**USE_STADIUM)

    assert table.choice_kind() == "artazon"
    assert table.options() == [squirtle.id, pidgey.id]
    table.answer([pidgey.id])
    assert table.zone("bench") == [pidgey.id] and pidgey.zone == ZoneType.BENCH
    assert len(table.zone("library")) == 4
    assert [e.payload for e in table.logged(EventType.PKM_USE_ABILITY)] == [
        {"player": table.me, "stadium_id": artazon.id, "ability_name": "Artazon"}]
    assert table.logged(EventType.PKM_PLAY_BASIC, pokemon_id=pidgey.id)

    assert table.refusal(**USE_STADIUM) == "You already used Artazon this turn."
    assert not [a for a in table.legal() if a["type"] == "PKM_USE_STADIUM"]
    assert table.refusal(table.them, **USE_STADIUM) is None  # each player's own once
    table.turns._reset_turn_flags(table.me)
    assert table.refusal(**USE_STADIUM) is None


def test_artazon_is_refused_with_no_stadium_in_play_or_a_full_bench():
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    assert table.refusal(**USE_STADIUM) == "No Stadium in play can be used."

    table, artazon = _artazon_table()
    for _ in range(5):
        table.card("Pidgey", ZoneType.BENCH)
    assert table.refusal(**USE_STADIUM) == "Your Bench is full."
