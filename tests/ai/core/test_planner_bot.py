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
from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.planner import PlannerBot
from src.ai.core.seeds import bot_rng
from tests.ai.core.duel import EVAL, PORT, DuelRegistry, build, seats, threat
from tests.ai.core.test_planner import GRUNTY, NARROW, Spies, lethal_on_board, wide_turn

REPO = Path(__file__).resolve().parents[3]


def copies(budget) -> int:
    return budget.search_nodes + budget.replay_lines * (budget.worlds - 1)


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
    bot = PlannerBot(seats(g)[0], EVAL, REGULAR, bot_rng(0), threat=threat)

    play_this_turn(g, bot)

    first = bot.record[0][2]
    assert [a.label for a in first.execute] == ["Spark", "Scout"] and len(first.line) > len(first.execute)
    assert [turn for turn, _, _ in bot.record] == [3, 3]
    assert played(g)[:2] == ["Spark", "Scout"] and played(g)[-1] == "End"


def test_a_turn_with_no_chance_action_is_one_plan_played_whole():
    g = build(hands=[["Bolt", "Spark", "Grunt"], ["Ember"]], libraries=[["Scout", "Grunt"], ["Bolt", "Spark"]],
              life=(10, 20), energy=(3, 0), turn=5)
    bot = PlannerBot(seats(g)[0], EVAL, REGULAR, bot_rng(0), threat=threat)

    play_this_turn(g, bot)

    assert len(bot.record) == 1
    plan = bot.record[0][2]
    assert plan.execute == plan.line and played(g) == [a.label for a in plan.line] and played(g)[-1] == "End"


# ---------------------------------------------------------------- 4j: the cap on re-plans
def test_re_plans_share_twice_the_plans_copies():
    g = build(hands=[["Scout", "Scout", "Scout", "Spark", "Ember"], ["Ember"]],
              libraries=[["Spark", "Ember", "Bolt", "Spark", "Ember", "Grunt", "Bolt", "Spark"], ["Bolt", "Spark"]],
              life=(20, 30), energy=(3, 0), turn=5)
    bot = PlannerBot(seats(g)[0], EVAL, HARD, bot_rng(1), threat=threat)

    play_this_turn(g, bot)

    record = [(budget, plan) for turn, budget, plan in bot.record if turn == 5]
    assert len(record) >= 3 and played(g).count("Scout") == 3
    first_budget, first = record[0]
    assert first_budget == HARD and first.search_nodes + first.replay_copies == copies(HARD) == 298
    replays = HARD.replay_lines * (HARD.worlds - 1)
    spent = 0
    given = []
    for budget, plan in record:
        if spent:
            assert budget.search_nodes == min(HARD.search_nodes, max(2 * copies(HARD) - spent - replays, REGULAR.search_nodes))
        given.append(budget.search_nodes)
        spent += plan.search_nodes + plan.replay_copies
    assert given[:3] == [256, 256, 96]


def three_scouts():
    """``test_re_plans_share_twice_the_plans_copies``' position: three Scouts, so a turn of several plans."""
    return build(hands=[["Scout", "Scout", "Scout", "Spark", "Ember"], ["Ember"]],
                 libraries=[["Spark", "Ember", "Bolt", "Spark", "Ember", "Grunt", "Bolt", "Spark"], ["Bolt", "Spark"]],
                 life=(20, 30), energy=(3, 0), turn=5)


UNDER_REGULAR = {
    "48 nodes": Budget(search_nodes=48, beam=4, worlds=2, replay_lines=2, wall_ceiling_s=1.0),
    "24 nodes, as SCP's Hard Foundation": Budget(search_nodes=24, beam=3, worlds=3, replay_lines=3, wall_ceiling_s=3.0),
}


@pytest.mark.parametrize("budget", UNDER_REGULAR.values(), ids=UNDER_REGULAR.keys())
def test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies(monkeypatch, budget):
    spies = Spies(monkeypatch)
    g = three_scouts()
    bot = PlannerBot(seats(g)[0], EVAL, budget, bot_rng(1), threat=threat)

    play_this_turn(g, bot)

    plans = [plan for turn, _, plan in bot.record if turn == 5]
    assert len(plans) >= 2 and played(g).count("Scout") == 3
    spent = sum(plan.search_nodes + plan.replay_copies for plan in plans)
    assert spies.search + spies.replays == spent <= 2 * copies(budget)  # at the base: 154 of 100, 130 of 60


def test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn(monkeypatch):
    spies = Spies(monkeypatch)
    g = three_scouts()
    budget = UNDER_REGULAR["48 nodes"]
    bot = PlannerBot(seats(g)[0], EVAL, budget, bot_rng(1), threat=threat)
    answered = []
    decide = bot.decide

    def watched(game, decision, port):
        before = (len(bot.record), len(spies.worlds), spies.search + spies.replays)
        action = decide(game, decision, port)
        enabled = [a.id for a in port.legal(game, decision) if a.disabled_reason is None]
        after = (len(bot.record), len(spies.worlds), spies.search + spies.replays)
        answered.append((decision.kind, before, after, action.id in enabled))
        return action

    bot.decide = watched
    play_this_turn(g, bot)

    plans = [plan for turn, _, plan in bot.record if turn == 5]
    assert sum(plan.search_nodes + plan.replay_copies for plan in plans) == 2 * copies(budget)  # spent
    assert played(g)[-1] == "End" and all(ok for *_, ok in answered)
    mains = [(before, after) for kind, before, after, _ in answered if kind == "main"]
    assert len(mains) > sum(len(plan.execute) for plan in plans)  # some answered with the cap spent
    assert all(before[1:] == after[1:] for before, after in mains if before[0] == after[0])  # with no deal, no copy
    assert len(spies.worlds) == sum(plan.worlds for plan in plans)
    assert all(plan.search_nodes >= 1 for plan in plans if plan.worlds)  # no plan dealt a world it could not search


# ---------------------------------------------------------------- 4k: the deadline
def jumping_clock(step: float):
    ticks = itertools.count(0.0, step)
    return lambda: next(ticks)


@pytest.mark.parametrize("step", [1.0, 0.02])
def test_a_clock_past_the_ceiling_stops_the_plan_early(step):
    g = wide_turn()
    d = PORT.decision(g)
    enabled = {a.id for a in PORT.legal(g, d) if a.disabled_reason is None}
    bot = PlannerBot(seats(g)[0], EVAL, REGULAR, bot_rng(4), threat=threat, clock=jumping_clock(step))

    action = bot.decide(g, d, PORT)

    plan = bot.record[0][2]
    assert action.id in enabled
    assert plan.worlds + plan.search_nodes + plan.replay_copies < REGULAR.worlds + copies(REGULAR)
    if step == 1.0:
        assert plan.worlds == plan.search_nodes == 0  # the first check, before the first deal, is past the ceiling
    else:
        assert plan.search_nodes > 0


def test_with_no_clock_the_bot_reads_no_time(monkeypatch):
    def plan_once():
        g = wide_turn()
        bot = PlannerBot(seats(g)[0], EVAL, REGULAR, bot_rng(4), threat=threat)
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
