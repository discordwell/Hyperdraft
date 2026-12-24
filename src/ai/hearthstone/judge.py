"""What a position is worth, learned from matches: the chance to win for the seat about to end its turn.

``features`` names what a position holds, ``Judge`` weighs it with the numbers in ``judge.json``, which
``scripts/table/hearth_learn.py`` finds by playing matches and seeing who wins, and ``hearth_ways.py`` by playing one turn
in many ways. A card gets a number of its own for lying in the hand, in the hearth or in play; one the matches have not met
yet is worth what its Attack, health and cost say.

The hand of the other seat counts only by its size, so a judge knows no more than the seat does.
"""
from __future__ import annotations

import functools
import json
from math import exp
from pathlib import Path
from typing import Any, Optional

from src.cards.hearth import decks  # noqa: F401  (the cards register themselves)
from src.engine.hearthstone_core import (BOARD_MAX, CARDS, CHARGE, HAND_MAX, HEARTH_MAX, LIFESTEAL, POISON, RUSH, SHIELD, STEALTH,
                                         TAUNT, WINDFURY, Game)

FILE = Path(__file__).with_name("judge.json")
GUIDE = Path(__file__).with_name("guide.json")  # what a visiting AI is advised by: learned later, from the ways one turn can be played
LIFE_KNOTS = (3, 6, 9, 12, 16, 20, 25, 30, 45)
MOST_LIFE = 60
LATE = 24.0  # the turn, counting both sides', from which the late weights hold whole
MARGIN = 14  # life left after what stands ready has struck: more than this is safe
DECK_LOW = 8
WORDS = {"taunt": TAUNT, "rush": RUSH, "charge": CHARGE, "shield": SHIELD, "lifesteal": LIFESTEAL, "poison": POISON,
         "stealth": STEALTH, "windfury": WINDFURY}


def features(g: Game, me: int, known: Optional[frozenset] = None) -> dict[str, float]:
    """The position by name and size, as ``me`` sees it, about to end its turn. Slow: ``Judge`` weighs the same fast."""
    out: dict[str, float] = {}
    late = min(1.0, g.turn / LATE)

    def add(name: str, x: float = 1.0, both: bool = False) -> None:
        if x:
            out[name] = out.get(name, 0.0) + x
            if both:
                out["late." + name] = out.get("late." + name, 0.0) + x * late

    out[f"match.{g.sides[me].cls}.{g.sides[1 - me].cls}"] = 1.0
    for who, seat in (("me", me), ("foe", 1 - me)):
        s, n = g.sides[seat], len(g.sides[seat].hearth)
        life = min(MOST_LIFE, max(0, s.life + s.armor))
        for k in LIFE_KNOTS:
            add(f"{who}.life.{k}", min(life, k) / 10, True)
        left = min(MARGIN, life - _reach(g, 1 - seat, s))
        add(f"{who}.left.{max(-1, left)}")
        add(f"{who}.stones.{n}")
        add(f"{who}.stones", n / 5, True)
        add(f"{who}.dim", min(s.dim, n))
        add(f"{who}.hand.{len(s.hand)}")
        add(f"{who}.hand", len(s.hand) / 5, True)
        add(f"{who}.deck.{min(DECK_LOW, len(s.deck))}")
        add(f"{who}.deck", len(s.deck) / 10)
        add(f"{who}.tired", s.tired)
        add(f"{who}.minions.{len(s.board)}")
        if s.weapon is not None:
            add(f"{who}.blade", s.blade[0] * min(3, s.blade[1]))
            add(f"{who}.swing", s.blade[0])
        other = g.sides[1 - seat]
        add(f"{who}.life.vs.{other.cls}", min(life, 30) / 10)
        add(f"{who}.low.vs.{other.cls}", min(life, 10) / 10)
        add(f"{who}.stones.of.{s.cls}", n / 5)
        add(f"{who}.hand.of.{s.cls}", len(s.hand) / 5)
        for m in s.board:
            add(f"{who}.atk.of.{s.cls}", m.atk)
            add(f"{who}.hp.of.{s.cls}", m.hp)
            if not other.board:
                add(f"{who}.free", m.atk)
            add(f"{who}.play.{m.key}")
            add(f"{who}.atk", m.atk, True)
            add(f"{who}.hp", m.hp, True)
            add(f"{who}.big", min(m.atk, m.hp))
            for word, bit in WORDS.items():
                if m.kw & bit:
                    add(f"{who}.{word}")
                    add(f"{who}.{word}.atk", m.atk)
                    add(f"{who}.{word}.hp", m.hp)
            if m.frozen and seat != me:
                add(f"{who}.frozen", m.atk)
        for stone in s.hearth:
            d = CARDS[stone.card.key]
            if stone.down and seat != me:
                add(f"{who}.down")
                continue
            add(f"{who}.stone.{stone.card.key}")
            add(f"{who}.down.{stone.card.key}", stone.down)
            add(f"{who}.ripe", min(stone.card.less, d.cost))
            if d.trap is None and d.cost - stone.card.less <= n:
                add(f"{who}.near", d.cost)
        if seat == me:
            use = 0
            for c in s.hand:
                cost = CARDS[c.key].cost - c.less
                if (known is None or c.id in known) and 0 < cost <= n + 2:
                    use += cost
            add("me.use", min(use, n + 2))
            for c in s.hand:
                if known is not None and c.id not in known:
                    add("me.unknown")
                    continue
                d = CARDS[c.key]
                add(f"me.hold.{c.key}")
                add("me.gained", c.atk + c.hp)
                add("me.less", min(c.less, d.cost))
                add("me.far", max(0, d.cost - c.less - n - 2))
    return out


