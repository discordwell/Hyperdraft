"""The draft's opponent at the table: one seat that answers every question of a match.

``bot.Mind`` finds the few things worth doing; ``Player.surest`` plays each of them on to the end of the match many times,
on deals of what the seat cannot see (``quick.play_out``), and keeps the one that wins most. Before that ``sure`` looks for
a win this turn that nothing on the table stops, and after it whether what was chosen leaves the seat dead."""
from __future__ import annotations

import math
import random
import time
from typing import Any, Callable, Optional, Sequence

from src.ai.draft import quick, sure
from src.ai.draft.bot import LEVELS, LOOKED, PASS, Mind, answers, missed, sensible, signature
from src.engine import draft_core as D

OTHERS = 24         # lines looked at for one that lives
A_LOOK = 0.3        # seconds a look at what is certain may take


def land_first(g: D.Game, line: list[tuple]) -> list[tuple]:
    """The same turn with its land played before anything else, if it is in hand by now and nothing is being asked."""
    if g.ask.kind != "main":
        return line
    lands = [m for m in line if m[0] == "land" and m[1] in g.hand[g.ask.seat]]
    return lands + [m for m in line if m not in lands]


# ---------------------------------------------------------------- the seat
def keep(g: D.Game, seat: int, taken: int) -> bool:
    hand = [g.obj[i].card for i in g.hand[seat]]
    lands = [c for c in hand if c.land]
    makes = {c for land in lands for c in land.taps}
    early = sum(1 for c in hand if not c.land and c.mv <= 3 and all(any(x in makes for x in pip) for pip in c.cost.pips))
    if taken >= 2:
        return True
    if taken == 1:
        return 2 <= len(lands) <= 5
    return 3 <= len(lands) <= 4 or (len(lands) == 2 and early >= 2) or (len(lands) == 5 and early >= 1)


