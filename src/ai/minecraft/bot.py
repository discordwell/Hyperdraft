"""The Minecraft opponent: it plans its whole turn, looks at the other side's best answer, plays the best few lines on,
and takes the one that fares best.

``plan(world, seat, level, rng)`` works on worlds dealt from what the seat may know (``core.deal_hidden``):

0. Hard first looks for a line that wins this turn whatever is hidden (``win.py``), and plays it.
1. A beam search over its own turn. Lines that reach one position are one line. Regular stops here: it sees its own turn.
2. For the best lines, the other side answers with a quick greedy turn, in a few deals of what is hidden. A line after
   which the other side wins with what lies open (``win.py`` again) counts for less than any that lives.
3. The best of those are played on by a quick player for both sides, in the same deals, and the worse half drops out
   until one is left. At the table this goes on for as long as the clock allows.

``value`` is what a position is worth to a seat, in materials: one material is about 1. Its weights were fitted
(logistic regression) to who won in matches of the bot against itself; fit them again when the cards change much.
"""
from __future__ import annotations

import math
import random
from collections import Counter
from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision
from src.ai.minecraft.port import SEATS, act_id, turns_up
from src.ai.minecraft.win import far, seen, winning, wins_by
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BLOCK, FOLK, MONSTER, World

WIN = 1e6

# What a position is made of, each with its worth.
W = {
    "atk": 1.12, "hp": 0.91, "health": 0.72, "low": 71.66, "bed": 2.46, "bedhp": 1.66, "wall": 0.05, "torch": 0.18, "card": 0.7,
    "mat": 0.5, "foe_mat": 0.92, "threat": 0.03, "deadly_oil": 9.87, "rush": 0.49, "smith": 4, "deadly_threat": 2.73, "oil": 1.29,
    "inside": 0.37, "prowl": 0.1, "once": 0.43, "dark": 0.66, "darks": -0.04, "burn": 0.4, "frozen": 0.5, "guard": 0.6, "soon0": 1.16,
    "soon1": 0.72, "soon2": 0.13, "soon3": -0.05, "soon4": -0.2, "shut": 0.32, "foe_shut": 0.2, "far_threat": 0.09, "deadly_far": 3.02,
    "far_dark": 0.64, "far_darks": -0.11, "forest": 0.51, "hills": 0.41, "cave": 0.52,
}
SOON = ("soon0", "soon1", "soon2", "soon3", "soon4")
MAT = (0.49, 0.35, 0.53, 0.93, 1.17)  # a wood, a stone, an iron, a redstone, a diamond
KEY = {
    "flies": 0.41, "ranged": 0.67, "reach": 0.17, "climbs": 0.29, "digs": 0.45, "quick": 0.08, "oil": 1.75, "deadly": 1.31,
    "sentinel": 0.68, "hides": 0.87, "stalks": 0.7, "strides": 0.19, "dreads": 0.53, "floats": 0.64, "scorns": 0.58,
    "aims": 0.38, "stops": 0.46, "runs": 0.85, "worker": 1.29,
}
SPECIAL = {
    "Alex's Scout": -0.53, "Allay Courier": 0.22, "Atraxa, Grand Unifier": -1.84, "Beacon": 4.46, "Blaze": 5.38, "Carnophage": -2.21,
    "Cave Dweller": 0.15, "Chest": 5, "Compleated Steve": 6.06, "Compleated Villager": 0.94, "Crafting Table": 1.5,
    "Creeper": -6, "Diamond Armor": 16.16, "Diamond Sword": 16.81, "Elder Guardian": 1.15, "Enchanting Table": 5.49,
    "Ender Dragon": 0.2, "Enderman": 1.03, "Farm Plot": 3.14, "Furnace": 2.02, "Glissa, the Traitor": -0.6, "Herobrine": -1.02,
    "Hidden Creeper": -6.5, "Hollowed Villager": 1.76, "Iron Golem": -0.72, "Iron Pickaxe": 2.72, "Iron Sword": 1.8,
    "Lost Soul": -0.16, "Monster Spawner": 4.5, "Mycosynth Garden": 8.24, "Panda Forager": -0.8, "Phantom": -0.97, "Phyrexian Arena": 9,
    "Phyrexian Crusader": 0.88, "Phyrexian Walker": -2.03, "Pillager Patrol": 2.13, "Ratman": 0.44, "Ravager": 3.99,
    "Sangromancer": -0.37, "Shadow Crawler": 0.86, "Sheoldred, the Whispering One": 4.03, "Shulker Sentry": -0.92, "Skeleton Archer": -0.84,
    "Sleep-Stealer": 2.7, "Snow Golem": 0.46, "Spider": 0.22, "Steve's Helper": -0.93, "The Man from the Fog": 0.44,
    "The Old Watcher": -1.88, "Village Guard": -2.44, "Village Watchtower": 5.81, "Villager Mason": 0.23, "Vorinclex, Voice of Hunger": 2.06,
    "Warden": 1.78, "Whispering Wraith": -0.85, "Wither": 0.4, "Wither Skeleton": -2.51, "Wolf Pack": -1.27, "Zombie": -0.44,
    "Zombie Child": -0.94,
}

