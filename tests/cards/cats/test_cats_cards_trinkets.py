"""Trinkets, each through the core's apply (src/cards/cats/CATS/trinkets.py).

Playing a Trinket attaches it to its pile and forfeits the trick. Its effects
count only while it is attached; a Trinket card claimed into a pile is a plain card.
"""

from __future__ import annotations

from cats_card_kit import FILLER, LIBRARY, Table

import src.engine.cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
from src.wiki.testing import card_test, covers, play

TRINKETS = "src.cards.cats.CATS.trinkets"


def attach(name: str, *, seats=({}, {}), **kw) -> Table:
    """Round 1: seat 1 plays the Trinket as its Pounce; seat 0 has a card to answer with."""
    s0 = {**seats[0], "hand": [FILLER, FILLER, *seats[0].get("hand", ())]}
    s1 = {**seats[1], "hand": [name, FILLER, *seats[1].get("hand", ())]}
    t = Table((s0, s1), **kw)
    with play(t):
        t.play(1, name)
    played = t.event(C.TrinketPlayed)
    assert played.attached and t.state.seats[1].trinkets(played.pile) == (played.card,)
    return t


@card_test(TRINKETS, "Yarn Ball", text_sha="38bdab885b1a705f7a375758f6c7802e3c2b2b84135403dc088fb8794bf4afe2")
@covers("Attaches to your Territory.", "It scores +1 per Sleek card.")
def test_yarn_ball_scores_1_per_sleek_card_in_its_territory():
    t = attach("Yarn Ball", seats=({}, {"territory": ["Tabitha", "Crumpet", "Biscuit"]}))
    assert t.event(C.TrinketPlayed).pile == C.TERRITORY
    assert t.score(1).territory == 3 + 2


@card_test(TRINKETS, "Sunbeam", text_sha="c04de2f5a0019c8524319f4f0769308b2e083b67182473632d5beb1cc894b7b6")
@covers("Attaches to your Nap.", "It holds 8 cards.", "It scores +1.")
def test_sunbeam_lets_the_nap_hold_8_and_scores_1():
    t = attach("Sunbeam", seats=({}, {"nap": ["Crumpet"] * 6}))
    assert C.cap(t.state, 1, C.NAP) == 8 and t.score(1).nap == 12 + 1
    t.play(0, FILLER)  # seat 1 forfeited: seat 0's card wins
    t.claim(C.NAP)
    assert C.cap(t.state, 0, C.NAP) == 6


@card_test(TRINKETS, "Window Perch", text_sha="be92bb57c7691f04890f1544fccfd091cf80f9c750ec246f5095432315f8b1f0")
@covers("Attaches to your Territory.", "When full, draw 2 cards.", "It scores +1 at 4+ cards.")
def test_window_perch_draws_2_when_its_territory_fills_and_scores_1_at_4_cards():
    t = attach("Window Perch", seats=({}, {"territory": [FILLER] * 3}))
    assert t.score(1).territory == 3
    filling = Table(({"hand": ["Mister Whiskers", FILLER], "territory": [FILLER] * 6,
                      "attached": {C.TERRITORY: ["Window Perch"]}, **LIBRARY}, {"hand": [FILLER]}), pounce="Tabitha")
    filling.play(0, "Mister Whiskers")
    with play(filling):
        filling.claim(C.TERRITORY)  # 6 to 8: full
    assert filling.hand(0) == 1 + 2 and filling.event(C.Drew).cause == "Window Perch"
    assert filling.score(0).territory == 8 + 5 + 1


@card_test(TRINKETS, "The Cardboard Box", text_sha="bcfa3362fab1accabfe4d82f154145f03904a250c260abef8f0bf037bf5f1102")
@covers("Attaches to your Snack.", "It scores +1 while under 5 cards.")
def test_the_cardboard_box_scores_1_while_its_snack_is_small():
    t = attach("The Cardboard Box", seats=({}, {"snack": ["Tuna Can"] * 4}))
    assert t.score(1).snack == 12 + 1
    big = Table(({"snack": ["Tuna Can"] * 6, "attached": {C.SNACK: ["The Cardboard Box"]}}, {}))
    assert big.score(0).snack == 6


