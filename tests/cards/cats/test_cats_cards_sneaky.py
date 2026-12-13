"""Sneaky Cats, each through the core's apply (src/cards/cats/CATS/sneaky_cats.py).

A Sneaky Pounce sets Sneaky: the hidden values decide, and a card that is not
Sneaky uses its printed Value.
"""

from __future__ import annotations

from cats_card_kit import LIBRARY, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

SNEAKY = "src.cards.cats.CATS.sneaky_cats"


def resolved(pounce: str, counter: str, **kw) -> C.TrickResolved:
    t = trick(pounce, counter, **kw)
    t.play(0, counter)
    return t.event(C.TrickResolved)


@card_test(SNEAKY, "Whispertoes", text_sha="4250f549439b4c7c42a6a3dedace9f8ad4cd1482064430df4bd9169108e8a953")
@covers("When this wins, draw a card.")
def test_whispertoes_wins_at_its_hidden_9_and_draws():
    t = trick("Whispertoes", "Sergeant Snuggles", seats=({}, LIBRARY))
    with play(t):
        t.play(0, "Sergeant Snuggles")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner) == ("Sneaky", (9, 8), 1) and t.hand(1) == 2


@card_test(SNEAKY, "The Shadow Loaf", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_the_shadow_loaf_plays_sneaky_at_hidden_8():
    ev = resolved("The Shadow Loaf", "Biscuit")
    assert (ev.rule, ev.values, ev.winner) == ("Sneaky", (8, 7), 1)


@card_test(SNEAKY, "Midnight Pancake", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_midnight_pancake_plays_sneaky_at_hidden_5():
    ev = resolved("Midnight Pancake", "Duchess Velvet")
    assert (ev.rule, ev.values, ev.winner) == ("Sneaky", (5, 6), 0)


@card_test(SNEAKY, "Madam Inkblot", text_sha="6b46c367dbdec9391f6a6fcd5c216bf5dfb6ac6f5c4c77a67eb8958f6439f440")
@covers("When this loses, draw a card.")
def test_madam_inkblot_loses_at_its_hidden_2_and_draws():
    t = trick("Knives", "Madam Inkblot", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Madam Inkblot")
    ev = t.event(C.TrickResolved)
    assert (ev.values, ev.winner) == ((6, 2), 1) and t.hand(0) == 2


@card_test(SNEAKY, "Knives", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_knives_plays_sneaky_at_hidden_6():
    ev = resolved("Knives", "Duchess Velvet")
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Sneaky", (6, 6), 0, "the Counter")


@card_test(SNEAKY, "The Penumbra Twin", text_sha="2b87efb0946c1ad8847babcc753f2556f5e07e13e529aef69139a150242a2aab")
@covers("When this enters your Nap, draw a card.")
def test_the_penumbra_twin_draws_on_entering_nap():
    t = trick("Tabitha", "The Penumbra Twin", seats=(LIBRARY, {}))
    t.play(0, "The Penumbra Twin")
    with play(t):
        t.claim(C.NAP)
    assert t.hand(0) == 2


@card_test(SNEAKY, "The Unobserved", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_the_unobserved_plays_sneaky_at_hidden_10():
    ev = resolved("The Unobserved", "The Magnificent Bartholomew")
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Sneaky", (10, 10), 0, "the Counter")
