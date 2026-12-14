"""``state_digest`` tells the seats apart: each card's owner and controller count, as seat indexes.

The planner merges positions by this digest, so two positions that differ only in who owns or
controls a card must not hash equal, or the beam drops one of them as a repeat.
"""
from __future__ import annotations

from src.ai.core.fork import fork, state_digest
from tests.ai.core.duel import build


def _lone_grunt(seat: int):
    boards = (("Grunt",), ()) if seat == 0 else ((), ("Grunt",))
    return build(hands=[[], []], libraries=[[], []], boards=boards)


def test_a_lone_card_of_seat_0_and_of_seat_1_digest_differently():
    """The only owned card in the game, on the shared battlefield, owned by seat 0 or by seat 1.

    The owner is written as its seat's index, not as its id renumbered by first appearance: here
    the owner is the first id the walk meets among the cards in both positions, so a first-appearance
    number would read ``#1`` for either seat and the two positions would still hash equal.
    """
    first, second = _lone_grunt(0), _lone_grunt(1)

    assert state_digest(first) != state_digest(second)
    assert state_digest(first, {"x": 1}) != state_digest(second, {"x": 1})


def test_a_change_of_control_changes_the_digest(table):
    copy = fork(table.game)
    state = copy.state
    seats = list(state.players)
    obj = next(state.objects[oid] for oid in state.zones["battlefield"].objects
               if state.objects[oid].controller in seats)
    owner = obj.owner
    obj.controller = next(pid for pid in seats if pid != obj.controller)

    assert obj.owner == owner
    assert state_digest(copy) != state_digest(table.game)


def test_the_digest_with_owners_and_controllers_is_still_blind_to_ids(table, replayed_table):
    """A guard, true before owners and controllers were read too: the same play under other uuids."""
    assert replayed_table.seats != table.seats
    assert state_digest(replayed_table.game) == state_digest(table.game)
