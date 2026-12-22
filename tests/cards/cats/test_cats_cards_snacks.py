"""Snacks, each through the core's apply (src/cards/cats/CATS/snacks.py).

A Snack has no Category, so as Pounce it sets Sleek; a trick won with the
winner's own Snack is claimed into Snack without asking.
"""

from __future__ import annotations

from cats_card_kit import LIBRARY, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

SNACKS = "src.cards.cats.CATS.snacks"


def won_with_own_snack(snack: str, **kw):
    t = trick("Toby the Tubster", snack, **kw)  # Fluffy 1: any Snack of Value 1 or more wins as Counter
    with play(t):
        t.play(0, snack)
    return t


@card_test(SNACKS, "Catnip Mouse", text_sha="04f072e0142de8ffd7ff020994007218e65bf4f060a6c9a16e1d61413bcd6faf")
@covers("When this enters your Snack, draw a card.")
def test_catnip_mouse_draws_on_entering_snack():
    t = won_with_own_snack("Catnip Mouse", seats=(LIBRARY, {}))
    assert t.event(C.Claimed).pile == C.SNACK and t.hand(0) == 2


@card_test(SNACKS, "Tuna Can", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_tuna_can_plays_at_1_and_its_win_goes_to_snack():
    t = won_with_own_snack("Tuna Can")
    ev, claimed = t.event(C.TrickResolved), t.event(C.Claimed)
    assert (ev.values, ev.winner, ev.tie) == ((1, 1), 0, "the Counter")
    assert (claimed.pile, claimed.forced) == (C.SNACK, C.FORCED_BY_SNACK)


@card_test(SNACKS, "The Forbidden Houseplant", text_sha="51fc0a456d6f3213eea6265126eb8f32e5098ab20d848c9c2ed919cb124fe469")
@covers("When this enters your Snack, gain 1 Attention.")
def test_the_forbidden_houseplant_marks_attention_on_entering_snack():
    t = won_with_own_snack("The Forbidden Houseplant")
    assert t.state.seats[0].marks == 1 and t.score(0).attention == 1


@card_test(SNACKS, "A Single Crumb", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_a_single_crumb_plays_at_1_with_no_category():
    t = trick("A Single Crumb", "Tabitha")
    t.play(0, "Tabitha")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner) == ("Sleek", (1, 2), 0)


@card_test(SNACKS, "The Whole Roast Chicken", text_sha="dc75ccc8c763022ccedde3cd4051794597015f3f768bb188542ff97c6a24b786")
@covers("When this enters your Snack, draw 2 cards.")
def test_the_whole_roast_chicken_draws_2_on_entering_snack():
    # The old engine drew 1: the card wrote `count` and the engine read `amount`.
    t = won_with_own_snack("The Whole Roast Chicken", seats=(LIBRARY, {}))
    assert t.hand(0) == 1 + 2 and t.event(C.Drew) == C.Drew(0, 2, "The Whole Roast Chicken", t.event(C.Claimed).cards[1])


@card_test(SNACKS, "The Disputed Slice of Cheese", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_the_disputed_slice_of_cheese_plays_at_2_with_no_category():
    t = trick("The Disputed Slice of Cheese", "Tabitha")
    t.play(0, "Tabitha")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Sleek", (2, 2), 0, "the Counter")


@card_test(SNACKS, "That One Thing Off The Counter", text_sha="1bc8a7e9c256cf6b02d8cbb73c7de247dc5bad0882cb30611a68cbf0c86a359b")
@covers("When claimed, gain 2 points.")
def test_that_one_thing_off_the_counter_adds_2_points_to_its_claimer():
    # The old engine scored it as 1 of 2 Snack cards and nothing more (cats.play.md break 5).
    t = won_with_own_snack("That One Thing Off The Counter")
    assert t.score(0) == C.Score(territory=0, nap=0, snack=6, bonus=2, attention=0, total=8)
    lost = trick("That One Thing Off The Counter", "Duchess Velvet")  # seat 0 wins and claims it
    lost.play(0, "Duchess Velvet")
    lost.claim(C.NAP)
    assert (lost.score(0).bonus, lost.score(1).bonus) == (2, 0)
