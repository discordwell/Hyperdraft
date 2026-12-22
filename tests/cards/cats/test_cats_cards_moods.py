"""Moods, each through the core's apply (src/cards/cats/CATS/moods.py).

Played as Counter, a Mood decides its trick by its own rule (the old engine
ignored it: the Mood's handler wrote a key resolve_trick never read).
"""

from __future__ import annotations

from cats_card_kit import FILLER, trick

import src.engine.cats_core as C
from src.wiki.testing import card_test, covers, play

MOODS = "src.cards.cats.CATS.moods"


def countered(pounce: str, mood: str, **kw) -> C.TrickResolved:
    t = trick(pounce, mood, **kw)
    with play(t):
        t.play(0, mood)
    return t.event(C.TrickResolved)


@card_test(MOODS, "The 3 a.m. Zoomies", text_sha="be23f45a4f4c5bfd0d899b75f01dc0107f118108064b1f22b7deca3ebf56b58e")
@covers("As Counter: lowest Value wins.", "When claimed, gain 1 Attention.")
def test_the_3am_zoomies_wins_as_counter_by_lowest_value_and_marks_its_claimer():
    # cats.md section 1 item 8: The Brigadier 9 beat a Countered Zoomies on the old engine.
    t = trick("The Brigadier", "The 3 a.m. Zoomies")
    with play(t):
        t.play(0, "The 3 a.m. Zoomies")
    ev = t.event(C.TrickResolved)
    assert (ev.rule, ev.set_by, ev.values, ev.winner) == ("lowest", "The 3 a.m. Zoomies", (9, 0), 0)
    t.claim(C.NAP)
    assert [s.marks for s in t.state.seats] == [1, 0]
    pounced = trick("The 3 a.m. Zoomies", "Tabitha")  # as Pounce it is a Sleek 0: Tabitha wins and claims it
    pounced.play(0, "Tabitha")
    assert (pounced.event(C.TrickResolved).rule, pounced.event(C.TrickResolved).winner) == ("Sleek", 0)
    pounced.claim(C.NAP)
    assert [s.marks for s in pounced.state.seats] == [1, 0]


@card_test(MOODS, "Sitting In The Box", text_sha="bd94794d2a2a9a6cc74ae1bc255456c38f053d287d383ea18505121381c3f5cf")
@covers("As Counter: fewer cards in hand wins.")
def test_sitting_in_the_box_wins_as_counter_with_the_smaller_hand():
    ev = countered("The Brigadier", "Sitting In The Box", seats=({}, {"hand": [FILLER]}))  # hands 1 against 2
    assert (ev.rule, ev.values, ev.winner) == ("fewer_hand", (2, 1), 0)
    ev = countered("The Brigadier", "Sitting In The Box", seats=({"hand": [FILLER]}, {}))
    assert ev.winner == 1
    ev = countered("The Brigadier", "Sitting In The Box")
    assert (ev.winner, ev.tie) == (0, "the Counter")


@card_test(MOODS, "Aggressive Loafing", text_sha="92ac0e3ae887254e86db1fddb6227f62cb0b8d8bceebe3dfc6e9512fdef793c1")
@covers("As Counter: more pile cards wins, then highest Value.")
def test_aggressive_loafing_wins_as_counter_with_more_pile_cards():
    ev = countered("The Brigadier", "Aggressive Loafing", seats=({"nap": ["Crumpet"] * 2}, {}))
    assert (ev.rule, ev.values, ev.winner) == ("more_piles", (0, 2), 0)
    ev = countered("The Brigadier", "Aggressive Loafing")
    assert (ev.winner, ev.tie) == (1, "highest Value")


@card_test(MOODS, "Knocking Things Off Tables", text_sha="ba8a4a0b7f9ee26d1b0fcd72205fe73e1616e5e3696c3b5e8ebebd854575aeb8")
@covers("As Counter: lowest Value wins.")
def test_knocking_things_off_tables_wins_as_counter_by_lowest_value():
    # cats.play.md break 2: Biscuit 7 beat a Countered Knocking Things Off Tables on the old engine.
    ev = countered("Biscuit", "Knocking Things Off Tables")
    assert (ev.rule, ev.set_by, ev.values, ev.winner) == ("lowest", "Knocking Things Off Tables", (7, 0), 0)


@card_test(MOODS, "The Quiet Interrogation", text_sha="f6cda3a9b9e3b5ae011aa609b6bb3643b5532bf87d775bbd8cdcaaa51619f039")
@covers("As Counter: more pile cards wins.")
def test_the_quiet_interrogation_wins_as_counter_unless_its_seat_is_behind():
    ev = countered("The Brigadier", "The Quiet Interrogation", seats=({"nap": ["Crumpet"] * 2}, {}))
    assert (ev.rule, ev.set_by, ev.values, ev.winner) == ("more_piles", "The Quiet Interrogation", (0, 2), 0)
    ev = countered("The Brigadier", "The Quiet Interrogation")  # equal pile cards: the tie is the Counter's
    assert (ev.winner, ev.tie) == (0, "the Counter")
    assert countered("Tabitha", "The Quiet Interrogation", seats=({}, {"nap": ["Crumpet"]})).winner == 1


@card_test(MOODS, "The Dignified Sulk", text_sha="e49c38025dd52182eade4fb96e01e3f64233d55aec67227a9fd9d29135bf887f")
@covers("As Counter: fewer pile cards wins.")
def test_the_dignified_sulk_wins_as_counter_with_fewer_pile_cards():
    ev = countered("The Brigadier", "The Dignified Sulk", seats=({}, {"territory": ["Crumpet"]}))
    assert (ev.rule, ev.values, ev.winner) == ("fewer_piles", (1, 0), 0)
    assert countered("The Brigadier", "The Dignified Sulk", seats=({"territory": ["Crumpet"]}, {})).winner == 1


@card_test(MOODS, "Sudden Suspicion", text_sha="445184e31ba959a010b13a5aee5611d937fc47a87f9633160ec64ac0300e0b3a")
@covers("As Counter: fewer pile cards wins, then highest Value.")
def test_sudden_suspicion_wins_as_counter_while_its_seat_is_behind():
    ev = countered("The Brigadier", "Sudden Suspicion", seats=({}, {"territory": ["Crumpet"]}))
    assert (ev.rule, ev.values, ev.winner) == ("fewer_piles", (1, 0), 0)
    ev = countered("Crumpet", "Sudden Suspicion")  # equal pile cards: highest Value, and the Mood is worth 0
    assert (ev.winner, ev.tie) == (1, "highest Value")
    assert countered("Tabitha", "Sudden Suspicion", seats=({"nap": ["Crumpet"]}, {})).winner == 1


@card_test(MOODS, "The Inscrutable Stare", text_sha="c86504e67f0ac54949bc0b019563a5d68d92621cd9eb721f871f8c4683397da7")
@covers("As Counter: fewer cards in hand wins, then highest Value.")
def test_the_inscrutable_stare_wins_as_counter_with_the_smaller_hand():
    ev = countered("The Brigadier", "The Inscrutable Stare", seats=({}, {"hand": [FILLER]}))  # hands 1 against 2
    assert (ev.rule, ev.values, ev.winner) == ("fewer_hand", (2, 1), 0)
    ev = countered("Tabitha", "The Inscrutable Stare")  # equal hands: highest Value, and the Mood is worth 0
    assert (ev.winner, ev.tie) == (1, "highest Value")
    assert countered("Tabitha", "The Inscrutable Stare", seats=({"hand": [FILLER]}, {})).winner == 1