def names() -> list[str]:
    """Every name ``features`` can give, in a fixed order."""
    out = ["one"]
    classes = sorted({d.cls for d in CARDS.values() if d.kind == "hero"})
    out += [f"match.{a}.{b}" for a in classes for b in classes]
    for who in ("me", "foe"):
        both = [f"{who}.life.{k}" for k in LIFE_KNOTS] + [f"{who}.{x}" for x in ("stones", "hand", "atk", "hp")]
        out += both + ["late." + x for x in both]
        out += [f"{who}.left.{k}" for k in range(-1, MARGIN + 1)] + [f"{who}.stones.{k}" for k in range(HEARTH_MAX + 1)]
        out += [f"{who}.hand.{k}" for k in range(HAND_MAX + 1)] + [f"{who}.deck.{k}" for k in range(DECK_LOW + 1)]
        out += [f"{who}.minions.{k}" for k in range(BOARD_MAX + 1)]
        out += [f"{who}.{x}" for x in ("dim", "deck", "tired", "blade", "swing", "big", "frozen", "down", "ripe", "near", "free")]
        out += [f"{who}.{x}.{c}" for x in ("life.vs", "low.vs", "stones.of", "hand.of", "atk.of", "hp.of") for c in classes]
        out += [f"{who}.{w}{x}" for w in WORDS for x in ("", ".atk", ".hp")]
        for key in sorted(CARDS):
            out += [f"{who}.play.{key}", f"{who}.stone.{key}", f"{who}.down.{key}"]
    out += ["me.use", "me.unknown", "me.gained", "me.less", "me.far"] + [f"me.hold.{key}" for key in sorted(CARDS)]
    return out


