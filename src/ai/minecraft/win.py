"""Whether the side to move wins before the other side moves again, and how: a search over the orders of everything it may
do, the most promising first. What it cannot see stays unseen: the other hand, and every card still to be drawn, is a
blank that is never played. Nobody answers in the middle of a turn, so a line found here wins whatever is hidden."""
from __future__ import annotations

from heapq import heappop, heappush
from typing import Optional

from src.engine import minecraft_core as C
from src.engine.minecraft_core import World

BLANK = "Village Guard"  # what a card nobody has seen is called here: a token, so nothing ever looks for one in a deck
END = ("end",)
HOPELESS = 14.0  # from farther off no win was found in 2,400 turns of Hard's: a glance is enough


def seen(w: World, seat: int) -> World:
    """The world as ``seat`` sees it."""
    out = w.copy()
    names = dict(w.names)
    for i, s in enumerate(out.seats):
        s.library = tuple([f"?{i}l{n}" for n in range(len(s.library))])
        if i != seat:
            s.hand = [c if c in s.shown else f"?{i}h{n}" for n, c in enumerate(s.hand)]
        for c in (*s.library, *s.hand):
            if c[0] == "?":
                names[c] = BLANK
    out.names = names
    return out


def winning(w: World, nodes: int, now: bool = False) -> Optional[tuple]:
    """The acts with which the side to move surely wins before the other moves; ``nodes`` acts are tried. None: there is no
    such line, or it was not found. ``w`` is the world as somebody sees it (``seen``). ``now``: without what comes at the turn's end."""
    me, whole = w.me, nodes
    start = far(w, me)
    if start > HOPELESS:
        nodes = min(nodes, 100)
    # Two orders take turns: one goes on with the line it is at, one goes back to what was left lying. Each finds what the other misses.
    deep: list[tuple[float, int, World, tuple]] = [(start, 0, w, ())]
    broad = deep[:]
    met, taken, n = {_key(w)}, set(), 0
    while deep:
        queue = broad if len(taken) % 2 else deep
        _, i, here, line = heappop(queue)
        while i in taken and queue:
            _, i, here, line = heappop(queue)
        if i in taken:
            break
        taken.add(i)
        if here.ask is None and not now:
            after = here.copy()  # a fire that burns on, a price they pay as their turn begins
            C.apply(after, END)
            if after.over == me:
                return winning(w, whole, now=True) or (*line, END)  # a blow that wins now goes first
        for act in _able(here):
            if nodes <= 0:
                return None
            nodes -= 1
            after = here.copy()
            C.apply(after, act)
            if after.over is not None:
                if after.over == me:
                    return (*line, act)
                continue
            k = _key(after)
            if k not in met:
                met.add(k)
                n += 1
                lack = far(after, me)
                heappush(deep, (lack - 0.6 * len(line), n, after, (*line, act)))
                heappush(broad, (lack + 0.5 * len(line), n, after, (*line, act)))
    return None


def wins_by(w: World, line: tuple) -> bool:
    """Whether the side to move wins with this very line here too."""
    me, c = w.me, w.copy()
    for act in line:
        if act not in C.legal(c):
            return False
        C.apply(c, act)
        if c.over is not None:
            return c.over == me
    return False


def _able(w: World) -> list[tuple]:
    """The moves that can matter to a win in this turn: no wall and no torch at home, and a building on one square of each lane."""
    out: list[tuple] = []
    met: set[tuple[str, str]] = set()
    for act in C.legal(w):
        name = act[0]
        if name == "end" or name == "play" and act[1][0] == "?":
            continue
        if name in ("play", "craft") and act[2] and act[2][:2] == "sq":
            if name == "craft":
                continue
            column = (act[1], str(int(act[2][2:]) % 3))
            if column in met:
                continue
            met.add(column)
        out.append(act)
    return out


