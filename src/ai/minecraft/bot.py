"""The Minecraft opponent: it plans its whole turn, looks at the other side's best answer, and takes the best line.

``plan(world, seat, level, rng)`` works on worlds dealt from what the seat may know (``core.deal_hidden``):

1. A beam search over its own turn. Lines that reach one position are one line.
2. For the best lines, the other side answers with a quick greedy turn; the position after it is what the line is
   worth. Regular looks at fewer lines and at no answer.

``value`` is what a position is worth to a seat, in materials: one material is about 1.
"""
from __future__ import annotations

import random
from dataclasses import dataclass

from src.engine import minecraft_core as C
from src.engine.minecraft_core import BLOCK, BUILDING, FOLK, MONSTER, World

WIN = 1e6

W = {
    "atk": 0.62, "hp": 0.42, "card": 1.1, "mat": 0.8, "mat_much": 0.12, "health": 0.42, "low": 16.0, "bed": 7.0,
    "wall": 0.22, "depth": 1.5, "threat": 0.55, "tired": 0.0, "building": 0.9, "oil": 0.75, "gear": 1.0, "inside": 1.0,
    "worker": 0.8, "dark": 0.35, "torch": 0.25, "bedwall": 0.12,
}
KEY = {"flies": 0.7, "ranged": 0.6, "reach": 0.2, "climbs": 0.3, "digs": 0.4, "quick": 0.0, "oil": 0.6, "deadly": 1.5,
       "sentinel": 0.8, "hides": 0.8, "stalks": 0.6, "strides": 0.2, "dreads": 0.4, "floats": 0.8}
SPECIAL = {"Chest": 4.5, "Phyrexian Arena": 4.0, "Beacon": 5.5, "Furnace": 3.0, "Mycosynth Garden": 2.5, "Monster Spawner": 3.5,
           "Farm Plot": 2.5, "Enchanting Table": 2.5, "Crafting Table": 1.5, "Village Watchtower": 2.5, "Nether Portal": 1.5,
           "Sculk Catalyst": 1.5, "Sheoldred, the Whispering One": 5.0, "Vorinclex, Voice of Hunger": 2.0,
           "Pillager Patrol": 1.0, "Elder Guardian": 1.0, "Sangromancer": 0.6, "Blaze": 1.2}


def value(w: World, me: int) -> float:
    if w.over is not None:
        return 0.0 if w.over == 2 else WIN if w.over == me else -WIN
    side = [0.0, 0.0]
    reach = [[0.0] * 3, [0.0] * 3]   # attack each side can send down each lane
    guard = [[0.0] * 3, [0.0] * 3]   # health standing awake in each lane
    prowl = [0.0, 0.0]               # attack inside the other base
    for m in w.pieces.values():
        spec, s = m.card, m.owner
        if spec.kind == FOLK or spec.kind == MONSTER:
            atk = C.power(w, m)
            v = W["atk"] * atk + W["hp"] * m.hp
            for k in spec.keys:
                v += KEY.get(k, 0.0)
            if "worker" in spec.keys:
                v += W["worker"]
            v += SPECIAL.get(spec.name, 0.0)
            if m.frozen:
                v -= 0.5 * atk
            if m.lane is None:
                v += W["inside"]
                prowl[s] += atk
            else:
                reach[s][m.lane] += atk
                if not m.tired:
                    if "sentinel" in spec.keys:
                        for n in range(3):
                            guard[s][n] += m.hp * 0.6
                    else:
                        guard[s][m.lane] += m.hp
            side[s] += v
        elif spec.kind == BLOCK:
            side[s] += W["wall"] * m.hp
        else:
            if "bed" in spec.keys:
                side[s] += W["bed"] * (0.55 + 0.45 * min(1.0, m.hp / 4)) * (0.6 if spec.atk else 1.0)
            else:
                side[s] += (SPECIAL.get(spec.name, 1.0 + sum(spec.cost)) * W["building"]) * (0.5 + 0.5 * m.hp / m.top)
    for s in (0, 1):
        x = w.seats[s]
        v = 0.0
        # a material is worth most while a card in hand asks for it; of the other hand only the size is looked at
        want = [1, 1, 1, 1, 1]
        if s == me:
            for c in x.hand:
                for i, n in enumerate(w.card(c).cost):
                    want[i] += n
        else:
            want = [4, 4, 4, 4, 2]
        for i, n in enumerate(x.mats):
            v += W["mat"] * min(n, want[i]) + W["mat_much"] * min(6, max(0, n - want[i]))
        v += W["card"] * len(x.hand) + W["depth"] * (sum(x.depth) - 3)
        for g in x.gear:
            if g:
                v += W["gear"] * (1.0 + sum(w.card(g).cost))
        rest = C.bed(w, s)
        v += W["health"] * x.hp - (0.0 if rest else W["low"] / (x.hp + 1.0))
        v -= W["oil"] * x.oil * (1.0 + x.oil / C.OIL)
        # what the other side can send at this base: past the guards and the column, onto the player
        coming = prowl[1 - s]
        for n in range(3):
            left = reach[1 - s][n] - guard[s][n]
            if left > 0:
                wall = 0.0
                for q in (n, n + 3, n + 6):
                    p = w.grid[s][q]
                    if p and w.pieces[p].owner == s:
                        wall += w.pieces[p].hp
                coming += max(0.0, left - wall)
        v -= W["threat"] * min(coming, x.hp) * (1.0 if rest else 1.4)
        if coming >= x.hp and not rest:
            v -= 8.0
        side[s] += v
    return side[me] - side[1 - me]