#: What a card is worth in hand for the turn it is needed, beside its price. One that destroys whatever it is aimed at is worth the best
#: thing they bring in a match, and not the first: Hard spent a Putrefy on a Bed for 2 of its 6 in the first turn (2026-12-24).
HELD = {"Lost Soul": 0.7, "Putrefy": 3.0, "Drag to the Dark": 3.0}


@lru_cache(None)
def _worth(spec: C.Card) -> float:
    """A piece's worth beside its attack and health."""
    if spec.mob:
        return sum(KEY.get(k, 0.0) for k in spec.keys) + SPECIAL.get(spec.name, 0.0)
    return SPECIAL.get(spec.name, 1.0 + sum(spec.cost))


@lru_cache(None)
def trips(lack: tuple, depth: tuple) -> int:
    """How many times you must go and mine, at the least, for what is lacking; 4 is four or more."""
    if not any(lack):
        return 0
    found = [(lack, depth)]
    for n in range(1, 4):
        grown = []
        for want, deep in found:
            for lane in range(3):
                left = tuple(max(0, a - b) for a, b in zip(want, C.GROUND[lane, deep[lane]]))
                if not any(left):
                    return n
                if left != want or deep[lane] < C.DEEPEST:
                    grown.append((left, tuple(min(C.DEEPEST, d + (k == lane)) for k, d in enumerate(deep))))
        found = grown
    return 4


@lru_cache(200_000)
def _soon(spec: C.Card, have: tuple, depth: tuple) -> float:
    """What a card in hand is worth: its price, and less with every trip until it can be paid."""
    price = sum(MAT[i] * n for i, n in enumerate(spec.cost))
    return W[SOON[trips(tuple(max(0, n - h) for n, h in zip(spec.cost, have)), depth)]] * price + HELD.get(spec.name, 0.0)


def retune() -> None:
    """The weights were changed."""
    _worth.cache_clear()
    _soon.cache_clear()


def _plate(w: World, seat: int) -> int:
    armor = w.seats[seat].gear[1]
    return w.card(armor).hp if armor else 0


