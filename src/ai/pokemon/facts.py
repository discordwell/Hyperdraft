"""The plain facts of a position, as numbers: which Pokémon lie where, which cards are held, what can attack.

``facts(g, me)`` lists those that hold, seen from ``me``. ``Policy`` scores moves by them and ``Value`` a position, so
there is one place that says what the bot looks at. ``fact_names`` names them, and what is learnt is kept by name: a new
card or a new fact leaves the rest as it was.
"""
from __future__ import annotations

from functools import lru_cache
from typing import Any, Optional

from src.cards.pokemon.printed.cards import CARDS
from src.engine.pokemon_core import ENERGY, POKEMON, Card, Game, Mon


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
        self.tera: list[bool] = [False] * size  # whether it is a Tera Pokémon or can become one
        for card in CARDS.values():
            if card.kind != POKEMON:
                continue
            costs = {a.cost for c in _line(card) for a in c.attacks}
            self.costs[card.n] = sorted(costs)
            self.tera[card.n] = any("tera" in c.tags for c in _line(card))
            last = _line(card)[-1]
            strong = max(last.attacks, key=lambda a: (a.damage * (2 if a.sign == "×" else 1), a.most is not None),
                         default=None)
            self.main[card.n] = strong.cost if strong else ""


LORE = Lore()
MAIN = {"Iron Hands ex": "LCCC", "Munkidori": "D", "Fezandipiti ex": "CCC", "Mew ex": "CCC", "Pidgey": "CC",
        "Pidgeotto": "CC", "Pidgeot ex": "CC", "Duskull": "", "Dusclops": "", "Dusknoir": "", "Baxcalibur": "",
        "Frigibax": "", "Arctibax": "", "Grookey": "", "Thwackey": "", "Squawkabilly ex": "C", "Scream Tail": "PC",
        "Flutter Mane": "CCC", "Iron Bundle": "", "Drifloon": "PP", "Manaphy": "", "Mimikyu": "PC"}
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


CHEAPER = ("Seasoned Skill", "Excited Heart")  # Abilities that make the own attack cost less by the other side's Prize cards


class Dues:
    """What the attacks of one Pokémon cost as things stand, and those of what it can still become: Blood Moon and Combustion Blast take one
    less for each Prize card the other side has won, and with the Sparkling Crystal a Tera Pokémon may be one Energy short."""

    __slots__ = ("costs", "main", "short")

    def __init__(self, g: Game, me: int, m: Mon):
        card = g.cards[m.cards[-1]]
        self.costs, self.main, self.short = LORE.costs[card.n], LORE.main[card.n], 0
        if card.ability is not None and card.ability_named(*CHEAPER):
            self.costs = [g.cost(me, m, a) for a in card.attacks]
            self.main = self.costs[0]
        elif m.tool and LORE.tera[card.n] and g.tool(m) == "Sparkling Crystal":
            self.short = 1

    def left(self, have: str, cost: str) -> int:
        """How many Energy are still wanted for one of these costs."""
        return max(0, lack(have, cost) - self.short)

    def nearer(self, have: str, letter: str) -> bool:
        """Whether an Energy of this kind brings any of its attacks nearer."""
        return any([self.left(have + letter, cost) < self.left(have, cost) for cost in self.costs])


def given(g: Game, a: Any) -> str:
    """The kind of Energy that the question ``a`` lays on somebody."""
    kind = {"Infernal Reign": "R", "Electric Generator": "L"}.get(a.source, "")
    return kind or (g.cards[a.data[0]].type if a.data and a.data[0] in g.cards else "")


# A card whose attacks do what they print and nothing else: by its number, their costs and damage.
FLAT: list[Optional[tuple[tuple[str, int], ...]]] = [None] * (max(BY_NUMBER) + 1)
for _card in BY_NUMBER.values():
    if _card.kind == POKEMON and not any(a.most or a.amount for a in _card.attacks) and not _card.ability_named(
            "Festival Lead", *CHEAPER) and _card.name != "Mimikyu" and "tera" not in _card.tags:
        FLAT[_card.n] = tuple((a.cost, a.damage) for a in _card.attacks)


@lru_cache(maxsize=None)
def flat_damage(n: int, have: str, spare: int) -> int:
    return max((damage for cost, damage in FLAT[n] or () if lack(have, cost) <= spare), default=0)