def key(w: World) -> tuple:
    s = w.seats[w.me]
    return (tuple((m.id, m.lane, m.sq, m.hp, m.atk, m.tired, m.moved, m.pump) for m in sorted(w.pieces.values(), key=lambda m: m.id)),
            tuple(s.mats), tuple(sorted(s.hand)), s.acted, tuple(s.mined), tuple(s.depth), tuple(s.gear), tuple(w.torch),
            w.seats[1 - w.me].hp, w.seats[1 - w.me].oil, s.hp, w.ask, w.fog, w.shift)


@dataclass(frozen=True)
class Level:
    beam: int
    lines: int   # how many finished lines are weighed against an answer
    worlds: int  # deals of the hidden cards the answer is looked at in


LEVELS = {"hard": Level(8, 8, 2), "regular": Level(3, 0, 0)}


def plan(world: World, seat: int, level: Level, rng: random.Random) -> list[tuple]:
    """The acts of the rest of ``seat``'s turn, "end" last (or up to a choice that shows something new)."""
    root = world.copy()
    C.deal_hidden(root, seat, rng)
    beam = [(value(root, seat), (), root)]
    done: list[tuple[float, tuple, World]] = []
    seen = {key(root)}
    for _ in range(24):
        grown = []
        for v0, line, w in beam:
            for act in C.legal(w):
                if act[0] == "end":
                    done.append((v0, line + (act,), w))
                    continue
                c = w.copy()
                C.apply(c, act)
                if c.over is not None:
                    if c.over == seat:
                        return list(line + (act,))
                    continue
                k = key(c)
                if k in seen:
                    continue
                seen.add(k)
                grown.append((value(c, seat), line + (act,), c))
        if not grown:
            break
        grown.sort(key=lambda t: -t[0])
        beam = grown[:level.beam]
    done.sort(key=lambda t: -t[0])
    if not level.lines:
        return list(done[0][1])
    best, chosen = -9e9, done[0][1]
    seeds = [rng.getrandbits(32) for _ in range(level.worlds)]
    for v0, line, w in done[:level.lines]:
        total = 0.0
        for s in seeds:
            c = w.copy()
            C.deal_hidden(c, seat, random.Random(s))
            C.apply(c, ("end",))
            answer(c)
            total += value(c, seat)
        total = total / len(seeds) + 0.15 * v0
        if total > best:
            best, chosen = total, line
    return list(chosen)


def answer(w: World) -> None:
    """A quick turn for whoever is to move: the best single act by ``value`` until none helps."""
    seat = w.me
    now = value(w, seat)
    for _ in range(20):
        if w.over is not None or w.me != seat:
            return
        best, act_, after = now, None, None
        for act in C.legal(w):
            if act[0] == "end":
                continue
            c = w.copy()
            C.apply(c, act)
            v = value(c, seat)
            if v > best or (w.ask and act_ is None):
                best, act_, after = v, act, c
        if act_ is None:
            break
        _become(w, after)
        now = best
    if w.over is None and w.me == seat and not w.ask:
        C.apply(w, ("end",))


def _become(w: World, other: World) -> None:
    for name in World.__slots__:
        setattr(w, name, getattr(other, name))
