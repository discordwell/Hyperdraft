"""Commander Cats, each through the core's apply (src/cards/cats/CATS/commanders.py)."""

from __future__ import annotations

from cats_card_kit import FILLER, LIBRARY, Table, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

COMMANDERS = "src.cards.cats.CATS.commanders"


@card_test(COMMANDERS, "Sir Reginald Loafington", text_sha="1297a7e6b9926e98bd6298428efeacacefe01a71e7007e4523486dd29a1bf501")
@covers("Your Nap holds 8 cards.")
def test_sir_reginald_loafington_lets_a_nap_of_6_take_a_claim_and_an_8_card_nap_scores_16():
    # The old engine sent this claim to Attention: its override dict was never read.
    seats = ({"nap": ["Crumpet"] * 6}, {})
    t = trick("Tabitha", "Mister Whiskers", seats=seats, commanders=("Sir Reginald Loafington", None))
    t.play(0, "Mister Whiskers")
    assert C.claim_piles(t.state) == ((C.TERRITORY, C.NAP, C.SNACK), None)
    with play(t):
        t.claim(C.NAP)
    assert len(t.state.seats[0].pile(C.NAP)) == 8 and t.score(0).nap == 16
    plain = trick("Tabitha", "Mister Whiskers", seats=seats)
    plain.play(0, "Mister Whiskers")
    assert C.NAP not in C.claim_piles(plain.state)[0]


@card_test(COMMANDERS, "Princess Mayhem the Third", text_sha="aa1be6c9d12e6a95b38096132fa3d4d5cba29c9adf12521966b6164a471b68b9")
@covers("Your Snack scores +1 per card while under 5 cards.")
def test_princess_mayhem_the_third_makes_a_small_snack_score_4_a_card():
    t = trick("Tabitha", "Mister Whiskers", seats=({"snack": ["Tuna Can"] * 2}, {}),
              commanders=("Princess Mayhem the Third", None))
    t.play(0, "Mister Whiskers")
    with play(t):
        t.claim(C.SNACK)
    assert t.score(0).snack == 16 and t.event(C.Claimed).points == 16 - 8
    full = Table(({"snack": ["Tuna Can"] * 6}, {}), commanders=("Princess Mayhem the Third", None))
    assert full.score(0).snack == 6


@card_test(COMMANDERS, "Greg", text_sha="a17dbe59f10d3b4acc9b79ae8aa34f58c162112c30cef28e06e2fb0099669419")
@covers("Before each round, draw a card if behind.")
def test_greg_draws_before_a_round_when_behind_on_pile_cards():
    t = trick("Tabitha", "Mister Whiskers", seats=({}, LIBRARY), commanders=(None, "Greg"))
    t.play(0, "Mister Whiskers")
    with play(t):
        t.claim(C.NAP)  # seat 0 holds 2 pile cards, Greg's seat none: round 2 starts with Greg's draw
    assert t.event(C.Drew) == C.Drew(1, 1, "Greg", None) and t.hand(1) == 2
    ahead = trick("Tabitha", "Mister Whiskers", seats=(LIBRARY, {}), commanders=("Greg", None))
    ahead.play(0, "Mister Whiskers")
    ahead.claim(C.NAP)
    assert not any(isinstance(e, C.Drew) for e in ahead.events)


@card_test(COMMANDERS, "Gary the One-Eyed Tabby", text_sha="0d99b4bd67ff7d8ff4cb825bc4a7f26686e8b2084fc9039999c760904b1ea510")
@covers("Under Sneaky, your cards use their printed Value.")
def test_gary_the_one_eyed_tabby_plays_his_seats_sneaky_cards_at_their_printed_value():
    t = trick("Whispertoes", "Sergeant Snuggles", commanders=(None, "Gary the One-Eyed Tabby"))
    with play(t):
        t.play(0, "Sergeant Snuggles")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.values, ev.winner) == ("Sneaky", (2, 8), 0)
    hidden = trick("Whispertoes", "Sergeant Snuggles")
    hidden.play(0, "Sergeant Snuggles")
    assert (hidden.event(C.TrickResolved).values, hidden.event(C.TrickResolved).winner) == ((9, 8), 1)


@card_test(COMMANDERS, "Karen the Dignified Calico", text_sha="39d905bfffaae2811d7614cc74dcedf35c2e77e90f648b282e938337549a3b7e")
@covers("Each of your piles holds 3 Trinkets.")
def test_karen_the_dignified_calico_holds_a_third_trinket_on_a_pile():
    seats = ({"hand": [FILLER, FILLER]},
             {"hand": ["Yarn Ball", FILLER], "attached": {C.TERRITORY: ["Yarn Ball", "Window Perch"]}})
    t = Table(seats, commanders=(None, "Karen the Dignified Calico"))
    with play(t):
        t.play(1, "Yarn Ball")
    assert t.event(C.TrinketPlayed).attached and len(t.state.seats[1].trinkets(C.TERRITORY)) == 3
    plain = Table(seats)
    plain.play(1, "Yarn Ball")
    assert not plain.event(C.TrinketPlayed).attached and len(plain.state.seats[1].discard) == 1
