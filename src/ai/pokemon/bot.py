"""The Pokémon bots. ``Bot(seat, level, rng)`` answers ``decide(game, decision, port)`` for any decision of its seat.

It looks at its turn in several worlds (``search.look``) and takes the first move whose best end is worth most on
average. The moves after it are kept and played as long as nothing new is shown; then it looks again.
"""
from __future__ import annotations

import random
from collections import defaultdict
from typing import Any, Callable, Optional

from src.ai.core.fork import worlds_for_seat
from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.pokemon.port import PORT, SEATS, Move
from src.ai.pokemon import think
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.search import Effort, look, options
from src.ai.pokemon.value import Value
from src.engine.pokemon_core import Game

EFFORTS = {
    "regular": Effort(worlds=1, width=4, nodes=150, inner=1),
    "hard": Effort(worlds=4, width=8, nodes=900, ends=4, reply_width=3, reply_nodes=120),
}
CEILING_S = {"regular": 1.0, "hard": 3.0}  # with a clock only: a person is waiting
# Who begins, best first. A Pokémon with an Ability for the Active Spot, then one that gives little away.
LEAD = ("Squawkabilly ex", "Miraidon ex", "Raikou", "Chien-Pao ex", "Dreepy", "Ralts", "Applin", "Goldeen", "Charmander",
        "Frigibax", "Flutter Mane", "Grookey", "Duskull", "Pidgey", "Iron Bundle", "Drifloon", "Scream Tail", "Munkidori",
        "Mew ex", "Iron Hands ex", "Latias ex", "Radiant Greninja", "Fezandipiti ex", "Bloodmoon Ursaluna ex")
# Kept in the hand at the start: they come down when they are wanted.
HOLD = {"Fezandipiti ex", "Bloodmoon Ursaluna ex", "Latias ex", "Mew ex", "Iron Bundle"}


class Bot:
    def __init__(self, seat: str, level: str, rng: random.Random, value: Optional[Callable] = None,
                 effort: Optional[Effort] = None):
        self.seat, self.me, self.level, self.rng = seat, SEATS.index(seat), level, rng
        self.value = value or Value()
        self.budget = effort or EFFORTS[level]
        self.clock: Optional[Callable[[], float]] = None
        self._kept: list[Move] = []
        self.nodes = 0

    @property
    def planner(self) -> "Bot":
        """Where ``scripts/yardstick.py`` finds ``budget`` to change it."""
        return self

    def decide(self, game: Game, decision: Decision, port: GamePort) -> Action:
        return PORT.action(game, self.me, self.move(game))

    def move(self, game: Game) -> Move:
        moves = options(game)
        if len(moves) == 1:
            self._kept = self._kept[1:] if self._kept[:1] == moves else []
            return moves[0]
        if game.phase == "setup":
            return self._opening(game, moves)
        if self._kept and self._kept[0] in PORT.moves(game):
            return self._kept.pop(0)
        self._kept = []
        best = self.think(game, moves)[0]
        self._kept = list(best[1:])
        return best[0]

    def think(self, game: Game, moves: list[Move]) -> list[tuple[Move, ...]]:
        """Its lines, one for each first move, best first, each up to the first thing it turns up."""
        late = None
        if self.clock is not None:
            clock, until = self.clock, self.clock() + CEILING_S[self.level]
            late = lambda: clock() > until  # noqa: E731
        looks = []
        for world in worlds_for_seat(game, self.seat, PORT, [bot_rng(self.rng.getrandbits(64)) for _ in range(self.budget.worlds)]):
            looks.append(look(world, self.me, self.value, self.budget, late))
            self.nodes += looks[-1].nodes
            if late is not None and late():
                break
        totals: dict[Move, float] = defaultdict(float)
        for found in looks:
            floor = min(found.best.values(), default=0.0) - 0.05
            for move in moves:
                totals[move] += found.best.get(move, floor)
        lines = []
        for move in sorted(moves, key=lambda m: -totals[m]):  # of moves worth the same, the first listed
            lines.append(max(((found.line[move], found.best[move]) for found in looks if move in found.line),
                             key=lambda x: x[1], default=((move,), 0.0))[0])
        return lines

    def _opening(self, game: Game, moves: list[Move]) -> Move:
        a = game.asked
        if a.kind == "first":
            return ("pick", self._first(game))
        cards = game.cards
        if a.kind == "opening":
            return min(moves, key=lambda m: LEAD.index(cards[m[1]].name))
        down = [m for m in moves if m[0] == "pick" and cards[m[1]].name not in HOLD]
        return down[0] if down and len(game.seats[self.me].bench) < 4 else ("stop",)

    def _first(self, game: Game) -> str:
        """Going second attacks first and may play a Supporter at once; going first evolves first."""
        return "first"


def make(level: str) -> Callable[[int, str], Any]:
    """The registry's maker of bots of this level."""
    return lambda seed, deck: lambda seat: Bot(seat, level, bot_rng(seed))


class Thinker(Bot):
    """The bot that plays its moves on."""

    def __init__(self, seat: str, level: str, rng: random.Random, value: Any = None, effort: Any = None, policy: Any = None):
        super().__init__(seat, level, rng, value, effort)
        self.policy = policy or Policy()

    def move(self, game: Game) -> Move:
        self.tried = []
        moves = options(game)
        if len(moves) == 1:
            return moves[0]
        if not self.budget.deals:
            return self.policy.best(game, self.me, moves)
        tried, plays = think.weigh(game, self.me, self.policy, self.value, self.budget, self.rng)
        self.nodes += plays
        self.tried = tried if plays else []
        return tried[0].move