def value(w: World, me: int) -> float:
    if w.over is not None:
        return 0.0 if w.over == 2 else WIN if w.over == me else -WIN
    side = [0.0, 0.0]
    reach = [[0.0] * 3, [0.0] * 3]   # attack each side can send down each lane
    guard = [[0.0] * 3, [0.0] * 3]   # health standing awake in each lane
    prowl = [0.0, 0.0]               # attack inside the other base
    drip = [0.0, 0.0]                # as much of it as leaves oil
    smear = [[0.0] * 3, [0.0] * 3]   # and of what can go down each lane
    plate = [_plate(w, 0), _plate(w, 1)]
    dark = C.night(w)
    w_atk, w_hp, pieces = W["atk"], W["hp"], w.pieces
    leaders = [p for p in pieces.values() if p.card.lead]
    for m in pieces.values():
        spec, s = m.card, m.owner
        kind = spec.kind
        if kind == FOLK or kind == MONSTER:
            atk = m.atk + m.pump
            if spec.own:
                atk += spec.own(w, m)
            for p in leaders:
                if p.owner == s and p is not m:
                    atk += p.card.lead(w, p, m)
            if atk < 0:
                atk = 0
            keys = spec.keys
            v = w_atk * atk + w_hp * m.hp + _worth(spec)
            if m.frozen:
                v -= W["frozen"] * atk
            if dark and "burns" in keys and m.lane != C.CAVE and not (m.lane is not None and w.fog > w.turn + 2):
                v *= 1.0 - W["burn"]
            if m.lane is None:
                past = atk - plate[1 - s]
                if "bursts" in keys:  # one blow, less than that blow is worth when it falls: it gains nothing by waiting
                    v = W["once"] * max(0, past)
                else:
                    v += W["inside"] + W["prowl"] * atk  # it strikes every turn, and no wall is in its way
                if past > 0:
                    prowl[s] += past
                    if "oil" in keys:
                        drip[s] += past
            else:
                reach[s][m.lane] += atk
                if "oil" in keys:
                    smear[s][m.lane] += atk
                if not m.tired:
                    if "sentinel" in keys:
                        for n in range(3):
                            guard[s][n] += m.hp * W["guard"]
                    else:
                        guard[s][m.lane] += m.hp
            side[s] += v
        elif kind == BLOCK:
            side[s] += W["torch"] if spec.name == "Torch" else W["wall"] * m.hp + (0.0 if spec.token else _worth(spec))
        elif "bed" in spec.keys:
            side[s] += W["bed"] + W["bedhp"] * m.hp
        else:
            v = _worth(spec) * (0.5 + 0.5 * m.hp / m.top)
            if spec.turn_ends:
                v *= _well_placed(w, m)
            elif "masonry" in spec.keys and (g := w.seats[s].gear[0]) and w.card(g).token:
                v += W["smith"]  # with an Iron Sword in hand
            side[s] += v
    for s in (0, 1):
        x = w.seats[s]
        mats, grid, foe = x.mats, w.grid[s], 1 - s
        when = w.turn if w.me == s else w.turn + 1  # its next turn to play in
        fog = when < w.fog
        late = C.night_at(w, when)
        v = W["card"] * len(x.hand) + W["forest"] * (x.depth[0] - 1) + W["hills"] * (x.depth[1] - 1) + W["cave"] * (x.depth[2] - 1)
        # where its monsters may come, and its folk
        shade = fog or late or not w.torch[C.CAVE]
        if not shade or late and not fog and (w.torch[0] and w.torch[1] and w.torch[2]):
            shade = late and _gaps(w, foe) > 0
        if s == me:
            for i in range(5):
                n = mats[i]
                if w.uses[s][i]:
                    v += W["mat"] * MAT[i] * (n if n < 5 else 5)
            depth, have = tuple(x.depth), tuple(mats)
            light = not fog and (not late or w.torch[0] or w.torch[1] or w.torch[2] or mats[0] > 0)
            for c in x.hand:
                spec = w.card(c)
                worth = _soon(spec, have, depth)
                kind = spec.kind
                if (kind == MONSTER and not shade or kind == FOLK and not light) and "both" not in spec.keys:
                    worth *= 1.0 - W["shut"]
                elif kind == MONSTER and w.rush == w.turn and C.affords(x, spec.cost):
                    worth += W["rush"] * spec.atk  # it will strike at once
                v += worth
        else:
            for i in range(5):  # of the other hand only the size is looked at
                n = mats[i]
                if w.uses[s][i]:
                    v += W["foe_mat"] * MAT[i] * (n if n < 5 else 5)
            if w.prowls[s] and not shade:
                v -= W["foe_shut"] * len(x.hand)
        for g in x.gear:
            if g:
                v += SPECIAL.get(w.names[g], 4.0)
        rest = False
        for at in grid:
            if at and "bed" in pieces[at].card.keys:
                rest = True
                break
        v += W["health"] * x.hp - (0.0 if rest else W["low"] / (x.hp + 1.0))
        if x.oil:
            v -= W["oil"] * x.oil * (1.0 + x.oil / C.OIL)
        # what the other side can send at this base: past the guards and the column, onto the player
        coming, oily = prowl[foe], drip[foe]
        weapon = w.seats[foe].gear[0]
        fist = max(0, (w.card(weapon).atk if weapon else 1) - plate[s])
        blow = 0.0  # the most their own strike would add, in the lane where it gets furthest
        for n in range(3):
            left = reach[foe][n] - guard[s][n]
            if left + fist > 0:
                if x.out != n:
                    for q in (n, n + 3, n + 6):
                        at = grid[q]
                        if at and pieces[at].owner == s:
                            left -= pieces[at].hp
                if left + fist > blow:
                    blow = min(fist, left + fist)
                if left > 0:
                    coming += left
                    if smear[foe][n]:
                        oily += min(left, smear[foe][n])
        near = w.me == s  # the other side strikes next
        v -= W["threat" if near else "far_threat"] * (coming if coming < C.HEALTH else C.HEALTH) * (1.0 if rest else 1.4)
        if coming + blow >= x.hp:
            v -= W["deadly_threat" if near else "deadly_far"] * (0.4 if rest else 1.0)
        if oily and x.oil + oily >= C.OIL:
            v -= W["deadly_oil" if near else "deadly_far"]
        if w.prowls[foe] and C.night_at(w, w.turn + near):  # a dark empty square lets a monster in on their next turn
            open_ = _gaps(w, s)
            v -= W["dark" if near else "far_dark"] * (open_ > 0) + W["darks" if near else "far_darks"] * open_
        side[s] += v
    return side[me] - side[1 - me]


