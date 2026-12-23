"""On a card across the street "you" is the one who reads it. A stranger took "Whenever another Trader of yours dies, they lose
2 Capital" on their Hyena for a gift, and it was 2 of his (a critic, 2026-12-23)."""
from __future__ import annotations

import pytest

from src.engine.finance_core import CARDS
from src.table.games.finance import GAME
from src.wiki import finance as wiki
from tests.finance.table import at, do, table
from tests.table.two_readings import faults


def test_every_card_has_its_words_for_both_sides():
    """All of them, whether in a deck or not. "They" in a printed text is always the other side, or the other reading would lie."""
    assert [wrong for card in CARDS.values() for wrong in faults(card.text, card.across)] == []


@pytest.mark.parametrize("printed, across", [
    ("Your Rate is 1 lower.", ""), ("Your Rate is 1 lower.", "Your Rate is 1 lower."), ("Your Rate is 1 lower.", "Their Rate is 2 lower."),
    ("When it comes, draw a card.", ""), ("You get 1 Cash.", "They get 1 Cash. Draw a card."), ("Two share its Debt.", "They share its Debt."),
])
def test_a_reading_that_is_not_the_other_one_turned_round_is_found(printed, across):
    assert faults(printed, across)


def said(f, seat: str) -> dict[str, str]:
    """What stands on each card in sight as ``seat`` reads it, and on the gear of each Trader."""
    cards = GAME.board(f, seat)["cards"]
    worn = {g["name"]: g.get("across", g["text"]) for c in cards.values() for g in c.get("gear", ())}
    return {c["name"]: c.get("across", c.get("text")) for c in cards.values()} | worn


def test_you_is_whoever_reads_a_card_and_only_what_is_theirs_is_turned():
    f = table(["Dove", "Hyena"], ["Zombie Company", "Magpie", "Monopoly"], hand=["Golden Parachute", "Night Owl"], discard=["Stag"])
    f.seats[1].discard = [("s9d01", CARDS["Default"])]
    f.seats[1].hand = [("s9d02", CARDS["Fox"])]
    do(f, "play", "Golden Parachute", "Dove")
    mine, theirs = said(f, "p0"), said(f, "p1")
    assert all(mine[name] == CARDS[name].text for name in ("Dove", "Hyena", "Golden Parachute", "Night Owl", "Stag"))
    assert mine["Zombie Company"] == "When it dies, you pay its Debt."
    assert mine["Magpie"] == "Once a turn: another Trader of theirs dies and they draw a card."
    assert (mine["Monopoly"], mine["Default"]) == ("Whenever one of your Traders attacks, you pay them 1 Capital.", "A Trader of theirs dies. You pay its Debt, and 2 more.")
    assert theirs["Zombie Company"] == CARDS["Zombie Company"].text and theirs["Fox"] == CARDS["Fox"].text
    assert theirs["Hyena"] == "Whenever another Trader of theirs dies, you lose 2 Capital."
    assert theirs["Golden Parachute"] == "When its wearer dies, they do not pay its Debt and they draw 2 cards."


def test_a_trader_that_changes_sides_speaks_for_its_new_owner():
    f = table(hand=["Buyout"], theirs=["Hyena"])
    assert said(f, "p0")["Hyena"] == CARDS["Hyena"].across
    do(f, "play", "Buyout", "Hyena")
    assert said(f, "p0")["Hyena"] == CARDS["Hyena"].text and said(f, "p1")["Hyena"] == CARDS["Hyena"].across


def test_what_the_other_reading_says_comes_true():
    """The three the critic read: who pays is who is named."""
    f = table([("Hyena", 0), "Magpie", ("Zombie Company", 3)], ["Fox"], capital=(30, 30))
    assert at(f, "Hyena") and said(f, "p1")["Hyena"].startswith("Whenever another Trader of theirs dies, you lose 2")
    do(f, "use", "Magpie", "Zombie Company")
    assert (f.seats[0].capital, f.seats[1].capital) == (30, 30 - 2 - 3)


def test_the_wiki_and_a_reader_of_words_have_them_as_printed():
    page = {c.key.name: c.rules_text for c in wiki.build().cards}
    assert page["Hyena"] == CARDS["Hyena"].text
    f = table(["Fox"], ["Hyena"])
    board = GAME.board(f, "p0")
    assert next(c for c in board["cards"].values() if c["name"] == "Hyena")["text"] == CARDS["Hyena"].text
