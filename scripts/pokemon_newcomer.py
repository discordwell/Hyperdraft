"""A stand-in for somebody new to Pokémon who knows card games, so that a level can be counted by thousands of matches.

``Newcomer(seat, rng)`` answers ``decide`` like any bot (``newcomer`` in ``scripts/pokemon_lab.py``). It has learnt nothing: no policy, no
fitted value. It thinks its own turn through as a careful person does, trying what its cards could do (``tries`` ways to the end of the turn),
and likes the way that ends best by what anybody sees on the table: Prize cards taken, damage, Energy where an attack needs it, somebody on
the Bench, whether the one in front will be Knocked Out next. What it does not see is what a newcomer does not: what the other side may do beyond
that, what a turn is worth two turns later, what its own deck still holds. How strong it is hangs on ``tries`` and ``slips`` (how often it takes
the second best way); both were set by how a language model fared at the bare door (``scripts/table/newcomer.py``).
"""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.pokemon.facts import LORE, damage_now, known, lack
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT, SEATS, Move
from src.ai.pokemon.think import options, run_on
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Game

#: How gladly each kind of move is tried on the way through a turn.
EAGER = {"bench": 3.0, "evolve": 5.0, "energy": 3.0, "ability": 4.0, "play": 3.0, "stadium": 2.0, "retreat": 0.5, "attack": 0.6, "end": 0.15}


def looks(g: Game, me: int) -> float:
    """How it stands by what lies on the table, in Prize cards times a hundred, as ``me`` has ended its turn."""
    if g.over:
        return 0.0 if g.winner is None else 5000.0 if g.winner == me else -5000.0
    s, foe = g.seats[me], g.seats[1 - me]
    front, target = s.active, foe.active
    out = 100.0 * (len(foe.prizes) - len(s.prizes))
    for m in s.mons():
        k = known(g, m)
        cost = LORE.main[k.card.n]
        if cost:
            paid = len(cost) - lack(k.have, cost)
            out += 14.0 * paid + (10.0 if paid == len(cost) else 0.0)
        elif m.energy:
            out -= 4.0
        out += 16.0 * k.card.stage - 0.04 * m.damage * k.card.prizes + 0.02 * k.top
        if k.card.ability is not None:
            out += 4.0
    out += (-70.0, 0.0, 10.0, 16.0, 18.0, 18.0)[len(s.bench)]
    for m in foe.mons():
        k = known(g, m)
        out += 45.0 * k.card.prizes * m.damage / k.top - 6.0 * len(m.energy) - 8.0 * k.card.stage
    held = [g.cards[c] for c in s.hand]
    names = {g.face(m).name for m in s.mons()}
    roots = {g.cards[m.cards[0]].name for m in s.mons() if g.face(m).stage == 0}
    out += 2.0 * min(7, len(held)) + (4.0 if any(c.kind == C.ENERGY for c in held) else 0.0)
    out += sum(5.0 for c in held if c.evolves_from and (c.evolves_from in names or c.root in roots))
    if front is not None and target is not None:
        if damage_now(g, 1 - me, target, front, known(g, target).have, 1) >= g.left(front):
            out -= 18.0 * g.face(front).prizes
        if not front.status:
            out += 25.0 * min(1.0, damage_now(g, me, front, target, known(g, front).have, 1) / max(1, g.left(target)))
    return out


class Newcomer:
    def __init__(self, seat: str, rng: random.Random, tries: int = 40, slips: float = 0.0, sense: float = 0.0, reply: int = 0):
        self.seat, self.me, self.rng, self.tries, self.slips, self.sense, self.reply = seat, SEATS.index(seat), rng, tries, slips, sense, reply
        self.policy = Policy()
        self.plan: list[tuple[Any, Move]] = []  # the rest of the way it chose, each with where it expects to stand

    def decide(self, game: Game, decision: Any, port: Any) -> Any:
        return PORT.action(game, self.me, self.move(game))

    def move(self, g: Game) -> Move:
        moves = options(g)
        if len(moves) == 1:
            return moves[0]
        if self.plan and self.plan[0][0] == here(g, self.me) and self.plan[0][1] in moves:
            return self.plan.pop(0)[1]
        ways = sorted((self.way(g) for _ in range(self.tries)), key=lambda w: -w[0])
        best = ways[0]
        if self.slips and self.rng.random() < self.slips:  # another first move, and that one's best way
            best = next((w for w in ways if w[1][0][1] != best[1][0][1]), best)
        self.plan = best[1][1:]
        return best[1][0][1]

    def way(self, game: Game) -> tuple[float, list[tuple[Any, Move]]]:
        """One way through the rest of the turn, tried in a deal of what is hidden: how it ends, and its moves up to the first card shown."""
        g = fork_for_seat(game, self.seat, PORT, random.Random(self.rng.getrandbits(64)))
        turn, made, shown = g.turn, [], False
        while not g.over and C.mover(g) == self.me and g.turn == turn and len(made) < 60:
            moves = options(g)
            move = moves[0] if len(moves) == 1 else self.any(g, moves)
            if not shown:
                made.append((here(g, self.me), move))
            C.make(g, move)
            shown = shown or bool(g.shown >> self.me & 1)
        while not g.over and g.asked is not None and g.turn == turn:  # what follows of it in the same turn, at random
            C.make(g, self.rng.choice(options(g)))
        if self.reply and not g.over:
            now = looks(g, self.me)
            run_on(g, self.policy, turn + 2)
            return (now + looks(g, self.me)) / 2, made
        return looks(g, self.me), made

    def any(self, g: Game, moves: list[Move]) -> Move:
        if self.sense and self.rng.random() < self.sense:
            _, _, likely = self.policy.glance(g, self.me, moves)
            return self.rng.choices(moves, likely)[0]
        if g.asked is not None:
            return self.rng.choice(moves)
        return self.rng.choices(moves, [EAGER.get(m[0], 1.0) for m in moves])[0]


def here(g: Game, me: int) -> tuple:
    """Where ``me`` stands, enough to know a planned position again."""
    s = g.seats[me]
    return (g.turn, tuple(sorted(s.hand)), len(s.deck), s.active and s.active.id, len(s.bench), g.asked and (g.asked.source, g.asked.kind, g.asked.options),
            tuple(len(m.energy) for m in s.mons()))


def make(tries: int = 40, slips: float = 0.0) -> Any:
    return lambda seat, rng: Newcomer(seat, rng, tries, slips)
