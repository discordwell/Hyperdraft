"""What a position is worth: a sum of plain facts of both sides, each with a weight (``weights.json``).

``features(g, me)`` lists the facts as (number, amount) pairs, seen from ``me``: a fact of the other side counts
against. ``Value`` multiplies them with the weights. The unit is a Prize card. The same list is what the weights are
fitted on (``scripts/pokemon_fit.py``), so there is one place that says what the bot looks at.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Optional

from src.cards.pokemon.printed.cards import CARDS
from src.engine.pokemon_core import ENERGY, ITEM, POKEMON, PRIZES, SUPPORTER, TOOL, Attack, Card, Game, Mon

WEIGHTS = Path(__file__).with_name("weights.json")


# ---------------------------------------------------------------- the cards, worked out once
def _line(card: Card) -> list[Card]:
    """The card and everything it can still become."""
    found = [card]
    for other in CARDS.values():
        if other.evolves_from in {c.name for c in found} and other not in found:
            found.append(other)
    return found


class Lore:
    """What a Pokémon may do with Energy, by card number: its costs and those of what it becomes."""

    def __init__(self) -> None:
        size = max(c.n for c in CARDS.values()) + 1
        self.costs: list[list[str]] = [[] for _ in range(size)]
        self.main: list[str] = [""] * size  # the cost it is built up to
        for card in CARDS.values():
            if card.kind != POKEMON:
                continue
            costs = {a.cost for c in _line(card) for a in c.attacks}
            self.costs[card.n] = sorted(costs)
            last = _line(card)[-1]
            strong = max(last.attacks, key=lambda a: (a.damage * (2 if a.sign == "×" else 1), a.most is not None),
                         default=None)
            self.main[card.n] = strong.cost if strong else ""


LORE = Lore()
MAIN = {"Iron Hands ex": "LCCC", "Munkidori": "D", "Fezandipiti ex": "CCC", "Mew ex": "CCC", "Pidgey": "CC",
        "Pidgeotto": "CC", "Pidgeot ex": "CC", "Duskull": "", "Dusclops": "", "Dusknoir": "", "Baxcalibur": "",
        "Frigibax": "", "Arctibax": "", "Grookey": "", "Thwackey": "", "Squawkabilly ex": "C", "Scream Tail": "PC",
        "Flutter Mane": "CCC", "Iron Bundle": "", "Drifloon": "PP"}
for _name, _cost in MAIN.items():
    LORE.main[CARDS[_name].n] = _cost


@lru_cache(maxsize=None)
def lack(have: str, cost: str) -> int:
    """How many Energy are still wanted for ``cost``."""
    short = 0
    for letter in "RWGLPDFM":
        n = cost.count(letter)
        if n:
            short += max(0, n - have.count(letter))
    return max(short, len(cost) - len(have))


# ---------------------------------------------------------------- the facts
class Facts:
    """The numbers of the facts, by name."""

    def __init__(self) -> None:
        self.names: list[str] = []
        self.of: dict[str, int] = {}
        size = max(c.n for c in CARDS.values()) + 1
        for k in range(PRIZES + 1):
            self.add(f"prizes:{k}")
        self.play, self.play2, self.fuel, self.ready, self.near, self.held, self.held2 = ([0] * size for _ in range(7))
        self.tool, self.front = [0] * size, [0] * size
        for card in CARDS.values():
            if card.kind == POKEMON:
                self.play[card.n] = self.add(f"play:{card.name}")
                self.play2[card.n] = self.add(f"play2:{card.name}")
                self.front[card.n] = self.add(f"front:{card.name}")
                self.fuel[card.n] = self.add(f"fuel:{card.name}")
                self.ready[card.n] = self.add(f"ready:{card.name}")
                self.near[card.n] = self.add(f"near:{card.name}")
            if card.kind == TOOL:
                self.tool[card.n] = self.add(f"tool:{card.name}")
            self.held[card.n] = self.add(f"held:{card.name}")
            self.held2[card.n] = self.add(f"held2:{card.name}")
        for name in ("hurt1", "hurt2", "asleep", "paralyzed", "confused", "poisoned", "burned", "bench0", "bench1",
                     "bench2", "hand", "hand_low", "deck_low", "grow1", "grow2", "candy", "fuel_deep", "discard_psychic",
                     "ko_now", "ko_next", "bite_now", "bite_next", "stuck", "resting", "counters_own", "water_in_play",
                     "to_move", "dusk", "stadium", "win_now", "win_next", "ko_bench_now", "ko_bench_next"):
            self.add(name)

    def add(self, name: str) -> int:
        self.of[name] = len(self.names)
        self.names.append(name)
        return self.of[name]


FACTS = Facts()
F = FACTS.of


def damage_now(g: Game, me: int, m: Mon, target: Mon, have: str, spare: int) -> int:
    """The most ``m`` could do to ``target`` were it Active, with ``spare`` more Energy of any kind."""
    best = 0
    card = g.face(m)
    attacks = card.attacks
    off = spare + (1 if m.tool and g.tool(m) == "Sparkling Crystal" and "tera" in card.tags else 0)
    for a in attacks:
        cost = g.cost(me, m, a)
        if lack(have, cost) > off:
            continue
        amount = (a.most or a.amount or _printed)(g, me, m) if (a.most or a.amount) else a.damage
        if amount <= 0:
            continue
        done = _through(g, me, m, card, target, amount)
        if a.name == "Do the Wave" or a.name == "Rapid Draw":
            if g.stadium_name() == "Festival Grounds":
                done *= 2
        if done > best:
            best = done
    return best


def _printed(g: Game, me: int, m: Mon) -> int:
    return 0


def _through(g: Game, me: int, m: Mon, card: Card, target: Mon, amount: int) -> int:
    to = g.face(target)
    if m.tool:
        tool = g.tool(m)
        if tool == "Defiance Band" and g.behind(me):
            amount += 30
        elif tool == "Maximum Belt" and "ex" in to.tags:
            amount += 50
    if to.weak == card.type:
        amount *= 2
    elif to.resist == card.type:
        amount -= 30
    return amount


def features(g: Game, me: int) -> list[tuple[int, float]]:
    out: list[tuple[int, float]] = []
    moving = g.mover
    for i in (me, 1 - me):
        _side(g, i, 1.0 if i == me else -1.0, i == moving, out)
    out.append((F["to_move"], 1.0 if moving == me else -1.0))
    return out


def _side(g: Game, i: int, sign: float, moving: bool, out: list[tuple[int, float]]) -> None:
    s, foe = g.seats[i], g.seats[1 - i]
    cards = g.cards
    add = out.append
    add((F[f"prizes:{len(s.prizes)}"], sign))
    target = foe.active
    left = g.left(target) if target is not None else 0
    names: set[str] = set()
    mons = s.mons()
    active = s.active
    # whether a benched one could step up next turn
    leave = g.retreat_cost(active) if active is not None else 0
    can_leave = active is None or (len(active.energy) >= leave and not active.status)
    best = 0
    waters = 0
    spare = 0 if s.attached and moving else 1
    for m in mons:
        card = cards[m.cards[-1]]
        n = card.n
        add((FACTS.play2[n] if card.name in names else FACTS.play[n], sign))
        names.add(card.name)
        have = "".join([cards[e].type for e in m.energy])
        if m is active:
            add((FACTS.front[n], sign))
        if have:
            waters += have.count("W")
        want = LORE.main[n]
        if want:
            short = lack(have, want)
            useful = len(want) - short
            if useful > 0:
                add((FACTS.fuel[n], sign * useful))
            extra = len(have) - useful
            if extra > 0:
                add((F["fuel_deep"], sign * extra))
            if short == 0:
                add((FACTS.ready[n], sign))
            elif short == 1:
                add((FACTS.near[n], sign))
        elif have:
            add((F["fuel_deep"], sign * len(have)))
        if m.damage:
            top = g.max_hp(m)
            add((F["hurt2" if card.prizes == 2 else "hurt1"], sign * min(1.0, m.damage / top)))
        if m.tool:
            add((FACTS.tool[cards[m.tool].n], sign))
        if target is not None and (m is active or can_leave) and not (m.marks and g.mark(m, "rest") and (
                m is active)):
            d = damage_now(g, i, m, target, have, spare)
            if d > best:
                best = d
    if active is not None:
        for status in active.status:
            add((F[status], sign))
        if active.marks:
            add((F["resting"], sign))
        if len(active.energy) < leave and LORE.main[cards[active.cards[-1]].n] == "":
            add((F["stuck"], sign))
    if target is not None and best > 0 and left > 0:
        when = "now" if moving else "next"
        if best >= left:
            prizes = cards[target.cards[-1]].prizes
            add((F["ko_" + when], sign * min(prizes, len(s.prizes))))
            if prizes >= len(s.prizes) or not foe.bench:
                add((F["win_" + when], sign))
        else:
            add((F["bite_" + when], sign * best / left * cards[target.cards[-1]].prizes))
    n = len(s.bench)
    if n < 3:
        add((F[f"bench{n}"], sign))
    hand = s.hand
    size = len(hand)
    add((F["hand"], sign * min(size, 9)))
    if size < 3:
        add((F["hand_low"], sign * (3 - size)))
    once: set[int] = set()
    for c in hand:
        card = cards[c]
        n = card.n
        if n in once:
            add((FACTS.held2[n], sign))
        else:
            once.add(n)
            add((FACTS.held[n], sign))
            if card.stage == 1 and card.evolves_from in names:
                add((F["grow1"], sign))
            elif card.stage == 2:
                if card.evolves_from in names:
                    add((F["grow2"], sign))
                elif card.root in names and any(cards[x].name == "Rare Candy" for x in hand):
                    add((F["candy"], sign))
    if "Gardevoir ex" in names or "Kirlia" in names or "Ralts" in names:
        psychic = sum(1 for c in s.discard if cards[c].name == "Psychic Energy")
        if psychic:
            add((F["discard_psychic"], sign * min(psychic, 6)))
    if waters:
        add((F["water_in_play"], sign * min(waters, 7)))
    d = len(s.deck)
    if d < 6:
        add((F["deck_low"], sign * (6 - d)))
    if g.stadium is not None and g.stadium[1] == i:
        add((F["stadium"], sign))


# ---------------------------------------------------------------- the first weights, by hand
def first_weights() -> dict[str, float]:
    w = {name: 0.0 for name in FACTS.names}
    for k, v in enumerate((6.6, 5.4, 4.2, 3.1, 2.05, 1.0, 0.0)):
        w[f"prizes:{k}"] = v
    for card in CARDS.values():
        name = card.name
        if card.kind == POKEMON:
            w[f"play:{name}"] = {0: 0.18, 1: 0.4, 2: 0.9}[card.stage]
            w[f"fuel:{name}"] = 0.22
            w[f"ready:{name}"] = 0.35
            w[f"near:{name}"] = 0.1
            w[f"held:{name}"] = {0: 0.05, 1: 0.1, 2: 0.15}[card.stage]
        elif card.kind == SUPPORTER:
            w[f"held:{name}"], w[f"held2:{name}"] = 0.15, 0.04
        elif card.kind == ITEM:
            w[f"held:{name}"], w[f"held2:{name}"] = 0.1, 0.04
        elif card.kind == ENERGY:
            w[f"held:{name}"], w[f"held2:{name}"] = 0.12, 0.03
        else:
            w[f"held:{name}"] = 0.05
        if card.kind == TOOL:
            w[f"tool:{name}"] = 0.15
    w |= {"hurt1": -0.35, "hurt2": -0.8, "asleep": -0.3, "paralyzed": -0.4, "confused": -0.3, "poisoned": -0.1,
          "burned": -0.15, "bench0": -1.0, "bench1": -0.25, "bench2": -0.05, "hand": 0.05, "hand_low": -0.12,
          "deck_low": -0.15, "grow1": 0.2, "grow2": 0.5, "candy": 0.6, "fuel_deep": 0.05, "discard_psychic": 0.06,
          "ko_now": 0.6, "ko_next": 0.35, "bite_now": 0.35, "bite_next": 0.2, "stuck": -0.25, "resting": -0.2,
          "water_in_play": 0.05, "to_move": 0.2, "stadium": 0.03, "win_now": 2.0, "win_next": 1.0}
    better = {"Charizard ex": 1.6, "Pidgeot ex": 1.4, "Dusknoir": 1.0, "Dusclops": 0.6, "Baxcalibur": 1.6,
              "Chien-Pao ex": 0.5, "Radiant Greninja": 0.45, "Mew ex": 0.25, "Miraidon ex": 0.5, "Iron Hands ex": 0.4,
              "Latias ex": 0.3, "Gardevoir ex": 1.8, "Kirlia": 0.6, "Drakloak": 0.7, "Dragapult ex": 1.7,
              "Thwackey": 0.7, "Dipplin": 0.55, "Seaking": 0.5, "Fezandipiti ex": 0.2, "Squawkabilly ex": 0.05,
              "Munkidori": 0.3, "Applin": 0.25, "Ralts": 0.3, "Charmander": 0.3, "Dreepy": 0.3, "Frigibax": 0.3,
              "Pidgey": 0.22, "Grookey": 0.22}
    w |= {f"play:{name}": v for name, v in better.items()}
    for card in CARDS.values():
        if card.kind == POKEMON:
            w[f"play2:{card.name}"] = w[f"play:{card.name}"] * 0.6
    return w


class Value:
    """The weights as a list, and the sum."""

    def __init__(self, weights: Optional[dict[str, float]] = None):
        given = weights if weights is not None else (
            json.loads(WEIGHTS.read_text()) if WEIGHTS.exists() else first_weights())
        self.w = [given.get(name, 0.0) for name in FACTS.names]

    def __call__(self, g: Game, me: int) -> float:
        w = self.w
        total = 0.0
        for k, v in features(g, me):
            total += w[k] * v
        return total