def _well_placed(w: World, m: C.Piece) -> float:
    """What is left of a building's worth in the column it stands in: a spawner wants a dark lane, a tower one that is walked."""
    lane = m.sq % 3
    if m.card.name == "Monster Spawner":
        return 0.1 if w.torch[lane] else 1.0 if lane == C.CAVE else 0.5
    near = sum(1 for e in w.pieces.values() if e.owner != m.owner and e.card.mob and (e.sq % 3 if e.lane is None else e.lane) == lane)
    return 0.6 + 0.3 * min(near, 3)


def _gaps(w: World, base: int) -> int:
    """Empty squares of a base that no torch of it lights."""
    grid = w.grid[base]
    glow: set = set()
    for q, p in enumerate(grid):
        if p and "glows" in w.pieces[p].card.keys:
            glow.update(C.BESIDE[q])
    return sum(1 for q in range(9) if not grid[q] and q not in glow)


def key(w: World) -> tuple:
    s = w.seats[w.me]
    return (tuple((m.id, m.card.name, m.lane, m.sq, m.hp, m.atk, m.tired, m.moved, m.fresh, m.pump) for m in sorted(w.pieces.values(), key=lambda m: m.id)),
            tuple(s.mats), tuple(sorted(s.hand)), s.acted, tuple(s.mined), tuple(s.depth), tuple(s.gear), tuple(w.torch),
            w.seats[1 - w.me].hp, w.seats[1 - w.me].oil, s.hp, w.ask, w.fog, w.shift, w.rush, s.out)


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
    finals: int = 0  # how many of the best lines are then played on
    plays: int = 0   # plays in all, over the finals
    wins: int = 0    # moves tried in the search for a win this turn
    dies: int = 0    # and for theirs, after each line that is weighed: with what lies open,
    held: int = 0    # and with a hand they may hold
    far: int = 8     # quick turns a line is played on, both sides' counted


LEVELS = {"hard": Level(12, 12, 4, 6, 180, 6000, 300, 1000), "regular": Level(3, 0, 0)}


SECONDS = {"hard": 3.0, "regular": 1.0}  # at the table, where a person waits
SCALE = 12.0  # a position worth this much more than the other side's is won about three times in four
WIDER = (1, 4)  # while every line loses the match to the answer, it looks again, so many times as wide
SAFE = 3.0    # and then a line counts for so much more with every health the other side still lacks to win at once
SURE = 6000   # so many moves it tries for their win where they seem to lack nothing to it: in 116 of 147 such turns there was one, and a short look missed 14
NEAR = 7.0    # with a card out of their hand they win from so far: 94 of 111 times
RISKS = 3     # in so many times as many deals it looks for that, for the lines that are played on
TRUST = 4.0   # plays that the look at an answer counts for
LOOKS = 60_000  # positions one beam may come to: it keeps every one of them until it is done
WIDEST = 64   # so many times as wide, in lines and in deals, the help for a visiting AI may grow


