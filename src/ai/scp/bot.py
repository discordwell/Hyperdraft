"""The Foundation's bot: CORE-3's ``PlannerBot`` with SCP's evaluation, threat, prior and run solver.

Its turn is a plan over the whole turn (``planner.plan_turn``), each line scored by the evaluation
minus the Insurgency's best reply (``features``). Inside the Insurgency's run it decides its own
rez and, as ``scp.NEUTRALIZE_CHOOSER``, which breaker a firing sentry trashes, with ``run_solver``:
an exact minimax over the rest of the run. Its end-of-turn discard is ``planner.choose``: each card
scored in each world. The Insurgency's seat is SCP-7's.
"""
from __future__ import annotations

import random
from typing import Any

from src.ai.core.budget import HARD, REGULAR
from src.ai.core.fork import fork_world
from src.ai.core.planner import WIN, PlannerBot, PortError
from src.ai.core.port import Action, Decision, GamePort
from src.ai.scp.features import Evaluation
from src.engine import scp
from src.engine.types import CardType

BUDGETS = {"regular": REGULAR, "hard": HARD}
EVALUATION = Evaluation.load()
RUN_STOPS = ("rez", "break", "target")
INSURGENCY_SEAT = "the Insurgency's bot is SCP-7's; this bot plays the Foundation"


def evaluate(game: Any, seat: str) -> float:
    return EVALUATION(game, seat)


def threat(game: Any, seat: str) -> float:
    return EVALUATION.threat(game, seat)


def prior(game: Any, seat: str, action: Action) -> float:
    """Children in this order: contain, advance, an anomaly into a walled empty cell, a layer onto a
    cell that holds an anomaly, activate, other plays, gain, draw, end turn. The evaluation chooses."""
    kind = action.kind
    if kind == "contain":
        return 9
    if kind == "advance":
        return 8
    if kind == "play" and action.source is not None:
        state = game.state
        card_kind = getattr(state.objects[action.source].card_def, "scp_kind", None)
        cell = None
        if action.placement and action.placement.startswith("cell/"):
            cell_id = int(action.placement.split("/")[1])
            cell = next((c for c in scp.ensure_scp_state(state, seat)["cells"] if c["id"] == cell_id), None)
        if card_kind == CardType.SCP_ANOMALY and cell is not None and cell["layers"]:
            return 7
        if card_kind == CardType.SCP_LAYER and cell is not None and cell["anomaly"]:
            return 6
        return 4
    if kind == "activate":
        return 5
    return {"gain": 3, "draw": 2, "end_turn": 1}.get(kind, 0)


def _enabled(port: GamePort, game: Any, d: Decision) -> list[Action]:
    return [a for a in port.legal(game, d) if a.disabled_reason is None]


def _run_value(node: Any, seat: str, port: GamePort) -> float:
    """The value to ``seat`` of the rest of the run: its own stops at their best, the runner's at their worst."""
    outcome = port.outcome(node)
    if outcome is not None:
        return 0.0 if outcome.winner is None else WIN if outcome.winner == seat else -WIN
    d = port.decision(node)
    if d is None or d.kind not in RUN_STOPS:
        return evaluate(node, seat) - threat(node, seat)
    values = []
    for action in _enabled(port, node, d):
        child = fork_world(node)
        result = port.apply(child, action)
        if not result.ok:
            raise PortError(f"{action.id} was listed as enabled and apply refused it: {result.reason}")
        values.append(_run_value(child, seat, port))
    return max(values) if d.seat == seat else min(values)


def run_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """The Foundation's rez or neutralize answer, by an exact minimax over the run's remaining stops.

    Each option is played out on ``fork_world`` copies of the dealt world: the Foundation's stops take
    its best option, the runner's break stops its worst, and a run that is over is scored by the
    evaluation minus the threat. Ties go to the earlier option in ``legal`` order.
    """
    best, best_value = None, None
    for action in _enabled(port, world, decision):
        child = fork_world(world)
        result = port.apply(child, action)
        if not result.ok:
            raise PortError(f"{action.id} was listed as enabled and apply refused it: {result.reason}")
        value = _run_value(child, decision.seat, port)
        if best_value is None or value > best_value:
            best, best_value = action, value
    if best is None:
        raise PortError(f"{decision.seat} has no enabled action at a {decision.kind} decision")
    return best


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action`` for the Foundation's seat."""

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in BUDGETS:
            raise ValueError(f"SCP's bot plays {sorted(BUDGETS)}, not {difficulty!r}")
        self.seat, self.difficulty = seat, difficulty
        self.planner = PlannerBot(seat, evaluate, BUDGETS[difficulty], rng, threat=threat, prior=prior,
                                  solvers={"rez": run_solver, "target": run_solver})

    @property
    def record(self) -> list:
        return self.planner.record

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        if scp.faction_of(game.state, self.seat) != scp.FOUNDATION:
            raise NotImplementedError(INSURGENCY_SEAT)
        return self.planner.decide(game, decision, port)