def _key(w: World) -> tuple:
    """Everything that tells two positions of this turn apart; which of two equal pieces is which does not."""
    s, foe = w.seats[w.me], w.seats[1 - w.me]
    return (tuple(sorted([(p.card.name, p.owner, -1 if p.lane is None else p.lane, -1 if p.sq is None else p.sq, p.hp, p.atk, p.tired, p.moved,
                           p.fresh, p.frozen, p.pump) for p in w.pieces.values()])),
            tuple(s.mats), tuple(sorted([w.names[c] for c in s.hand])), s.acted, tuple(s.mined), tuple(s.depth), tuple([w.names[g] if g else "" for g in s.gear]), tuple(w.torch),
            foe.hp, foe.oil, foe.deaths, s.hp, s.oil, s.deaths, w.ask, w.fog, w.shift, w.rush)


def far(w: World, me: int) -> float:
    """How much is still lacking to a win if everything that can yet strike does so where it counts most: health (and the
    Bed that stands before it) or oil."""
    s, foe, plate = w.seats[me], w.seats[1 - me], C.armor(w, 1 - me)
    mine: list[C.Piece] = []  # what may still strike
    guards: list[list[C.Piece]] = [[], [], []]
    bed: Optional[C.Piece] = None
    dreads = False
    for p in w.pieces.values():
        keys = p.card.keys
        if p.owner == me:
            if p.card.mob:
                dreads = dreads or p.lane is None and "dreads" in keys
                if not (p.tired or p.fresh or p.moved and "strides" not in keys and "stalks" not in keys):
                    mine.append(p)
        elif p.card.mob:
            if not p.tired and p.lane is not None:
                for lane in range(3):
                    if lane == p.lane or "sentinel" in keys:
                        guards[lane].append(p)
        elif "bed" in keys:
            bed = p
    blows: list[list[tuple[int, bool]]] = [[], [], []]  # by lane: how hard, and whether a guard is in its way
    inside, at_bed, oily = 0, 0, 0
    for p in mine:
        n, keys = C.power(w, p), p.card.keys
        if "oil" in keys:
            oily += n
        if p.lane is not None:
            free = "stalks" in keys and not C.lane_lit(w, p.lane)
            blows[p.lane].append((n, not free and any([C.can_guard(g, keys) for g in guards[p.lane]])))
        elif bed is not None and not dreads and bed.sq in C.BESIDE[p.sq or 0] and at_bed < bed.hp:
            at_bed += n
        else:
            inside += max(0, n - plate)
    wakes = bed is not None and not dreads and at_bed < bed.hp
    fist = 0 if s.acted else C.fist(w, me)
    lack = 99.0
    for at in range(3) if fist else (0,):  # their own strike goes down the lane where it helps most
        through, rest = inside, 0
        for lane in range(3):
            down = blows[lane] + ([(fist, len(guards[lane]) > 0)] if fist and lane == at else [])
            wall = sum([g.hp for g in guards[lane]])
            abed = wakes and lane == 1
            column = 0 if foe.out == lane and not abed else sum([p.hp for p in C.column(w, 1 - me, lane)])
            left = []
            for n, held in sorted(down):  # the weakest are spent on what is in the way
                if held and wall > 0:
                    wall -= n
                    n = max(0, -wall)
                left.append(n)
            for n in sorted(left):
                if column > 0:
                    column -= n
                    n = max(0, -column)
                through += max(0, n - plate)
            if abed:
                rest = max(0, wall) + max(0, column)
        lack = min(lack, float(foe.hp - through + rest))
    if oily or foe.oil:
        lack = min(lack, float(C.OIL - foe.oil - oily))
    for c in s.hand:  # what may act as soon as it comes
        spec = w.card(c)
        if spec.mob and c[0] != "?" and ("quick" in spec.keys or w.rush == w.turn and spec.kind == C.MONSTER) and C.affords(s, spec.cost):
            lack -= 0.4 * spec.atk
    return lack