def plan(world: World, seat: int, level: Level, rng: random.Random, spent: Callable[[], float] = float) -> list[tuple]:
    """The acts of the rest of ``seat``'s turn, "end" last."""
    return ranked(world, seat, level, rng, spent)[0]


def ranked(world: World, seat: int, level: Level, rng: random.Random, spent: Callable[[], float] = float) -> list[list[tuple]]:
    """The lines it weighed, best first. ``spent`` is the share of its time that is gone; at 1 it goes by what it has."""
    if level.wins and (line := winning(seen(world, seat), level.wins)):
        return [list(line)]
    root = world.copy()
    C.deal_hidden(root, seat, rng)
    seeds = [rng.getrandbits(32) for _ in range(level.worlds)]
    weighed: list[tuple[float, tuple, World]] = []
    fallen: list[tuple[float, tuple, World]] = []  # lines after which the other side wins with what lies open
    kills: list[tuple] = []                        # and how
    met: set[tuple] = set()
    lives = False
    for wide in WIDER:
        done = _lines(root, seat, level.beam * wide, spent)
        if done[0][2].over == seat or not level.lines:
            return [list(line) for _, line, _ in done]
        if met and spent() >= 1.0:
            break
        if wide > 1:  # nothing lives yet: first what leaves the other side farthest from its win
            done = sorted([(v0 + SAFE * _left_to_them(w, seat), line, w) for v0, line, w in done], key=lambda t: -t[0])
        for v0, line, w in apart([d for d in done if d[1] not in met], level.lines * 4 * wide, 2):
            if len(weighed) >= level.lines and lives or met and spent() >= 1.0:
                break
            met.add(line)
            if falls(w, seat, level.dies, kills):
                fallen.append((v0, line, w))
                continue
            total, lost = _answered(w, seat, seeds, level.held)
            lives = lives or lost * 4 <= len(seeds)
            weighed.append((total + 0.15 * v0, line, w))
        if lives or spent() >= 1.0:
            break
    for v0, line, w in fallen[:level.lines] if not weighed else ():  # if they see it, they win
        weighed.append((_answered(w, seat, seeds, level.held)[0] + 0.15 * v0, line, w))
        if spent() >= 1.0:
            break
    weighed.sort(key=lambda t: -t[0])
    if level.finals > 1 and len(weighed) > 1:
        weighed = played_on(weighed[:level.finals], seat, level, rng, seeds, spent) + weighed[level.finals:]
    return [list(line) for _, line, _ in weighed]


def _answered(w: World, seat: int, seeds: list[int], held: int) -> tuple[float, int]:
    """What the end of a turn is worth once the other side has answered, over the deals; and in how many it lost the match."""
    total, chance, lost = 0.0, 0.0, 0
    for s in seeds:
        c = _next_turn(w, seat, s)
        if _they_win(c, held):
            lost += 1
            continue
        answer(c)
        if c.over == 1 - seat:
            lost += 1
            continue
        v = value(c, seat)
        total += v
        chance += _chance(v)
    if not lost or not chance:
        return (total - WIN * lost) / len(seeds), lost
    chance /= len(seeds)  # a match lost in one deal of four is not lost
    return SCALE * math.log(chance / (1.0 - chance)), lost


def _they_win(w: World, nodes: int) -> bool:
    """Whether whoever begins their turn here wins in it with the hand they were dealt. ``answer`` and ``quick`` do not look for one: of 111
    they came upon 14, and Hard believed that nobody would find the others (it walked out to die, critic 14i, 2026-12-25)."""
    if w.over is not None or not nodes:
        return False
    sight = seen(w, w.me)
    lack = far(sight, w.me)
    return lack < NEAR and winning(sight, max(nodes, SURE) if lack <= 0 else nodes) is not None


