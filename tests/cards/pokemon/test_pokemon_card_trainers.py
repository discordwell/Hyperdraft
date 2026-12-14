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
