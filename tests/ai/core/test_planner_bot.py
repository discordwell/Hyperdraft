"""PlannerBot on the ladder's path (``bench.play_port``): it wins on board, re-plans after chance, keeps the turn's cap.

Every position is written out below as data. Seat 0 is "me", the seat to move.
"""
from __future__ import annotations

import itertools
import os
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.core.bench import Caps, Meter, RandomLegal
from src.ai.core.budget import HARD, Budget
from src.ai.core.planner import PlannerBot
from src.ai.core.seeds import bot_rng
from tests.ai.core.duel import EVAL, PORT, DuelRegistry, build, seats, threat
from tests.ai.core.test_planner import FAIR, GRUNTY, NARROW, lethal_on_board, wide_turn

REPO = Path(__file__).resolve().parents[3]


def play_this_turn(g, bot) -> bench.Played:
    """Play from ``g`` until its turn passes: the bot in seat 0, random-legal in seat 1."""
    a, b = seats(g)
    caps = Caps(turns=g.state.turn_number, decisions=100)
    return bench.play_port(g, PORT, {a: bot, b: RandomLegal(b, bot_rng(2))}, caps, Meter(["a", "b"], defaultdict(list)))


def played(g) -> list[str]:
    return [e["card"] for e in g.state.event_log]


# ---------------------------------------------------------------- 4a: lethal, played through play_port
def test_the_bot_takes_lethal_on_board_and_wins_that_turn():
    g = lethal_on_board()
    turn = g.state.turn_number

    result = play_this_turn(g, PlannerBot(seats(g)[0], GRUNTY, NARROW, bot_rng(1)))

    assert (result.winner, result.cause, result.turns) == (0, "life", turn)
    assert played(g) == ["Bolt", "Spark"]


# ---------------------------------------------------------------- 4g: a second plan after the Scout, one without
def test_after_a_scout_the_bot_plans_again_in_the_same_turn():
    g = build(hands=[["Spark", "Scout", "Bolt"], ["Ember"]], libraries=[["Grunt", "Grunt", "Ember"], ["Bolt", "Spark"]],
              life=(10, 20), energy=(2, 0), turn=3)
    bot = PlannerBot(seats(g)[0], EVAL, FAIR, bot_rng(0), threat=threat)

    play_this_turn(g, bot)

    first = bot.record[0][2]
    assert [a.label for a in first.execute] == ["Spark", "Scout"] and len(first.line) > len(first.execute)
    assert [turn for turn, _, _ in bot.record] == [3, 3]
    assert played(g)[:2] == ["Spark", "Scout"] and played(g)[-1] == "End"


def test_a_turn_with_no_chance_action_is_one_plan_played_whole():
    g = build(hands=[["Bolt", "Spark", "Grunt"], ["Ember"]], libraries=[["Scout", "Grunt"], ["Bolt", "Spark"]],
              life=(10, 20), energy=(3, 0), turn=5)
    bot = PlannerBot(seats(g)[0], EVAL, FAIR, bot_rng(0), threat=threat)

    play_this_turn(g, bot)

    assert len(bot.record) == 1
    plan = bot.record[0][2]
    assert plan.execute == plan.line and played(g) == [a.label for a in plan.line] and played(g)[-1] == "End"


# ---------------------------------------------------------------- 4j: a turn of many draws
@pytest.mark.parametrize("budget", [HARD, Budget(48, 4, 2, 2, 1.0), Budget(24, 3, 3, 3, 3.0)], ids=["256", "48", "24"])
def test_a_turn_of_many_draws_is_never_played_blind_and_costs_little_more_than_two_plans(budget):
    g = build(hands=[["Scout", "Scout", "Scout", "Spark", "Ember"], ["Ember"]],
              libraries=[["Spark", "Ember", "Bolt", "Spark", "Ember", "Grunt", "Bolt", "Spark"], ["Bolt", "Spark"]],
              life=(20, 30), energy=(3, 0), turn=5)
    bot = PlannerBot(seats(g)[0], EVAL, budget, bot_rng(1), threat=threat)

    play_this_turn(g, bot)

    plans = [(given.search_nodes, plan) for turn, given, plan in bot.record if turn == 5 and plan.worlds]
    assert len(plans) >= 3 and played(g).count("Scout") == 3 and played(g)[-1] == "End"
    assert all(plan.search_nodes <= given and given >= budget.search_nodes // 4 for given, plan in plans)
    assert sum(plan.search_nodes for _, plan in plans) <= budget.search_nodes * (2 + (len(plans) - 2) / 4)


def test_asked_for_its_plan_the_bot_says_it_with_the_next_best_and_plays_on_as_if_unasked():
    g = wide_turn()
    asked, unasked = (PlannerBot(seats(g)[0], EVAL, FAIR, bot_rng(3), threat=threat) for _ in range(2))
    plan = asked.plan(g, PORT, HARD)
    again = asked.plan(g, PORT)

    d = PORT.decision(g)
    assert asked.record == [] and asked.decide(g, d, PORT) == unasked.decide(g, d, PORT) == again.execute[0]
    assert plan.search_nodes == HARD.search_nodes > again.search_nodes
    assert plan.others and all(score <= plan.score for _, score in plan.others)
    assert [score for _, score in plan.others] == sorted((score for _, score in plan.others), reverse=True)


# ---------------------------------------------------------------- 4k: the deadline
def jumping_clock(step: float):
    ticks = itertools.count(0.0, step)
    return lambda: next(ticks)


@pytest.mark.parametrize("step", [1.0, 0.02])
def test_a_clock_past_the_ceiling_stops_the_plan_early(step):
    g = wide_turn()
    d = PORT.decision(g)
    enabled = {a.id for a in PORT.legal(g, d) if a.disabled_reason is None}
    bot = PlannerBot(seats(g)[0], EVAL, FAIR, bot_rng(4), threat=threat, clock=jumping_clock(step))

    action = bot.decide(g, d, PORT)

    plan = bot.record[0][2]
    assert action.id in enabled
    assert plan.search_nodes < FAIR.search_nodes
    if step == 1.0:
        assert plan.worlds == plan.search_nodes == 0  # the first check, before the first deal, is past the ceiling
    else:
        assert plan.search_nodes > 0


def test_with_no_clock_the_bot_reads_no_time(monkeypatch):
    def plan_once():
        g = wide_turn()
        bot = PlannerBot(seats(g)[0], EVAL, FAIR, bot_rng(4), threat=threat)
        return bot.decide(g, PORT.decision(g), PORT).label, bot.record[0][2].line

    plain = plan_once()

    def stopped():
        raise AssertionError("a clock was read")

    for name in ("perf_counter", "time", "monotonic"):
        monkeypatch.setattr(time, name, stopped)
    assert [a.label for a in plan_once()[1]] == [a.label for a in plain[1]] and plan_once()[0] == plain[0]


# ---------------------------------------------------------------- 4l: strength, on the ladder
def test_regular_beats_random_legal_on_the_duel():
    result = bench.run(DuelRegistry, "regular", "random", 10)

    assert result["outcomes"]["error"] == 0
    assert result["share"]["share"] >= 0.75, result["share"]


# ---------------------------------------------------------------- Proof 6: the core's import rule
def test_planner_imports_no_server_code():
    probe = "import sys, src.ai.core.planner; print(sorted(m for m in sys.modules if m.startswith('src.server')))"
    run = subprocess.run([sys.executable, "-c", probe], cwd=REPO, capture_output=True, text=True,
                         env={**os.environ, "PYTHONPATH": str(REPO)})
    assert (run.returncode, run.stdout.splitlines()[-1:]) == (0, ["[]"]), run.stderr
