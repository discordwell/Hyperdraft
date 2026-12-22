"""Kindling's opponent. The shared search finds the lines worth a look, by a judge of positions that knows what the lights
are for; each is then played on many times by the quick player (``quick.py``) in deals of what is hidden, and the one that
wins most is played."""
from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Any, Callable, Optional

from src.ai.core.budget import Budget, tiers
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.kindling.judge import judge
from src.ai.kindling.port import SIDE, THINKING, KindlingGame, move_id, redeal
from src.ai.kindling.quick import play_on
from src.engine import kindling_core as C
from src.engine.kindling_core import State

HARD = Budget(search_nodes=320, beam=12, worlds=2, replay_lines=5, wall_ceiling_s=3.0)
BUDGETS = tiers(HARD)


def evaluate(game: KindlingGame, seat: str) -> float:
    return judge(game.st, SIDE[seat])


@dataclass(frozen=True)
class Effort:
    """How long a line is thought about: ``lines`` are weighed, each played on ``plays`` times for ``turns`` turns."""

    budget: Budget
    lines: int = 0
    plays: int = 0
    turns: int = 6


LEVELS = {"regular": Effort(BUDGETS["regular"]), "hard": Effort(BUDGETS["hard"], lines=8, plays=24)}

Line = tuple[Action, ...]


class Bot:
    """What it answers is the table's own move, words and all."""

    def __init__(self, seat: str, effort: Effort, rng: Any):
        self.effort, self.rng = effort, rng
        budget = replace(effort.budget, replay_lines=max(effort.budget.replay_lines, effort.lines))
        self.planner = PlannerBot(seat, evaluate, budget, rng, guard=lambda port: THINKING, turn=lambda game: game.st.turn)
        self._line: list[Action] = []  # what is left of the line it chose
        self._turn = -1

    @property
    def clock(self) -> Optional[Callable[[], float]]:
        """At the table a function giving seconds; then a move takes no longer than the budget's ceiling."""
        return self.planner.clock

    @clock.setter
    def clock(self, clock: Optional[Callable[[], float]]) -> None:
        self.planner.clock = clock

    def decide(self, game: KindlingGame, decision: Decision, port: GamePort) -> Action:
        if not self.effort.lines:
            chosen = self.planner.decide(game, decision, port)
        else:
            chosen = self._chosen(game, decision)
        return chosen if port is THINKING else next(a for a in port.legal(game, decision) if a.id == chosen.id)

    def _chosen(self, game: KindlingGame, decision: Decision) -> Action:
        able = {a.id: a for a in THINKING.legal(game, decision)}
        if game.st.turn == self._turn and self._line and self._line[0].id in able:
            return self._line.pop(0)
        until = None if self.clock is None else self.clock() + self.effort.budget.wall_ceiling_s
        lines = self.lines(game) if decision.kind == "main" else [(a,) for a in able.values()]
        self._turn, self._line = game.st.turn, list(self.weigh(game, lines, until)[0][0])
        return self._line.pop(0)

    def lines(self, game: KindlingGame) -> list[Line]:
        """The best lines for the turn, each up to the first thing it turns up; the likeliest first."""
        plan = self.planner.plan(game, THINKING)
        self.rng.random()  # the next plan of this turn meets other deals
        found: dict[tuple[str, ...], Line] = {}
        for line in (plan.line, *(line for line, _ in plan.others)):
            line = until_chance(line)
            found.setdefault(tuple(a.id for a in line), line)
        return list(found.values())[:max(1, self.effort.lines)]

    def weigh(self, game: KindlingGame, lines: list[Line], until: Optional[float] = None) -> list[tuple[Line, float]]:
        """The lines with how often each wins, best first. All meet the same deals; the worse half drops out twice."""
        if len(lines) == 1:
            return [(lines[0], 0.5)]
        me = SIDE[self.planner.seat]
        won = [0.0] * len(lines)
        alive, plays, out = list(range(len(lines))), 0, []
        for part in (0.25, 0.25, 0.5):
            n = max(1, round(self.effort.plays * part))
            for done in range(n):
                if until is not None and self.clock() > until and plays + done:
                    n = done
                    break
                seed = self.rng.getrandbits(32)
                for i in alive:
                    world, rng = game.st.copy(), bot_rng(seed)
                    redeal(world, me, rng)
                    if follow(world, lines[i]):
                        won[i] += play_on(world, me, rng, self.effort.turns)
            plays += n
            if not n:
                break
            alive.sort(key=lambda i: (-won[i], i))
            if part < 0.5 and len(alive) > 2:
                half = (len(alive) + 1) // 2
                out = [(lines[i], won[i] / plays) for i in alive[half:]] + out
                alive = alive[:half]
        return [(lines[i], won[i] / plays) for i in alive] + out


def until_chance(line: Line) -> Line:
    for i, action in enumerate(line):
        if action.chance:
            return line[:i + 1]
    return line


def follow(st: State, line: Line) -> bool:
    """Make the line in this deal; False where it has no such move."""
    for action in line:
        move = next((m for m in C.moves(st) if move_id(m) == action.id), None)
        if move is None:
            return False
        C.do(st, move)
    return True
