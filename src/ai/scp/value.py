"""How a match of SCP stands, as the guards' chance to win it: a logistic sum of what can be counted on the table.

``facts`` reads the true position, face-down cards included, so it is only asked about worlds a bot has dealt itself.
``WEIGHTS`` were fitted to the ends of matches played by the bots (``scripts/scp/fit.py``); one row for each side to move.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from src.engine.scp_core import CREW, GUARDS, MONSTER, OFFICE, TARGET, THIEVES, Site

NAMES = ("one", "g_score", "t_score", "g_near", "t_near", "g_money", "t_money", "g_hand", "g_monsters", "t_hand", "t_thin",
         "t_bare", "laid", "ready", "lies", "hot_lies", "doors", "shut", "office", "wall", "shot", "alarm", "crew", "gear",
         "posts", "watched")
FILE = Path(__file__).with_name("weights.json")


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


def _load() -> list[list[float]]:
    if FILE.is_file():
        rows = json.loads(FILE.read_text())
        return [[rows[side].get(name, 0.0) for name in NAMES] for side in ("guards", "thieves")]
    guess = dict(g_score=2.5, t_score=-2.5, laid=.3, ready=2.0, t_hand=-1.0, t_thin=.5, t_bare=1.0, g_money=.4, t_money=-.6)
    return [[guess.get(n, 0.0) for n in NAMES]] * 2


WEIGHTS = _load()


def guards_chance(s: Site) -> float:
    if s.over is not None:
        return 1.0 if s.over[0] == GUARDS else 0.0
    z = 0.0
    for w, f in zip(WEIGHTS[s.seat], facts(s)):
        z += w * f
    return 1 / (1 + math.exp(-z)) if z > -40 else 0.0
