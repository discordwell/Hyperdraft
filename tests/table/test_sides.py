"""The rule that turns a card's words to whoever reads them across the table."""
from __future__ import annotations

import pytest

from src.table.sides import across
from tests.table.two_readings import faults


@pytest.mark.parametrize("printed, turned", [
    ("When it dies, they pay its Debt.", "When it dies, you pay its Debt."),
    ("Once a turn: another Trader of yours dies and you draw a card.", "Once a turn: another Trader of theirs dies and they draw a card."),
    ("Parts from the yard cost you nothing.", "Parts from the yard cost them nothing."),                         # whom, and not who
    ("Each robot that attacks you is hit for 1 first.", "Each robot that attacks them is hit for 1 first."),
    ("When they play a Trader: it comes to you instead.", "When you play a Trader: it comes to them instead."),
    ("When your turn starts and you have more Traders than they do, you get 1 more Cash.",
     "When their turn starts and they have more Traders than you do, they get 1 more Cash."),
    ("Draw a card for each Trader of yours, 3 at most.", "They draw a card for each Trader of theirs, 3 at most."),  # nobody was named
    ("When she wins, first trade every cat at that place with theirs.", "When she wins, they first trade every cat at that place with yours."),
    ("Light one depth. Draw a card for each boat it shows you.", "They light one depth. They draw a card for each boat it shows them."),  # whom, after one who was told
    ("It says “you lose” to them.", "It says “you lose” to you."),                                                # what is in quotes stays
    ("The first hit on its robot each turn does nothing.", ""),
    ("Cannot be blocked.", ""),
])
def test_a_text_is_turned_and_the_check_agrees(printed, turned):
    assert across(printed) == turned
    assert "“" in printed or faults(printed, turned) == []


@pytest.mark.parametrize("printed, turned", [
    ("Your Rate is 1 lower.", ""), ("Your Rate is 1 lower.", "Your Rate is 1 lower."), ("Your Rate is 1 lower.", "Their Rate is 2 lower."),
    ("When it comes, draw a card.", ""), ("When it comes, draw a card.", "When it comes, draw a card."), ("You get 1 Cash.", "They get 1 Cash. Draw a card."),
])
def test_a_reading_that_is_not_the_other_one_turned_round_is_found(printed, turned):
    assert faults(printed, turned)
