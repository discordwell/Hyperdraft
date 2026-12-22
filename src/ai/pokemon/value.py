"""What a position is worth: a sum of plain facts of both sides, each with a weight (``weights.json``).

``features(g, me)`` lists the facts as (number, amount) pairs, seen from ``me``: a fact of the other side counts
against. ``Value`` multiplies them with the weights; the sum is the log odds of winning. The same list is what the weights are
fitted on (``scripts/pokemon_teach.py value``), so there is one place that says what the bot looks at.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from src.cards.pokemon.printed.cards import CARDS
from src.engine.pokemon_core import ENERGY, ITEM, POKEMON, PRIZES, SUPPORTER, TOOL, Attack, Card, Game, Mon

WEIGHTS = Path(__file__).with_name("weights.json")


# ---------------------------------------------------------------- the cards, worked out once
BY_NUMBER: dict[int, Card] = {card.n: card for card in CARDS.values()}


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
        self.play, self.again, self.fuel, self.ready, self.near, self.held, self.held2 = ([0] * size for _ in range(7))
        self.tool, self.front = [0] * size, [0] * size
        for card in CARDS.values():
            if card.kind == POKEMON:
                self.play[card.n] = self.add(f"play:{card.name}")
                self.again[card.n] = self.add(f"again:{card.name}")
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
                     "ko_now", "ko_next", "bite_now", "bite_next", "stuck", "resting", "water_in_play",
                     "to_move", "stadium", "win_now", "win_next", "doomed",
                     "burst_water", "burst_psychic"):
            self.add(name)

    def add(self, name: str) -> int:
        self.of[name] = len(self.names)
        self.names.append(name)
        return self.of[name]


FACTS = Facts()
F = FACTS.of


# A card whose attacks do what they print and nothing else: by its number, their costs and damage.
FLAT: list[Optional[tuple[tuple[str, int], ...]]] = [None] * (max(BY_NUMBER) + 1)
for _card in BY_NUMBER.values():
    if _card.kind == POKEMON and not any(a.most or a.amount for a in _card.attacks) and not _card.ability_named(
            "Festival Lead", "Seasoned Skill") and "tera" not in _card.tags:
        FLAT[_card.n] = tuple((a.cost, a.damage) for a in _card.attacks)


@lru_cache(maxsize=None)
def flat_damage(n: int, have: str, spare: int) -> int:
    return max((damage for cost, damage in FLAT[n] or () if lack(have, cost) <= spare), default=0)


def damage_now(g: Game, me: int, m: Mon, target: Mon, have: str, spare: int) -> int:
    """The most ``m`` could do to ``target`` were it Active, with ``spare`` more Energy of any kind."""
    best = 0
    card = g.cards[m.cards[-1]]
    if not m.marks and FLAT[card.n] is not None:
        best = flat_damage(card.n, have, spare)
        return _through(g, me, m, card, target, best) if best else 0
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


class Known:
    """What is true of one Pokémon whatever stands around it: kept on it (``Mon.memo``) until it changes."""

    __slots__ = ("card", "have", "facts", "top", "worth", "worth_to", "key")

    def __init__(self, g: Game, m: Mon):
        cards = g.cards
        card = self.card = cards[m.cards[-1]]
        n = card.n
        have = self.have = "".join([cards[e].type for e in m.energy])
        top = self.top = g.max_hp(m)
        facts = self.facts = [(FACTS.play[n], 1.0)]
        want = LORE.main[n]
        useful = 0
        if want:
            short = lack(have, want)
            useful = len(want) - short
            if useful > 0:
                facts.append((FACTS.fuel[n], float(useful)))
            if short == 0:
                facts.append((FACTS.ready[n], 1.0))
            elif short == 1:
                facts.append((FACTS.near[n], 1.0))
        if len(have) > useful:
            facts.append((F["fuel_deep"], float(len(have) - useful)))
        if m.damage >= top:
            facts.append((F["doomed"], float(card.prizes)))
        if m.damage:
            facts.append((F["hurt2" if card.prizes == 2 else "hurt1"], min(1.0, m.damage / top)))
        if m.tool:
            facts.append((FACTS.tool[cards[m.tool].n], 1.0))
        self.worth, self.key = 0.0, -1
        self.worth_to: Any = None


def known(g: Game, m: Mon) -> Known:
    k = m.memo
    if k is None:
        k = m.memo = Known(g, m)
    return k


def features(g: Game, me: int) -> list[tuple[int, float]]:
    """Everything, as (number, amount) pairs."""
    out: list[tuple[int, float]] = []
    around(g, me, out)
    for i, sign in ((me, 1.0), (1 - me, -1.0)):
        for m in g.seats[i].mons():
            out += [(k, v * sign) for k, v in known(g, m).facts]
    return out


def around(g: Game, me: int, out: list[tuple[int, float]]) -> None:
    """The facts that depend on more than one Pokémon."""
    moving = g.mover
    for i in (me, 1 - me):
        _side(g, i, 1.0 if i == me else -1.0, i == moving, out)
    out.append((F["to_move"], 1.0 if moving == me else -1.0))


_PRIZES = [F[f"prizes:{k}"] for k in range(PRIZES + 1)]
_BENCH = [F[f"bench{k}"] for k in range(3)]
_CANDY = CARDS["Rare Candy"].n
_WATER = CARDS["Water Energy"].n
_PSYCHIC = CARDS["Psychic Energy"].n
_BATTERY = {CARDS[name].n for name in ("Ralts", "Kirlia", "Gardevoir ex")}


def _side(g: Game, i: int, sign: float, moving: bool, out: list[tuple[int, float]]) -> None:
    s, foe = g.seats[i], g.seats[1 - i]
    cards = g.cards
    add = out.append
    add((_PRIZES[len(s.prizes)], sign))
    target, active = foe.active, s.active
    names: set[str] = set()
    battery = False
    best = waters = 0
    leave = g.retreat_cost(active) if active is not None else 0
    can_leave = active is None or (len(active.energy) >= leave and not active.status)
    spare = 0 if s.attached and moving else 1
    for m in s.mons():
        k = known(g, m)
        card = k.card
        if card.name in names:
            add((FACTS.again[card.n], sign))
        else:
            names.add(card.name)
            battery = battery or card.n in _BATTERY
        if "W" in k.have:
            waters += k.have.count("W")
        if target is not None and (can_leave or m is active) and not (m is active and m.marks and g.mark(m, "rest")):
            d = damage_now(g, i, m, target, k.have, spare)
            if d > best:
                best = d
    if active is not None:
        k = known(g, active)
        add((FACTS.front[k.card.n], sign))
        for status in active.status:
            add((F[status], sign))
        if active.marks:
            add((F["resting"], sign))
        if len(k.have) < leave and not LORE.main[k.card.n]:
            add((F["stuck"], sign))
    if best > 0 and target is not None:
        k = known(g, target)
        left, prizes = k.top - target.damage, k.card.prizes
        when = "now" if moving else "next"
        if best >= left:
            add((F["ko_" + when], sign * min(prizes, len(s.prizes))))
            if prizes >= len(s.prizes) or not foe.bench:
                add((F["win_" + when], sign))
        else:
            add((F["bite_" + when], sign * best / left * prizes))
    n = len(s.bench)
    if n < 3:
        add((_BENCH[n], sign))
    size = len(s.hand)
    add((F["hand"], sign * min(size, 9)))
    if size < 3:
        add((F["hand_low"], sign * (3 - size)))
    once: set[int] = set()
    for c in s.hand:
        card = cards[c]
        n = card.n
        if n in once:
            add((FACTS.held2[n], sign))
        else:
            once.add(n)
            add((FACTS.held[n], sign))
    for n in once:
        card = BY_NUMBER[n]
        if card.stage == 1 and card.evolves_from in names:
            add((F["grow1"], sign))
        elif card.stage == 2:
            if card.evolves_from in names:
                add((F["grow2"], sign))
            elif _CANDY in once and card.root in names:
                add((F["candy"], sign))
    if "Baxcalibur" in names and "Chien-Pao ex" in names:
        water = 0
        for c in s.hand:
            if cards[c].n == _WATER:
                water += 1
        if water:
            add((F["burst_water"], sign * min(water, 7)))
    if battery:
        psychic = 0
        for c in s.discard:
            if cards[c].n == _PSYCHIC:
                psychic += 1
        if psychic:
            add((F["discard_psychic"], sign * min(psychic, 6)))
            if "Gardevoir ex" in names:
                add((F["burst_psychic"], sign * min(psychic, 7)))
    if waters:
        add((F["water_in_play"], sign * min(waters, 7)))
    if len(s.deck) < 6:
        add((F["deck_low"], sign * (6 - len(s.deck))))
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
          "water_in_play": 0.05, "to_move": 0.2, "stadium": 0.03, "win_now": 2.0, "win_next": 1.0, "doomed": -1.2, "burst_water": 0.2,
          "burst_psychic": 0.12}
    better = {"Charizard ex": 1.6, "Pidgeot ex": 1.4, "Dusknoir": 1.0, "Dusclops": 0.6, "Baxcalibur": 1.6,
              "Chien-Pao ex": 0.5, "Radiant Greninja": 0.45, "Mew ex": 0.25, "Miraidon ex": 0.5, "Iron Hands ex": 0.4,
              "Latias ex": 0.3, "Gardevoir ex": 1.8, "Kirlia": 0.6, "Drakloak": 0.7, "Dragapult ex": 1.7,
              "Thwackey": 0.7, "Dipplin": 0.55, "Seaking": 0.5, "Fezandipiti ex": 0.2, "Squawkabilly ex": 0.05,
              "Munkidori": 0.3, "Applin": 0.25, "Ralts": 0.3, "Charmander": 0.3, "Dreepy": 0.3, "Frigibax": 0.3,
              "Pidgey": 0.22, "Grookey": 0.22}
    w |= {f"play:{name}": v for name, v in better.items()}
    for card in CARDS.values():
        if card.kind == POKEMON:
            w[f"again:{card.name}"] = w[f"play:{card.name}"] * -0.4
    return {name: 0.3 * v for name, v in w.items()}  # set in Prize cards; one is worth about this much


class Value:
    """The weights as a list, and the sum."""

    def __init__(self, weights: Optional[dict[str, float]] = None):
        given = weights if weights is not None else (
            json.loads(WEIGHTS.read_text()) if WEIGHTS.exists() else first_weights())
        self.w = [given.get(name, 0.0) for name in FACTS.names]

    def __call__(self, g: Game, me: int) -> float:
        """The sum over ``features``; a Pokémon's own part is worked out once for as long as it does not change."""
        w = self.w
        out: list[tuple[int, float]] = []
        around(g, me, out)
        total = 0.0
        for fact, amount in out:
            total += w[fact] * amount
        for i, sign in ((me, 1.0), (1 - me, -1.0)):
            for m in g.seats[i].mons():
                k = known(g, m)
                if k.worth_to is not self:
                    k.worth, k.worth_to = sum([w[f] * v for f, v in k.facts]), self
                total += sign * k.worth
        return total
