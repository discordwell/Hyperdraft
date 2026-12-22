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
                heappush(waiting, (far(after, me) + 0.15 * len(line), n, after, (*line, act)))
    return None


def _able(w: World) -> list[tuple]:
    """The moves that can matter to a win in this turn: no wall and no torch at home, and a building on one square of each lane."""
    out: list[tuple] = []
    met: set[tuple[str, str]] = set()
    for act in C.legal(w):
        name, at = act[0], act[2] if len(act) > 2 else None
        if name == "end" or name == "play" and act[1][0] == "?":
            continue
        if at is not None and at[:2] == "sq":
            if name == "craft":
                continue
            column = (act[1], str(int(at[2:]) % 3))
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
    """How much is still lacking to a win: health (and the Bed's) or oil, less what can yet strike and gets through."""
    foe = w.seats[1 - me]
    plate = C.armor(w, 1 - me)
    reach, block = [0.0] * 3, [0.0] * 3
    inside, total, oily, rest, wakes = 0.0, 0.0, 0.0, 0, True
    for p in w.pieces.values():
        keys = p.card.keys
        if not p.card.mob:
            if p.owner != me and p.sq is not None:
                block[p.sq % 3] += p.hp
                if "bed" in keys:
                    rest = 4 + p.hp
        elif p.owner == me:
            if p.lane is None and "dreads" in keys:
                wakes = False
            if p.tired or p.fresh or p.moved and "strides" not in keys and "stalks" not in keys:
                continue
            n = C.power(w, p)
            total += n
            if "oil" in keys:
                oily += n
            if p.lane is None:
                inside += max(0, n - plate)
            else:
                reach[p.lane] += n
        elif not p.tired and p.lane is not None:
            for lane in range(3):
                if lane == p.lane or "sentinel" in keys:
                    block[lane] += p.hp
    through = inside + sum([max(0.0, reach[n] - block[n]) for n in range(3)])
    if not w.seats[me].acted:
        fist = C.fist(w, me)
        total += fist
        through += max([max(0.0, reach[n] + fist - block[n]) - max(0.0, reach[n] - block[n]) for n in range(3)])
    lack = foe.hp + (rest if wakes else 0) - through - 0.4 * (total - through)
    return min(lack, 1.5 * (C.OIL - foe.oil) - oily) if oily or foe.oil else lack
