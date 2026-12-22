"""plan_turn and choose on the Duel fixture: lethal, budgets, determinism, the seat's view only, chance actions.

Every position is written out below as data. Seat 0 is "me", the seat to move.
"""
from __future__ import annotations

import ast
import dataclasses
import itertools
import os
import random
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import planner
from src.ai.core.budget import HARD, Budget
from src.ai.core.evaluate import LinearEval
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.planner import WIN, PlannerBot, choose, plan_turn
from src.ai.core.seeds import bot_rng
from tests.ai.core.duel import EVAL, FEATURES, LISTS, PORT, build, names, seats, threat

REPO = Path(__file__).resolve().parents[3]
GRUNTY = LinearEval(FEATURES, {"life": 0.1, "hand": 0.0, "hand_value": 0.0, "grunts": 10.0})
FAIR = Budget(search_nodes=96, beam=8, worlds=4, replay_lines=3, wall_ceiling_s=1.0)
NARROW = dataclasses.replace(FAIR, beam=1)


def labels(actions) -> list[str]:
    return [a.label for a in actions or ()]


def me(g) -> str:
    return seats(g)[0]


def lethal_on_board():
    """Bolt and Spark kill the opponent at 4; a Grunt-loving evaluation and a beam of 1 follow Grunt instead."""
    return build(hands=[["Grunt", "Bolt", "Spark"], ["Ember"]], libraries=[["Scout", "Grunt"], ["Bolt", "Spark"]],
                 life=(10, 4), energy=(2, 0), turn=3)


def lethal_if_scout_draws_the_bolt():
    """Opponent at 4, me with Scout and Spark and 2 energy: Scout, Spark and a drawn Bolt kill; one Bolt in five cards."""
    return build(hands=[["Scout", "Spark"], ["Grunt", "Ember"]],
                 libraries=[["Grunt", "Bolt", "Grunt", "Grunt", "Grunt"], ["Bolt", "Spark", "Grunt"]],
                 life=(10, 4), energy=(2, 0), turn=5)


def wide_turn():
    """Seven cards, 3 energy, the opponent at 20: no lethal, and far more children than Hard's 256."""
    return build(hands=[["Spark", "Ember", "Bolt", "Scout", "Spark", "Grunt", "Ember"], ["Grunt"]],
                 libraries=[["Bolt", "Grunt", "Spark", "Scout", "Ember", "Bolt"], ["Bolt", "Spark", "Ember", "Grunt"]],
                 life=(10, 20), energy=(3, 0), turn=5)


def discard_six():
    """Me after End with six cards: one discard; the evaluation values Scout least."""
    return build(hands=[["Bolt", "Bolt", "Spark", "Grunt", "Scout", "Ember"], ["Grunt"]],
                 libraries=[["Grunt", "Bolt", "Ember"], ["Bolt", "Spark", "Ember", "Grunt"]],
                 life=(10, 20), energy=(0, 0), turn=5, discarding=True)


def world_tops(g, seed: int, budget: Budget) -> list[str]:
    """The top card of my library in each world plan_turn deals from ``bot_rng(seed)``."""
    rng = bot_rng(seed)
    seeds = [rng.getrandbits(64) for _ in range(budget.worlds)]
    return [names(fork_for_seat(g, me(g), PORT, bot_rng(s)), f"library_{me(g)}")[0] for s in seeds]


# ---------------------------------------------------------------- 4a: lethal found when present
def test_lethal_on_board_is_found_by_the_lethal_pass():
    g = lethal_on_board()

    plan = plan_turn(g, me(g), PORT, GRUNTY, NARROW, bot_rng(1))

    assert plan.lethal and labels(plan.line) == ["Bolt", "Spark"] and plan.score == WIN
    assert plan.execute == plan.line and plan.refused_lethal is None


# ---------------------------------------------------------------- 4b: a lethal that needs one world's draw
LUCKY_SEED = 9


def test_a_lethal_that_needs_the_search_worlds_draw_is_refused():
    g = lethal_if_scout_draws_the_bolt()
    tops = world_tops(g, LUCKY_SEED, FAIR)
    assert tops[0] == "Bolt" and "Grunt" in tops[1:]  # world 1 draws the Bolt; another world does not

    plan = plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(LUCKY_SEED), threat=threat)

    assert not plan.lethal
    assert labels(plan.refused_lethal) == ["Scout", "Spark", "Bolt"]
    assert "Scout" not in labels(plan.execute)[:-1]  # execute stops at or before the Scout


