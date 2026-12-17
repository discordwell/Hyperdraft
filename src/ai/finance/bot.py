"""Finance's bot at Regular and Hard: CORE-3's ``PlannerBot`` with Finance's evaluation, prior and solvers.

``Bot(seat, difficulty, rng)`` answers ``decide(game, decision, port)``, the call the ladder makes, through the
bot's port (``src.ai.finance.port.PORT``):

- ``main``: ``planner.plan_turn`` over the seat's own decisions from here, a line ending where the decision
  passes to the opponent. A line's score is ``features.Evaluation.leaf``: at the opponent's block, the combat
  model's best blocks applied on a copy and combat resolved; at its window with a real answer, its worst
  answer; anywhere else the position; each as the evaluation less the opponent's crack-back (``threat``).
  The planner plays a line to its first chance action (a draw, a search, Liquidity Provision's roll) and plans
  again.
- ``attack`` with no queued plan: ``planner.choose`` over the port's few attacks (``combat.rank_attacks``).
- ``block``: ``block_solver``, the combat model's best blocks, in one dealt world (the board is public).
- ``choice``: a Market Close discard is ``discard_solver`` (the hand's lowest ``card_value``s); any other
  choice, and ``respond``, is ``planner.choose``: each option applied in each world and scored.

Budgets (``BUDGETS``; PLAN §1.4: a whole Hard turn under 3 s at p95 on the reference machine, re-plans
included, any other Hard decision under 1 s). Each number is copies a plan spends: ``search_nodes`` in its
search world plus ``replay_lines`` in each other world. How each was set is in ``BUDGETS``' comment.
"""
from __future__ import annotations

import random
from typing import Any

from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.finance.features import Evaluation, block_answer, card_value, prior
from src.ai.finance.port import PORT, decode

TIERS = ("regular", "hard")
BUDGETS = {
    "regular": Budget(search_nodes=24, beam=3, worlds=2, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
    "hard": Budget(search_nodes=48, beam=4, worlds=4, replay_lines=3, wall_ceiling_s=HARD.wall_ceiling_s),
}
EVALUATION = Evaluation.load()


def evaluate(game: Any, seat: str) -> float:
    return EVALUATION.leaf(game, seat, PORT)


def block_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """The combat model's best blocks (``combat.best_blocks``) at the seat's block decision."""
    return block_answer(world, decision.seat)


def discard_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    """A Market Close discard keeps the hand's best cards: of the listed selections, the one whose cards have the
    lowest ``card_value`` summed (ties to the earlier one). Any other choice is the planner's ``choose``."""
    state = world.state
    options = [a for a in port.legal(world, decision) if a.disabled_reason is None]

    def cost(action: Action) -> float:
        return sum(card_value(state.objects[pick].name) for pick in decode(action).picks if pick in state.objects)

    return min(options, key=lambda a: (cost(a), options.index(a)))


def _is_discard(game: Any) -> bool:
    choice = game.state.pending_choice
    return choice is not None and choice.choice_type == "discard"


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action`` (the module docstring)."""

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in TIERS:
            raise ValueError(f"Finance's bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty, self.rng = seat, difficulty, rng
        self.planner = PlannerBot(seat, evaluate, BUDGETS[difficulty], rng, prior=prior,
                                  solvers={"block": block_solver})

    @property
    def record(self) -> list:
        return self.planner.record

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        if decision.kind == "choice" and _is_discard(game):
            enabled = [a for a in port.legal(game, decision) if a.disabled_reason is None]
            return enabled[0] if len(enabled) == 1 else discard_solver(game, decision, port)
        return self.planner.decide(game, decision, port)