def _left_to_them(w: World, seat: int) -> float:
    """How far the other side is from winning in its next turn with what lies open, once ``seat`` ends its turn here."""
    c = w.copy()
    C.apply(c, ("end",))
    return far(seen(c, seat), 1 - seat) if c.over is None else 0.0


def falls(w: World, seat: int, nodes: int, kills: list[tuple]) -> bool:
    """Whether the other side wins in its next turn with what lies open, once ``seat`` ends its turn here. ``kills``: how it
    did after other lines, which is tried first."""
    c = w.copy()
    C.apply(c, ("end",))
    if c.over is not None:
        return c.over == 1 - seat
    sight = seen(c, seat)
    if any([wins_by(sight, line) for line in kills]):
        return True
    line = winning(sight, max(nodes, SURE) if far(sight, 1 - seat) <= 0 else nodes) if nodes else None
    if line is not None:
        kills.append(line)
    return line is not None


def _ended(w: World, seat: int, v0: float, line: tuple) -> tuple[float, tuple, World]:
    """The turn as it ends here. Whoever has but one blow and stands before the player gives it first: it is worth no more
    for waiting, and may be struck down with it."""
    for m in list(w.pieces.values()):
        if m.owner == seat and m.lane is None and "bursts" in m.card.keys and "you" in C.targets_of(w, m) and C.power(w, m) > _plate(w, 1 - seat):
            c = w.copy()
            C.apply(c, act := ("strike", m.id, "you"))
            if c.over is None and ("end",) in C.legal(c):
                w, line, v0 = c, line + (act,), value(c, seat)
    return v0, line + (("end",),), w


def _lines(root: World, seat: int, width: int, spent: Callable[[], float]) -> list[tuple[float, tuple, World]]:
    """The finished turns a beam of this width comes to, the best by ``value`` first; or only one that wins. When the time
    or the room is gone it goes on as narrow as Regular, so that a turn is always played to its end."""
    beam: list[tuple[float, tuple, World]] = [(value(root, seat), (), root)]
    done: list[tuple[float, tuple, World]] = []
    seen, ends, looked = {key(root)}, set(), 0
    narrow = LEVELS["regular"].beam
    for _ in range(24):
        grown: list[tuple[float, tuple, World]] = []
        for n, (v0, line, w) in enumerate(beam):
            if width > narrow and done and (looked >= LOOKS or spent() >= 1.0):
                width = narrow
                grown += beam[n:]  # nothing was tried after these yet
                break
            for act in sensible(w):
                if act[0] == "end":
                    turn = _ended(w, seat, v0, line)
                    if (k := key(turn[2])) not in ends:
                        ends.add(k)
                        done.append(turn)
                    continue
                looked += 1
                c = w.copy()
                C.apply(c, act)
                if c.over is not None:
                    if c.over == seat:
                        return [(WIN, line + (act,), c)]
                    continue
                k = key(c)
                if k in seen:
                    continue
                seen.add(k)
                grown.append((value(c, seat), line + (act,), c))
        if not grown:
            break
        grown.sort(key=lambda t: -t[0])
        beam = grown[:width]
    done.sort(key=lambda t: -t[0])
    return done


def _next_turn(w: World, seat: int, seed: int) -> World:
    """After ``seat``'s turn, with everything it cannot see dealt again."""
    c = w.copy()
    C.deal_hidden(c, seat, random.Random(seed))
    C.apply(c, ("end",))
    return c


