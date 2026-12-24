"""What is certain in a turn, not what is likely: a win that nothing on the table stops (``winning``), and whether the
other side's next turn has one (``dies``). Every block and every answer that lies open is tried; what the seat cannot see
is a blank, so nothing here comes from a guess at a hidden card.

The search of a turn (``bot.Mind``) weighs positions by points and adds an attack up on paper. That misses a creature's
trigger in the fight, the burn kept for after it, and the spell held until they attack."""
from __future__ import annotations

import heapq
from typing import Any, Callable, Optional

from src.ai.draft import combat
from src.ai.draft.bot import PASS, sensible, signature
from src.engine import draft_core as D

FAR = 1000.0
TRICKS = 12         # life that a card played during the fight may still take, when there is one to play
BLOCKS = 200        # ways to block that are tried


def _nothing(c: Any) -> None:
    pass


BLANK = D.Card("a hidden card", types=frozenset({"Sorcery"}), cost=D.Cost((), 99), mv=99, modes=(D.Mode(_nothing),))
del D.CARDS[BLANK.name]     # it is in nobody's deck


def blanked(g: D.Game, seat: int) -> D.Game:
    """``g`` with a blank for every card ``seat`` cannot see. Both sides are asked whenever they could do something."""
    h = D.clone(g)
    h.log, h.quiet, h.comes = None, None, None
    known = g.known[seat]
    for pile in (h.hand[1 - seat], h.lib[0], h.lib[1]):
        for i in pile:
            if i not in known:
                o = h.obj[i]
                h.obj[i] = D.Obj(i, BLANK, o.owner, o.zone, o.stamp)
    return h


