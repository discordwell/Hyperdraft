"""``state_digest(game, facts)``: a game's own numbers count, seats stay apart, and no facts digests as before."""
from __future__ import annotations

from types import SimpleNamespace

import pytest

from src.ai.core.fork import state_digest


def test_no_facts_is_todays_digest(table):
    g = table.game
    assert state_digest(g) == state_digest(g, {}) == state_digest(g, None)
    assert state_digest(g, {"energy": [1, 2]}) != state_digest(g)


def test_facts_naming_seat_0_and_seat_1_differ(table):
    g = table.game
    first, second = (state_digest(g, {"active": seat}) for seat in table.seats)
    zones = {f"hand_{seat}": len(g.state.zones[f"hand_{seat}"].objects) for seat in table.seats}

    assert first != second
    assert state_digest(g, {"active": table.seats[0], "zones": zones}) != state_digest(
        g, {"active": table.seats[1], "zones": zones})


def test_ids_inside_facts_are_renumbered(table, replayed_table):
    def facts(t):
        top = t.game.state.zones[f"library_{t.seats[1]}"].objects[0]
        return {"active": t.seats[1], "marked": [top], f"credits_{t.seats[0]}": 5}

    assert replayed_table.seats != table.seats
    assert state_digest(replayed_table.game, facts(replayed_table)) == state_digest(table.game, facts(table))


def test_a_facts_only_game_hashes_its_facts():
    game = SimpleNamespace(state=SimpleNamespace(turn=3))
    position = {"hands": [["Tabby", "Sphinx"], ["Siamese"]], "score": [2, 1], "to_move": 0}

    assert state_digest(game, position) == state_digest(object(), dict(reversed(list(position.items()))))
    assert state_digest(game, position) != state_digest(game, {**position, "to_move": 1})
    with pytest.raises(ValueError, match="facts"):
        state_digest(game)


def test_facts_that_are_not_json_values_raise(table):
    with pytest.raises(TypeError):
        state_digest(table.game, {"seen": object()})


def test_two_duel_positions_that_differ_only_in_energy():
    from tests.ai.core.duel import PORT, build

    def position(energy: int):
        return build(hands=[["Bolt", "Spark"], ["Grunt"]], libraries=[["Scout"], ["Ember"]], energy=(energy, 0), turn=3)

    low, high = position(1), position(2)

    assert state_digest(low) == state_digest(high)
    assert state_digest(low, PORT.facts(low)) != state_digest(high, PORT.facts(high))