def damage_now(g: Game, me: int, m: Mon, target: Mon, have: str, spare: int, more: int = 0) -> int:
    """The most ``m`` could do to ``target`` were it Active, with ``spare`` more Energy of any kind; ``more`` against an ex."""
    best = 0
    card = g.cards[m.cards[-1]]
    if not m.marks and FLAT[card.n] is not None:
        best = flat_damage(card.n, have, spare)
        return _through(g, me, m, card, target, best, more) if best else 0
    attacks = card.attacks
    off = spare + (1 if m.tool and g.tool(m) == "Sparkling Crystal" and "tera" in card.tags else 0)
    for a in attacks:
        cost = g.cost(me, m, a)
        if lack(have, cost) > off:
            continue
        if a.name == "Ghost Eye":  # counters: nothing adds to them
            best = max(best, 70)
            continue
        amount = (a.most or a.amount or _printed)(g, me, m) if (a.most or a.amount) else a.damage
        if amount <= 0:
            continue
        done = _through(g, me, m, card, target, amount, more)
        if a.name == "Do the Wave" or a.name == "Rapid Draw":
            if g.stadium_name() == "Festival Grounds":
                done *= 2
        if done > best:
            best = done
    return best


def _printed(g: Game, me: int, m: Mon) -> int:
    return 0


def _through(g: Game, me: int, m: Mon, card: Card, target: Mon, amount: int, more: int) -> int:
    to = g.face(target)
    if to.ability is not None and to.ability.name == "Safeguard" and "ex" in card.tags and g.has(target, "Safeguard"):
        return 0
    if m.tool:
        tool = g.tool(m)
        if tool == "Defiance Band" and g.behind(me):
            amount += 30
        elif tool == "Maximum Belt" and "ex" in to.tags:
            amount += 50
        elif tool == "Vitality Band":
            amount += 10
    if "ex" in to.tags:
        amount += g.seats[me].boost + more
    if card.type == g.weakness(1 - me, to):
        amount *= 2
    elif to.resist == card.type:
        amount -= 30
    return amount


class Known:
    """What is true of one Pokémon whatever stands around it: kept on it (``Mon.memo``) until it changes."""

    __slots__ = ("card", "have", "top", "charged", "key")

    def __init__(self, g: Game, m: Mon):
        cards = g.cards
        self.card = cards[m.cards[-1]]
        self.have = "".join([cards[e].type for e in m.energy])
        self.top = g.max_hp(m)
        want = LORE.main[self.card.n]
        self.charged = bool(want) and lack(self.have, want) == 0
        self.key = -1


def known(g: Game, m: Mon) -> Known:
    k = m.memo
    if k is None:
        k = m.memo = Known(g, m)
    return k


SIZE = max(BY_NUMBER) + 1
# ---------------------------------------------------------------- the facts of a position, by number
_KINDS = ("mine", "two of mine", "ready to evolve", "held", "two held", "in front", "theirs in front", "theirs on the Bench",
          "in the discard pile", "charged", "half gone", "worn", "theirs charged")
(MINE, MINE2, OLD, HELD, HELD2, FRONT, THEIR_FRONT, THEIR_BENCH, LOST, CHARGED_ONE, HALF, WORN, THEIR_CHARGED) = (
    k * SIZE for k in range(13))
_plain = 13 * SIZE
_named: dict[str, int] = {}


def _fact(name: str, many: int = 1) -> int:
    global _plain
    _named[name] = _plain
    _plain += many
    return _named[name]


ALWAYS = _fact("always")
BENCH = _fact("bench", 6)
HAND = _fact("hand", 5)
THEIR_HAND = _fact("their hand", 5)
PRIZE = _fact("prizes", 7)
THEIR_PRIZE = _fact("their prizes", 7)
AHEAD = _fact("ahead", 3)
ATTACHED, SUPPORTER, STADIUM, RETREATED, TURN1, TURN2, EARLY, AGAIN = (_fact(x) for x in (
    "attached", "supporter", "stadium", "retreated", "turn 1", "turn 2", "early", "again"))
PLACE = _fact("stadium in play", 5)  # none, or one of the four
DECK = _fact("deck", 4)
FUEL = _fact("energy in the discard pile", 4)
CHARGED = _fact("energy in play", 5)
STRIKE = _fact("the Active's attack now", 4)
STRIKE_NEXT = _fact("the Active's attack with one more Energy", 4)
BEHIND_IT = _fact("the best attack from the Bench now", 4)
BEHIND_NEXT = _fact("the best attack from the Bench with one more Energy", 4)
THREAT = _fact("their Active's attack next turn", 4)
MIGHT = _fact("the Active's attack with all it can still be given", 4)
MIGHT_BEHIND = _fact("the best attack from the Bench with all it can still be given", 4)
LEAVE = _fact("the Active can leave")
SICK = _fact("a condition")
FELL = _fact("one of ours fell last turn")
WOUNDED = _fact("damage on ours", 3)
THEIR_WOUNDED = _fact("damage on theirs", 3)
FACTS = _plain

