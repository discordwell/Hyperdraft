"""How a match of SCP stands at the start of a turn, as the guards' chance to win it: a small net over what can be counted on the table.

``facts`` reads the true position, face-down cards included, so it is only asked about worlds a bot has dealt itself.
The net (``net.json``, 24 cells) was taught by the ends of matches the searching bot played against itself. A second one
(``guest.json``), which looks further from where the match is going to be, reads the lines of a visiting AI.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from src.engine.scp_core import ACTIONS, ALARM, CREW, GUARDS, MONSTER, OFFICE, SHOT, TARGET, THIEVES, WALL, Site

DOORS = (WALL, SHOT, ALARM)

NAMES = ("one", "g_score", "t_score", "g_near", "t_near", "g_money", "t_money", "g_hand", "g_monsters", "t_hand", "t_thin",
         "t_bare", "laid", "ready", "lies", "hot_lies", "doors", "shut", "office", "wall", "shot", "alarm", "crew", "gear",
         "posts", "watched")


def facts(s: Site) -> list[float]:
    cards, cells = s.cards, s.cells
    laid = ready = lies = hot = doors = shut = 0.0
    for p in range(1, len(cells)):
        cell = cells[p]
        guard = up = 0.0
        for d in cell.doors:
            n = .5 + .125 * cards[d].strength
            guard += n
            if d in s.shut:
                up += n
        c = cell.card
        if c >= 0:
            if cards[c].kind == MONSTER:
                w = cards[c].worth
                laid += w
                near = min(1.0, cell.heat / max(1, s.need(c, p)))
                ready += w * near * near
                doors += w * guard * .5
                shut += w * up * .5
            else:
                lies += 1
                hot += min(cell.heat, 5)
                doors += guard * .4
                shut += up * .4
        else:
            doors += guard * .3
            shut += up * .3
    office = sum(.5 + .125 * cards[d].strength for d in cells[OFFICE].doors)
    kinds = set()
    crew = 0
    for c in s.table[THIEVES]:
        if cards[c].kind == CREW:
            crew += 1
            kinds.update(cards[c].breaks)
    hand = len(s.hand[THIEVES])
    g_left, t_left = max(0, TARGET[GUARDS] - s.score[GUARDS]), max(0, TARGET[THIEVES] - s.score[THIEVES])
    return [1.0, s.score[GUARDS] / TARGET[GUARDS], s.score[THIEVES] / TARGET[THIEVES], 1 / (1 + g_left), 1 / (1 + t_left),
            min(s.money[GUARDS], 14) * .1, min(s.money[THIEVES], 14) * .1, len(s.hand[GUARDS]) * .1,
            sum(cards[c].kind == MONSTER for c in s.hand[GUARDS]) * .2, hand * .1, 1.0 if hand <= 2 else 0.0,
            1.0 if hand == 0 else 0.0, laid * .2, ready * .2, lies * .25, hot * .1, doors * .1, shut * .1, office * .2,
            1.0 if "wall" in kinds else 0.0, 1.0 if "shot" in kinds else 0.0, 1.0 if "alarm" in kinds else 0.0, crew * .2,
            (len(s.table[THIEVES]) - 1 - crew) * .25, (len(s.table[GUARDS]) - 1) * .25, float(s.watch[0]) - float(s.watch[1])]


MORE = ("their turn", "t_money 4", "t_money 10", "t_money 30", "g_money 4", "g_money 10", "g_money 30", "round", "next", "next wins",
        "bare", "bare lies", "best wall", "best shot", "best alarm", "crew in hand", "known lies", "known monsters",
        "vela", "vale", "rem", "salt", "graves", "redline", "kane", "ilya")
_BOSSES = MORE[-8:]


def _between(v: float, low: float, high: float) -> float:
    return 0.0 if v < low else 1.0 if v > high else (v - low) / (high - low)


def more(s: Site) -> list[float]:
    """What the plain facts leave out: money past what anybody can use, what the guards can lock up next turn, what stands open."""
    cards, seen = s.cards, s.seen
    acts = s.acts if s.seat == GUARDS else max(1, ACTIONS[GUARDS] + s.flags.get("fewer", 0))
    ready: list[tuple[int, int]] = [(0, 0)]  # (actions, points) of every set of monsters that can be locked up next turn
    bare = bare_lies = known_lies = known = 0
    for p in range(1, len(s.cells)):
        cell = s.cells[p]
        c = cell.card
        if c < 0:
            continue
        worth = cards[c].worth
        if cards[c].kind == MONSTER:
            cost = max(0, s.need(c, p) - cell.heat) + 1
            ready += [(a + cost, w + worth) for a, w in ready if a + cost <= acts]
            bare += 0 if cell.doors else worth
            known += worth if c in seen else 0
        else:
            bare_lies += not cell.doors
            known_lies += c in seen
    left = max(1, TARGET[GUARDS] - s.score[GUARDS])
    soon = max(w for _a, w in ready)
    best = dict.fromkeys(DOORS, 0)
    for c in s.table[THIEVES]:
        for kind in cards[c].breaks:
            best[kind] = max(best[kind], cards[c].power + 1)
    out = [float(s.seat)]
    for side in (THIEVES, GUARDS):
        n = s.money[side]
        out += [_between(n, 0, 4), _between(n, 4, 10), _between(n, 10, 30)]
    out += [s.turn / 60, min(1.0, soon / left), float(soon >= left), bare * .2, bare_lies * .25, *(best[k] * .2 for k in DOORS),
            sum(cards[c].kind == CREW for c in s.hand[THIEVES]) * .2, known_lies * .25, known * .2]
    bosses = {cards[s.table[GUARDS][0]].key, cards[s.table[THIEVES][0]].key}
    return out + [float(b in bosses) for b in _BOSSES]


def taught(file: str) -> tuple[float, list[float], list[tuple[list[float], float, float]]]:
    """A net from its file: its base, what each number says by itself, and the cells."""
    net = json.loads(Path(__file__).with_name(file).read_text())
    return net["base"], net.get("straight") or [], list(zip(net["in"], net["bias"], net["out"]))


NET = taught("net.json")


def _dot(row: list[float], f: list[float], z: float) -> float:
    for w, x in zip(row, f):
        z += w * x
    return z


def guards_chance(s: Site, net: tuple[float, list[float], list[tuple[list[float], float, float]]] = NET) -> float:
    if s.over is not None:
        return 1.0 if s.over[0] == GUARDS else 0.0
    f = facts(s) + more(s)
    base, straight, cells = net
    z = _dot(straight, f, base)
    for row, bias, weight in cells:
        u = _dot(row, f, bias)
        if u > 0:
            z += weight * u
    return 1 / (1 + math.exp(-z)) if z > -40 else 0.0