class Sure:
    """A search for a win of ``seat`` in the turn of ``g``, over at most ``most`` positions and until ``late`` says stop."""

    def __init__(self, g: D.Game, seat: int, most: int, late: Callable[[], bool]):
        self.seat, self.most, self.late, self.turn = seat, most, late, g.turn
        self.looked = 0
        self.settled: dict[tuple, bool] = {}

    def after(self, g: D.Game, move: tuple) -> Optional[D.Game]:
        self.looked += 1
        h = D.clone(g)
        try:
            D.apply(h, move)
        except ValueError:
            return None
        return h

    def spent(self) -> bool:
        return self.looked >= self.most or self.late()

    def mark(self, g: D.Game) -> tuple:
        a = g.ask
        return (signature(g), tuple(g.att), tuple(sorted((k, tuple(v)) for k, v in g.blk.items())), g.passed, len(g.stack),
                a.window if a is not None else "", a.seat if a is not None else -1, tuple(g.lands))

    def missing(self, g: D.Game) -> float:
        """What is left of their life when everybody attacks into the blocks that stop most."""
        foe = 1 - self.seat
        if g.turn != self.turn or g.ask is None or g.step != "main1" and g.ask.kind != "attack":
            return float(g.life[foe])
        att = [u for u in combat.units(g, D.can_attack(g, self.seat)) if u.p > 0]
        if not att:
            return float(g.life[foe])
        return float(g.life[foe] - self.through(att, combat.ready_blockers(g, foe))[0])

    @staticmethod
    def through(att: list[combat.Unit], able: list[combat.Unit]) -> tuple[int, tuple[tuple[str, str], ...]]:
        """(the damage that the blocks which stop most let through, those blocks)."""
        laid = combat.most_stopped(att, able)
        by = {u.id: u for u in able}
        on: dict[str, list[combat.Unit]] = {u.id: [] for u in att}
        for b, a in laid:
            on[a].append(by[b])
        return sum(combat.fight(a, tuple(on[a.id]))[0] for a in att), laid

    def own(self, g: D.Game) -> list[tuple]:
        """What the seat could answer to its open question."""
        a = g.ask
        if a.kind == "attack":
            return [("attack", tuple(D.can_attack(g, self.seat)))]
        if a.kind == "main" or a.kind == "respond":
            return [PASS] + [m for m in sensible(g, self.seat, D.priority_moves(g, self.seat)) if m[0] != "mana"]
        return [("pick", o) for o in a.options[:14]]

    def theirs(self, g: D.Game) -> list[tuple]:
        """Every answer of the other side; of the blocks only those that stop most, where even they do not stop enough."""
        a = g.ask
        if a.kind == "block":
            dealt, laid = self.through(combat.units(g, g.att), combat.ready_blockers(g, a.seat))
            if D.check_blocks(g, laid) is not None:
                return D.blocks(g)[:BLOCKS]
            return [("block", laid)] + (D.blocks(g)[:BLOCKS] if dealt < g.life[a.seat] else [])
        if a.kind == "main" or a.kind == "respond":
            return [PASS] + D.priority_moves(g, a.seat)
        return [("pick", o) for o in a.options]

    def holds(self, g: Optional[D.Game]) -> bool:
        """From the fight on: whether the seat wins this turn whatever the other side answers."""
        if g is None or g.over is not None:
            return g is not None and g.over == self.seat
        if g.turn != self.turn or g.ask is None or self.spent():
            return False
        mark = self.mark(g)
        if mark in self.settled:
            return self.settled[mark]
        self.settled[mark] = False
        if g.ask.seat != self.seat:
            wins = True
            for m in self.theirs(g):
                if not self.holds(self.after(g, m)):
                    wins = False
                    break
        else:
            wins = False
            for m in [PASS] if g.ask.kind == "main" and g.step == "main1" else self.own(g):
                if self.late():
                    break
                if self.holds(self.after(g, m)):
                    wins = True
                    break
        self.settled[mark] = wins
        return wins

    def line(self, g: D.Game) -> Optional[list[tuple]]:
        """The seat's moves of its first main phase after which the attack wins, or None. What leaves the least missing is
        carried on first."""
        met: set[tuple] = set()
        if g.ask.kind == "main" and self.missing(g) > self.hope(g):
            return None
        front: list[tuple[float, int, D.Game, list[tuple]]] = [(0.0, 0, g, [])]
        count = 0
        while front and not self.spent():
            _, _, h, way = heapq.heappop(front)
            a = h.ask
            if a is None or h.turn != self.turn:
                continue
            if a.seat != self.seat:
                moves = [PASS if a.kind in ("main", "respond") else ("pick", a.options[0])]
            else:
                moves = self.own(h)
                if a.kind == "main":
                    mark = self.mark(h)
                    if mark in met:
                        continue
                    met.add(mark)
                    if self.missing(h) <= self.reach(h) and self.holds(h):
                        return way
                    moves = moves[1:]
            for m in moves:
                if self.late():     # of five hundred moves on a full board each takes a fifth of a second
                    break
                c = self.after(h, m)
                if c is None:
                    continue
                on = way + [m] if a.seat == self.seat else way
                if c.over is not None:
                    if c.over == self.seat:
                        return on
                    continue
                if self.looked >= self.most:    # nobody comes to look at it any more
                    continue
                count += 1
                asked = c.ask is not None and c.ask.kind != "main"
                heapq.heappush(front, (self.missing(c) + 0.3 * len(on) - (FAR if asked else 0.0), count, c, on))
        return None

    def hope(self, g: D.Game) -> int:
        """About the most that this turn's mana and creatures could take beyond the attack as it stands."""
        return sum(u.p for u in combat.units(g, D.can_attack(g, self.seat))) + 2 * len(D.sources(g, self.seat)) + 2

    def reach(self, g: D.Game) -> int:
        """What the seat could still add once the attack is under way."""
        return TRICKS if any(D.priority_moves(g, self.seat, w) for w in ("attack", "blocks", "stack")) else 0


def winning(g: D.Game, seat: int, most: int, late: Callable[[], bool]) -> Optional[tuple]:
    """The seat's next move towards a win this turn that nothing on the table stops, if it finds one. ``g`` is a deal of
    what the seat may know."""
    a = g.ask
    if a is None or g.active != seat:
        return None
    # A question in the middle of an effect starts the effect again when it is answered, from the cards it began with.
    h = blanked(g, seat) if a.resume is None else D.clone(g)
    h.log, h.quiet, h.comes = None, None, None
    look = Sure(h, seat, most, late)
    if a.kind == "main" and g.step == "main1":
        way = look.line(h)
        return None if way is None else way[0] if way else PASS
    if look.missing(h) > (look.reach(h) if a.kind == "attack" else TRICKS + sum(u.p for u in combat.units(h, h.att))):
        return None
    for m in look.own(h):
        if look.holds(look.after(h, m)):
            return m
    return None


def dies(g: D.Game, seat: int, most: int, late: Callable[[], bool]) -> Optional[bool]:
    """Whether the other side, whose turn begins in ``g``, wins it for certain with what the seat can see, whatever the seat
    does with what it has. None when that took too long to say."""
    if g.over is not None:
        return g.over != seat
    look = Sure(g, 1 - seat, most, late)
    if look.line(blanked(g, seat)) is not None:
        return True
    return None if look.spent() else False