_STADIUMS = {name: k for k, name in enumerate(("", "Artazon", "Beach Court", "Festival Grounds"))}
_SEEN_BY: list[bool] = [False] * SIZE  # what evolves
for _card in BY_NUMBER.values():
    if _card.kind == POKEMON and any(c.evolves_from == _card.name for c in BY_NUMBER.values()):
        _SEEN_BY[_card.n] = True


def bite(done: int, left: int) -> int:
    """An attack in four sizes: nothing, less than half, more, a Knock Out."""
    return 0 if done <= 0 else 3 if done >= left else 1 if 2 * done < left else 2


_BANDS = {"Defiance Band": 30, "Maximum Belt": 50, "Vitality Band": 10}
_TRAINING = {"Kieran": 30, "Black Belt's Training": 40}


class Stores:
    """What a side can still add this turn: Energy that an Ability attaches as often as we like, and the damage of the
    best Supporter and Tool in its hand."""

    __slots__ = ("water", "psychic", "in_play", "training", "band")

    def __init__(self, g: Game, me: int):
        s = g.seats[me]
        self.water = self.psychic = self.in_play = self.training = self.band = 0
        ex = g.seats[1 - me].active is not None and "ex" in g.face(g.seats[1 - me].active).tags
        for c in s.hand:
            name = g.cards[c].name
            if name in _TRAINING:
                if ex and not s.supporter and g.turn > 1:
                    self.training = max(self.training, _TRAINING[name])
            elif name in _BANDS and (ex or name != "Maximum Belt") and (name != "Defiance Band" or g.behind(me)):
                self.band = max(self.band, _BANDS[name])
        for m in s.mons():
            card = g.cards[m.cards[-1]]
            if card.ability is None or g.ability(m) is None:
                continue
            if card.name == "Baxcalibur" and not self.water:
                self.water = sum([g.cards[c].n == _WATER for c in s.hand])
                self.in_play = sum([g.cards[e].n == _WATER for x in s.mons() for e in x.energy])
            elif card.name == "Gardevoir ex" and not self.psychic:
                self.psychic = sum([g.cards[c].n == _PSYCHIC for c in s.discard])


