"""Depths' bot: CORE-5's ``PlannerBot`` with Depths' evaluation, prior, solvers and budgets (PLAN §1.4, §1.7).

Its own turn is planned by search (``planner.plan_turn``): Maneuver's plays, the attack (``PORT`` lists the
attack chooser's whole volleys, ``combat.rank_volleys``) and Regroup's plays. Your own turn is a
perfect-information subgame (``depths.md`` §4): the defender's only choices are public, so worlds matter only
for the seat's own draws and for the threat, and the budgets spend few worlds.

The leaves. A line ends where the decision passes to the other seat; its position is scored by ``leaf``:

- at the other seat's ``respond`` after a volley, the defender's exact best reply (``combat.best_reply``) is
  applied on a copy, the damage dealt, and the position after it scored;
- at the other seat's ``pay`` (a Skipjack Drone of theirs sunk), the worse for the seat of its two answers;
- at the seat's own Maneuver or attack (the beam stopped before the attack), the evaluation less the threat,
  plus the worth of the chooser's best volley from there (``attack_to_come``), so a play that opens the
  attack (a tap of an interceptor, a dive) is not scored as if the attack never came;
- anywhere else (the turn has ended, or the beam stopped in Regroup), the evaluation less the threat
  (``features.Evaluation.score``).

These copies are the evaluation's own: they cost time and no search node.

The solvers. ``respond`` and ``block``: ``combat.best_reply`` on the dealt world (the board is public, so one
world is the truth), as one whole answer. ``attack`` met outside a plan: the chooser's best volley, or no
attack when none is worth anything. ``choice`` (the Surface discard, a pay offer): ``planner.choose``, each
option scored in each world.

The prior (``prior``): children in a cheap order with no copy: a Vessel deployed whose hull beats the other
seat's best power, a dive with Sonar to spare of a Vessel that then fires undiminished, a cast or an ability,
other deploys, a volley in the chooser's order before no attack, the end of a phase last.

Budgets (``BUDGETS``; PLAN §1.4: a whole Hard turn under 3 s at p95 on the reference machine, re-plans
included, any other Hard decision under 1 s). Each number is copies a plan spends: ``search_nodes`` in its
search world plus ``replay_lines`` in each other world.

- Per-call costs, ms of CPU on the reference machine (turns 4, 8 and 12 of three seeded games, median of 7):
  a fork 1.6 to 2.1, ``fork_world`` 1.6 to 2.6, a redeal under 0.1, ``PORT.apply`` about 0.1, ``PORT.legal``
  0.3 to 0.5 at a main decision and 0.2 to 1.6 at an attack (the chooser's volleys), ``state_digest`` with
  facts 0.2 to 0.3, the evaluation 0.2 to 0.5, the threat 0.2 to 0.9, a leaf 0.3 to 2.2, a leaf at the
  defender's reply 6 to 9 (its own fork, the reply and the volley's damage). Under cProfile a 64-node plan
  spends about two thirds of its time forking.
- So a search node costs about 3 ms, 8 at an attack, and a plan of N nodes about 4N ms with its replays.
  The first plan of a turn plays Maneuver and the attack; Regroup plans again; the turn's plans share the
  planner's cap.
- Hard 128/8/3/3 (134 copies): a whole Hard turn read p50 1.09 s and p95 2.22 s, any other decision p95
  0.12 s, over 988 turns of 96 games against legacy on the suite box (run seeds 101 and 102, 24 pairs each),
  read through ``bench``'s meter. Hard 64/6/3/3 won as often there (84 of 96 against 86 of 96) at half the
  cost; 128 is kept for its lead over Regular, which plans with a fifth of its copies.
- Your own turn is a perfect-information subgame (``depths.md`` §4): worlds matter only for the seat's own
  draws and the threat, so both tiers deal few worlds (3 and 2) and spend their copies on search.
- Regular is the same bot with 24 search nodes, a beam of 4, 2 worlds and 2 replays (26 copies).
"""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.fork import fork
from src.ai.core.planner import WIN, PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.depths import combat
from src.ai.depths.features import Evaluation
from src.ai.depths.port import PORT, detections_action, interceptions_action, volleys
from src.engine import depths
from src.engine import depths_actions as A

