"""What a good player does here, at a glance: a score for every move of a position, without making any of them.

``Policy.scores(g, me, moves)`` looks at the plain facts of the position (``facts``: which Pokémon lie where, which
cards are held, what can attack) and names each move by one or two marks (``marks``: "play Arven", "Quick Search takes
Rare Candy", "this attack takes two Prize cards"). A mark has a row of weights, one for each fact, and a move's score is
the sum over its marks and the facts that hold. The rows are learnt from the matches of the bot that thinks
(``scripts/pokemon_teach.py``) and stand in ``policy.bin``.
"""
from __future__ import annotations

import base64
import json
import math
import zlib
from array import array
from functools import lru_cache
from operator import itemgetter
from pathlib import Path
from typing import Any, Iterable, Optional

from src.ai.pokemon.value import BY_NUMBER, LORE, damage_now, known, lack
from src.engine.pokemon_core import ENERGY, POKEMON, PRIZES, Game, Mon

ROWS = Path(__file__).with_name("policy.bin")
Mark = tuple

SIZE = max(BY_NUMBER) + 1
# ---------------------------------------------------------------- the facts of a position, by number
_KINDS = ("mine", "two of mine", "ready to evolve", "held", "two held", "in front", "theirs in front", "theirs on the Bench",
          "in the discard pile")
(MINE, MINE2, OLD, HELD, HELD2, FRONT, THEIR_FRONT, THEIR_BENCH, LOST) = (k * SIZE for k in range(9))
_plain = 9 * SIZE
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


def facts(g: Game, me: int) -> list[int]:
    s, foe = g.seats[me], g.seats[1 - me]
    cards = g.cards
    turn = g.turn
    out = [ALWAYS]
    add = out.append
    met: set[int] = set()
    active, target = s.active, foe.active
    spare = 0 if s.attached and g.mover == me else 1
    now = near = behind = behind_near = 0
    left = 0
    if target is not None:
        k = known(g, target)
        left = k.top - target.damage
        add(THEIR_FRONT + k.card.n)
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
        hurt += m.damage
        energy += len(m.energy)
        if target is not None:
            if m is active:
                if not (m.marks and g.mark(m, "rest")):
                    now = damage_now(g, me, m, target, k.have, 0)
                    near = damage_now(g, me, m, target, k.have, 1) if spare else now
            else:
                d = damage_now(g, me, m, target, k.have, 0)
                if d > behind:
                    behind = d
                if spare:
                    d = damage_now(g, me, m, target, k.have, 1)
                if d > behind_near:
                    behind_near = d
    add(STRIKE + bite(now, left))
    add(STRIKE_NEXT + bite(near, left))
    add(BEHIND_IT + bite(behind, left))
    add(BEHIND_NEXT + bite(behind_near, left))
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
        n = cards[m.cards[-1]].n
        hurt2 += m.damage
        if n not in met:
            met.add(n)
            add(THEIR_BENCH + n)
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
    if s.stadium:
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


# ---------------------------------------------------------------- what a move is called
def _gain(g: Game, m: Mon, letter: str) -> int:
    """What one Energy of this kind does for it: nothing, a step, or it pays for an attack it could not pay before."""
    have = known(g, m).have
    n = g.cards[m.cards[-1]].n
    main = LORE.main[n]
    if main:
        before, after = lack(have, main), lack(have + letter, main)
        if after < before:
            return 3 if after == 0 else 2
    return 1 if any(lack(have + letter, cost) < lack(have, cost) for cost in LORE.costs[n]) else 0