# ---------------------------------------------------------------- 4c: what a plan spends
class Spies:
    """Counts the guesses dealt and the copies cast, where the planner looks them up."""

    def __init__(self, monkeypatch):
        self.worlds: list = []
        self.copies = 0
        real_deal, real_mold, spies = planner.worlds_for_seat, planner.Mold, self

        def deal(*args):
            for world in real_deal(*args):
                self.worlds.append(world)
                yield world

        class Mold(real_mold):
            def __init__(self, world):
                super().__init__(world)
                cast = self.cast

                def counted():
                    spies.copies += 1
                    return cast()

                self.cast = counted

        monkeypatch.setattr(planner, "worlds_for_seat", deal)
        monkeypatch.setattr(planner, "Mold", Mold)


@pytest.mark.parametrize("budget", [FAIR, HARD], ids=["fair", "hard"])
def test_a_plan_spends_its_budget_and_no_more(monkeypatch, budget):
    spies = Spies(monkeypatch)
    g = wide_turn()

    plan = plan_turn(g, me(g), PORT, EVAL, budget, bot_rng(2), threat=threat)

    assert not plan.lethal and plan.refused_lethal is None
    assert len(spies.worlds) == plan.worlds == budget.worlds
    assert plan.search_nodes == budget.search_nodes and plan.replay_copies == budget.replay_lines * (budget.worlds - 1)
    assert spies.copies <= plan.search_nodes + plan.replay_copies
    assert plan.merged > 0  # Spark and Ember transpose


# ---------------------------------------------------------------- the second look
def test_of_two_lines_worth_the_same_the_shorter_is_played():
    """The evaluation sees nothing in a Spark: it is kept, not thrown."""
    g = build(hands=[["Spark"], ["Grunt"]], libraries=[["Grunt", "Bolt"], ["Bolt", "Spark"]], life=(10, 20),
              energy=(0, 0), turn=5)
    plan = plan_turn(g, me(g), PORT, lambda game, seat: 0.0, FAIR, bot_rng(1))
    assert labels(plan.line) == ["End"]


def test_with_a_reply_the_other_seats_best_turn_is_seen():
    """At 3 life against a Bolt with the energy for it, only killing first will do; nothing in the evaluation says
    so, and with no threat term only the other seat's own turn can."""
    g = build(hands=[["Bolt", "Grunt"], ["Bolt"]], libraries=[["Grunt", "Bolt"], ["Bolt", "Bolt"]], life=(3, 20),
              energy=(2, 0), turn=5)
    seen = plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(1), reply=8)
    assert seen.reply_nodes > 0 and seen.score <= -WIN / 2


# ---------------------------------------------------------------- 4d: same seed, same choice
def tie_position(seed: int, new_id=None):
    """Spark and Ember tie; the libraries are shuffled by ``seed``."""
    rng = random.Random(seed)
    libraries = [list(LISTS["duel"]), list(LISTS["duel"])]
    for library in libraries:
        rng.shuffle(library)
    extra = {} if new_id is None else {"new_id": new_id}
    return build(hands=[["Spark", "Ember", "Bolt", "Scout", "Grunt"], ["Ember", "Spark"]], libraries=libraries,
                 life=(10, 20), energy=(3, 0), turn=5, **extra)


PROBE = (
        "from src.ai.core.fork import state_digest\n"
    "from src.ai.core.planner import plan_turn\n"
    "from src.ai.core.seeds import bot_rng\n"
    "from tests.ai.core.duel import EVAL, PORT, seats, threat\n"
    "from tests.ai.core.test_planner import FAIR, tie_position\n"
    "for seed in (3, 4):\n"
    "    g = tie_position(seed)\n"
    "    plan = plan_turn(g, seats(g)[0], PORT, EVAL, FAIR, bot_rng(5), threat=threat)\n"
    "    for action in plan.execute:\n"
    "        assert PORT.apply(g, action).ok\n"
    "    print('PLAN', seed, [a.label for a in plan.execute], state_digest(g, PORT.facts(g)))\n"
)


