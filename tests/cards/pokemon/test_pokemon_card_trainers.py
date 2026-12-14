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
