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


def winning(w: World, nodes: int) -> Optional[tuple]:
    """The acts with which the side to move surely wins before the other moves; ``nodes`` acts are tried. None: there is no
    such line, or it was not found. ``w`` is the world as that side sees it."""
    me = w.me
    waiting: list[tuple[float, int, World, tuple]] = [(0.0, 0, w, ())]
    met, n = {_key(w)}, 0
    while waiting:
        _, _, here, line = heappop(waiting)
        if here.ask is None:
            after = here.copy()  # a fire that burns on, a price they pay as their turn begins
            C.apply(after, END)
            if after.over == me:
                return (*line, END)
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
                heappush(waiting, (far(after, me) + T[0] * len(line), n, after, (*line, act)))
    return None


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


T = [0.15, 0.1, 0.4, 0.6]  # TUNE


def far(w: World, me: int) -> float:
    """How much is still lacking to a win if everything that can yet strike does so where it counts most: health (and the
    Bed that stands before it) or oil."""
    foe, plate = w.seats[1 - me], C.armor(w, 1 - me)
    blows: list[list[tuple[int, bool]]] = [[], [], []]  # by lane: how hard, and whether a guard is in its way
    guards: list[list[C.Piece]] = [[], [], []]
    inside, idle, spots = 0, 0, 0
    bed: Optional[C.Piece] = None
    dreads = False
    mine: list[C.Piece] = []
    for p in w.pieces.values():
        keys = p.card.keys
        if p.owner == me:
            if p.card.mob:
                if p.lane is None and "dreads" in keys:
                    dreads = True
                if not (p.tired or p.fresh or p.moved and "strides" not in keys and "stalks" not in keys):
                    mine.append(p)
        elif p.card.mob:
            if not p.tired and p.lane is not None:
                for lane in range(3):
                    if lane == p.lane or "sentinel" in keys:
                        guards[lane].append(p)
        elif "bed" in keys:
            bed = p
    oily = 0
    for p in mine:
        n = C.power(w, p)
        idle += n
        if "oil" in p.card.keys:
            oily += n
        if p.lane is None:
            if bed is not None and not dreads and bed.sq in C.BESIDE[p.sq or 0] and spots < bed.hp:
                spots += n
            else:
                inside += max(0, n - plate)
        else:
            keys = p.card.keys
            free = "stalks" in keys and not C.lane_lit(w, p.lane)
            held = not free and any([C.can_guard(g, keys) for g in guards[p.lane]])
            blows[p.lane].append((n, held))
    fist = 0 if w.seats[me].acted else C.fist(w, me)
    need = bed is not None and not dreads and spots < bed.hp
    lack = 99.0
    for at in range(3) if fist else (0,):
        through, bar = float(inside), 0.0
        for lane in range(3):
            mine_ = blows[lane] + ([(fist, len(guards[lane]) > 0)] if fist and lane == at else [])
            wall = sum([g.hp for g in guards[lane]])
            column = 0 if foe.out == lane and not (need and lane == 1) else sum([p.hp for p in C.column(w, 1 - me, lane)])
            left = []
            for n, held in sorted(mine_):
                if held and wall > 0:
                    wall -= n
                    if wall < 0:
                        left.append(-wall)
                else:
                    left.append(n)
            for n in sorted(left):
                if column > 0:
                    column -= n
                    if column < 0:
                        through += max(0, -column - plate)
                else:
                    through += max(0, n - plate)
            if need and lane == 1:
                bar = max(0.0, float(max(0, wall) + column))
        lack = min(lack, foe.hp - through + bar)
    if oily or foe.oil:
        lack = min(lack, T[3] * 2 * (C.OIL - foe.oil) - oily)
    s = w.seats[me]
    hopes = 0
    for c in s.hand:
        spec = w.card(c)
        if spec.mob and c[0] != "?" and ("quick" in spec.keys or w.rush == w.turn and spec.kind == C.MONSTER) and C.affords(s, spec.cost):
            hopes += spec.atk
    return lack - T[1] * (idle + fist) - T[2] * hopes
