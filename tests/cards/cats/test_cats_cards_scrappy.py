"""Scrappy Cats, each through the core's apply (src/cards/cats/CATS/scrappy_cats.py)."""

from __future__ import annotations

from cats_card_kit import LIBRARY, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

SCRAPPY = "src.cards.cats.CATS.scrappy_cats"


def resolved(pounce: str, counter: str, **kw) -> C.TrickResolved:
    t = trick(pounce, counter, **kw)
    t.play(0, counter)
    return t.event(C.TrickResolved)


@card_test(SCRAPPY, "Gary Junior", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_gary_junior_plays_scrappy_at_1():
    ev = resolved("Gary Junior", "Tabitha")
    assert (ev.rule, ev.values, ev.winner) == ("Scrappy", (1, 2), 1)


@card_test(SCRAPPY, "The Alley Phantom", text_sha="6b46c367dbdec9391f6a6fcd5c216bf5dfb6ac6f5c4c77a67eb8958f6439f440")
@covers("When this loses, draw a card.")
def test_the_alley_phantom_draws_when_it_loses():
    t = trick("Crumpet", "The Alley Phantom", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "The Alley Phantom")
    assert t.event(C.TrickResolved).winner == 1 and t.hand(0) == 2


@card_test(SCRAPPY, "One-Tooth Eduardo", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_one_tooth_eduardo_plays_scrappy_at_4():
    ev = resolved("One-Tooth Eduardo", "Crumpet")
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Scrappy", (4, 4), 0, "the Counter")


@card_test(SCRAPPY, "Princess Mayhem the Fourth", text_sha="4250f549439b4c7c42a6a3dedace9f8ad4cd1482064430df4bd9169108e8a953")
@covers("When this wins, draw a card.")
def test_princess_mayhem_the_fourth_draws_when_it_wins():
    t = trick("Tabitha", "Princess Mayhem the Fourth", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Princess Mayhem the Fourth")
    assert t.event(C.TrickResolved).winner == 0 and t.hand(0) == 2


@card_test(SCRAPPY, "The Yowling Stranger", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_the_yowling_stranger_plays_scrappy_at_8():
    ev = resolved("The Yowling Stranger", "Tabitha")
    assert (ev.rule, ev.values, ev.winner) == ("Scrappy", (8, 2), 0)


@card_test(SCRAPPY, "The Bedraggled Earl", text_sha="04f072e0142de8ffd7ff020994007218e65bf4f060a6c9a16e1d61413bcd6faf")
@covers("When this enters your Snack, draw a card.")
def test_the_bedraggled_earl_draws_on_entering_snack():
    t = trick("Tabitha", "The Bedraggled Earl", seats=(LIBRARY, {}))
    t.play(0, "The Bedraggled Earl")
    with play(t):
        t.claim(C.SNACK)
    assert t.hand(0) == 2


@card_test(SCRAPPY, "Maximum Carnage", text_sha="6b46c367dbdec9391f6a6fcd5c216bf5dfb6ac6f5c4c77a67eb8958f6439f440")
@covers("When this loses, draw a card.")
def test_maximum_carnage_draws_when_it_loses():
    t = trick("Gary Junior", "Maximum Carnage", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Maximum Carnage")
    assert t.event(C.TrickResolved).winner == 1 and t.hand(0) == 2
