"""The Minecraft opponent: it plans its whole turn, looks at the other side's best answer, and takes the best line.

``plan(world, seat, level, rng)`` works on worlds dealt from what the seat may know (``core.deal_hidden``):

1. A beam search over its own turn. Lines that reach one position are one line.
2. For the best lines, the other side answers with a quick greedy turn; the position after it is what the line is
   worth. Regular looks at fewer lines and at no answer.

``value`` is what a position is worth to a seat, in materials: one material is about 1.
"""
from __future__ import annotations

import math
import random
from collections import Counter
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision
from src.ai.minecraft.port import SEATS, SHOWS, act_id
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BLOCK, BUILDING, FOLK, MONSTER, World

WIN = 1e6

W = {
    "atk": 0.94, "hp": 0.56, "card": 0.8, "mat": 1.47, "mat_much": 0.12, "health": 0.42, "low": 16.0, "bed": 3.4,
    "bedhp": 0.6, "wall": 0.22, "torch": 0.2, "depth": 0.6, "next": 0.7, "later": 0.7, "threat": 0.55, "deadly_threat": 8.0,
    "building": 0.9, "oil": 0.75, "gear": 1.0, "inside": 1.0, "worker": 0.8, "dark": 1.5, "darks": 0.1, "burn": 0.35,
    "frozen": 0.5, "guard": 0.6, "out": 1.0, "prowl": 0.5,
}
MAT = (0.66, 0.5, 0.8, 0.9, 1.3)  # a wood, a stone, an iron, a redstone, a diamond that a card in hand asks for
KEY = {
    "flies": 0.7, "ranged": 0.6, "reach": 0.2, "climbs": 0.3, "digs": 0.4, "quick": 0.1, "oil": 0.6, "deadly": 1.5,
    "sentinel": 0.8, "hides": 0.8, "stalks": 0.6, "strides": 0.2, "dreads": 0.4, "floats": 0.8, "scorns": 0.5, "aims": 0.4,
    "stops": 0.6, "runs": 0.8,
}
SPECIAL = {
    "Chest": 4.5, "Phyrexian Arena": 4.0, "Beacon": 5.5, "Furnace": 3.0, "Mycosynth Garden": 3.77, "Monster Spawner": 3.5,
    "Farm Plot": 2.5, "Enchanting Table": 4.5, "Crafting Table": 1.5, "Village Watchtower": 4.0,
    "Sheoldred, the Whispering One": 5.0, "Vorinclex, Voice of Hunger": 2.0, "Iron Sword": 2.65, "Iron Pickaxe": 3.5,
    "Diamond Sword": 6.5, "Diamond Armor": 6.0, "Pillager Patrol": 1.0, "Elder Guardian": 1.0, "Sangromancer": 0.6,
    "Blaze": 1.2,
}


