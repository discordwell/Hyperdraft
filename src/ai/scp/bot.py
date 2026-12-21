"""SCP's bot for either faction: CORE-3's ``PlannerBot`` with each faction's evaluation, threat, prior and run solver.

The Foundation. Its turn is a plan over the whole turn (``planner.plan_turn``), each line scored by its
evaluation minus the Insurgency's best reply (``features``) at half weight (``THREAT_WEIGHT``). It contains
an anomaly with Value the moment it can, before it plans (``plans.contain_first``). Inside the Insurgency's
run it decides its own rez and, as ``scp.NEUTRALIZE_CHOOSER``, which breaker a firing sentry trashes, with
``run_solver``: an exact minimax over the rest of the run in one dealt world.

The Insurgency. It plans its turn in worlds dealt from its belief about the Foundation's deck
(``port.redeal``, ``belief``), so a face-down card is each world's card of its kind and a trap springs
where a world dealt one. A line that stops at the Foundation's rez decision ends there, and its position
is scored by playing the rest of the run out (``insurgency_evaluate``): the Foundation's rezzes at their
worst for the Insurgency, its own breaks at their best. Its evaluation is ``insurgency``'s, which reads
the Foundation's next turn; it adds no threat. It answers its own break stops with ``insurgency_solver``,
the same minimax over several dealt worlds, since the layers further in may be face down. Its prior runs
the targets a strong player runs first (``insurgency_prior``). It plans with ``plans.TrapGuard``, which
disables a run on a face-down anomaly that a trap the belief allows would burn it out on.

Both factions' end-of-turn discard is ``planner.choose``: each card scored in each world.

Budgets (``BUDGETS``, by faction and tier; PLAN §1.4: a whole Hard turn under 3 s at p95 and any other Hard
decision under 1 s on the reference machine, re-plans included). Each number is copies a plan spends:
``search_nodes`` in its search world plus ``replay_lines`` in each other world.

- SCP-7 set them from SCP's measured costs (a copy 4 to 10 ms on this Mac): PLAN's presets (Hard 298 copies,
  beam 16) took 15.7 s (Foundation) and 27.0 s (Insurgency) a Hard turn at p95 on the suite box; 48/4/4/4 and
  24/3/4/3 took 6.0 s and 4.5 s; the numbers below, half of those, 2.4 to 3.2 s.
- With PLAN's presets (256 search nodes, at or above Regular's 96) a re-plan never gets fewer than 96 search
  nodes, so such a turn may pass its cap of twice a plan's copies. With the budgets below, all under 96, the
  cap holds (CORE-5, ``PlannerBot._next_budget``): a turn is the full plan, a re-plan with what is left once
  its replays are set aside, at most one more plan of a node or two on one world, and then the rest of the
  last plan's line, then Gain.
- SCP-8 read them again on CORE-4's fork and CORE-5's planner with ``bench``'s meter (CPU time converted to
  the reference machine; suite box at load 2, run seed 101, 48 pairs of hard against random): a whole Hard
  turn p50 251, p95 312, max 371 ms (Foundation, 486 turns) and p50 201, p95 517, max 1,871 ms (Insurgency,
  328 turns); any other Hard decision p95 94 ms and 256 ms. Larger budgets were tried on the same pairs:
  Foundation 48/4/4/4 and Insurgency 32/4/4/3 (whole turn p95 617 and 905 ms) won 38 and 45 of 48 against
  random-legal where these won 43 and 47 (both with ``plans.contain_first``); 80/6/6/4 and 64/5/5/4 (p95 978
  and 1,832 ms, without it) 40 and 47 where these won 38 and 47. No gain was measured, so these stay: each
  faction's Hard turn is far under the 2.5 s p95 SCP-8 aimed at, which leaves room for the suite box reading
  SCP's forks up to a third away from the reference machine.
- Regular is the same bot with about half the Hard budget.
"""
from __future__ import annotations

import random
from typing import Any, Callable

from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.fork import fork_for_seat, fork_world
from src.ai.core.planner import WIN, PlannerBot, PortError
from src.ai.core.port import Action, Decision, GamePort
from src.ai.scp.features import Evaluation
from src.ai.scp.insurgency import InsurgencyEvaluation
from src.ai.scp.plans import TrapGuard, contain_first
from src.ai.scp.port import PORT
from src.engine import scp
from src.engine.types import CardType

