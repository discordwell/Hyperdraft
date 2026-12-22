"""The draft's opponent: it looks through the whole of its turn, and at what the answer to it would be.

On its turn it plays lines out on copies of the position (``plan``): each line ends with the best attack
(``combat.strike``), the other side's best blocks, and their best attack back; the line worth most is played. On the
other side's turn every answer it holds is played out against doing nothing. It only ever looks at copies dealt again
from what its seat may know (``core.redeal``)."""
from __future__ import annotations

import random
import time
from typing import Any, Callable, Optional

from src.ai.draft import combat
from src.ai.draft.value import in_hand, value
from src.engine import draft_core as D

LEVELS = {
    "hard": {"beam": 6, "depth": 7, "nodes": 900, "seconds": 2.5},
    "regular": {"beam": 1, "depth": 4, "nodes": 60, "seconds": 0.8},
}
ME, PASS = "me", D.PASS


class Mind:
    """One decision's worth of thinking for ``seat`` over copies of ``g``."""

    def __init__(self, g: D.Game, seat: int, level: dict[str, Any], dice: random.Random,
                 clock: Callable[[], float] = time.monotonic):
        self.seat, self.level, self.clock = seat, level, clock
        self.known = frozenset(g.hand[seat])
        self.turn = g.turn
        self.root = D.clone(g)
        self.root.log = None
        self.root.quiet = seat
        D.redeal(self.root, seat, dice)
        self.stop_at = clock() + level["seconds"]
        self.nodes = 0
        self.lines: list[tuple[float, list[tuple]]] = []

    # ---------------------------------------------------------------- playing a copy on
    def after(self, g: D.Game, move: tuple) -> D.Game:
        h = D.clone(g)
        D.apply(h, move)
        self.nodes += 1
        return h

    def tired(self) -> bool:
        return self.nodes >= self.level["nodes"] or self.clock() > self.stop_at

    def roll(self, h: D.Game, until_main: bool) -> D.Game:
        """Play ``h`` on in place: my attack, their blocks, nobody answers. Stops at my next real decision
        (``until_main``), or else at the first main phase of the next turn."""
        turn = self.turn
        for _ in range(80):
            a = h.ask
            if a is None:
                return h
            if h.turn != turn and a.kind in ("main", "attack"):
                return h
            if a.kind == "main":
                if until_main and a.seat == self.seat:
                    return h
                D.apply(h, PASS)
            elif a.kind == "respond":
                D.apply(h, PASS)
            elif a.kind == "attack":
                D.apply(h, ("attack", self.attack(h, a.seat)))
            elif a.kind == "block":
                D.apply(h, ("block", self.block(h)))
            elif a.window == "order":
                D.apply(h, ("pick", self.order(h, a)))
            elif until_main and a.seat == self.seat and h.turn == turn:
                return h
            else:
                D.apply(h, ("pick", self.quick(h, a)))
        return h

    def attack(self, h: D.Game, seat: int) -> tuple[str, ...]:
        foe = 1 - seat
        able = D.can_attack(h, seat)
        home = combat.ready_blockers(h, seat)
        _, group, _ = combat.strike(combat.units(h, able), combat.ready_blockers(h, foe), h.life[foe], h.life[seat],
                                    (combat.next_attackers(h, foe), home), D.must_attack(h))
        ids = {u.id for u in group}
        return tuple(i for i in able if i in ids)

    def block(self, h: D.Game) -> tuple[tuple[str, str], ...]:
        foe = 1 - h.active
        able = [u for u in combat.ready_blockers(h, foe)]
        laid = combat.best_blocks(combat.units(h, h.att), able, h.life[foe], h.life[h.active]).blocks
        return laid if D.check_blocks(h, laid) is None else ()

    @staticmethod
    def order(h: D.Game, a: D.Ask) -> str:
        """Hit first what is worth most for the damage it takes, if it can be killed at all."""
        deadly = "deathtouch" in D.seen(h, a.source).kw
        done = [b for b in h.blk[a.source] if b not in a.options]
        left = D.seen(h, a.source).p - sum(1 if deadly else u.t for u in combat.units(h, done))

        def gain(u: combat.Unit) -> tuple:
            need = 1 if deadly else max(1, u.t)
            return need <= left, u.worth / need
        return max(combat.units(h, a.options), key=gain).id

    def quick(self, h: D.Game, a: D.Ask) -> Any:
        """A question on the way, answered by the position right after it (the chooser's best)."""
        options = a.options
        if len(options) == 1:
            return options[0]
        if a.window in ("cleanup", "bottom") or a.prompt in ("Discard", "Discard down to seven"):
            return self.worst(h, a)
        sign, best, best_v = 1 if a.seat == self.seat else -1, options[0], None
        for option in options[:14]:
            v = sign * value(self.after(h, ("pick", option)), self.seat, self.known)
            if best_v is None or v > best_v + 1e-9:
                best, best_v = option, v
        return best

    @staticmethod
    def worst(h: D.Game, a: D.Ask) -> str:
        """The card in hand that is missed least."""
        lands = sum(1 for i in h.bf if h.obj[i].ctl == a.seat and h.obj[i].card.land)
        held = sum(1 for i in h.hand[a.seat] if h.obj[i].card.land)

        def worth(i: str) -> float:
            card = h.obj[i].card
            if card.land:
                return 3.0 if lands + held <= 4 else 1.2 if lands + held <= 6 and held <= 1 else 0.2
            late = max(0, card.mv - lands - held - 1)
            return in_hand(card) - 0.6 * late
        cards = [i for i in a.options if i is not None]
        return min(cards, key=worth)

    # ---------------------------------------------------------------- what a position is worth
    def leaf(self, h: D.Game) -> float:
        """At the start of a main phase: the position, and the best attack of whoever's turn it is."""
        points = value(h, self.seat, self.known)
        if h.over is not None:
            return points - 0.01 * h.turn * (1 if points > 0 else -1)
        seat = h.active
        come = combat.units(h, D.can_attack(h, seat))
        if come:
            got = combat.strike(come, combat.ready_blockers(h, 1 - seat), h.life[1 - seat], h.life[seat], effort=14)[0]
            points += got if seat == self.seat else -got
        return points

    def outcome(self, h: D.Game) -> float:
        return self.leaf(self.roll(D.clone(h), False))

    # ---------------------------------------------------------------- my turn
    def plan(self) -> list[tuple]:
        """The moves of the best line found from here, first to last. ``lines`` keeps every line tried, by its points."""
        level = self.level
        start = self.root
        best_line: list[tuple] = [PASS]
        best = None
        frontier: list[tuple[float, D.Game, list[tuple]]] = [(0.0, start, [])]
        seen_before: set = set()
        for _ in range(level["depth"]):
            grown: list[tuple[float, D.Game, list[tuple]]] = []
            for _, g, line in frontier:
                for move in self.worth_trying(g):
                    if self.tired() and best is not None:
                        break
                    h = self.roll(self.after(g, move), True)
                    mark = signature(h)
                    if mark in seen_before:
                        continue
                    seen_before.add(mark)
                    score = self.outcome(h) - 0.02 * len(line)
                    way = line + [move]
                    self.lines.append((score, way))
                    if best is None or score > best + 1e-6 or (move == PASS and score > best - 0.05 and not line):
                        best, best_line = score, way
                    if h.over is None and h.ask is not None and h.ask.seat == self.seat and h.turn == start.turn:
                        grown.append((score, h, way))
            if not grown or self.tired():
                break
            grown.sort(key=lambda e: -e[0])
            frontier = grown[:level["beam"]]
        return best_line

    def worth_trying(self, g: D.Game) -> list[tuple]:
        a = g.ask
        if a.kind not in ("main", "respond"):
            return [("pick", o) for o in a.options]
        return [PASS] + sensible(g, a.seat, D.priority_moves(g, a.seat))

    # ---------------------------------------------------------------- one answer among several
    def best_of(self, moves: list[tuple], care: float = 0.0) -> tuple:
        """The move whose played-out position is worth most; the first one keeps a tie, and ``care`` on top."""
        best, best_v = moves[0], None
        for n, move in enumerate(moves):
            v = self.outcome(self.after(self.root, move)) - (care if n else 0.0)
            if best_v is None or v > best_v + 1e-6:
                best, best_v = move, v
            if self.clock() > self.stop_at:
                break
        return best