class Eyes:
    """The marks of the moves of one position; what several moves need is worked out once."""

    __slots__ = ("g", "me", "strikes")

    def __init__(self, g: Game, me: int):
        self.g, self.me = g, me
        self.strikes: dict[str, int] = {}

    def strike(self, mid: str) -> int:
        """How hard one of ours, sent in, could hit their Active this turn."""
        got = self.strikes.get(mid)
        if got is None:
            g = self.g
            target = g.seats[1 - self.me].active
            m = g.mon(mid)
            s = g.seats[self.me]
            if target is None:
                got = 0
            else:
                spare = 1 if g.mover == self.me and not s.attached or g.mover != self.me else 0
                got = bite(damage_now(g, self.me, m, target, known(g, m).have, spare), g.left(target))
            self.strikes[mid] = got
        return got

    def reach(self, m: Mon) -> int:
        """How hard the best of ours could hit one of theirs, were it Active: with what is attached and one more."""
        g, me = self.g, self.me
        s = g.seats[me]
        spare = 0 if s.attached else 1
        active = s.active
        can_leave = active is not None and not s.retreated and len(active.energy) >= g.retreat_cost(active) and not active.status
        best = 0
        for x in s.mons():
            if x is active or can_leave:
                if x is active and x.marks and g.mark(x, "rest"):
                    continue
                best = max(best, damage_now(g, me, x, m, known(g, x).have, spare))
        return bite(best, g.left(m))

    def foe(self, m: Mon) -> Mark:
        """One of theirs as a target."""
        k = known(self.g, m)
        return ("at", k.card.name, min(2, len(m.energy)))

    def marks(self, move: tuple[str, ...]) -> list[Mark]:
        g, me = self.g, self.me
        cards = g.cards
        what = move[0]
        a = g.asked
        if a is not None:
            return self._answer(a, move)
        s = g.seats[me]
        if what == "end":
            return [("end",)]
        if what == "bench":
            return [("bench", cards[move[1]].name)]
        if what == "stadium":
            return [("use", cards[g.stadium[0]].name)]
        if what == "attack":
            m = s.active
            attack = g.attacks(m)[int(move[1])]
            target = g.seats[1 - me].active
            amount = attack.most(g, me, m) if attack.most is not None else g.base(me, m, attack)
            size = bite(g.dealt(me, m, target, amount), g.left(target))
            prizes = 0
            if size == 3:
                prizes = g.face(target).prizes + (attack.name == "Amp You Very Much")
                if prizes >= len(s.prizes) or not g.seats[1 - me].bench:
                    prizes = 9
            return [("attack", attack.name), ("blow", size, prizes)]
        if what == "retreat":
            m = g.mon(move[1])
            return [("retreat", known(g, m).card.name, self.strike(move[1])), ("paid", len(move) - 2, len(move) - 2 == len(s.active.energy))]
        m = g.mon(move[2]) if len(move) > 2 else None
        if what == "ability":
            n = g.face(g.mon(move[1])).name
            if m is None:
                return [("ability", n)]
            if g.owner(m.id) != me:
                damage = {"Dusclops": 50, "Dusknoir": 130}.get(n, 30)
                prizes = g.face(m).prizes if damage >= g.left(m) else 0
                return [("ability", n, bite(damage, g.left(m)), prizes if prizes < len(s.prizes) else 9), self.foe(m)]
            letter = "W" if g.face(g.mon(move[1])).type == "W" else "P"
            return [("ability", n), ("on", known(g, m).card.name, m is s.active, _gain(g, m, letter), min(3, m.damage // 20))]
        n = cards[move[1]].name
        if what == "energy":
            return [("energy", n), ("on", known(g, m).card.name, m is s.active, _gain(g, m, cards[move[1]].type), 0)]
        if m is None:
            return [("play", n)]
        if what == "evolve":
            return [("evolve", n), ("grow", n, m is s.active, min(2, len(m.energy)))]
        if g.owner(m.id) != me:
            size = self.reach(m)
            return [("pull", n, size, g.face(m).prizes if size == 3 else 0), self.foe(m)]
        if cards[move[1]].kind == "tool":
            return [("play", n), ("give", n, known(g, m).card.name, m is s.active)]
        if n == "Switch":
            return [("play", n), ("in", known(g, m).card.name, self.strike(m.id))]
        return [("play", n), ("give", n, known(g, m).card.name, m is s.active)]

    def _answer(self, a: Any, move: tuple[str, ...]) -> list[Mark]:
        g, me = self.g, self.me
        source = a.source or a.kind
        if move[0] == "stop":
            return [("stop", source)]
        pick = move[1]
        if a.where == "words":
            return [("say", source, pick if len(pick) < 12 else "")]
        card = g.cards[pick] if pick in g.cards else None
        if a.where == "play":
            m = g.mon(pick)
            if g.owner(pick) != me:
                left = g.left(m)
                size = 3 if left <= 0 else self.reach(m) if a.kind != "counter" else min(3, (left - 1) // 60)
                return [("aim", source, size), self.foe(m)]
            front = m is g.seats[me].active
            if a.kind in ("promote", "switch"):
                return [("in", known(g, m).card.name, self.strike(pick)), ("send", source)]
            letter = {"Infernal Reign": "R", "Electric Generator": "L"}.get(source, "")
            if a.kind == "attach":
                letter = letter or (g.cards[a.data[0]].type if a.data and a.data[0] in g.cards else "")
                return [("to", source), ("on", known(g, m).card.name, front, _gain(g, m, letter), 0)]
            return [("mine", source, known(g, m).card.name, front)]
        if a.where == "energy":
            holder = next(m for m in g.seats[me].mons() + g.seats[1 - me].mons() if pick in m.energy)
            return [("shed", source, card.name), ("from", known(g, holder).card.name, holder is g.seats[me].active, min(4, len(holder.energy)))]
        if a.kind == "discard":
            return [("lose", card.name)]
        if a.where == "discard":
            return [("back", source, card.name)]
        return [("take", card.name), ("find", source, card.name)]


# ---------------------------------------------------------------- the weights
class Policy:
    def __init__(self, rows: Optional[dict[Mark, array]] = None):
        self.rows = rows if rows is not None else kept()

    def scores(self, g: Game, me: int, moves: list[tuple[str, ...]]) -> list[float]:
        eyes, at, rows = Eyes(g, me), itemgetter(*facts(g, me)), self.rows
        out = []
        worth: dict[Mark, float] = {}
        for move in moves:
            total = 0.0
            for mark in eyes.marks(move):
                got = worth.get(mark)
                if got is None:
                    row = rows.get(mark)
                    got = worth[mark] = sum(at(row)) if row is not None else 0.0
                total += got
            out.append(total)
        return out

    def glance(self, g: Game, me: int, moves: list[tuple[str, ...]]) -> tuple[list[int], list[list[Mark]], list[float]]:
        """The facts, the marks of each move and how likely each is: what ``push`` learns from."""
        eyes, here = Eyes(g, me), facts(g, me)
        named = [eyes.marks(move) for move in moves]
        scores = []
        for marks in named:
            total = 0.0
            for mark in marks:
                row = self.rows.get(mark)
                if row is not None:
                    for f in here:
                        total += row[f]
            scores.append(total)
        top = max(scores)
        e = [math.exp(x - top) for x in scores]
        whole = sum(e)
        return here, named, [x / whole for x in e]

    def push(self, here: list[int], named: list[list[Mark]], likely: list[float], took: int, step: float) -> None:
        """Make the move that was taken more likely by ``step``, or less likely where it is below nought."""
        slopes: dict[Mark, float] = {}
        for i, marks in enumerate(named):
            up = (1.0 if i == took else 0.0) - likely[i]
            if up > 0.002 or up < -0.002:
                for mark in marks:
                    slopes[mark] = slopes.get(mark, 0.0) + up
        for mark, slope in slopes.items():
            if slope != 0.0:
                row = self.rows.get(mark)
                if row is None:
                    row = self.rows[mark] = array("f", [0.0] * FACTS)
                by = slope * step
                for f in here:
                    row[f] += by

    def best(self, g: Game, me: int, moves: list[tuple[str, ...]]) -> tuple[str, ...]:
        scores = self.scores(g, me, moves)
        return moves[scores.index(max(scores))]


def fact_names() -> list[str]:
    """Each fact by a name that stays when cards are added or moved."""
    out = [f"{kind}: {BY_NUMBER[n].name if n in BY_NUMBER else ''}" for kind in _KINDS for n in range(SIZE)]
    starts = sorted((at, name) for name, at in _named.items())
    for (at, name), (end, _) in zip(starts, [*starts[1:], (FACTS, "")]):
        out += [f"{name} {k}" for k in range(end - at)]
    return out


def pack(rows: dict[Mark, Iterable[float]]) -> bytes:
    """The rows as whole numbers of a byte each, with a scale a row; first the names of the facts they are over."""
    out: dict[str, Any] = {"facts": fact_names()}
    for mark, row in rows.items():
        row = list(row)
        top = max((abs(x) for x in row), default=0.0)
        if top < 0.02:
            continue
        small = bytes((round(x / top * 127) + 128) for x in row)
        out[json.dumps(mark, ensure_ascii=False)] = [round(top / 127, 7), base64.b85encode(small).decode()]
    return zlib.compress(json.dumps(out, ensure_ascii=False).encode(), 9)


@lru_cache(maxsize=None)
def kept(path: Path = ROWS) -> dict[Mark, array]:
    rows: dict[Mark, array] = {}
    if not path.exists():
        return rows
    body = json.loads(zlib.decompress(path.read_bytes()))
    there = {name: i for i, name in enumerate(body.pop("facts"))}
    at = [there.get(name) for name in fact_names()]
    for mark, (scale, small) in body.items():
        row = base64.b85decode(small)
        rows[tuple(json.loads(mark))] = array("f", [0.0 if i is None else (row[i] - 128) * scale for i in at])
    return rows