class Player:
    """Plays one seat of a core game. ``move(g)`` answers the open question."""

    def __init__(self, seat: int, level: str | dict[str, Any], dice: random.Random,
                 clock: Callable[[], float] = time.monotonic):
        self.seat, self.dice, self.clock = seat, dice, clock
        self.level = LEVELS[level] if isinstance(level, str) else level
        self.line: list[tuple] = []     # what is left of the plan
        self.mark: tuple = ()

    def move(self, g: D.Game) -> tuple:
        a = g.ask
        if a.kind == "mulligan":
            return ("keep",) if keep(g, self.seat, g.mull[1]) else ("mulligan",)
        if len(a.options) == 1:
            return ("pick", a.options[0])
        mind = Mind(g, self.seat, self.level, self.dice, self.clock)
        certain = self.level.get("certain")
        if certain and not self.follows(g) and (move := sure.winning(mind.root, self.seat, certain, self.late(mind))) is not None and (
                D.check_attack(g, move[1]) is None if move[0] == "attack" else move in D.moves(g)):
            self.line = []
            return move
        if a.kind == "attack":
            return self.attack(g, mind)
        if a.kind == "block":
            return self.block(g, mind)
        if a.window == "order":
            return ("pick", mind.order(g, a))
        if a.window in ("cleanup", "bottom") or a.prompt == "Discard":
            return ("pick", mind.worst(g, a))
        if a.prompt in LOOKED:
            return ("pick", mind.looked_at(g, a))
        if a.kind == "respond":
            moves = sensible(g, self.seat, D.priority_moves(g, self.seat))
            if not moves or self.level.get("own") and g.active != self.seat:
                return PASS
            if a.window == "stack":
                return mind.answer(moves)
            return self.choose(g, mind, [PASS] + moves, 0.35, "respond")
        if g.active == self.seat and g.step in ("main1", "main2"):
            return self.main(g, mind)
        return self.choose(g, mind, [("pick", o) for o in answers(g, a)], 0.0, "pick")

    def choose(self, g: D.Game, mind: Mind, moves: list[tuple], care: float, what: str) -> tuple:
        """One answer among several: the best few by the position they lead to, then the one that wins most."""
        order = mind.ranked(moves, care)
        if not self.level.get("plays") or what not in self.level.get("where", "main attack block respond pick"):
            return order[0][1]
        few = order[:self.level["lines"]]
        return few[self.surest(g, [[m] for _, m in few], [v for v, _ in few])][1]

    def surest(self, g: D.Game, lines: Sequence[Sequence[tuple]], points: Sequence[float]) -> int:
        """Which of these lines wins most, each played on to the end of the match in the same deals of what cannot be
        seen; the worse half drops out each round, so the plays go to the lines that are close. ``points``, what the
        search made of them, counts for a few plays."""
        if len(lines) < 2 or abs(points[0]) >= 200:
            return 0
        alive, won, n = list(range(len(lines))), [0.0] * len(lines), 0
        rounds = (len(lines) - 1).bit_length()
        stop = self.clock() + self.level["surely"]
        lead = [self.level["trust"] * 0.04 * max(-10.0, p - points[0]) for p in points]
        for _ in range(rounds):
            for _ in range(max(1, self.level["plays"] // rounds // len(alive))):
                world = D.clone(g)
                world.log = None
                world.quiet = self.seat
                D.redeal(world, self.seat, self.dice)
                n += 1
                for i in alive:
                    won[i] += quick.play_out(self.follow(D.clone(world), lines[i]), self.seat, self.dice, self.level["turns"])
                if self.clock() > stop:
                    return max(alive, key=lambda i: won[i] + lead[i])
            alive.sort(key=lambda i: -won[i] - lead[i])
            alive = alive[:(len(alive) + 1) // 2]
        return alive[0]

    def follow(self, h: D.Game, line: Sequence[tuple]) -> D.Game:
        """``line`` played in ``h``, as far as the deal has its moves. Fights on the way are the quick player's."""
        for move in line:
            while (a := h.ask) is not None and (a.seat != self.seat or a.kind in ("attack", "block") and a.kind != move[0]):
                D.apply(h, quick.move(h, self.dice))
            if a is None or a.kind not in ("attack", "block") and move not in D.moves(h):
                break
            D.apply(h, move)
        return h

    def now(self, g: D.Game) -> tuple:
        """What a plan is good for: a new turn, a card seen or one of theirs played makes it think again."""
        return g.turn, g.peeks[self.seat], len(g.hand[1 - self.seat])

    def follows(self, g: D.Game) -> bool:
        """Whether the next step of its plan can be played here."""
        return g.ask.kind == "main" and bool(self.line) and self.mark == self.now(g) and self.line[0] in D.moves(g)

    def main(self, g: D.Game, mind: Mind) -> tuple:
        if self.follows(g):
            return self.line.pop(0)
        line = mind.plan()
        if self.level.get("plays") and "main" in self.level.get("where", "main"):
            few = few_lines(g, line, mind, self.level["lines"])
            line = few[self.surest(g, [way for _, way in few], [v for v, _ in few])][1]
        self.line, self.mark = land_first(g, self.alive(mind, line)), self.now(g)
        if not any(m[0] == "land" for m in self.line) and (land := self.spare_land(g)):
            return land
        return self.line.pop(0)

    def late(self, mind: Mind) -> Callable[[], bool]:
        until = min(self.clock() + A_LOOK, mind.stop_at)
        return lambda: self.clock() > until

    def alive(self, mind: Mind, line: list[tuple]) -> list[tuple]:
        """``line``, or where the other side's next turn is then a sure win, the best one found after which it is not."""
        look = self.level.get("ahead")
        end = next((h for _, way, h in mind.lines if way == line), None)
        late = self.late(mind)
        if not look or end is None or end.over is not None or not sure.dies(end, self.seat, look, late):
            return line
        met = {signature(end)}
        for _, way, end in sorted(mind.lines, key=lambda e: -e[0]):
            if signature(end) in met:
                continue
            met.add(signature(end))
            if len(met) > OTHERS or late():
                break
            if sure.dies(end, self.seat, look, late) is False:
                return way
        return line

    def spare_land(self, g: D.Game) -> Optional[tuple]:
        """A land in hand that could lie on the table goes there."""
        return min((m for m in D.moves(g) if m[0] == "land"), key=lambda m: missed(g, self.seat, m[1]), default=None)

    def attack(self, g: D.Game, mind: Mind) -> tuple:
        able = D.can_attack(g, self.seat)
        must = D.must_attack(g)
        first = mind.attack(mind.root, self.seat)
        tries = [first]
        ways = [tuple(must), tuple(able), tuple(i for i in first if i in must or i != (first or (None,))[0])]
        sphere = [i for i in able if g.obj[i].card.name == "Myr Battlesphere"]
        if sphere:      # the Myr that stay home are tapped for it
            ways.append(tuple(i for i in first or able if i in must or i in sphere or "Myr" not in g.obj[i].card.subs))
        for other in ways:
            if other not in tries and D.check_attack(g, other) is None:
                tries.append(other)
        if self.level.get("wide", 0) & 2:
            for i in able:
                other = tuple(k for k in able if (k in first) != (k == i))
                if other not in tries and D.check_attack(g, other) is None:
                    tries.append(other)
        best = self.choose(g, mind, [("attack", t) for t in tries], 0.1, "attack")
        look, late = self.level.get("ahead"), self.late(mind)

        def dies(move: tuple) -> Optional[bool]:
            return sure.dies(mind.roll(mind.after(mind.root, move), False), self.seat, look, late)
        if not look or not dies(best):
            return best
        others = [m for _, m in mind.ranked([("attack", t) for t in tries], 0.1) if m != best]
        return next((m for m in others if dies(m) is False), best)

    def block(self, g: D.Game, mind: Mind) -> tuple:
        first = mind.block(mind.root)
        tries = [first] + [t for t in ((),) if t != first]
        for n in range(len(first)):
            fewer = first[:n] + first[n + 1:]
            if fewer not in tries and D.check_blocks(g, fewer) is None:
                tries.append(fewer)
        if self.level.get("wide", 0) & 1:
            tries += mind.others(tries)
        return self.choose(g, mind, [("block", t) for t in tries], 0.1, "block")


def few_lines(g: D.Game, first: list[tuple], mind: Mind, most: int) -> list[tuple[float, list[tuple]]]:
    """The best ``most`` lines of a search that do different things, with their points; ``first`` before the others."""
    points = next((v for v, way, _ in mind.lines if way == first), 0.0)
    out, met = [(points, first)], {frozenset(first) - {PASS}}
    for v, way, _ in sorted(mind.lines, key=lambda e: -e[0]):
        does = frozenset(way) - {PASS}
        if len(out) >= most:
            break
        if does not in met:
            met.add(does)
            out.append((v, way))
    return out


def best_lines(g: D.Game, seat: int, dice: random.Random, clock: Callable[[], float], seconds: float,
               most: int = 7) -> list[list[tuple]]:
    """The best few lines for a seat's open question that do different things, best first; a line that goes to combat
    ends with its attack."""
    a = g.ask
    if a is None or a.seat != seat:
        return []
    player = Player(seat, "hard", dice, clock)
    if a.kind != "main":
        return [[player.move(g)]]
    mind = Mind(g, seat, LEVELS["hard"] | {"seconds": seconds}, dice, clock)
    met: set[frozenset] = set()
    out = []
    for line in [land_first(g, mind.plan())] + [line for _, line, _ in sorted(mind.lines, key=lambda e: -e[0])]:
        if PASS in line:
            line = line[:line.index(PASS)]
        does = frozenset(m for m in line if m[0] != "land")
        if does in met:
            continue
        met.add(does)
        attack = mind.attack_after(line + [PASS]) if g.step == "main1" else []
        out.append(line + [PASS] + attack if attack or not line else line)
        if len(out) >= most:
            break
    return out
