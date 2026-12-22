"""The Duel fixture plays by its rules, and random-legal play on it always ends."""
from __future__ import annotations

from src.ai.core import bench
from src.ai.core.bench import DECISION_CAP, TURN_CAP
from src.ai.core.fork import game_ids, redeal_pools
from tests.ai.core.duel import PORT, DuelRegistry, build, names, seats


def enabled_labels(g) -> list[str]:
    return [a.label for a in PORT.legal(g, PORT.decision(g)) if a.disabled_reason is None]


def play(g, label: str) -> None:
    action = next(a for a in PORT.legal(g, PORT.decision(g)) if a.label == label)
    result = PORT.apply(g, action)
    assert result.ok, result.reason


def test_random_legal_play_always_reaches_an_outcome_or_a_cap():
    result = bench.run(DuelRegistry, "random", "random", 40)

    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"] if g["error"]][:1]
    assert {g["cause"] for g in result["games"]} <= {"life", TURN_CAP, DECISION_CAP}
    assert len({g["digest"] for g in result["games"]}) > 40


def test_the_rules_as_the_docstring_states_them():
    g = build(hands=[["Grunt", "Bolt", "Scout", "Spark"], ["Ember"]], libraries=[["Ember", "Bolt"], ["Bolt", "Spark"]],
              life=(10, 6), energy=(2, 0), turn=3)
    me, them = seats(g)

    assert enabled_labels(g) == ["Grunt", "Bolt", "Scout", "Spark", "End"]
    assert PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g)) if a.label == "Grunt")).ok
    assert enabled_labels(g) == ["Spark", "End"]  # Grunt took both energy
    refused = PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g)) if a.label == "Bolt"))
    assert (refused.ok, refused.reason) == (False, "needs 1 energy")
    play(g, "Spark")
    assert g.state.players[them].life == 5
    play(g, "End")
    assert (g.state.active, g.state.turn_number, g.energy[them], names(g, f"hand_{them}")) == (them, 4, 2, ["Ember", "Bolt"])
    play(g, "Bolt")
    play(g, "End")
    assert g.state.players[me].life == 7 and g.state.players[them].life == 4  # my Grunt hit at the start of my turn
    assert names(g, f"hand_{me}") == ["Bolt", "Scout", "Ember"] and g.energy[me] == 3
    play(g, "Scout")
    assert names(g, f"hand_{me}") == ["Bolt", "Ember", "Bolt"]
    play(g, "Bolt")
    play(g, "Bolt")
    assert PORT.decision(g) is None and PORT.outcome(g).winner == me


def test_ending_with_six_cards_asks_for_a_discard():
    g = build(hands=[["Bolt", "Bolt", "Spark", "Grunt", "Scout", "Ember"], []], libraries=[[], ["Spark"]], energy=(0, 0))
    play(g, "End")

    assert PORT.decision(g).kind == "choice"
    play(g, "Discard Scout")
    assert PORT.decision(g).kind == "main" and PORT.decision(g).seat == seats(g)[1]


def test_redeal_and_the_view_see_the_same_hidden_cards():
    g = build(hands=[["Bolt"], ["Grunt", "Spark"]], libraries=[["Scout", "Ember"], ["Bolt"]], energy=(1, 0))
    me, them = seats(g)
    view = PORT.view(g, me).data
    pools = [[f"library_{me}"], [f"hand_{them}", f"library_{them}"]]

    assert view["hidden"] == {me: 2, them: 3} and view["seen"] == {me: ["Bolt"], them: []}
    redeal_pools(g, me, __import__("random").Random(1), pools)
    assert PORT.view(g, me).data == view and set(game_ids(g)) >= {me, them}