def played_on(lines: list[tuple[float, tuple, World]], seat: int, level: Level, rng: random.Random, seeds: list[int],
              spent: Callable[[], float]) -> list[tuple[float, tuple, World]]:
    """The lines, each played on by the quick player of both sides in the same deals. Each round the worse half drops out.
    What the quick player does not see, that the other side holds the card to win with at once, is counted before."""
    lives = _lives([w for _, _, w in lines], seat, level, seeds, spent)
    began, won, tries = spent(), [TRUST * _chance(v) for v, _, _ in lines], TRUST
    alive = list(range(len(lines)))
    out: list[tuple[float, tuple, World]] = []
    rounds = (len(lines) - 1).bit_length()
    for r in range(1, rounds + 1):
        until = began + (1.0 - began) * r / rounds
        for _ in range(max(1, level.plays // rounds // len(alive))):
            s = rng.getrandbits(32)
            for i in alive:
                won[i] += play_on(_next_turn(lines[i][2], seat, s), seat, level.far)
            tries += 1
            if spent() >= until:
                break
        alive.sort(key=lambda i: -won[i] * lives[i])
        half = (len(alive) + 1) // 2 if r < rounds else 0
        out = [(won[i] * lives[i] / tries, *lines[i][1:]) for i in alive[half:]] + out
        alive = alive[:half]
    return out


def _lives(ends: list[World], seat: int, level: Level, seeds: list[int], spent: Callable[[], float]) -> list[float]:
    """In what part of the deals ``seat`` is still there after the other side's next turn, for each of these ends of its own."""
    until, fell, deals = (1.0 + spent()) / 2, [0] * len(ends), 0
    for deal in [s + n for n in range(RISKS) for s in seeds]:
        if spent() >= until:
            break
        deals += 1
        for i, w in enumerate(ends):
            fell[i] += _they_win(_next_turn(w, seat, deal), level.held)
    return [1.0 - n / max(1, deals) for n in fell]


def _chance(v: float) -> float:
    return 1.0 / (1.0 + math.exp(-max(-50.0, min(50.0, v / SCALE))))


def apart(done: list[tuple[float, tuple, World]], most: int, alike: int) -> list[tuple[float, tuple, World]]:
    """The first ``most`` lines, with no more than ``alike`` of them that differ only in the squares of a base."""
    met: dict[frozenset, int] = {}
    out: list[tuple[float, tuple, World]] = []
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


def play_on(w: World, seat: int, turns: int = 60) -> float:
    """Both sides play ``w`` on by ``quick``: 1 if ``seat`` won, 0 if not, and its chance as it stands if it is not over."""
    for _ in range(turns):
        if w.over is not None:
            break
        quick(w)
    return _chance(value(w, seat)) if w.over is None else 0.5 if w.over == 2 else float(w.over == seat)


def answered(w: World, seat: int, turns: int = 5) -> float:
    """``play_on``, but the other side's next turn is the better ``answer``: it puts up the Wall that ``quick`` forgets."""
    while w.over is None and w.me == seat:
        quick(w)
    if w.over is None:
        answer(w)
    return play_on(w, seat, turns)


def _become(w: World, other: World) -> None:
    for name in C.WORLD:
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
            spent: Callable[[], float] = float
            if self.clock is not None:
                clock, began = self.clock, self.clock()
                spent = lambda: (clock() - began) / self.seconds  # noqa: E731
            self.queue = known_part(world, plan(world, SEATS.index(self.seat), self.level, self.rng, spent))
        act = act_id(self.queue.pop(0)[1])
        return next(a for a in port.legal(game, decision) if a.id == act)

    def lines(self, world: World, seconds: float, clock: Callable[[], float]) -> list[list[tuple]]:
        """The best few ways to play the rest of the turn, best first: the last widening of the search that fits the time."""
        until, wide, took = clock() + seconds, 1, 0.0
        spent = lambda: float(clock() >= until)  # noqa: E731
        found: list[list[tuple]] = []
        while not found or wide <= WIDEST and clock() + 3 * took < until:
            began = clock()
            level = Level(self.level.beam * wide, self.level.lines * wide, self.level.worlds + wide, wins=self.level.wins, dies=self.level.dies)
            wider = ranked(world, SEATS.index(self.seat), level, self.rng, spent)
            if not found or spent() < 1.0:
                found = wider
            took, wide = clock() - began, wide * 2
        return [line for _, line, _ in apart([(0.0, tuple(line), world) for line in found], 8, 1)]


def known_part(world: World, line: list[tuple]) -> list[tuple[tuple, tuple]]:
    """The planned acts up to and with the first that turns something up, each with the key it is meant for."""
    w, seat, out = world.copy(), C.to_move(world), []
    for act in line:
        out.append((key(w), act))
        w.log = []
        C.apply(w, act)
        if act[0] == "end" or any(turns_up(w, seat, e) for e in w.log):
            break
    return out
