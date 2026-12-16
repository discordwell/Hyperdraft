"""The beam's merge: of the lines that reach one position, the plan keeps the one that takes its chance action last.

Every position is written out below as data. Seat 0 is "me", the seat to move.
"""
from __future__ import annotations

import pytest

from src.ai.core import planner
from src.ai.core.budget import HARD, REGULAR
from src.ai.core.fork import fork_for_seat
from src.ai.core.planner import PlannerBot, plan_turn
from src.ai.core.seeds import bot_rng
from tests.ai.core.duel import EVAL, PORT, build, threat
from tests.ai.core.test_planner import labels, me
from tests.ai.core.test_planner_bot import play_this_turn, played


def scout_and_grunt():
    """Scout (a draw) and Grunt, 3 energy for both. Either order discards Scout, draws the top card and puts the
    Grunt in play, so both orders reach one position."""
    return build(hands=[["Scout", "Grunt"], ["Ember"]], libraries=[["Grunt", "Grunt", "Ember"], ["Bolt", "Spark"]],
                 life=(10, 20), energy=(3, 0), turn=3)


@pytest.mark.parametrize("seed", [0, 1])
def test_the_bot_plays_its_grunt_before_its_scout(seed):
    g = scout_and_grunt()

    plan = plan_turn(g, me(g), PORT, EVAL, REGULAR, bot_rng(seed), threat=threat)

    assert labels(plan.line)[:2] == ["Grunt", "Scout"]
    assert labels(plan.execute) == ["Grunt", "Scout"]
    g = scout_and_grunt()
    play_this_turn(g, PlannerBot(me(g), EVAL, REGULAR, bot_rng(seed), threat=threat))
    assert played(g)[:2] == ["Grunt", "Scout"]


def test_the_beam_keeps_the_grunt_first_line_and_merges_as_often_as_before():
    g = scout_and_grunt()
    seat = me(g)
    rng = bot_rng(0)
    world = fork_for_seat(g, seat, PORT, bot_rng(rng.getrandbits(64)))  # plan_turn's world 1 for bot seed 0
    search = planner._Search(PORT, seat, EVAL, threat, None, None)

    lines = search.beam(world, REGULAR.search_nodes, REGULAR.beam)

    both = [labels(line.actions)[:2] for line in lines if sorted(labels(line.actions)[:2]) == ["Grunt", "Scout"]]
    assert both and all(first_two == ["Grunt", "Scout"] for first_two in both), both
    assert search.merged == 2  # as at the base: Scout then either Grunt, and Grunt then Scout, reach one position


# Measured at the base (8ea9e5a81), where the merge kept the first line reached. With no chance action in the
# turn every line ties on its chance places, so the first reached is still kept: the same plan, the same merges.
NO_CHANCE_AT_THE_BASE = {
    "regular": (REGULAR, ["Spark", "Bolt", "Bolt"], 14, -0.2),
    "hard": (HARD, ["Spark", "Bolt", "Bolt", "Ember"], 44, 0.2),
}


@pytest.mark.parametrize("tier", sorted(NO_CHANCE_AT_THE_BASE))
def test_a_turn_with_no_chance_action_merges_as_at_the_base(tier):
    budget, line, merged, score = NO_CHANCE_AT_THE_BASE[tier]
    g = build(hands=[["Spark", "Ember", "Bolt", "Bolt", "Spark", "Grunt", "Ember"], ["Grunt"]],
              libraries=[["Bolt", "Grunt", "Spark", "Scout", "Ember", "Bolt"], ["Bolt", "Spark", "Ember", "Grunt"]],
              life=(10, 20), energy=(3, 0), turn=5)

    plan = plan_turn(g, me(g), PORT, EVAL, budget, bot_rng(2), threat=threat)

    assert (labels(plan.line), plan.merged, plan.search_nodes) == (line, merged, budget.search_nodes)
    assert plan.score == pytest.approx(score)