def test_the_same_seed_gives_the_same_plan():
    g = tie_position(3)
    first, second = (plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(5), threat=threat) for _ in range(2))
    assert first == second


def test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order():
    procs = [subprocess.Popen([sys.executable, "-c", PROBE], cwd=REPO, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                              text=True, env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed})
             for hash_seed in ("1", "2")]
    outs = [p.communicate(timeout=300) for p in procs]
    assert [p.returncode for p in procs] == [0, 0], outs[0][1][-3000:]
    lines = [[line for line in out.splitlines() if line.startswith("PLAN ")] for out, _ in outs]
    assert len(lines[0]) == 2 and lines[0] == lines[1]

    # The ids' order decides nothing: built with ids rising, then falling, in creation order.
    up = (f"{n:08x}" for n in itertools.count(1))
    down = (f"{0xfffffff0 - n:08x}" for n in itertools.count(1))
    plans = []
    for ids in (up, down):
        g = tie_position(3, new_id=lambda ids=ids: next(ids))
        plans.append(plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(5), threat=threat))
    assert [labels(p.line) for p in plans] == [labels(plans[0].line)] * 2
    assert plans[0].score == plans[1].score and labels(plans[0].execute)[0] == "Spark"  # Spark before Ember: legal order


# ---------------------------------------------------------------- 4e: the same view, the same choice
def same_view_pair(a):
    """``a`` and a fork of it that ``me`` cannot tell apart: my library reordered, the opponent's hand changed."""
    b = fork(a)
    seat, opponent = seats(b)
    objects = b.state.objects
    library = b.state.zones[f"library_{seat}"].objects
    library.append(library.pop(0))
    hand, theirs = b.state.zones[f"hand_{opponent}"].objects, b.state.zones[f"library_{opponent}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(theirs) if objects[h].name != objects[c].name)
    hand[i], theirs[j] = theirs[j], hand[i]
    objects[hand[i]].zone, objects[theirs[j]].zone = "hand", "library"
    return b


def test_two_true_states_with_one_view_get_one_choice():
    a = lethal_if_scout_draws_the_bolt()
    a.state.zones[f"library_{me(a)}"].objects.sort(key=lambda oid: a.state.objects[oid].name != "Bolt")
    b = same_view_pair(a)
    assert names(a, f"library_{me(a)}")[0] == "Bolt" and names(b, f"library_{me(b)}")[0] != "Bolt"
    assert state_digest(a, PORT.facts(a)) != state_digest(b, PORT.facts(b))
    assert PORT.view(a, me(a)) == PORT.view(b, me(b))

    for seed in range(5):
        plan_a, plan_b = (plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(seed), threat=threat) for g in (a, b))
        assert (plan_a.execute, plan_a.line, plan_a.score) == (plan_b.execute, plan_b.line, plan_b.score)
        assert not plan_a.lethal
        decided = [PlannerBot(me(g), EVAL, FAIR, bot_rng(seed), threat=threat).decide(g, PORT.decision(g), PORT)
                   for g in (a, b)]
        assert decided[0] == decided[1]

    discard_a = discard_six()
    discard_b = same_view_pair(discard_a)
    assert state_digest(discard_a, PORT.facts(discard_a)) != state_digest(discard_b, PORT.facts(discard_b))
    assert PORT.view(discard_a, me(discard_a)) == PORT.view(discard_b, me(discard_b))
    for seed in range(5):
        chosen = [choose(g, PORT.decision(g), PORT, EVAL, FAIR, bot_rng(seed), threat=threat)
                  for g in (discard_a, discard_b)]
        decided = [PlannerBot(me(g), EVAL, FAIR, bot_rng(seed), threat=threat).decide(g, PORT.decision(g), PORT)
                   for g in (discard_a, discard_b)]
        assert chosen[0] == chosen[1] == decided[0] == decided[1]


