"""Fluffy Cats, each through the core's apply (src/cards/cats/CATS/fluffy_cats.py)."""

from __future__ import annotations

from cats_card_kit import LIBRARY, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

FLUFFY = "src.cards.cats.CATS.fluffy_cats"


@card_test(FLUFFY, "Sir Reginald Loafington II", text_sha="15e67cb01db98c380cedc7aee4ff89ecee20393894dfd812368ed05a1801a817")
@covers("In your piles: gain 3 points if your Nap ends the game full.")
def test_sir_reginald_loafington_ii_adds_3_when_the_game_ends_with_a_full_nap():
    seats = ({"territory": ["Sir Reginald Loafington II"], "nap": ["Crumpet"] * 4}, {})
    t = trick("Tabitha", "Mister Whiskers", seats=seats, round=9)
    t.play(0, "Mister Whiskers")
    with play(t):
        t.claim(C.NAP)
    assert t.event(C.GameEnded).totals == (1 + 12 + 3, 0) and t.score(0).bonus == 3
    short = trick("Tabitha", "Mister Whiskers", seats=seats, round=9)
    short.play(0, "Mister Whiskers")
    short.claim(C.TERRITORY)  # the Nap ends at 4 of 6
    assert short.score(0).bonus == 0
    held = trick("Tabitha", "Mister Whiskers", seats=({"hand": ["Sir Reginald Loafington II"], "nap": ["Crumpet"] * 4}, {}),
                 round=9)
    held.play(0, "Mister Whiskers")
    held.claim(C.NAP)  # in the hand, it does nothing
    assert held.score(0).bonus == 0


@card_test(FLUFFY, "Cinnamon Bun", text_sha="8ac7614578f630d7ac64c60869180f1f29b7a0495e21b4acec7d56c68393d17e")
@covers("In your piles: after rounds 3 and 6, draw a card.")
def test_cinnamon_bun_draws_after_round_3():
    t = trick("Tabitha", "Mister Whiskers", seats=({"nap": ["Cinnamon Bun"], **LIBRARY}, {}), round=3)
    t.play(0, "Mister Whiskers")
    with play(t):
        t.claim(C.NAP)
    assert t.event(C.Drew) == C.Drew(0, 1, "Cinnamon Bun", t.id(0, "Cinnamon Bun", C.NAP)) and t.hand(0) == 2
    other = trick("Tabitha", "Mister Whiskers", seats=({"nap": ["Cinnamon Bun"], **LIBRARY}, {}), round=5)
    other.play(0, "Mister Whiskers")
    other.claim(C.NAP)
    assert other.hand(0) == 1


@card_test(FLUFFY, "Marshmallow", text_sha="ab66d95d46fca3f92bc4533432e2f7c0402a446274d9ac3bd736b24ff33df3d3")
@covers("When this enters your Territory, draw a card.")
def test_marshmallow_draws_on_entering_territory():
    t = trick("Tabitha", "Marshmallow", seats=(LIBRARY, {}))
    t.play(0, "Marshmallow")
    with play(t):
        t.claim(C.TERRITORY)
    assert t.hand(0) == 2


@card_test(FLUFFY, "Sergeant Snuggles", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_sergeant_snuggles_plays_fluffy_at_8():
    t = trick("Sergeant Snuggles", "Biscuit")
    t.play(0, "Biscuit")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner) == ("Fluffy", (8, 7), 1)


@card_test(FLUFFY, "Pillow Princess", text_sha="514140339174b93d67b8e45b1834c699a62470a879a7a193b4c53f1f200fa6b7")
@covers("In your piles: after each round, draw a card if behind.")
def test_pillow_princess_draws_after_a_round_its_seat_ends_behind():
    t = trick("Tabitha", "Mister Whiskers", seats=({}, {"territory": [("Pillow Princess", 0)], **LIBRARY}))
    t.play(0, "Mister Whiskers")
    with play(t):
        t.claim(C.NAP)  # seat 1: 1 pile card against 2
    assert t.event(C.Drew).seat == 1 and t.hand(1) == 2
    held = trick("Tabitha", "Mister Whiskers", seats=({}, {"hand": ["Pillow Princess"], **LIBRARY}))
    held.play(0, "Mister Whiskers")
    held.claim(C.NAP)
    assert held.hand(1) == 2  # its own two cards: in the hand it draws nothing


@card_test(FLUFFY, "Biscuit", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_biscuit_plays_fluffy_at_7():
    t = trick("Biscuit", "Mister Whiskers")
    t.play(0, "Mister Whiskers")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Fluffy", (7, 7), 0, "the Counter")


@card_test(FLUFFY, "Toby the Tubster", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_toby_the_tubster_plays_fluffy_at_1():
    t = trick("Toby the Tubster", "Tabitha")
    t.play(0, "Tabitha")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner) == ("Fluffy", (1, 2), 0)


@card_test(FLUFFY, "Empress Pomf", text_sha="08fb2256012555e1a2ff5eed0cfcbdec51fd7321452c67d18c58436bba0453cd")
@covers("When this wins, draw a card and gain 2 points.")
def test_empress_pomf_draws_and_scores_2_when_it_wins():
    t = trick("Crumpet", "Empress Pomf", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Empress Pomf")
    assert t.hand(0) == 2 and t.state.seats[0].bonus == 2 and t.score(0).total == 2
    lost = trick("The Magnificent Bartholomew", "Empress Pomf", seats=(LIBRARY, {}))
    lost.play(0, "Empress Pomf")
    assert lost.hand(0) == 1 and lost.score(0).total == 0
