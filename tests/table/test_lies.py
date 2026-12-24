"""What the wiki's list of a table is made of (``frontend/src/table/lies.ts``): every card of the board by where its id stands. It may hold nothing
that somebody at that seat may not know, and that is known here: in every deal of what is hidden from them the same cards lie at the same places."""
import random
from typing import Any, Iterator

import pytest

from tests.table.test_match import GAMES, begin, walk


def lying(board: dict[str, Any]) -> list[tuple[str, str, str]]:
    """Every card of ``board`` by its place, its id and its name, in order."""
    cards = board["cards"]

    def under(value: Any, at: str) -> Iterator[tuple[str, str, str]]:
        if isinstance(value, str) and value in cards:
            yield at, value, cards[value].get("name", "")
        elif isinstance(value, list):
            for v in value:
                yield from under(v, at)
        elif isinstance(value, dict):
            for key, v in value.items():
                yield from under(v, f"{at}.{key}" if at else key)
    return [one for key, value in board.items() if key != "cards" for one in under(value, key)]


@pytest.mark.parametrize("game", GAMES)
def test_what_lies_on_the_board_is_the_same_in_every_deal_of_what_is_hidden(game):
    seen = 0
    for seed in (3, 4):
        match = begin(game, seed)
        rng = random.Random(seed)
        for _ in range(6):
            walk(match, rng, 6)
            if match.ended is not None:
                break
            mine = lying(match.board())
            seen += len(mine)
            for deal in range(3):
                assert lying(match.board(match._deal_again(match.now, match.you, deal)[0])) == mine
    assert seen > 20