@card_test(TRINKETS, "The Stolen Hair Tie", text_sha="8be37803d700b2d7be0070e6ee4512b8c399b63520086f4eab53599dafcd1224")
@covers("Attaches to your Attention.", "Whenever you claim a trick, gain 1 Attention.")
def test_the_stolen_hair_tie_marks_attention_on_each_claim():
    t = attach("The Stolen Hair Tie")
    t.play(0, FILLER)  # seat 1 forfeited: seat 0's card wins
    t.claim(C.NAP)  # seat 0's claim: no mark for seat 1
    assert t.state.seats[1].marks == 0
    t.play(0, FILLER)  # round 2: seat 0 Pounces a Fluffy 1
    with play(t):
        t.play(1, FILLER)  # a Fluffy 1 tie, and seat 1 holds fewer pile cards: seat 1 wins
        t.claim(C.NAP)
    assert t.state.seats[1].marks == 1 and t.score(1).attention == 1


@card_test(TRINKETS, "The Heated Blanket", text_sha="041a0dcb00901db5c5e8faafcf88f873544682ceaab998743a608fe795bc5162")
@covers("Attaches to your Nap.", "It scores +1 per card, at most +3.")
def test_the_heated_blanket_scores_1_per_nap_card_up_to_3():
    t = attach("The Heated Blanket", seats=({}, {"nap": ["Crumpet"] * 2}))
    assert t.score(1).nap == 4 + 2
    big = Table(({"nap": ["Crumpet"] * 6, "attached": {C.NAP: ["The Heated Blanket"]}}, {}))
    assert big.score(0).nap == 12 + 3


def test_trinket_cards_claimed_into_piles_score_as_plain_cards():
    # PUZ-cats' cats-low-scrappy-pounce-once-the-zeros-are-gone. The old engine scored seat 0's empty
    # Snack at 1 (The Cardboard Box sits in its Territory) and seat 1's 8-card Territory at 15.
    decks = (CATS_DECKS["Couch Empire"], CATS_DECKS["Shadow Cats"])
    state = C.position(decks, round=9, seats=(
        {"territory": ["The Cardboard Box", "The Stolen Hair Tie", ("The Alley Phantom", 1),
                       ("Princess Mayhem the Fourth", 1)]},
        {"hand": ["Gary Junior", "Empress Pomf", "Mister Whiskers"],
         "nap": ["Knives", "Midnight Pancake", ("The Quiet Interrogation", 0), ("Sudden Suspicion", 0)],
         "territory": ["Biscuit", "Sergeant Snuggles", "Crumpet", "Duchess Velvet", ("Aggressive Loafing", 0),
                       ("Yarn Ball", 0), ("Window Perch", 0), ("The Heated Blanket", 0)]},
    ))
    assert (C.score(state, 0).snack, C.score(state, 1).territory) == (0, 13)
    # The same Trinkets attached: their bonuses count.
    attached = Table((
        {"territory": ["The Alley Phantom", "Princess Mayhem the Fourth"],
         "attached": {C.SNACK: ["The Cardboard Box"], C.ATTENTION: ["The Stolen Hair Tie"]}},
        {"territory": ["Biscuit", "Sergeant Snuggles", "Crumpet", "Duchess Velvet", "Aggressive Loafing", "Tabitha",
                       "Gary Junior", "Knives"],
         "nap": ["Knives"] * 4,
         "attached": {C.TERRITORY: ["Yarn Ball", "Window Perch"], C.NAP: ["The Heated Blanket"]}},
    ))
    assert attached.score(0).snack == 1
    assert (attached.score(1).territory, attached.score(1).nap) == (13 + 3 + 1, 8 + 3)
