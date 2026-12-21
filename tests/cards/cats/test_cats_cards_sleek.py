"""Sleek Cats, each through the core's apply (src/cards/cats/CATS/sleek_cats.py)."""

from __future__ import annotations

from cats_card_kit import FILLER, LIBRARY, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

SLEEK = "src.cards.cats.CATS.sleek_cats"


@card_test(SLEEK, "Mister Whiskers", text_sha="5f3a75a854d3c4c5b472df4904a5d248ada22c2e6a796c42805978b1d3e3501e")
@covers("When this wins, look at your opponent's hand.")
def test_mister_whiskers_sees_the_hand_of_the_seat_it_beats():
    t = trick("Crumpet", "Mister Whiskers", seats=({}, {"hand": ["Biscuit", "Tabitha"]}))
    hidden = t.state.seats[1].hand
    with play(t):
        t.play(0, "Mister Whiskers")
    assert t.event(C.TrickResolved).winner == 0
    assert t.state.seats[0].known == hidden and t.event(C.Peeked).cards == hidden
    t.claim(C.NAP)
    t.play(0, FILLER)  # round 2: seat 0 Pounces
    t.play(1, "Biscuit")  # seat 1's Biscuit leaves its hand, so it is no longer known
    assert t.state.seats[0].known == tuple(c for c in hidden if t.state.spec(c).name != "Biscuit")


@card_test(SLEEK, "Duchess Velvet", text_sha="4250f549439b4c7c42a6a3dedace9f8ad4cd1482064430df4bd9169108e8a953")
@covers("When this wins, draw a card.")
def test_duchess_velvet_draws_when_it_wins():
    t = trick("Crumpet", "Duchess Velvet", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Duchess Velvet")
    assert t.event(C.TrickResolved).winner == 0 and t.hand(0) == 2
    lost = trick("Mister Whiskers", "Duchess Velvet", seats=(LIBRARY, {}))
    lost.play(0, "Duchess Velvet")
    assert lost.hand(0) == 1


@card_test(SLEEK, "Mittens McSophisticated", text_sha="269d0e478d0b09319009c08dc5f68f993ae04ee58ebff2e18b49ce000c27178a")
@covers("When this enters your Territory, gain 1 Attention.")
def test_mittens_claimed_into_territory_adds_an_attention_mark():
    t = trick("Tabitha", "Mittens McSophisticated")
    t.play(0, "Mittens McSophisticated")
    with play(t):
        t.claim(C.TERRITORY)
    assert t.state.seats[0].marks == 1 and t.score(0).attention == 1
    elsewhere = trick("Tabitha", "Mittens McSophisticated")
    elsewhere.play(0, "Mittens McSophisticated")
    elsewhere.claim(C.NAP)
    assert elsewhere.score(0).attention == 0


@card_test(SLEEK, "Lord Tufts", text_sha="6b46c367dbdec9391f6a6fcd5c216bf5dfb6ac6f5c4c77a67eb8958f6439f440")
@covers("When this loses, draw a card.")
def test_lord_tufts_draws_when_it_loses():
    t = trick("Crumpet", "Lord Tufts", seats=(LIBRARY, {}))
    with play(t):
        t.play(0, "Lord Tufts")
    assert t.event(C.TrickResolved).winner == 1 and t.hand(0) == 2


@card_test(SLEEK, "The Brigadier", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_the_brigadier_plays_sleek_at_9():
    t = trick("The Brigadier", "Mister Whiskers")
    t.play(0, "Mister Whiskers")
    assert (t.event(C.TrickResolved).rule, t.event(C.TrickResolved).values) == ("Sleek", (9, 7))
    assert t.event(C.TrickResolved).winner == 1


@card_test(SLEEK, "Tabitha", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_tabitha_plays_sleek_at_2():
    t = trick("Tabitha", "Crumpet")
    t.play(0, "Crumpet")
    assert (t.event(C.TrickResolved).rule, t.event(C.TrickResolved).values) == ("Sleek", (2, 4))


@card_test(SLEEK, "Crumpet", text_sha="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
def test_crumpet_plays_sleek_at_4():
    t = trick("Crumpet", "Tabitha")
    t.play(0, "Tabitha")
    assert (t.event(C.TrickResolved).rule, t.event(C.TrickResolved).values, t.event(C.TrickResolved).winner) == (
        "Sleek", (4, 2), 1)


@card_test(SLEEK, "The Magnificent Bartholomew", text_sha="c99abca2f909d0e121ff4157fdb11b1f7c4691fcc149c8c6b33d10ec4d2d5de2")
@covers("When this enters your Nap, draw 2 cards.")
def test_the_magnificent_bartholomew_draws_2_on_entering_nap():
    # PUZ-cats' cats-bartholomew-claimed-into-nap: the claimer's hand goes from 3 to 5 (the old engine: 3 to 4).
    t = trick("Crumpet", "The Magnificent Bartholomew", seats=({"hand": [FILLER, FILLER], **LIBRARY}, {}))
    t.play(0, "The Magnificent Bartholomew")
    assert t.hand(0) == 3
    with play(t):
        t.claim(C.NAP)
    assert t.hand(0) == 5 and t.event(C.Drew) == C.Drew(0, 2, "The Magnificent Bartholomew", t.event(C.Claimed).cards[1])
    territory = trick("Crumpet", "The Magnificent Bartholomew", seats=(LIBRARY, {}))
    territory.play(0, "The Magnificent Bartholomew")
    territory.claim(C.TERRITORY)
    assert territory.hand(0) == 1