def value(w: World, me: int) -> float:
    if w.over is not None:
        return 0.0 if w.over == 2 else WIN if w.over == me else -WIN
    side = [0.0, 0.0]
    reach = [[0.0] * 3, [0.0] * 3]   # attack each side can send down each lane
    guard = [[0.0] * 3, [0.0] * 3]   # health standing awake in each lane
    prowl = [0.0, 0.0]               # attack inside the other base
    dark = C.night(w)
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
                v -= W["frozen"] * atk
            if dark and "burns" in spec.keys and m.lane != C.CAVE and not (m.lane is not None and w.fog > w.turn + 2):
                v *= 1.0 - W["burn"]
            if m.lane is None:
                v += W["inside"] + W["prowl"] * atk  # it strikes every turn, and no wall is in its way
                prowl[s] += atk
            else:
                reach[s][m.lane] += atk
                if not m.tired:
                    if "sentinel" in spec.keys:
                        for n in range(3):
                            guard[s][n] += m.hp * W["guard"]
                    else:
                        guard[s][m.lane] += m.hp
            side[s] += v
        elif spec.kind == BLOCK:
            side[s] += W["torch"] if spec.name == "Torch" else W["wall"] * m.hp
        else:
            if "bed" in spec.keys:
                side[s] += W["bed"] + W["bedhp"] * m.hp
            else:
                side[s] += (SPECIAL.get(spec.name, 1.0 + sum(spec.cost)) * W["building"]) * (0.5 + 0.5 * m.hp / m.top)
    much, mat = W["mat_much"], W["mat"]
    for s in (0, 1):
        x = w.seats[s]
        v = 0.0
        # a material is worth most while a card in hand asks for it; of the other hand only the size is looked at
        if s == me:
            want = [1, 1, 1, 1, 1]
            for c in x.hand:
                for i, n in enumerate(w.card(c).cost):
                    want[i] += n
        else:
            want = [4, 4, 4, 4, 2]
        lack = [0] * 5
        for i, n in enumerate(x.mats):
            over = n - want[i]
            if over < 0:
                v += mat * MAT[i] * n
                lack[i] = -over
            else:
                v += mat * MAT[i] * want[i] + much * (over if over < 6 else 6)
        v += W["card"] * len(x.hand) + W["depth"] * (sum(x.depth) - 3)
        # what the best lane will give, this time and the next, of what is still lacking
        best = 0.0
        for lane in range(3):
            d, left, got = x.depth[lane], lack[:], 0.0
            for i, n in C.VEINS[lane, d]:
                if left[i]:
                    took = n if n < left[i] else left[i]
                    left[i] -= took
                    got += MAT[i] * took
            for i, n in C.VEINS[lane, d + 1 if d < C.DEEPEST else d]:
                if left[i]:
                    got += W["later"] * MAT[i] * (n if n < left[i] else left[i])
            if got > best:
                best = got
        v += W["next"] * best
        for g in x.gear:
            if g:
                v += W["gear"] * SPECIAL.get(w.names[g], 4.0)
        rest = C.bed(w, s)
        v += W["health"] * x.hp - (0.0 if rest else W["low"] / (x.hp + 1.0))
        v -= W["oil"] * x.oil * (1.0 + x.oil / C.OIL)
        # what the other side can send at this base: past the guards and the column, onto the player
        coming = prowl[1 - s]
        for n in range(3):
            left = reach[1 - s][n] - guard[s][n]
            if left > 0 and x.out == n and W["out"]:
                coming += left
            elif left > 0:
                wall = 0.0
                for q in (n, n + 3, n + 6):
                    p = w.grid[s][q]
                    if p and w.pieces[p].owner == s:
                        wall += w.pieces[p].hp
                coming += max(0.0, left - wall)
        v -= W["threat"] * (coming if coming < C.HEALTH else C.HEALTH) * (1.0 if rest else 1.4)
        if coming >= x.hp:
            v -= W["deadly_threat"] * (0.4 if rest else 1.0)
        if w.prowls[1 - s] and C.night_at(w, w.turn + (w.me == s)):  # a dark empty square lets a monster in on their next turn
            grid = w.grid[s]
            glow = {n for q, p in enumerate(grid) if p and "glows" in w.pieces[p].card.keys for n in C.BESIDE[q]}
            open_ = sum(1 for q in range(9) if not grid[q] and q not in glow)
            v -= W["dark"] * (open_ > 0) + W["darks"] * open_
        side[s] += v
    return side[me] - side[1 - me]


def key(w: World) -> tuple:
    s = w.seats[w.me]
    return (tuple((m.id, m.lane, m.sq, m.hp, m.atk, m.tired, m.moved, m.pump) for m in sorted(w.pieces.values(), key=lambda m: m.id)),
            tuple(s.mats), tuple(sorted(s.hand)), s.acted, tuple(s.mined), tuple(s.depth), tuple(s.gear), tuple(w.torch),
            w.seats[1 - w.me].hp, w.seats[1 - w.me].oil, s.hp, w.ask, w.fog, w.shift, s.out)


def sensible(w: World) -> list[tuple]:
    """The moves worth a thought. Left out are those another is never worse than: a wall behind a free square, a
    building before one, a torch at home against a deck without monsters or where it lights nothing much."""
    grid, seat = w.grid[w.me], w.me
    glow = {n for q, p in enumerate(grid) if p and "glows" in w.pieces[p].card.keys for n in (q, *C.BESIDE[q])}
    front = {n: next((q for q in (n, n + 3, n + 6) if not grid[q]), None) for n in range(3)}
    back = {n: next((q for q in (n + 6, n + 3, n) if not grid[q]), None) for n in range(3)}
    out = []
    for act in C.legal(w):
        if act[0] == "craft" and act[2] and act[2][0] == "s":
            q = int(act[2][2:])
            if act[1] == "wall" and front[q % 3] != q or act[1] == "torch" and (
                    not w.prowls[1 - seat] or sum(not grid[n] and n not in glow for n in (q, *C.BESIDE[q])) < 2):
                continue
        elif act[0] == "play" and act[2] and act[2][:2] == "sq":
            spec, q = w.card(act[1]), int(act[2][2:])
            if (front if spec.kind == BLOCK else back)[q % 3] != q and "glows" not in spec.keys:
                continue
        out.append(act)
    return out