TIERS = ("regular", "hard")
# SCP's own budgets (PLAN §1.4: a port unit sets them from its measured costs); how each was set is in
# the module docstring's "Budgets".
BUDGETS = {
    scp.FOUNDATION: {"regular": Budget(search_nodes=12, beam=2, worlds=2, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
                     "hard": Budget(search_nodes=24, beam=3, worlds=3, replay_lines=3, wall_ceiling_s=HARD.wall_ceiling_s)},
    scp.INSURGENCY: {"regular": Budget(search_nodes=8, beam=2, worlds=2, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
                     "hard": Budget(search_nodes=16, beam=3, worlds=3, replay_lines=3, wall_ceiling_s=HARD.wall_ceiling_s)},
}
EVALUATION = Evaluation.load()
INSURGENCY_EVALUATION = InsurgencyEvaluation.load()
RUN_STOPS = ("rez", "break", "target")
# The Foundation weighs the Insurgency's best reply at half. That reply sees every face-down card and plays the
# best runs a rig can make; a whole weight kept a Foundation from staging any anomaly a rich rig could reach, so
# it banked Funding to the turn cap (SCP-7 step 7, SCP-8 step 10). Measured on run seed 101, 48 pairs, with
# ``plans.contain_first``: against random-legal the Foundation won 45 of 48 at half and 43 at a whole weight;
# hard-foundation against legacy read 0.750 at half and 0.786 at a whole weight; no threat while Funding is
# at its cap or above read 42 of 48 and 0.667. Half was kept for criterion 3a, the bar's binding one.
THREAT_WEIGHT = 0.5
# Worlds the Insurgency's break solver plays a run out in: the one ``planner.choose`` dealt and more dealt
# from it, since the layers it has yet to meet may be face down.
BREAK_WORLDS = 4

Score = Callable[[Any, str], float]


def evaluate(game: Any, seat: str) -> float:
    return EVALUATION(game, seat)


def threat(game: Any, seat: str) -> float:
    """The Insurgency's best reply (``features``), at ``THREAT_WEIGHT``."""
    return THREAT_WEIGHT * EVALUATION.threat(game, seat)


def _foundation_leaf(game: Any, seat: str) -> float:
    return evaluate(game, seat) - threat(game, seat)


def prior(game: Any, seat: str, action: Action) -> float:
    """Children in this order: contain, advance, an anomaly into a walled empty cell, a layer onto a cell that
    holds an anomaly, activate, other plays, gain, draw, end turn. The evaluation chooses."""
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


def insurgency_prior(game: Any, seat: str, action: Action) -> float:
    """Children in this order (no copy made): a run on a cell holding an anomaly with heat or walls, a breaker for
    a layer type the rig cannot break, an HQ run while HQ is open, a Research run under Black Lodge Cell, events,
    other plays and activations, other runs, Gain, Draw, End turn. At a break stop, break before decline."""
    state = game.state
    fid = scp.foundation_id(state)
    kind = action.kind
    if kind == "infiltrate":
        where, _, name = (action.placement or "").partition("/")
        fr = scp.ensure_scp_state(state, fid)
        if where == "cell":
            cell = next((c for c in fr["cells"] if c["id"] == int(name)), None)
            anomaly = state.objects.get(cell["anomaly"]) if cell and cell.get("anomaly") else None
            if anomaly is not None and (cell["layers"] or getattr(anomaly.state, "scp_advancement", 0)):
                return 9
        if name == "hq" and not fr["centrals"]["hq"]:
            return 7
        if name == "research" and scp.ensure_scp_state(state, seat).get("mill_bonus"):
            return 6
        return 3.5
    if kind == "play" and action.source is not None:
        cd = state.objects[action.source].card_def
        card_kind = getattr(cd, "scp_kind", None)
        if card_kind == CardType.SCP_OPERATIVE:
            rig = scp.ensure_scp_state(state, seat)["rig"]
            covered = {getattr(state.objects[oid].card_def, "scp_breaks", None) for oid in rig}
            return 8 if cd.scp_breaks not in covered else 4
        return 5 if card_kind == CardType.SCP_EVENT else 4
    if kind == "activate":
        return 4
    return {"gain": 3, "draw": 2, "end_turn": 1, "break": 2, "decline": 1}.get(kind, 0)


def _enabled(port: GamePort, game: Any, d: Decision) -> list[Action]:
    return [a for a in port.legal(game, d) if a.disabled_reason is None]


def _run_value(node: Any, seat: str, port: GamePort, leaf: Score = _foundation_leaf) -> float:
    """The value to ``seat`` of the rest of the run: its own stops at their best, the other seat's at their worst,
    a position where the run is over scored by ``leaf``."""
    outcome = port.outcome(node)
    if outcome is not None:
        return 0.0 if outcome.winner is None else WIN if outcome.winner == seat else -WIN
    d = port.decision(node)
    if d is None or d.kind not in RUN_STOPS:
        return leaf(node, seat)
    values = []
    for action in _enabled(port, node, d):
        child = fork_world(node)
        result = port.apply(child, action)
        if not result.ok:
            raise PortError(f"{action.id} was listed as enabled and apply refused it: {result.reason}")
        values.append(_run_value(child, seat, port, leaf))
    return max(values) if d.seat == seat else min(values)


def _solve(worlds: list[Any], decision: Decision, port: GamePort, leaf: Score) -> Action:
    """The option with the best mean ``_run_value`` over ``worlds``; ties to the earlier option in ``legal`` order."""
    best, best_value = None, None
    for action in _enabled(port, worlds[0], decision):
        total = 0.0
        for world in worlds:
            child = fork_world(world)
            result = port.apply(child, action)
            if not result.ok:
                raise PortError(f"{action.id} was listed as enabled and apply refused it: {result.reason}")
            total += _run_value(child, decision.seat, port, leaf)
        value = total / len(worlds)
        if best_value is None or value > best_value:
            best, best_value = action, value
    if best is None:
        raise PortError(f"{decision.seat} has no enabled action at a {decision.kind} decision")
    return best


def run_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """The Foundation's rez or neutralize answer, by an exact minimax over the run's remaining stops.

    Each option is played out on ``fork_world`` copies of the dealt world: the Foundation's stops take
    its best option, the runner's break stops its worst, and a run that is over is scored by the
    evaluation minus the threat. Ties go to the earlier option in ``legal`` order.
    """
    return _solve([world], decision, port, _foundation_leaf)


def insurgency_static(game: Any, seat: str) -> float:
    return INSURGENCY_EVALUATION(game, seat)


def insurgency_evaluate(game: Any, seat: str) -> float:
    """The Insurgency's evaluation: a position stopped inside a run is scored by playing the run out
    (``_run_value``), the Foundation rezzing and choosing at its worst for the Insurgency."""
    d = PORT.decision(game)
    if d is not None and d.kind in RUN_STOPS:
        return _run_value(game, seat, PORT, insurgency_static)
    return insurgency_static(game, seat)


def insurgency_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """The Insurgency's break answer: the run played out, as ``run_solver`` does, in the dealt world and in
    ``BREAK_WORLDS - 1`` more dealt from it (a world's view is the true one), scored by the Insurgency's
    evaluation. The extra worlds' seed comes from the dealt world's own RNG, so the answer depends only on
    the view and the bot's seed."""
    rng = random.Random(world.state._rng.getrandbits(64))
    worlds = [world] + [fork_for_seat(world, decision.seat, port, random.Random(rng.getrandbits(64)))
                        for _ in range(BREAK_WORLDS - 1)]
    return _solve(worlds, decision, port, insurgency_static)


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action`` for either faction's seat.

    The faction is read from the game at the first decision, and the planner built for it then.
    """

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in TIERS:
            raise ValueError(f"SCP's bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty, self.rng = seat, difficulty, rng
        self.planner: PlannerBot | None = None

    @property
    def record(self) -> list:
        return self.planner.record if self.planner is not None else []

    def _build(self, game: Any) -> PlannerBot:
        faction = scp.faction_of(game.state, self.seat)
        budget = BUDGETS[faction][self.difficulty]
        if faction == scp.FOUNDATION:
            return PlannerBot(self.seat, evaluate, budget, self.rng, threat=threat, prior=prior,
                              solvers={"rez": run_solver, "target": run_solver})
        return PlannerBot(self.seat, insurgency_evaluate, budget, self.rng, prior=insurgency_prior,
                          solvers={"break": insurgency_solver})

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        if self.planner is None:
            self.planner = self._build(game)
        if scp.faction_of(game.state, self.seat) == scp.INSURGENCY:
            port = TrapGuard(port)
        elif (contain := contain_first(game, decision, port)) is not None:
            return contain
        return self.planner.decide(game, decision, port)
