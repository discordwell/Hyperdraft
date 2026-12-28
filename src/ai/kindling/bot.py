"""Kindling's opponent. It makes up many whole turns, most of them the quick player's (``quick.py``) with a surprise here and
there, plays each on for a few turns in deals of what is hidden, does the same with turns like the best of them, and takes
the one that ends best. Before all that it looks for a win in its hand (``win.py``)."""
from __future__ import annotations

import random
from dataclasses import dataclass
from itertools import combinations
from typing import Any, Callable, Collection, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.kindling.port import SIDE, KindlingGame, move_id, redeal
from src.ai.kindling.quick import feeding, pick, play_on
from src.ai.kindling.win import winning
from src.engine import kindling_core as C
from src.engine.kindling_core import Move, State

LONGEST = 30  # moves of one turn
KEEP = (0.0, 0.15, 0.4)  # how much of the hand a made-up turn holds back
BEST = 3  # the lines that are looked at again
FEEDS = 4  # feedings that are thought of for a turn without one
EAGER = 0.02  # what a blow counts beyond what it leads to: where little speaks against it, it is struck
Line = tuple[Move, ...]


@dataclass(frozen=True)
class Effort:
    """``turns`` made up, each played on in ``deals`` deals for ``ahead`` turns; ``odd`` is how often a move in a made-up
    turn is any legal one. ``seconds`` is the most a move may take at the table."""

    turns: int
    deals: int
    ahead: int = 2
    odd: float = 0.12
    seconds: float = 3.0
    again: int = 0  # turns made up like the best of those
    tidy: int = 0  # deals in which the best turn is looked at again without each of its moves
    #: moves tried in looking for a sure win: each time more, as long as the time before was quick. A win of a single move is always seen
    wins: tuple[int, ...] = (0,)


REGULAR = Effort(turns=12, deals=2, ahead=1, odd=0.05, seconds=1.0, tidy=4)  # it sees the answer and no further
HARD = Effort(turns=120, deals=12, again=60, tidy=12, wins=(1500, 6000))


