"""The beam's merge: of the lines that reach one position, the plan keeps the one that takes its chance action last,
and lines that take their chance actions in another order are not merged.

Every position is written out below as data. On the Duel, seat 0 is "me", the seat to move.
"""
from __future__ import annotations

import dataclasses
from dataclasses import dataclass
from typing import Optional

import pytest

from src.ai.core import planner
from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.fork import fork_for_seat
from src.ai.core.planner import PlannerBot, plan_turn
from src.ai.core.port import Action, Decision, Outcome, Result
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


# ---------------------------------------------------------------- two chance actions in either order
ME, THEM = "me", "them"


@dataclass
class Trap:
    """One seat's turn: a hand, points, two actions, and a face-down cell that holds a real card or a trap.

    No ``state.zones``: ``state_digest`` hashes the port's facts alone, and there are no ids.
    """

    hand: int
    points: int = 0
    actions: int = 2
    cell: Optional[str] = "real"  # "real" or "trap"; None once run
    active: str = ME


class TrapPort:
    """Draw: a card. Run: a real card scores 1; a trap takes 2 cards, and a hand below 0 loses. Both are chance
    actions, as SCP's draw and run are; End passes. Only what the planner and ``fork_for_seat`` call."""

    def decision(self, g: Trap) -> Optional[Decision]:
        return None if g.hand < 0 else Decision(g.active, "main")

    def legal(self, g: Trap, d: Decision) -> list[Action]:
        if d.seat != ME:
            return [Action("pass", "Pass", "end")]
        tired = None if g.actions else "no action left"
        empty = None if g.cell else "nothing to run"
        return [Action("draw", "Draw", "draw", chance=True, disabled_reason=tired),
                Action("run", "Run", "run", chance=True, disabled_reason=tired or empty),
                Action("end", "End", "end")]

    def apply(self, g: Trap, a: Action) -> Result:
        d = self.decision(g)
        listed = None if d is None else next((x for x in self.legal(g, d) if x.id == a.id), None)
        if listed is None or listed.disabled_reason is not None:
            return Result(False, "not now")
        if a.id == "draw":
            g.hand, g.actions = g.hand + 1, g.actions - 1
        elif a.id == "run":
            g.actions -= 1
            if g.cell == "real":
                g.points += 1
            else:
                g.hand -= 2
            g.cell = None
        else:
            g.active = THEM
        return Result(True)

    def outcome(self, g: Trap) -> Optional[Outcome]:
        return Outcome(THEM, "burned out", 1) if g.hand < 0 else None

    def redeal(self, world: Trap, seat: str, rng) -> None:
        if world.cell is not None:
            world.cell = "trap" if rng.random() < 0.5 else "real"

    def facts(self, g: Trap) -> dict:
        return dataclasses.asdict(g)


TRAP = TrapPort()
TRAP_BUDGET = Budget(search_nodes=32, beam=4, worlds=4, replay_lines=2, wall_ceiling_s=1.0)
TRAP_SEED = 4


def points(g: Trap, seat: str) -> float:
    return g.points + g.hand / 10


def played_out(cell: str, order: list[str]) -> Trap:
    g = Trap(hand=1, cell=cell)
    for name in order:
        TRAP.apply(g, Action(name, name, name))
    return g


def test_lines_that_draw_and_run_in_either_order_are_both_replayed_and_the_draw_first_one_is_played():
    assert TRAP.facts(played_out("real", ["run", "draw"])) == TRAP.facts(played_out("real", ["draw", "run"]))
    assert TRAP.outcome(played_out("trap", ["run", "draw"])) is not None  # burned out
    assert TRAP.outcome(played_out("trap", ["draw", "run"])) is None
    g = Trap(hand=1)
    rng = bot_rng(TRAP_SEED)
    cells = [fork_for_seat(g, ME, TRAP, bot_rng(rng.getrandbits(64))).cell for _ in range(TRAP_BUDGET.worlds)]
    assert cells[0] == "real" and "trap" in cells[1:]  # the search world deals a real card; another, a trap

    plan = plan_turn(g, ME, TRAP, points, TRAP_BUDGET, bot_rng(TRAP_SEED))

    assert labels(plan.line)[:2] == ["Draw", "Run"] and labels(plan.execute) == ["Draw"]