class Judge:
    """Weighs a position: ``value`` in the units of the logistic curve, ``chance`` as a share of matches won."""

    def __init__(self, weights: dict[str, float]):
        self.w = weights
        get = weights.get
        self.one = get("one", 0.0)
        self.match = {(a, b): get(f"match.{a}.{b}", 0.0) for a in _classes() for b in _classes()}
        self.sides = {(a, b): (_Side(weights, "me", a, b), _Side(weights, "foe", b, a)) for a in _classes() for b in _classes()}
        self.use = get("me.use", 0.0)
        self.unknown = get("me.unknown", 0.0)
        self.gained, self.less, self.far = get("me.gained", 0.0), get("me.less", 0.0), get("me.far", 0.0)
        self.hold = {k: get(f"me.hold.{k}", 0.0) for k in CARDS}

    @classmethod
    def load(cls, path: Path = FILE) -> "Judge":
        return cls(json.loads(path.read_text()))

    def value(self, g: Game, me: int, known: Optional[frozenset] = None) -> float:
        if g.over:
            return 0.0 if g.winner is None else 60.0 if g.winner == me else -60.0
        sides = g.sides
        mine, theirs = sides[me], sides[1 - me]
        late = g.turn / LATE
        if late > 1.0:
            late = 1.0
        n = len(mine.hearth)
        v = self.one + self.match[mine.cls, theirs.cls]
        hits_me, hits_foe = _reach(g, 1 - me, mine), _reach(g, me, theirs)
        weigh_me, weigh_foe = self.sides[mine.cls, theirs.cls]
        v += weigh_me.value(mine, late, hits_me, False, not theirs.board) + weigh_foe.value(theirs, late, hits_foe, True, not mine.board)
        hold, use = self.hold, 0
        for c in mine.hand:
            if known is not None and c.id not in known:
                v += self.unknown
                continue
            v += hold[c.key]
            cost = CARDS[c.key].cost
            if c.less:
                v += self.less * (c.less if c.less < cost else cost)
                cost -= c.less
            if cost > n + 2:
                v += self.far * (cost - n - 2)
            elif cost > 0:
                use += cost
            if c.atk or c.hp:
                v += self.gained * (c.atk + c.hp)
        return v + self.use * (use if use < n + 2 else n + 2)

    def chance(self, g: Game, me: int) -> float:
        if g.over:
            return 0.5 if g.winner is None else float(g.winner == me)
        v = self.value(g, me)
        return 1 / (1 + exp(-v)) if v > -50 else 0.0


@functools.cache
def judge(file: Path = FILE) -> Judge:
    """The one we play with, or the one we advise by."""
    return Judge.load(file)


def _classes() -> list[str]:
    return sorted({d.cls for d in CARDS.values() if d.kind == "hero"})


def _reach(g: Game, seat: int, target: Any) -> int:
    """What ``seat``'s side in play and its weapon deal to ``target``'s hero in a turn of its own, past no Taunt."""
    for m in target.board:
        if m.kw & TAUNT and not m.kw & STEALTH:
            return 0
    s, n = g.sides[seat], 0
    if s.board:
        plain = not any(x.card.key in _GLOWS for x in s.hearth) and not any(m.key in _LEADS for m in s.board)
        thaw = 2 if g.active == seat else 1  # what missed this turn thaws as it ends
        for m in s.board:
            if m.frozen < thaw:
                a = m.atk if plain else g.attack_of(seat, m) - m.temp
                n += a + a if m.kw & WINDFURY else a
    return n + s.blade[0] if s.weapon is not None else n


