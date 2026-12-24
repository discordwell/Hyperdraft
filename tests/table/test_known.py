"""What a side knows of the top of a library: until the card is drawn, or the library is shuffled. The page draws it there."""
from __future__ import annotations

import random

import pytest

from src.engine import draft_core as D
from src.table.game import table_game
from src.ai.draft.port import SEATS, DraftGame
from tests.draft.scene import Scene
from tests.table.mtg_table import do, names, table

ISLANDS = ["Island"] * 20


def _foe(match) -> str:
    return next(p for p in match.game.state.players if p != match.you)


def _top(match) -> list[str]:
    board = match.board()
    return [board["cards"][i]["name"] for i in board["you"]["top"]]


def _iceberg(library: list[str]):
    match = table({"board": ["Island"] * 3 + ["Aang's Iceberg"], "library": library}, {})
    do(match, "Aang's Iceberg: Waterbend")
    return match


def test_what_was_left_on_top_is_known_until_it_is_drawn_and_only_to_who_looked():
    match = _iceberg(["Shock", "Forest", *ISLANDS])
    do(match, "Keep both on top")
    assert _top(match) == ["Shock", "Forest"]
    assert match.board(seat=_foe(match))["foe"]["top"] == []
    do(match, "End turn")
    assert "Shock" in names(match, "you", "hand") and _top(match) == ["Forest"], "the one after it is still known"


def test_one_of_two_put_on_the_bottom_leaves_the_other_known():
    match = _iceberg(["Shock", "Forest", *ISLANDS])
    do(match, "Choose Shock")
    if (match.board()["ask"] or {}).get("kind") == "choice":
        do(match, next(m.label for m in match.legal() if m.label.startswith(("Put", "Done"))))
    assert _top(match) == ["Forest"]


class _KeepsTheFirst(random.Random):
    """Dice that lay the first card where it lay, as one shuffle in forty does."""

    def shuffle(self, cards, *_):
        self.random()
        cards[1:] = cards[:0:-1]


def test_a_shuffle_is_the_end_of_it_also_where_a_card_comes_to_lie_as_it_lay():
    match = table({"board": ["Swamp", "Swamp", "Fabled Passage"], "library": ["Forest", *ISLANDS[:9], "Swamp"]}, {})
    match.game.state._rng = _KeepsTheFirst(1)
    do(match, "Fabled Passage")     # it looks through the whole library
    assert _top(match)[0] == "Forest"
    while match.board()["ask"]["kind"] != "main":
        do(match, next((m.label for m in match.legal() if "Swamp" in m.label), None) or next(m.label for m in match.legal() if not m.disabled_reason))
    first = match.game.state.zones[f"library_{match.you}"].objects[0]
    assert match.game.state.objects[first].name == "Forest", "the dice of this test keep it there"
    assert _top(match) == []


def test_a_card_that_was_searched_for_and_put_on_top_is_known():
    match = table({"board": ["Swamp"] * 3, "hand": ["Insatiable Avarice"], "library": ["Forest", *ISLANDS[:9], "Shock"]}, {})
    do(match, "Cast Insatiable Avarice: Search your library for a card, shuffle, then put that card on top")
    do(match, "Choose your Shock")
    assert _top(match) == ["Shock"]
    assert match.board(seat=_foe(match))["foe"]["top"] == []


@pytest.mark.parametrize("shuffled", [False, True])
def test_the_draft_knows_it_as_long(shuffled):
    game = DraftGame(Scene(hand=["Faerie Seer"], library=["Island", "Mulldrifter"], colours="U").cast("Faerie Seer").g, (0,))
    rules = table_game("draft")
    while game.g.ask.kind != "main":
        rules.port.apply(game, rules.port.legal(game, rules.port.decision(game))[0])

    def top(seat: str, of: str) -> list[str]:
        board = rules.board(game, seat)
        return [board["cards"][i]["name"] for i in board[of]["top"]]

    assert sorted(top(SEATS[0], "you")) == ["Island", "Mulldrifter"] and top(SEATS[1], "foe") == []
    if shuffled:
        D.shuffle(game.g, 0)
        assert top(SEATS[0], "you") == []