TIERS = ("regular", "hard")
BUDGETS = {
    "regular": Budget(search_nodes=24, beam=4, worlds=2, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
    "hard": Budget(search_nodes=128, beam=8, worlds=3, replay_lines=3, wall_ceiling_s=HARD.wall_ceiling_s),
}
EVALUATION = Evaluation.load()
# How far ``leaf`` plays the other seat's answers on before it scores: a reply, then a pay offer at most.
_FOLLOW = 4


def _outcome_score(game: Any, seat: str) -> Optional[float]:
    if not game.is_game_over():
        return None
    winner = game.get_winner()
    return 0.0 if winner is None else WIN if winner == seat else -WIN


def leaf(game: Any, seat: str, evaluation: Evaluation = EVALUATION) -> float:
    """A line's end for ``seat`` (the module docstring's "The leaves")."""
    done = _outcome_score(game, seat)
    if done is not None:
        return done
    d = A.decision(game)
    if d is not None and d.seat == seat and (d.kind == A.ATTACK or (d.kind == A.MAIN and d.phase == A.MANEUVER)):
        return evaluation.score(game, seat) + attack_to_come(game, seat)
    if d is None or d.seat == seat or d.kind not in (A.DETECT, A.INTERCEPT, A.PAY):
        return evaluation.score(game, seat)
    return _follow(game, seat, evaluation, _FOLLOW)


def attack_to_come(game: Any, seat: str) -> float:
    """A line the beam stopped before its attack keeps the attack's worth: the chooser's best volley from this
    board against the defender's best reply (0 when no volley is worth anything)."""
    ranked = combat.rank_volleys(combat.snapshot_of(game, seat), 1)
    return max(0.0, ranked[0][1]) if ranked else 0.0


def _follow(game: Any, seat: str, evaluation: Evaluation, depth: int) -> float:
    done = _outcome_score(game, seat)
    if done is not None:
        return done
    d = A.decision(game)
    if depth <= 0 or d is None or d.seat == seat or d.kind not in (A.DETECT, A.INTERCEPT, A.PAY):
        return evaluation.score(game, seat)
    if d.kind == A.PAY:
        scores = []
        for action in (a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None):
            copy = fork(game)
            A.apply(copy, action)
            scores.append(_follow(copy, seat, evaluation, depth - 1))
        return min(scores)
    copy = fork(game)
    answer = reply(copy, d.seat)
    assert PORT.apply(copy, answer).ok, answer.id
    return _follow(copy, seat, evaluation, depth - 1)


def reply(game: Any, defender: str) -> Action:
    """The defender's whole answer at its detection or interception decision (``combat.best_reply``)."""
    d = A.decision(game)
    attacker = next(p for p in game.state.players if p != defender)
    snap = combat.snapshot_of(game, attacker)
    volley = combat.declared_volley(game)
    if d.kind == A.DETECT:
        detections, _blocks = combat.best_reply(snap, volley)
        return detections_action(defender, detections)
    _detections, blocks = combat.best_reply(snap, volley, detect=False)
    return interceptions_action(defender, blocks)


def defence_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    return reply(world, decision.seat)


def attack_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """The chooser's best volley when it is worth anything, else no attack."""
    snap = combat.snapshot_of(world, decision.seat)
    ranked = combat.rank_volleys(snap, 1)
    listed = port.legal(world, decision)
    if ranked and ranked[0][1] > 0:
        best = volleys(world, decision.seat)[:1]
        if best:
            return best[0]
    return next(a for a in listed if a.kind == "attack_done")


def prior(game: Any, seat: str, action: Action) -> float:
    """The children's order (the module docstring's "The prior"); the evaluation chooses."""
    kind = action.kind
    if kind in ("end_phase", "end_turn"):
        return -10.0
    if kind == "volley":
        return 1.0
    if kind == "attack_done":
        return 0.0
    state = game.state
    if kind == "deploy":
        obj = state.objects.get(action.source)
        hull = int(obj.characteristics.toughness or 0) if obj is not None else 0
        other = next(p for p in state.players if p != seat)
        best = max((int(o.characteristics.power or 0) for o in state.objects.values()
                    if o.controller == other and o.zone.name == "BATTLEFIELD" and depths.is_vessel(o)
                    and "Flagship" not in o.characteristics.subtypes), default=0)
        return 3.0 if hull > best else 2.0
    if kind == "dive":
        return 1.5 if state.players[seat].sc >= 2 else 0.5
    if kind in ("cast", "activate", "attach", "mine"):
        return 1.5
    return 0.5


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action`` at Regular or Hard."""

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in TIERS:
            raise ValueError(f"Depths' bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty, self.rng = seat, difficulty, rng
        self.planner = PlannerBot(seat, leaf, BUDGETS[difficulty], rng, prior=prior,
                                  solvers={"respond": defence_solver, "block": defence_solver,
                                           "attack": attack_solver})

    @property
    def record(self) -> list:
        return self.planner.record

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        return self.planner.decide(game, decision, port)