class Bot:
    def __init__(self, seat: str, effort: Effort, rng: random.Random):
        self.seat, self.effort, self.rng = seat, effort, rng
        self.clock: Optional[Callable[[], float]] = None  # at the table: gives seconds
        self._line: list[Move] = []  # what is left of the turn it chose
        self._turn = -1

    def decide(self, game: KindlingGame, decision: Decision, port: GamePort) -> Action:
        chosen = move_id(self.move(game.st))
        return next(a for a in port.legal(game, decision) if a.id == chosen)

    def move(self, st: State) -> Move:
        able = C.moves(st)
        if len(able) == 1:
            return able[0]
        anew = self._turn != st.turn or not self._line or self._line[0] not in able
        won = self.sure(st) if anew else winning(st, 0)
        if won is not None:
            self._line = list(won)
        elif anew:
            best = self.ranked(st, self.effort.seconds)[0][0]
            self._line = list(self.tidied(st, best) if self.effort.tidy else best)
        self._turn = st.turn
        return self._line.pop(0)

    def sure(self, st: State) -> Optional[Line]:
        """A line that wins this turn whatever is hidden, if it finds one in a small part of its time."""
        for nodes in self.effort.wins:
            began = self.clock() if self.clock is not None else 0.0
            won = winning(st, nodes)
            if won is not None or self.clock is not None and self.clock() - began > 0.03 * self.effort.seconds:
                return won
        return None

    def ranked(self, st: State, seconds: float) -> list[tuple[Line, float]]:
        """The turns it thought of with how they fare, best first."""
        by = lambda part: self.clock() + part * seconds if self.clock is not None else None
        ranked = self.weigh(st, self.lines(st), by(0.5))
        if self.effort.again and C.to_move(st)[1] == "main":
            ranked = self.weigh(st, self.like(st, [line for line, _ in ranked[:BEST]]), by(0.4))
        return ranked

    def tidied(self, st: State, line: Line) -> Line:
        """The line without a move it is no worse without, or with the creatures it left in the hand laid before its last
        move, whichever ends best: a made-up turn may hold a move that does nothing, and lack one that costs nothing. So does one that ends without a
        blow: Regular laid Mossling before an empty Chainhound and ended the turn, 5 times of 20 (a new player, 2026-12-28). And with a feeding, if it
        has one to spare: each made-up turn that wins its few deals without one gave a light away (3 turns of 10, 2026-12-24)."""
        lines = [line] + [line[:i] + line[i + 1:] for i, m in enumerate(line[:-1]) if m.kind in ("play", "power", "step", "feed")]
        there_and_back = combinations([i for i, m in enumerate(line[:-1]) if m.kind in ("power", "step")], 2)
        lines += [line[:i] + line[i + 1:j] + line[j + 1:] for i, j in there_and_back]
        who = C.to_move(st)[0]
        if line[-1].kind in ("attack", "end"):
            kept = [Move("lay", id) for id, card in st.sides[who].hand if card.kind == C.KIN and not any([m.source == id for m in line])]
            lines += [(*line[:-1], *kept[:n], line[-1]) for n in range(len(kept), 0, -1)]
        if line[-1].kind == "end":
            lines += [(*x[:-1], blow) for x in lines if x[-1].kind == "end" for blow in self._blows(st, who, x[:-1])]
        best = self._best(st, who, lines)
        return self._best(st, who, [best, *self._fed(st, who, best)])

    def _best(self, st: State, who: int, lines: list[Line]) -> Line:
        """The one that ends best in the same few deals, a later one before an earlier that is no better."""
        if len(lines) == 1:
            return lines[0]
        seeds = [self.rng.getrandbits(32) for _ in range(self.effort.tidy)]
        fared = [sum(self._fares(st, who, x, seed) for seed in seeds) for x in lines]
        return lines[max(range(len(lines)), key=lambda i: (fared[i], i))]

    def _blows(self, st: State, who: int, line: Line) -> list[Move]:
        """What the one in front could strike after these moves."""
        world = st.copy()
        redeal(world, who, self.rng)
        for move in line:
            if move not in C.moves(world):
                return []
            C.do(world, move)
        return [m for m in C.moves(world) if m.kind == "attack"] if C.to_move(world) == (who, "main") else []

    def _fed(self, st: State, who: int, line: Line) -> list[Line]:
        """The line with a feeding before its last move, each of a few, where its turn would end with one to spare: a light given away."""
        if not self.effort.again or line[-1].kind not in ("attack", "end"):
            return []
        world = st.copy()
        redeal(world, who, self.rng)
        for move in line[:-1]:
            C.do(world, move)
        feeds = dict.fromkeys(feeding(world, self.rng) for _ in range(FEEDS))
        return [(*line[:-1], feed, line[-1]) for feed in feeds if feed is not None]

    def lines(self, st: State) -> list[Line]:
        """Ways to go on from here, each up to the first card it turns up."""
        who, kind = C.to_move(st)
        if kind != "main":
            return [(m,) for m in C.moves(st)]
        found: dict[Line, None] = {}
        for n in range(self.effort.turns):
            world = st.copy()
            redeal(world, who, self.rng)
            keep = self.rng.choice(KEEP) if n else 0.0
            kept = {id for id, _ in st.sides[who].hand if self.rng.random() < keep}
            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0, kept))
        return list(found)

    def like(self, st: State, best: list[Line]) -> list[Line]:
        """These lines, and others that begin like one of them and go another way from somewhere on."""
        who, found = C.to_move(st)[0], dict.fromkeys(best)
        for n in range(self.effort.again):
            line, world = best[n % len(best)], st.copy()
            redeal(world, who, self.rng)
            top = _next_card(world, who)
            begun = line[:self.rng.randrange(len(line))]
            for move in begun:
                C.do(world, move)
            other = self.rng.choice(C.moves(world))
            C.do(world, other)
            goes_on = world.turn == st.turn and _next_card(world, who) == top
            found.setdefault((*begun, other, *(self._made_up(world, who, 0.0, ()) if goes_on else ())))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float, kept: Collection[str]) -> Line:
        """A turn as the quick player would have it, without the cards of ``kept`` and with ``odd`` moves in between."""
        turn, top = st.turn, _next_card(st, who)
        line: list[Move] = []
        while st.winner is None and st.turn == turn and len(line) < LONGEST and C.to_move(st)[0] == who:
            move = None
            if self.rng.random() < odd:
                able = [m for m in C.moves(st) if m.kind not in ("end", "attack")]
                move = self.rng.choice(able) if able else None
            move = move or pick(st, self.rng, kept)
            if move.kind in ("attack", "end") and self.rng.random() < odd:
                move = self.rng.choice([m for m in C.moves(st) if m.kind in ("attack", "end")])
            line.append(move)
            C.do(st, line[-1])
            if _next_card(st, who) != top:
                break
        return tuple(line)

    def weigh(self, st: State, lines: list[Line], until: Optional[float] = None) -> list[tuple[Line, float]]:
        """The lines with how they fare, best first. All meet the same deals; the worse half drops out twice."""
        if len(lines) == 1:
            return [(lines[0], 0.5)]
        who, fared = C.to_move(st)[0], [0.0] * len(lines)
        alive, deals = list(range(len(lines))), 0
        out: list[tuple[Line, float]] = []
        for upto in (max(1, self.effort.deals // 4), max(1, self.effort.deals // 2), self.effort.deals):
            while deals < upto and (until is None or not deals or self.clock() < until):
                seed, deals = self.rng.getrandbits(32), deals + 1
                for i in alive:
                    fared[i] += self._fares(st, who, lines[i], seed)
            alive.sort(key=lambda i: (-fared[i], i))
            if upto < self.effort.deals and len(alive) > 3:
                half = (len(alive) + 1) // 2
                out = [(lines[i], fared[i] / deals) for i in alive[half:]] + out
                alive = alive[:half]
        return [(lines[i], fared[i] / deals) for i in alive] + out

    def _fares(self, st: State, who: int, line: Line, seed: int) -> float:
        world, rng, struck = st.copy(), bot_rng(seed), 0.0
        redeal(world, who, rng)
        for move in line:
            if move not in C.moves(world):
                return -1.0
            if move.kind == "attack" and _strikes(world, who, move):
                struck = EAGER
            C.do(world, move)
        return play_on(world, who, rng, self.effort.ahead) + struck


def _strikes(st: State, who: int, attack: Move) -> bool:
    """Whether it does any damage, or puts a candle out."""
    front = st.sides[who].front
    return front is not None and C.force(st, who, front, front.form.attacks[attack.n]) > 0


def _next_card(st: State, who: int) -> str:
    """The card a side would draw next. It is another one as soon as a card is drawn, also where one went under the deck."""
    deck = st.sides[who].deck
    return deck[-1][0] if deck else ""
