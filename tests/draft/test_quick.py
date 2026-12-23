"""The quick player that plays matches on to their end when a line is weighed."""
from __future__ import annotations

import random

import pytest

from src.ai.draft import quick
from src.engine import draft_core as D
from tests.draft.scene import Scene


@pytest.mark.parametrize("card, mine", [("Wall of Omens", ()), ("Selfless Spirit", ()), ("Experiment One", ("Wall of Omens",))])
def test_creatures_in_hand_reach_the_table(card, mine):
    """Not with a table that cannot attack (its turn has no second main phase), nor for having an ability to wait with."""
    s = Scene(hand=(card,), mine=mine, colours="WUG")
    turn, dice = s.g.turn, random.Random(1)
    while s.g.turn == turn:
        D.apply(s.g, quick.move(s.g, dice))
    assert s.count(card) == 1