@dataclass(frozen=True)
class Level:
    beam: int
    lines: int   # how many finished lines are weighed against an answer
    worlds: int  # deals of the hidden cards the answer is looked at in
    ahead: int = 1  # quick turns played out after the line: the other side's answer, one's own next turn...
    finals: int = 0  # how many of the best lines are played on
    plays: int = 0   # plays in all
    far: int = 60    # turns each is played on
    trust: float = 4.0  # plays the look before counts for
    scale: float = 12.0


LEVELS = {"hard": Level(12, 12, 4), "regular": Level(3, 0, 0)}


SECONDS = {"hard": 3.0, "regular": 1.0}  # at the table, where a person waits


def plan(world: World, seat: int, level: Level, rng: random.Random, late: Callable[[], bool] = bool) -> list[tuple]:
    """The acts of the rest of ``seat``'s turn, "end" last."""
    return ranked(world, seat, level, rng, late)[0]


def ranked(world: World, seat: int, level: Level, rng: random.Random, late: Callable[[], bool] = bool) -> list[list[tuple]]:
    """The lines it weighed, best first. Once it is ``late`` it goes by what it has."""
    root = world.copy()
    C.deal_hidden(root, seat, rng)
    beam = [(value(root, seat), (), root)]
    done: list[tuple[float, tuple, World]] = []
    seen = {key(root)}
    for _ in range(24):
        grown = []
        for v0, line, w in beam:
            for act in sensible(w):
                if act[0] == "end":
                    done.append((v0, line + (act,), w))
                    continue
                c = w.copy()
                C.apply(c, act)
                if c.over is not None:
                    if c.over == seat:
                        return [list(line + (act,))]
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
        if late():
            done += [(v, line + (("end",),), w) for v, line, w in beam if ("end",) in C.legal(w)]
            if done:
                break
    done.sort(key=lambda t: -t[0])
    if not level.lines:
        return [list(line) for _, line, _ in done]
    seeds = [rng.getrandbits(32) for _ in range(level.worlds)]
    weighed = []
    for v0, line, w in apart(done, level.lines, 2):
        total = 0.0
        for s in seeds:
            c = w.copy()
            C.deal_hidden(c, seat, random.Random(s))
            C.apply(c, ("end",))
            if level.ahead > 1:
                total += 24.0 * play_on(c, seat, level.ahead)
                continue
            answer(c)
            total += value(c, seat)
        weighed.append((total / len(seeds) + 0.15 * v0, line))
        if late():
            break
    weighed.sort(key=lambda t: -t[0])
    if level.finals:
        weighed = finals(world, seat, level, rng, weighed, {line: w for _, line, w in done})
    return [list(line) for _, line in weighed]