def signature(h: D.Game) -> tuple:
    """Two orders of the same plays come to one position."""
    a = h.ask
    return (h.step, h.turn, a.kind if a else "", a.source if a else "", tuple(a.options) if a and a.kind == "target" else len(a.options) if a else 0,
            tuple(h.life), tuple(sorted(h.hand[0])), tuple(sorted(h.hand[1])), h.pool,
            tuple(sorted((i, (o := h.obj[i]).tapped, o.plus, o.ep, o.et, o.dmg, o.att or "", o.ctl) for i in h.bf)),
            len(h.grave[0]), len(h.grave[1]), len(h.lib[0]), len(h.lib[1]), len(h.exile))


def sensible(g: D.Game, seat: int, moves: list[tuple]) -> list[tuple]:
    """Without the aims nobody would choose: harm on one's own, help on the other's, more X than it takes."""
    out = []
    for move in moves:
        kind = move[0]
        if kind == "cast":
            card = g.obj[move[1]].card
            specs = (card.aura,) if card.aura is not None else card.modes[move[6]].specs if card.modes else ()
            refs, x = move[3], move[4]
        elif kind == "act":
            card = g.obj[move[1]].card
            specs, refs, x = card.acts[move[2]].specs, move[3], 0
        else:
            out.append(move)
            continue
        silly = False
        for spec, ref in zip(specs, refs):
            if ref is None or spec.where != "bf":
                continue
            own = D.seat_of(ref) == seat if D.is_player(ref) else g.obj[ref].ctl == seat
            if own != spec.good:
                silly = True
                break
        if silly:
            continue
        if x and refs and refs[0] is not None and card.cost.x == 1:
            ref = refs[0]
            need = g.life[D.seat_of(ref)] if D.is_player(ref) else max(1, D.seen(g, ref).t - g.obj[ref].dmg)
            most = max(m[4] for m in moves if m[0] == "cast" and m[1] == move[1] and m[3] == refs)
            if x != min(need, most):
                continue
        elif x and card.cost.x == 2:
            if x != max(m[4] for m in moves if m[0] == "cast" and m[1] == move[1]):
                continue
        out.append(move)
    return out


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

    def __init__(self, seat: int, level: str, dice: random.Random, clock: Callable[[], float] = time.monotonic):
        self.seat, self.level, self.dice, self.clock = seat, level, dice, clock
        self.line: list[tuple] = []     # what is left of the plan
        self.mark: tuple = ()

    def move(self, g: D.Game) -> tuple:
        a = g.ask
        if a.kind == "mulligan":
            return ("keep",) if keep(g, self.seat, g.mull[1]) else ("mulligan",)
        if len(a.options) == 1:
            return ("pick", a.options[0])
        mind = Mind(g, self.seat, LEVELS[self.level], self.dice, self.clock)
        if a.kind == "attack":
            return self.attack(g, mind)
        if a.kind == "block":
            return self.block(g, mind)
        if a.window == "order":
            return ("pick", mind.order(g, a))
        if a.window in ("cleanup", "bottom") or a.prompt == "Discard":
            return ("pick", mind.worst(g, a))
        if a.kind == "respond":
            moves = [PASS] + sensible(g, self.seat, D.priority_moves(g, self.seat))
            return mind.best_of(moves, care=0.35) if len(moves) > 1 else PASS
        if g.active == self.seat and g.step in ("main1", "main2"):
            return self.main(g, mind)
        return mind.best_of([("pick", o) for o in a.options])

    def main(self, g: D.Game, mind: Mind) -> tuple:
        mark = (g.turn, g.peeks[self.seat], len(g.hand[1 - self.seat]))
        if self.line and self.mark == mark:
            legal = D.moves(g)
            if self.line[0] in legal:
                return self.line.pop(0)
        self.line, self.mark = mind.plan(), mark
        return self.line.pop(0)

    def attack(self, g: D.Game, mind: Mind) -> tuple:
        able = D.can_attack(g, self.seat)
        must = D.must_attack(g)
        first = mind.attack(mind.root, self.seat)
        tries = [first]
        for other in (tuple(must), tuple(able), tuple(i for i in first if i in must or i != (first or (None,))[0])):
            if other not in tries and D.check_attack(g, other) is None:
                tries.append(other)
        return mind.best_of([("attack", t) for t in tries], care=0.1)

    def block(self, g: D.Game, mind: Mind) -> tuple:
        first = mind.block(mind.root)
        tries = [first] + [t for t in ((),) if t != first]
        for n in range(len(first)):
            fewer = first[:n] + first[n + 1:]
            if fewer not in tries and D.check_blocks(g, fewer) is None:
                tries.append(fewer)
        return mind.best_of([("block", t) for t in tries], care=0.1)


def best_lines(g: D.Game, seat: int, dice: random.Random, clock: Callable[[], float], seconds: float,
               most: int = 3) -> list[list[tuple]]:
    """The best few lines for a seat's open question that begin differently, best first."""
    a = g.ask
    if a is None or a.seat != seat:
        return []
    player = Player(seat, "hard", dice, clock)
    if a.kind != "main":
        return [[player.move(g)]]
    mind = Mind(g, seat, LEVELS["hard"] | {"seconds": seconds}, dice, clock)
    first = mind.plan()
    out = [first]
    for _, line in sorted(mind.lines, key=lambda e: -e[0]):
        if len(out) < most and all(line[0] != other[0] for other in out):
            out.append(line)
    return out