def might(g: Game, me: int, m: Mon, target: Mon, have: str, spare: int, stores: Stores) -> int:
    """The most ``m`` could do to ``target`` this turn, with all that ``stores`` can give it."""
    more = stores.training + (0 if m.tool else stores.band)
    most = damage_now(g, me, m, target, have, spare, more)
    card = g.cards[m.cards[-1]]
    if stores.water:
        most = max(most, damage_now(g, me, m, target, have + "W" * stores.water, spare, more))
        if card.name == "Chien-Pao ex" and most > 0:
            most = max(most, 60 * (stores.in_play + stores.water))
    if stores.psychic and card.type == "P":
        n = min(stores.psychic, (g.left(m) - 1) // 20)
        if n > 0:
            hurt = m.copied()
            hurt.damage += 20 * n
            most = max(most, damage_now(g, me, hurt, target, have + "P" * n, spare, more))
    return most


_WATER, _PSYCHIC = (next(n for n, card in BY_NUMBER.items() if card.name == name) for name in ("Water Energy", "Psychic Energy"))


def facts(g: Game, me: int) -> list[int]:
    s, foe = g.seats[me], g.seats[1 - me]
    cards = g.cards
    turn = g.turn
    out = [ALWAYS]
    add = out.append
    met: set[int] = set()
    active, target = s.active, foe.active
    spare = 0 if s.attached and g.mover == me else 1
    now = near = behind = behind_near = might_now = might_behind = 0
    stores = Stores(g, me)
    left = 0
    if target is not None:
        k = known(g, target)
        left = k.top - target.damage
        add(THEIR_FRONT + k.card.n)
        if k.charged:
            add(THEIR_CHARGED + k.card.n)
    hurt = energy = 0
    for m in s.mons():
        k = known(g, m)
        n = k.card.n
        if n in met:
            add(MINE2 + n)
        else:
            met.add(n)
            add(MINE + n)
        if _SEEN_BY[n] and m.came < turn and m.grew < turn:
            add(OLD + n)
        if k.charged:
            add(CHARGED_ONE + n)
        if m.tool:
            add(WORN + cards[m.tool].n)
        if 2 * m.damage >= k.top:
            add(HALF + n)
        hurt += m.damage
        energy += len(m.energy)
        if target is not None:
            if m is active:
                if not (m.marks and g.mark(m, "rest")):
                    now = damage_now(g, me, m, target, k.have, 0)
                    near = damage_now(g, me, m, target, k.have, 1) if spare else now
                    might_now = might(g, me, m, target, k.have, spare, stores)
            else:
                d = damage_now(g, me, m, target, k.have, 0)
                if d > behind:
                    behind = d
                if spare:
                    d = damage_now(g, me, m, target, k.have, 1)
                if d > behind_near:
                    behind_near = d
                if stores.water or stores.psychic or stores.training or stores.band:
                    d = might(g, me, m, target, k.have, spare, stores)
                if d > might_behind:
                    might_behind = d
    add(STRIKE + bite(now, left))
    add(STRIKE_NEXT + bite(near, left))
    add(BEHIND_IT + bite(behind, left))
    add(BEHIND_NEXT + bite(behind_near, left))
    add(MIGHT + bite(might_now, left))
    add(MIGHT_BEHIND + bite(might_behind, left))
    if active is not None:
        k = known(g, active)
        add(FRONT + k.card.n)
        if active.status:
            add(SICK)
        elif len(active.energy) >= g.retreat_cost(active):
            add(LEAVE)
        if target is not None:
            threat = 0 if target.status and ("asleep" in target.status or "paralyzed" in target.status) else damage_now(
                g, 1 - me, target, active, known(g, target).have, 1)
            add(THREAT + bite(threat, k.top - active.damage))
    met = set()
    hurt2 = 0
    if target is not None:
        hurt2 = target.damage
    for m in foe.bench:
        k = known(g, m)
        n = k.card.n
        hurt2 += m.damage
        if n not in met:
            met.add(n)
            add(THEIR_BENCH + n)
        if k.charged:
            add(THEIR_CHARGED + n)
    met = set()
    twice: set[int] = set()
    for c in s.hand:
        n = cards[c].n
        if n not in met:
            met.add(n)
            add(HELD + n)
        elif n not in twice:
            twice.add(n)
            add(HELD2 + n)
    met = set()
    fuel = 0
    for c in s.discard:
        card = cards[c]
        if card.kind == ENERGY:
            fuel += 1
        if card.kind == ENERGY or card.kind == POKEMON:
            if card.n not in met:
                met.add(card.n)
                add(LOST + card.n)
    add(BENCH + len(s.bench))
    add(HAND + min(4, (len(s.hand) + 1) // 2))
    add(THEIR_HAND + min(4, (len(foe.hand) + 1) // 2))
    add(PRIZE + len(s.prizes))
    add(THEIR_PRIZE + len(foe.prizes))
    add(AHEAD + (0 if len(s.prizes) < len(foe.prizes) else 1 if len(s.prizes) == len(foe.prizes) else 2))
    if s.attached:
        add(ATTACHED)
    if s.supporter:
        add(SUPPORTER)
    if s.stadium or s.barred == turn:
        add(STADIUM)
    if s.retreated:
        add(RETREATED)
    if turn <= 6:
        add(EARLY)
        if turn == 1:
            add(TURN1)
        elif turn == 2:
            add(TURN2)
    if g.again:
        add(AGAIN)
    add(PLACE + _STADIUMS.get(g.stadium_name(), 4))
    n = len(s.deck)
    add(DECK + (0 if n < 4 else 1 if n < 9 else 2 if n < 20 else 3))
    add(FUEL + min(3, (fuel + 1) // 2))
    add(CHARGED + min(4, (energy + 1) // 2))
    if s.fell and s.fell == turn - 1:
        add(FELL)
    add(WOUNDED + (0 if not hurt else 1 if hurt < 100 else 2))
    add(THEIR_WOUNDED + (0 if not hurt2 else 1 if hurt2 < 100 else 2))
    return out


def fact_names() -> list[str]:
    """Each fact by a name that stays when cards are added or moved."""
    out = [f"{kind}: {BY_NUMBER[n].name if n in BY_NUMBER else ''}" for kind in _KINDS for n in range(SIZE)]
    starts = sorted((at, name) for name, at in _named.items())
    for (at, name), (end, _) in zip(starts, [*starts[1:], (FACTS, "")]):
        out += [f"{name} {k}" for k in range(end - at)]
    return out