def finals(world, seat, level, rng, weighed, ends):
    top = [(line, 1.0 / (1.0 + math.exp(-max(-600.0, min(600.0, v)) / level.scale))) for v, line in weighed[:level.finals]]
    won = {line: 0.0 for line, _ in top}; prior = dict(top); n = {line: 0 for line, _ in top}
    alive = [line for line, _ in top]; rounds = max(1, (len(alive) - 1).bit_length())
    if len(alive) < 2:
        return weighed
    def fair(line): return (won[line] + level.trust * prior[line]) / (n[line] + level.trust)
    for _ in range(rounds):
        for _ in range(max(1, level.plays // rounds // len(alive))):
            s = rng.getrandbits(32)
            for line in alive:
                c = ends[line].copy()
                C.deal_hidden(c, seat, random.Random(s))
                C.apply(c, ("end",))
                won[line] += play_on(c, seat, level.far, level.scale); n[line] += 1
        alive.sort(key=lambda l: -fair(l))
        alive = alive[:(len(alive) + 1) // 2]
    out = sorted(won, key=lambda l: (-n[l], -fair(l)))
    return [(fair(l), l) for l in out] + [(0, l) for _, l in weighed[level.finals:]]


def apart(done: list[tuple[float, tuple, World]], most: int, alike: int) -> list[tuple[float, tuple, World]]:
    """The first ``most`` lines, with no more than ``alike`` of them that differ only in the squares of a base."""
    met: dict[frozenset, int] = {}
    out = []
    for found in done:
        does = frozenset(Counter(tuple(p[:2] if isinstance(p, str) and p[:2] in ("sq", "fo") else p for p in act)
                                 for act in found[1]).items())
        met[does] = met.get(does, 0) + 1
        if met[does] <= alike:
            out.append(found)
            if len(out) == most:
                break
    return out


def answer(w: World) -> None:
    """A quick turn for whoever is to move: the best single act by ``value`` until none helps."""
    seat = w.me
    now = value(w, seat)
    for _ in range(20):
        if w.over is not None or w.me != seat:
            return
        best, act_, after = now, None, None
        for act in sensible(w):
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


def quick(w: World) -> None:
    """``answer`` in a quarter of the time: every act is looked at once, and those that helped are taken in that order
    while they still help. Twice, for what the first ones opened."""
    seat = w.me
    for _ in range(2):
        now, found = value(w, seat), []
        for act in sensible(w):
            if act[0] != "end":
                c = w.copy()
                C.apply(c, act)
                v = value(c, seat)
                if v > now or w.ask:
                    found.append((v, act))
        found.sort(key=lambda t: -t[0])
        for _, act in found:
            if act not in C.legal(w):
                continue
            c = w.copy()
            C.apply(c, act)
            while c.ask and c.over is None:
                answer_ask(c)
            v = value(c, seat)
            if v > now:
                _become(w, c)
                now = v
                if w.over is not None or w.me != seat:
                    return
        if not found:
            break
    while w.ask:
        answer_ask(w)
    if w.over is None and w.me == seat:
        C.apply(w, ("end",))


def answer_ask(w: World) -> None:
    """The best of the options a card puts."""
    seat, best = w.ask.seat, None
    for act in C.legal(w):
        c = w.copy()
        C.apply(c, act)
        v = value(c, seat)
        if best is None or v > best[0]:
            best = (v, c)
    _become(w, best[1])


def play_on(w: World, seat: int, turns: int = 60, scale: float = 12.0) -> float:
    """Both sides play ``w`` to its end by ``quick``: 1 if ``seat`` won, 0 if not, and between them if it is not over."""
    for _ in range(turns):
        if w.over is not None:
            return 0.5 if w.over == 2 else float(w.over == seat)
        quick(w)
    return 1.0 / (1.0 + math.exp(-value(w, seat) / scale)) if w.over is None else 0.5 if w.over == 2 else float(w.over == seat)


def _become(w: World, other: World) -> None:
    for name in World.__slots__:
        setattr(w, name, getattr(other, name))


class Bot:
    """A seat's opponent for the table and the ladder. It keeps the rest of its planned turn, and plans again when
    something was turned up or the position is not the one it planned for. ``clock`` is set at the table."""

    def __init__(self, seat: str, level: str, rng: random.Random):
        self.seat, self.level, self.seconds, self.rng = seat, LEVELS[level], SECONDS[level], rng
        self.clock: Optional[Callable[[], float]] = None
        self.queue: list[tuple[tuple, tuple]] = []  # (the position's key, the act planned there)

    def decide(self, game: Any, decision: Decision, port: Any) -> Action:
        world = game.world
        if not self.queue or self.queue[0][0] != key(world):
            late: Callable[[], bool] = bool
            if self.clock is not None:
                clock, until = self.clock, self.clock() + self.seconds
                late = lambda: clock() >= until  # noqa: E731
            self.queue = known_part(world, plan(world, SEATS.index(self.seat), self.level, self.rng, late))
        act = act_id(self.queue.pop(0)[1])
        return next(a for a in port.legal(game, decision) if a.id == act)

    def lines(self, world: World, seconds: float, clock: Callable[[], float]) -> list[list[tuple]]:
        """The best few ways to play the rest of the turn, best first: the last widening of the search that fits the time."""
        until, wide, took = clock() + seconds, 1, 0.0
        found: list[list[tuple]] = []
        while not found or clock() + 3 * took < until:
            began = clock()
            found = ranked(world, SEATS.index(self.seat), Level(self.level.beam * wide, self.level.lines * wide, self.level.worlds + wide, self.level.ahead), self.rng)
            took, wide = clock() - began, wide * 2
        return [line for _, line, _ in apart([(0.0, tuple(line), world) for line in found], 8, 1)]


def known_part(world: World, line: list[tuple]) -> list[tuple[tuple, tuple]]:
    """The planned acts up to and with the first that turns something up, each with the key it is meant for."""
    w, out = world.copy(), []
    for act in line:
        out.append((key(w), act))
        w.log = []
        C.apply(w, act)
        if act[0] == "end" or any(e["is"] in SHOWS for e in w.log):
            break
    return out
