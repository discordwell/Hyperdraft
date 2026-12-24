"""What every wiki says of the computer (`computer` in `src/wiki/questions.json`): that it does not see what is hidden from it."""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork_for_seat
from src.table.game import Setup, table_game
from src.wiki.entries import QUESTIONS


@pytest.mark.parametrize("game", QUESTIONS["games"])
def test_the_computer_plays_the_same_whatever_lies_hidden(game):
    """Its first choices of a match, each made three times: with their hand and both decks dealt again in between."""
    g = table_game(game)
    you, foe = g.first_match()
    decks = (foe, you) if g.seat_for(you) == 1 else (you, foe)
    dealt = g.deal(Setup(game=game, decks=decks, you=None, level="regular", seed=5))
    asked, differ = 0, 0
    for _ in range(60):
        d = g.port.decision(dealt.game)
        if d is None or asked == 6:
            break
        if len(g.port.legal(dealt.game, d)) > 1:
            worlds = [fork_for_seat(dealt.game, d.seat, g.port, random.Random(k)) for k in range(3)]
            deck, other = decks[dealt.seats.index(d.seat)], next(x for x in dealt.seats if x != d.seat)
            chosen = {g.bot(d.seat, deck, "regular", 7).decide(w, g.port.decision(w), g.port).id for w in worlds}
            assert len(chosen) == 1, (d.seat, chosen)
            differ += len({repr(g.port.view(w, other)) for w in worlds}) > 1
            asked += 1
        g.port.apply(dealt.game, dealt.bots[d.seat].decide(dealt.game, d, g.port))
    assert asked == 6 and differ, "nothing was hidden, so nothing was shown"