class _Side:
    """One side's weights as tables, for a ``cls`` facing an ``other``."""

    def __init__(self, w: dict[str, float], who: str, cls: str, other: str):
        get = lambda name: w.get(f"{who}.{name}", 0.0)
        late = lambda name: w.get(f"late.{who}.{name}", 0.0)
        table = lambda name, n: [get(f"{name}.{k}") for k in range(n + 1)]
        self.life = [sum(get(f"life.{k}") * min(x, k) / 10 for k in LIFE_KNOTS) + get(f"life.vs.{other}") * min(x, 30) / 10
                     + get(f"low.vs.{other}") * min(x, 10) / 10 for x in range(MOST_LIFE + 1)]
        self.life_late = [sum(late(f"life.{k}") * min(x, k) / 10 for k in LIFE_KNOTS) for x in range(MOST_LIFE + 1)]
        self.left = [get(f"left.{k}") for k in range(-1, MARGIN + 1)]
        self.stones = [get(f"stones.{k}") + (get("stones") + get(f"stones.of.{cls}")) * k / 5 for k in range(HEARTH_MAX + 1)]
        self.stones_late = [late("stones") * k / 5 for k in range(HEARTH_MAX + 1)]
        self.hand = [get(f"hand.{k}") + (get("hand") + get(f"hand.of.{cls}")) * k / 5 for k in range(HAND_MAX + 1)]
        self.hand_late = [late("hand") * k / 5 for k in range(HAND_MAX + 1)]
        self.deck = [get(f"deck.{min(k, DECK_LOW)}") + get("deck") * k / 10 for k in range(61)]
        self.minions = table("minions", BOARD_MAX)
        self.dim, self.tired, self.blade, self.swing = get("dim"), get("tired"), get("blade"), get("swing")
        self.atk, self.hp = get("atk") + get(f"atk.of.{cls}"), get("hp") + get(f"hp.of.{cls}")
        self.big, self.frozen, self.free = get("big"), get("frozen"), get("free")
        self.atk_late, self.hp_late = late("atk"), late("hp")
        self.play = {k: get(f"play.{k}") for k in CARDS}
        self.stone = {k: get(f"stone.{k}") for k in CARDS}
        self.stone_down = {k: get(f"stone.{k}") + get(f"down.{k}") for k in CARDS}
        self.down, self.ripe, self.near = get("down"), get("ripe"), get("near")
        self.words = {}
        for kw in range(256):
            on = [name for name, bit in WORDS.items() if kw & bit]
            self.words[kw] = (sum(get(x) for x in on), sum(get(f"{x}.atk") for x in on), sum(get(f"{x}.hp") for x in on))

    def value(self, s: Any, late: float, hit: int, foe: bool, free: bool) -> float:
        life = s.life + s.armor
        life = 0 if life < 0 else MOST_LIFE if life > MOST_LIFE else life
        left = life - hit
        n = len(s.hearth)
        v = (self.life[life] + self.left[0 if left < -1 else MARGIN + 1 if left > MARGIN else left + 1] + self.stones[n]
             + self.hand[len(s.hand)] + self.deck[len(s.deck)] + self.minions[len(s.board)]
             + late * (self.life_late[life] + self.stones_late[n] + self.hand_late[len(s.hand)]))
        if s.dim:
            v += self.dim * (s.dim if s.dim < n else n)
        if s.tired:
            v += self.tired * s.tired
        if s.weapon is not None:
            atk, uses = s.blade
            v += self.swing * atk + self.blade * atk * (uses if uses < 3 else 3)
        if s.board:
            play, words = self.play, self.words
            a, h, big = self.atk + late * self.atk_late + (self.free if free else 0.0), self.hp + late * self.hp_late, self.big
            for m in s.board:
                atk, hp = m.atk, m.hp
                v += play[m.key] + a * atk + h * hp + big * (atk if atk < hp else hp)
                if m.kw:
                    x, y, z = words[m.kw]
                    v += x + y * atk + z * hp
                if foe and m.frozen:
                    v += self.frozen * atk
        for card, down, _ in s.hearth:
            if down:
                v += self.down if foe else self.stone_down[card.key]
                if foe:
                    continue
            else:
                v += self.stone[card.key]
            d = CARDS[card.key]
            cost = d.cost
            if card.less:
                v += self.ripe * (card.less if card.less < cost else cost)
            if cost - card.less <= n and d.trap is None:
                v += self.near * cost
        return v


_LEADS: frozenset[str] = frozenset(k for k, d in CARDS.items() if d.aura is not None)
_GLOWS: frozenset[str] = frozenset(k for k, d in CARDS.items() if d.glow_aura is not None)
