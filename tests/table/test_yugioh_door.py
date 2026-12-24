"""What the door shows of a deck (`frontend/src/table/games/yugioh/door.json`): five of its own cards, its face first."""
from __future__ import annotations

import json
from pathlib import Path

from src.cards.yugioh.core_decks import DECKS
from src.engine.yugioh_core import CARDS

DOOR = json.loads((Path(__file__).parents[2] / "frontend/src/table/games/yugioh/door.json").read_text())


def test_the_door_fans_out_five_cards_that_are_in_the_deck():
    assert set(DOOR) == set(DECKS)
    for id, five in DOOR.items():
        deck, names = DECKS[id], [name for name, *_ in five]
        assert len(set(names)) == 5 and names[0] == deck.face
        assert set(names) <= {*deck.main, *deck.extra}, id
        assert [art for _, art, *_ in five] == [CARDS[name].art for name in names]
        assert five[0][2] == CARDS[deck.face].attribute