# ---------------------------------------------------------------- 4f: the planner never forks the true game
def test_the_planner_never_copies_the_true_game():
    tree = ast.parse((REPO / "src/ai/core/planner.py").read_text())
    imported = {(n.module, a.name) for n in ast.walk(tree) if isinstance(n, ast.ImportFrom) for a in n.names}
    modules = {a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names}
    modules |= {n.module for n in ast.walk(tree) if isinstance(n, ast.ImportFrom)}
    called = {n.func.id if isinstance(n.func, ast.Name) else n.func.attr
              for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, (ast.Name, ast.Attribute))}
    named = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} | {n.attr for n in ast.walk(tree)
                                                                        if isinstance(n, ast.Attribute)}

    assert ("src.ai.core.fork", "worlds_for_seat") in imported
    assert not {name for _, name in imported} & {"fork", "deepcopy", "_dumps"}
    assert "fork" not in called and "fork" not in named
    assert not modules & {"pickle", "cloudpickle", "copy", "time"}
    assert not named & {"deepcopy", "pickle", "cloudpickle", "perf_counter", "monotonic"}


# ---------------------------------------------------------------- 4g: executed only up to the first chance action
def test_a_line_with_a_scout_in_the_middle_is_executed_up_to_the_scout():
    g = build(hands=[["Spark", "Scout", "Bolt"], ["Ember"]], libraries=[["Grunt", "Grunt", "Ember"], ["Bolt", "Spark"]],
              life=(10, 20), energy=(2, 0), turn=3)

    plan = plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(0), threat=threat)
    i = labels(plan.line).index("Scout")

    assert 0 < i < len(plan.line) - 1, labels(plan.line)
    assert plan.execute == plan.line[:i + 1]


# ---------------------------------------------------------------- 4i: choose
def test_choose_scores_each_option_in_each_world_and_discards_the_least_valued_card(monkeypatch):
    spies = Spies(monkeypatch)
    g = discard_six()
    decision = PORT.decision(g)
    options = [a for a in PORT.legal(g, decision) if a.disabled_reason is None]

    chosen = choose(g, decision, PORT, EVAL, FAIR, bot_rng(3), threat=threat)

    assert decision.kind == "choice" and chosen.label == "Discard Scout"
    assert len(spies.worlds) == FAIR.worlds and spies.copies == (len(options) - 1) * FAIR.worlds


def test_choose_with_a_solver_deals_one_world_and_copies_nothing_else(monkeypatch):
    spies = Spies(monkeypatch)
    g = discard_six()
    seen = []

    def solver(world, decision, port):
        seen.append(world)
        return port.legal(world, decision)[-1]

    chosen = choose(g, PORT.decision(g), PORT, EVAL, FAIR, bot_rng(3), solver=solver)

    assert chosen.label == "Discard Ember" and seen == spies.worlds and len(seen) == 1 and seen[0] is not g
    assert spies.copies == 0


def test_choose_with_one_enabled_option_deals_nothing(monkeypatch):
    spies = Spies(monkeypatch)
    g = build(hands=[["Grunt"], []], libraries=[["Bolt"], ["Bolt"]], energy=(1, 0))  # Grunt needs 2: only End

    assert choose(g, PORT.decision(g), PORT, EVAL, FAIR, bot_rng(3)).label == "End"
    assert spies.worlds == [] and spies.copies == 0


# ---------------------------------------------------------------- the planner's own guards
def test_an_enabled_action_that_apply_refuses_is_a_port_bug(monkeypatch):
    g = lethal_on_board()
    real = PORT.apply
    monkeypatch.setattr(PORT, "apply", lambda game, a: real(game, a) if a.label != "Spark"
                        else dataclasses.replace(real(game, a), ok=False, reason="not today"))

    with pytest.raises(planner.PortError, match=r"\(Spark\) was listed as enabled and apply refused it: not today"):
        plan_turn(g, me(g), PORT, EVAL, FAIR, bot_rng(1))


def test_one_enabled_action_is_returned_without_a_deal(monkeypatch):
    spies = Spies(monkeypatch)
    g = build(hands=[["Grunt"], []], libraries=[["Bolt"], ["Bolt"]], energy=(1, 0))

    plan = plan_turn(g, me(g), PORT, EVAL, HARD, bot_rng(1))

    assert labels(plan.line) == ["End"] and spies.worlds == [] and plan.worlds == plan.search_nodes == 0
