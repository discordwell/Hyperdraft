"""What a position of Clankers is worth, by the numbers in ``judge.json``.

``Judge.worth(s, me)`` is what one side has less what the other has, and what it means to be the one whose turn it is.
``SCALE`` of it is one step in the logarithm of the odds that ``me`` wins.

A robot counts by its power and its body, by the two together, by its free mounts, and by a number of its own for each
card on it. Of the workshop the last points count most.
What a machine is worth can hang on what stands across from it (``guards``, ``cap``).
"""
from __future__ import annotations

import json
from pathlib import Path

from src.engine import clankers_core as C

FILE = Path(__file__).with_name("judge.json")
SCALE = 20.0
WON = 1e6
LIFE = (0, 4, 10, 20, 40)  # the steps in which the workshop is weighed
#: Two that only the search asks: what a robot sent to attack is missed at home, by its body, and what a part that comes off is
#: still worth to the attacker, who picks first.
SEARCH = {"home": 0.22, "lying": 0.27}
_PIECE: dict[str, float] = {}
_EXTRA: dict[str, float] = {}


def piece_worth(c: C.Card) -> float:
    """What a part in the yard is worth to whoever can weld it, by its numbers."""
    got = _PIECE.get(c.name)
    if got is None:
        got = _PIECE[c.name] = c.power + 0.55 * c.body + 0.5 * c.cost
    return got


def extra(c: C.Card) -> float:
    """What a card's words are worth beside its numbers: its price, less what its numbers would cost."""
    got = _EXTRA.get(c.name)
    if got is None:
        plain = (c.power + 0.55 * c.body - (1.2 if c.kind == C.CHASSIS else 0)) / 2.0
        got = _EXTRA[c.name] = 2.0 * c.cost if c.kind == C.MACHINE else (
            0.0 if not c.text and not c.acts else min(2.5, max(0.4, 1.1 * (min(c.cost, 6) - plain))))
    return got


class Judge:
    def __init__(self, numbers: dict[str, float]):
        def of(name: str) -> float:
            return float(numbers.get(name, 0.0))

        self.move = of("move")
        self.life = [of("life0"), of("life1"), of("life2"), of("life3")]
        self.robot, self.power, self.body, self.both = of("robot"), of("power"), of("body"), of("both")
        self.mount, self.rooted, self.shut, self.stuck = of("mount"), of("rooted"), of("shut"), of("stuck")
        self.yard, self.card, self.bonus = of("yard"), of("card"), of("bonus")
        self.extra, self.ready = of("extra"), of("ready")
        self.guards, self.cap = of("guards"), of("cap")
        self.home, self.lying = numbers.get("home", SEARCH["home"]), numbers.get("lying", SEARCH["lying"])
        self.on = {name: self.extra * extra(c) + of("on." + name) for name, c in C.catalog().items()}
        self.hand = {name: self.card + of("hand." + name) for name in C.catalog()}
        self.laid = {name: self.yard * piece_worth(c) + of("yard." + name) for name, c in C.catalog().items()}

        #: how much more often a match is won, in points of 100, with this card kept in the opening hand than with another drawn
        self.keep = {name: of("keep." + name) if "keep." + name in numbers else 8.0 - 3 * c.cost for name, c in C.catalog().items()}
        #: and how much more than that against one deck
        self.against = {(name, deck): of(f"keep.{name} against {deck}") for name in C.catalog() for deck in C.decks()}

    def kept(self, c: C.Card, foe: str) -> float:
        """What it is worth to keep this card in an opening hand against the deck ``foe``; any deck: ""."""
        return self.keep[c.name] + self.against.get((c.name, foe), 0.0)

    def life_worth(self, n: int) -> float:
        got = 0.0
        for k in range(4):
            if n <= LIFE[k]:
                break
            got += self.life[k] * (min(n, LIFE[k + 1]) - LIFE[k])
        return got

    def slope(self, n: int) -> float:
        """What the last point of a workshop with ``n`` left is worth."""
        for k in range(3):
            if n <= LIFE[k + 1]:
                return self.life[k]
        return self.life[3]

    def robot_worth(self, r: C.Robot, power: int) -> float:
        c = r.card
        b = C.body(r)
        lasting = 0.0
        on = self.on
        n = self.robot + on[c.name]
        free = c.mounts
        for p in r.parts:
            free -= p.card.size
            n += on[p.card.name]
            if "mounts" in p.card.on:
                free += p.card.on["mounts"]
        if r.parts and "shuts" in r.parts[-1].card.on:  # what holds it is no shield of its owner's
            b -= r.parts[-1].body
            lasting = self.shut
        elif c.rooted:
            lasting = self.rooted
        n += (self.power + lasting) * power + self.body * b + self.both * power * b / 10
        if free > 0 and c.kind == C.CHASSIS:
            n += self.mount * (free if free < 3 else 3)
        if r.stuck:
            n += self.stuck * power
        return n

    def worth(self, s: C.State, me: int) -> float:
        """The position for ``me``, whoever moves next."""
        if s.phase == "over":
            return 0.0 if s.winner is None else WON if s.winner == me else -WON
        return self.sides(s, me) + (1 if s.active == me else -1) * self.next_turn(s)

    def sides(self, s: C.State, me: int) -> float:
        """What stands and lies there, whatever is about to happen."""
        total = 0.0
        for i in (me, 1 - me):
            seat = s.seats[i]
            n = self.life_worth(seat.life) + self.bonus * seat.bonus
            for x in seat.hand:
                n += self.hand[s.names[x].name]
            powers = C.powers(s, i)
            for k in range(len(powers)):
                r = seat.floor[k]
                n += self.robot_worth(r, powers[k] - r.turn if powers[k] > r.turn else 0)
            for m in seat.machines:
                n += self.on[m.card.name]
                if "guards" in m.card.on:  # a hit on whoever attacks is worth something against robots that lose a layer by it
                    n += self.guards * sum(1 for r in s.seats[1 - i].floor if (r.parts[-1] if r.parts else r).body <= m.card.on["guards"])
                elif "cap" in m.card.on:  # and a cap on every hit, against a tall one
                    n += self.cap * max([0, *(p - m.card.on["cap"] for p in C.powers(s, 1 - i))])
            total += n if i == me else -n
        return total

    def next_turn(self, s: C.State) -> float:
        """What it is worth to be the one whose turn it is: the attack it can make now, and the first pick of the yard."""
        n = self.move
        if s.yard:
            lying = [self.laid[p.card.name] for p in s.yard]
            if len(lying) > 4:
                lying.sort(reverse=True)
            n += sum(lying[:4])
        if not s.fought:
            a = s.active
            for r, p in zip(s.seats[a].floor, C.powers(s, a)):
                if C.why_no_attack(s, r) is None:
                    n += self.ready * p
        return n


def learned() -> Judge:
    return Judge(json.loads(FILE.read_text(encoding="utf-8")))
