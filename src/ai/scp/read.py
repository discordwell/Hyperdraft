"""Reading a laid card: how likely it is a monster, by everything the thieves can see.

``quick.belief`` is a rule of thumb the quick player can afford at every step. This is a small net (``read.json``) taught by
what really lay in the cells of matches Hard played against itself. On matches it had not seen it names the card right
three times in four, the rule of thumb two times in three. It is asked once a move, about the cells as they stand.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from src.ai.scp.quick import THIEF, belief, pool
from src.ai.scp.value import DOORS
from src.engine.scp_core import ALARM, CREW, GUARDS, MONSTER, OFFICE, TARGET, THIEVES, Site

POSTS = ("annex", "budget", "archivist", "ward", "theatre", "intake")
HEADS = ("vela", "vale", "rem", "salt")
_NET = json.loads(Path(__file__).with_name("read.json").read_text())
_CELLS: list[tuple[list[float], float, float]] = list(zip(_NET["in"], _NET["bias"], _NET["out"]))
_BASE: float = _NET["base"]


def _site(s: Site) -> tuple[list[float], list[float]]:
    """What is the same for every cell: the first part stands before the shares of the monsters left, the second after."""
    cards = s.cards
    kinds: set[str] = set()
    crew = 0
    for c in s.table[THIEVES]:
        if cards[c].kind == CREW:
            crew += 1
            kinds.update(cards[c].breaks)
    posts = {cards[c].key for c in s.table[GUARDS]}
    first = [len(s.hand[GUARDS]), s.money[GUARDS], s.score[GUARDS], s.score[THIEVES], len(s.hand[THIEVES]), s.money[THIEVES], s.turn / 10,
             *(float(d in kinds) for d in DOORS), crew]
    return [float(x) for x in first], [float(len(s.won[GUARDS])), float(len(s.won[THIEVES])), float(len(s.gone[GUARDS])),
                                       float(len(s.table[GUARDS]) - 1), *(float(k in posts) for k in POSTS), *(float(k in posts) for k in HEADS)]


def facts(s: Site, place: int, pooled: tuple[float, float, list[int]], first: list[float], last: list[float]) -> list[float]:
    """What the thieves can see of one laid card and of the site around it."""
    share, worth, need = pooled
    cards, cell = s.cards, s.cells[place]
    turn = s.turn if s.seat == THIEVES else s.turn + 1  # the thieves look when the guards are done
    old = cell.laid < turn - 1
    still = sum(n > cell.heat for n in need) / len(need) if need else 0.0
    soon = sum(n <= cell.heat + 3 for n in need) / len(need) if need else 0.0
    guess = share if not old else share * still / (share * still + 1 - share) if still > 0 else 0.0
    guess = min(.97, max(.02, guess))
    alarms = stops = strong = 0
    for d in cell.doors:
        if d in s.shut:
            strong += s.strength(d, place)
            if cards[d].door == ALARM:
                alarms += 1
            else:
                stops += 1
    left = TARGET[THIEVES] - s.score[THIEVES]
    laid = hotter = heat = beside = most = doors = bare = 0
    for p in range(1, len(s.cells)):
        other = s.cells[p]
        if p == place:
            continue
        doors += len(other.doors)
        if other.card < 0:
            continue
        laid += 1
        hotter += other.heat > cell.heat
        heat += other.heat
        beside += other.laid == cell.laid
        most = max(most, other.heat)
        bare += not other.doors
    run = s.run
    here = [cell.heat, (turn - cell.laid) // 2 - 1, len(cell.doors), alarms, stops, cell.moved == turn - 1]
    around = [laid, hotter, heat, beside, cell.heat - most, doors, bare]
    mine = [strong, len(cell.doors) - alarms - stops, len(s.cells[OFFICE].doors)]
    end = [place, TARGET[GUARDS] - s.score[GUARDS], left, run is not None, run.met if run is not None else 0]
    return [math.log(guess / (1 - guess)), *map(float, here), 1.0 if left <= 2 else .5 if left <= 4 else 0.0, *map(float, around), *first,
            *map(float, mine), still, soon, share, worth, float(old), *last, *map(float, end)]


def reading(s: Site) -> dict[int, float]:
    """Cell -> the chance that a monster lies in it, for every laid card."""
    pooled = pool(s)
    first, last = _site(s)
    out = {}
    for p in s.laid():
        chance = belief(s, p, THIEF, pooled)
        if 0 < chance < 1:  # else the thieves know, or can work it out
            f = facts(s, p, pooled, first, last)
            z = _BASE
            for row, bias, weight in _CELLS:
                u = bias
                for w, x in zip(row, f):
                    u += w * x
                if u > 0:
                    z += weight * u
            chance = 1 / (1 + math.exp(-z)) if z > -30 else 0.0
        out[p] = chance
    return out
