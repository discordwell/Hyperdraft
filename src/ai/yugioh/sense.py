"""What a move looks like at first sight, and a sensible player who moves at once.

``quick(d, rng)`` answers any decision in some tens of microseconds; the bot plays positions out with it on both sides. It
reads only what the seat to move may see: a face-down card of the other side counts as one and no more. ``look`` is in cards:
1.0 is about one card in hand. ``lean`` adds what our matches taught it. ``worth(d, seat)`` is the share of matches ``seat``
can hope for by life and cards alone; ``judge.chance`` is the one learned from matches.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Callable

from src.cards.yugioh import core_cards  # noqa: F401  (fills CARDS)
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, CARDS, DEF, MONSTER, PASS, SET, Card, Duel, Mon, Move

BLUFF = 0.04  # what a spell laid down for show is worth
LET_BE = 0.25  # an answer must be worth this much more than silence


def life(lp: int) -> float:
    return 3.6 * math.log1p(lp / 1500) if lp > 0 else -6.0


LIFE = [life(n * 100) for n in range(400)]


def pain(lp: int, n: int) -> float:
    """What losing ``n`` life points of ``lp`` costs; a great deal when it is the end."""
    if n <= 0:
        return 0.0
    if n >= lp:
        return 30.0
    return LIFE[min(lp // 100, 399)] - LIFE[min((lp - n) // 100, 399)]


_EXTRA = {"Thousand-Eyes Restrict": 0.9, "Command Knight": 0.35, "Breaker the Magical Warrior": 0.1, "Solar Flare Dragon": 0.5,
          "Armed Dragon LV3": 0.5, "Armed Dragon LV5": 0.4, "Armed Dragon LV7": 0.6, "Sangan": 0.45, "Mystic Tomato": 0.4,
          "Masked Dragon": 0.4, "Spirit Reaper": 0.55, "Marshmallon": 0.6, "Exiled Force": 0.3, "Treeborn Frog": 0.1,
          "Tribe-Infecting Virus": 0.4, "Mataza the Zapper": 0.4, "Don Zaloog": 0.25, "Twin-Headed Behemoth": 0.3,
          "Lava Golem": -2.3, "Ojama Token": -0.45, "Goblin Attack Force": -0.1, "D.D. Warrior Lady": 0.3,
          "Black Luster Soldier - Envoy of the Beginning": 0.8, "Stealth Bird": 0.6, "Elemental HERO Wildheart": 0.2,
          "Amazoness Swords Woman": 0.25, "Five-Headed Dragon": 0.8, "Cannon Soldier": 0.2, "Kaibaman": 0.3, "Black Dragon's Chick": 0.2,
          "The White Stone of Legend": 0.3, "Exploder Dragon": 0.7, "Decoy Dragon": 0.35, "Blizzard Dragon": 0.4, "Chaos Sorcerer": 0.6,
          "Warrior Lady of the Wasteland": 0.4, "Obnoxious Celtic Guard": 0.3}
_STANDING = {"Wave-Motion Cannon": 0.7, "Gravity Bind": 1.3, "Messenger of Peace": 1.0, "Level Limit - Area B": 1.0,
             "Swords of Revealing Light": 0.9, "Nightmare Wheel": 0.7, "The A. Forces": 0.7, "Mountain": 0.2, "Snatch Steal": 0.3,
             "Call of the Haunted": 0.0, "Premature Burial": 0.0, "Axe of Despair": 0.0}


def body(d: Duel, m: Mon) -> float:
    """What a monster is worth to the side it stands on. A face-down one counts the same whatever it is."""
    if m.pos == SET:
        return 0.95
    card = m.card
    v = 0.4 + Y.attack_of(d, m) / 2200 if card.sub != "token" else 0.25
    return v + _EXTRA.get(card.name, 0.0)


def tally(d: Duel, seat: int) -> float:
    """One side's worth in cards."""
    v = LIFE[min(d.lp[seat] // 100, 399)] + 1.0 * len(d.hand[seat])
    top = 0
    for m in d.field[seat]:
        if m is not None:
            v += body(d, m)
            if m.pos == ATK:
                a = Y.attack_of(d, m)
                if a > top:
                    top = a
    for b in d.back[seat]:
        if b is not None:
            if not b.up:
                v += 0.95
            else:
                v += _STANDING.get(b.card.name, 0.0)
                if b.mark:
                    v += 0.5 * b.mark
    return v + top / 4000


def worth(d: Duel, seat: int) -> float:
    if d.over is not None:
        return 0.5 if d.over[0] is None else float(d.over[0] == seat)
    diff = tally(d, seat) - tally(d, 1 - seat) + (0.35 if d.active == seat else -0.35)
    return 1.0 / (1.0 + math.exp(-0.42 * diff))


# ------------------------------------------------------------------------------------------------ keeping and taking

_KEEP = {"Sinister Serpent": 0.05, "The White Stone of Legend": 0.05, "Treeborn Frog": 0.1, "Pot of Greed": 2.0, "Graceful Charity": 1.8,
         "Black Luster Soldier - Envoy of the Beginning": 1.9, "Snatch Steal": 1.4, "Premature Burial": 1.2,
         "Monster Reborn": 1.3, "Heavy Storm": 1.1, "Mirror Force": 1.4, "Ring of Destruction": 1.4,
         "Torrential Tribute": 1.2, "Metamorphosis": 1.0, "Scapegoat": 1.1, "Raiza the Storm Monarch": 1.2,
         "Caius the Shadow Monarch": 1.3, "Mobius the Frost Monarch": 1.0, "Thestalos the Firestorm Monarch": 1.1,
         "Lava Golem": 1.0, "Armed Dragon LV7": 0.2, "Blue-Eyes White Dragon": 0.55, "Red-Eyes Black Dragon": 0.55,
         "Red-Eyes Darkness Dragon": 0.4, "Giant Germ": 0.8, "Kaibaman": 0.9, "Black Dragon's Chick": 0.9,
         "Dragon's Mirror": 1.1, "Magician of Faith": 1.0, "Chaos Sorcerer": 1.5, "Trade-In": 0.8, "Ancient Rules": 0.95, "Decoy Dragon": 0.7}


def keep(d: Duel, seat: int, cid: str) -> float:
    """How much a card in hand is worth holding."""
    card = d.card(cid)
    v = _KEEP.get(card.name)
    if v is None:
        v = 0.55 + card.atk / 4000 if card.kind == MONSTER else 0.85
        if card.kind == MONSTER and card.level > 6:
            v = 0.5
    if sum(1 for c in d.hand[seat] if d.name[c] == card.name) > 1:
        v -= 0.15
    return v


# ------------------------------------------------------------------------------------------------ playing a card

def top_attack(d: Duel, seat: int) -> int:
    return max((Y.attack_of(d, m) for m in d.field[seat] if m is not None and m.pos != SET), default=0)


def bodies(d: Duel, seat: int) -> float:
    return sum(body(d, m) for m in d.field[seat] if m is not None)


def _hit(d: Duel, me: int, cid: str) -> float:
    """Gain from a card leaving the field: theirs is good, ours is not."""
    m = d.mon(cid)
    if m is not None:
        v = body(d, m)
        return v if d.side(cid) != me else -v
    b = d.spell(cid)
    if b is None:
        return 0.0
    v = 0.95 if not b.up else 0.3 + _STANDING.get(b.card.name, 0.3) + (0.8 if b.on else 0.0) + 0.6 * b.mark
    return v if d.side(cid) != me else -v


def _burns(d: Duel, me: int, n: int) -> float:
    return 1.25 * pain(d.lp[1 - me], n)


def _tribute_in_hand(d: Duel, me: int) -> bool:
    return not d.summoned and any(CARDS[d.name[c]].kind == MONSTER and CARDS[d.name[c]].level in (5, 6)
                                  and "no_normal" not in CARDS[d.name[c]].tags for c in d.hand[me])


def _storm(d: Duel, me: int, cid: str, p: tuple) -> float:
    return sum(_hit(d, me, b.id) for s in (0, 1) for b in d.backs(s) if b.id != cid) - 0.7


def _hole(d: Duel, me: int, cid: str, p: tuple) -> float:
    return bodies(d, 1 - me) - bodies(d, me) - 0.8


def _raise(d: Duel, me: int, cid: str, p: tuple) -> float:
    card = d.card(p[0])
    v = 0.4 + card.atk / 2200 + _EXTRA.get(card.name, 0.0) - 0.45
    if len(p) > 1 and p[1] == DEF:
        v -= 0.35 if card.atk + 300 > top_attack(d, 1 - me) or card.atk > card.df else -0.2
    return v


def _premature(d: Duel, me: int, cid: str, p: tuple) -> float:
    return _raise(d, me, cid, p) - pain(d.lp[me], 800)


def _snatch(d: Duel, me: int, cid: str, p: tuple) -> float:
    return 1.7 * body(d, d.mon(p[0])) - 0.7


def _brain(d: Duel, me: int, cid: str, p: tuple) -> float:
    v = body(d, d.mon(p[0]))
    if _tribute_in_hand(d, me):
        return v + 0.4 - pain(d.lp[me], 800)
    if d.phase != "after" and d.turn > 1 and len(d.mons(1 - me)) == 1:
        gain = sum(Y.attack_of(d, m) for m in d.up(me)) + Y.attack_of(d, d.mon(p[0]))
        return pain(d.lp[1 - me], gain) - 1.2
    return -1.0


def _exchange(d: Duel, me: int, cid: str, p: tuple) -> float:
    return body(d, d.mon(p[0])) - 0.1 if _tribute_in_hand(d, me) else -1.0


def _controller(d: Duel, me: int, cid: str, p: tuple) -> float:
    if len(p) == 2:
        v = body(d, d.mon(p[1])) - body(d, d.mon(p[0]))
        if d.active == me and _tribute_in_hand(d, me):
            return v - 0.2
        return v - 0.9 if d.active == me else _saved(d, me) + v * 0.3 - 0.5
    m = d.mon(p[0])
    if d.active == me:
        best = top_attack(d, me)
        if d.phase == "after" or m.pos != ATK or best <= Y.defence_of(d, m) or best > Y.attack_of(d, m):
            return -1.0
        return body(d, m) - 0.7
    return _saved(d, me) - 0.6 if d.attack and p[0] == d.attack[0] else -1.0


def _crossout(d: Duel, me: int, cid: str, p: tuple) -> float:
    return 0.5 if d.side(p[0]) != me else -2.0


def _meta(d: Duel, me: int, cid: str, p: tuple) -> float:
    prey = max((body(d, m) for m in d.mons(1 - me)), default=-0.8)
    return 1.1 + 0.9 * prey - _give_up(d, d.mon(p[0])) - 0.6 if d.card(p[1]).level == 1 else 0.9 - _give_up(d, d.mon(p[0]))


def _give_up(d: Duel, m: Mon) -> float:
    if m.pos == SET:
        return 0.5 + m.card.atk / 3500 + (0.4 if m.card.sub == "flip" else 0)
    v = body(d, m)
    return v - 0.8 if "sent" in m.card.on else v - 0.4 if m.home >= 0 else v


def _goats(d: Duel, me: int, cid: str, p: tuple) -> float:
    if d.active == me:
        return -0.5
    return 0.75 if d.moment and d.moment[0] == "end" else _saved(d, me) - 0.35


def _moon(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    theirs = d.side(p[0]) != me
    if d.active != me:
        if d.attack and p[0] == d.attack[0]:
            return _saved(d, me) + 0.25 - 0.6
        if d.moment and d.moment[0] == "summon" and theirs:
            return 0.1 + (Y.attack_of(d, m) - 1800) / 1500
        return -1.0
    if theirs:
        best = top_attack(d, me)
        return body(d, m) - 0.75 if d.phase != "after" and Y.attack_of(d, m) >= best > Y.defence_of(d, m) else -1.0
    return 0.05 if m.card.sub == "flip" and d.phase == "after" else -1.0


def _swords(d: Duel, me: int, cid: str, p: tuple) -> float:
    foe = sum(Y.attack_of(d, m) for m in d.up(1 - me))
    return 0.6 if foe > sum(Y.attack_of(d, m) for m in d.up(me)) + 500 else -0.2


def _lock(d: Duel, me: int, cid: str, p: tuple) -> float:
    if any(b.up and b.card.name == d.name[cid] for b in d.backs(me)):
        return -0.5
    return 0.5 + top_attack(d, 1 - me) / 5000 + (_saved(d, me) - 0.3 if d.attack else 0)


def _rush(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    if d.side(p[0]) != me:
        return -2.0
    now = Y.attack_of(d, m)
    if d.active == me:
        if d.phase == "after" or d.turn == 1 or Y.why_no_attack(d, m) is not None:
            return -1.0
        foes = [x for x in d.up(1 - me)]
        if not d.mons(1 - me):
            return pain(d.lp[1 - me], now + 700) - pain(d.lp[1 - me], now) - 0.8
        return max((body(d, x) for x in foes if x.pos == ATK and now <= Y.attack_of(d, x) < now + 700), default=0) - 0.75
    if Y.coming(d) is None or d.attack[1] != p[0] or m.pos != ATK:
        return -1.0
    a = d.mon(d.attack[0])
    v = Y.attack_of(d, a)
    return body(d, a) + _saved(d, me) - 0.6 if now <= v < now + 700 else -1.0


def _axe(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    return 0.35 + (0.3 if m.pos == ATK and d.phase != "after" else -0.5) + (0.3 if "twice" in m.card.tags else 0)


def _ring(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    n = Y.attack_of(d, m)
    if n >= d.lp[1 - me]:
        return 25.0 if n < d.lp[me] else 0.0
    if n >= d.lp[me]:
        return -30.0
    v = _hit(d, me, p[0]) + pain(d.lp[1 - me], n) - pain(d.lp[me], n) - 0.75
    return v + (_saved(d, me) if d.attack and p[0] == d.attack[0] else 0)


def _break(d: Duel, me: int, cid: str, p: tuple) -> float:
    return _hit(d, me, p[0]) - 1.2 + (_saved(d, me) if d.attack and p[0] == d.attack[0] else 0)


def _evacuate(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    if d.side(p[0]) == me:
        return -1.0
    v = 0.35 if m.card.sub not in ("token", "fusion") else body(d, m)
    v += 0.7 if m.card.level > 4 else 0
    return v - 0.6 + (_saved(d, me) if d.attack and p[0] == d.attack[0] else 0)


def _saved(d: Duel, me: int) -> float:
    """What the attack now coming would cost."""
    c = Y.coming(d)
    if c is None:
        return 0.0
    v = pain(d.lp[me], c.to_defender)
    t = d.mon(d.attack[1]) if d.attack[1] else None
    if t is not None and c.target_falls:
        v += body(d, t) if "slain" not in t.card.on else 0.2
    if c.attacker_falls or t is not None and c.target_falls and "takes_along" in t.card.tags:
        v -= body(d, d.mon(d.attack[0]))
    return v


def _bind(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    return 0.7 * body(d, m) + _burns(d, me, 1000) + (_saved(d, me) if d.attack and p[0] == d.attack[0] else 0) - 0.95


def _attacker(d: Duel, me: int, cid: str, p: tuple) -> float:
    return body(d, d.mon(d.attack[0])) + _saved(d, me) - 0.8


def _mirror(d: Duel, me: int, cid: str, p: tuple) -> float:
    return sum(body(d, m) for m in d.up(1 - me) if m.pos == ATK) + _saved(d, me) - 1.0


def _cylinder(d: Duel, me: int, cid: str, p: tuple) -> float:
    return _saved(d, me) + _burns(d, me, Y.attack_of(d, d.mon(d.attack[0]))) - 0.75


def _wall(d: Duel, me: int, cid: str, p: tuple) -> float:
    c = Y.coming(d)
    return pain(d.lp[me], c.to_defender) + _burns(d, me, c.to_defender) - 0.75 if c else -1.0


def _scorch(d: Duel, me: int, cid: str, p: tuple) -> float:
    fire = Y.attack_of(d, d.mon(p[0]))
    v = -_give_up(d, d.mon(p[0])) - 0.6
    for m in d.up(0) + d.up(1):
        if m.id != p[0] and Y.defence_of(d, m) <= fire:
            v += _hit(d, me, m.id)
    return v + (_saved(d, me) if Y.coming(d) and Y.defence_of(d, d.mon(d.attack[0])) <= fire else 0)


def _summoned(d: Duel, me: int) -> float:
    return sum(body(d, m) for m in (d.mon(c) for c in d.moment[2]) if m is not None) if d.moment else 0.0


def _body_shield(d: Duel, me: int, cid: str, p: tuple) -> float:
    return sum(_hit(d, 1 - me, c) for c in d.chain[-1][5] if d.side(c) == me) + 0.1 - pain(d.lp[me], 1500)


def _solemn(d: Duel, me: int, cid: str, p: tuple) -> float:
    cost = pain(d.lp[me], d.lp[me] // 2) * 0.8
    if d.chain:
        return _LINK.get(d.name[d.chain[-1][0]], 0.6) - cost
    return _summoned(d, me) * 1.1 - cost


_LINK = {"Mirror Force": 1.6, "Torrential Tribute": 1.5, "Heavy Storm": 1.6, "Dark Hole": 1.5, "Pot of Greed": 1.6,
         "Snatch Steal": 2.0, "Graceful Charity": 1.4, "Monster Reborn": 1.5, "Premature Burial": 1.3,
         "Lightning Vortex": 1.5, "Ring of Destruction": 1.7}

Worth = Callable[[Duel, int, str, tuple], float]
PLAY: dict[str, Worth] = {
    "Pot of Greed": lambda *a: 2.0, "Graceful Charity": lambda *a: 1.5, "Heavy Storm": _storm,
    "Mystical Space Typhoon": lambda d, me, cid, p: _hit(d, me, p[0]) - (0.55 if d.active == me else 0.65),
    "Dark Hole": _hole, "Smashing Ground": lambda d, me, cid, p: _hit(d, me, p[0]) - 0.8,
    "Lightning Vortex": lambda d, me, cid, p: sum(body(d, m) for m in d.up(1 - me)) - 1.5,
    "Monster Reborn": _raise, "Premature Burial": _premature, "Snatch Steal": _snatch, "Nobleman of Crossout": _crossout,
    "Metamorphosis": _meta, "Scapegoat": _goats, "Book of Moon": _moon, "Swords of Revealing Light": _swords,
    "Soul Exchange": _exchange, "Brain Control": _brain, "Enemy Controller": _controller,
    "Poison of the Old Man": lambda d, me, cid, p: (_burns(d, me, 800) if p[0] == "hurt" else
                                                    0.8 * pain(d.lp[me] + 1200, 1200)) - 0.35,
    "Chain Strike": lambda d, me, cid, p: _burns(d, me, 400 * (len(d.chain) + 1)) - 0.45,
    "Wave-Motion Cannon": lambda *a: 0.8, "Messenger of Peace": _lock, "Level Limit - Area B": _lock,
    "Gravity Bind": _lock, "Nightmare Wheel": _bind, "Stamping Destruction": lambda d, me, cid, p: _hit(d, me, p[0]) - 0.45,
    "Mountain": lambda d, me, cid, p: 0.4 if any(m.card.race == "Dragon" for m in d.up(me)) and not any(
        b.up and b.card.sub == "field" for b in d.backs(me)) else -0.1,
    "Trade-In": lambda *a: 1.0, "Reinforcement of the Army": lambda *a: 0.9,
    "The Warrior Returning Alive": lambda d, me, cid, p: keep(d, me, p[0]) - 0.35,
    "The A. Forces": lambda d, me, cid, p: 0.25 + 0.25 * sum(1 for m in d.up(me) if m.card.race == "Warrior"),
    "Rush Recklessly": _rush, "Axe of Despair": _axe,
    "Mirror Force": _mirror, "Sakuretsu Armor": _attacker, "Magic Cylinder": _cylinder, "Dimension Wall": _wall,
    "Waboku": lambda d, me, cid, p: _saved(d, me) - 0.45,
    "Kuriboh": lambda d, me, cid, p: pain(d.lp[me], Y.coming(d).to_defender if Y.coming(d) else 0) - 0.6,
    "Torrential Tribute": lambda d, me, cid, p: bodies(d, 1 - me) - bodies(d, me) - 0.8,
    "Bottomless Trap Hole": lambda d, me, cid, p: _summoned(d, me) - 0.75, "Ring of Destruction": _ring,
    "Call of the Haunted": lambda d, me, cid, p: _raise(d, me, cid, p) + (0.1 if d.active != me else 0) +
    (_saved(d, me) if d.attack and not d.attack[1] else 0),
    "Solemn Judgment": _solemn, "My Body as a Shield": _body_shield, "Dragon's Mirror": lambda *a: 1.9,
    "Seven Tools of the Bandit": lambda d, me, cid, p: _LINK.get(d.name[d.chain[-1][0]], 0.9) - pain(d.lp[me], 1000) - 0.4,
    "Compulsory Evacuation Device": _evacuate, "Raigeki Break": _break,
    "Burst Breath": _scorch,
    "Dust Tornado": lambda d, me, cid, p: _hit(d, me, p[0]) - 0.55,
    "Cards of Consonance": lambda *a: 1.1,
    "Burst Stream of Destruction": lambda d, me, cid, p: bodies(d, 1 - me) - 1.2,
    "Ancient Rules": lambda d, me, cid, p: d.card(p[0]).atk / 2200 + 0.4 - keep(d, me, p[0]),
    "A Wingbeat of Giant Dragon": lambda d, me, cid, p: _storm(d, me, cid, p) + 0.7 - body(d, d.mon(p[0])) * 0.6,
    "Just Desserts": lambda d, me, cid, p: _burns(d, me, 500 * len(d.mons(1 - me))) - (0.35 if len(d.mons(1 - me)) > 1 else 0.6),
    "Secret Barrel": lambda d, me, cid, p: _burns(d, me, 200 * (len(d.hand[1 - me]) + len(d.mons(1 - me)) + len(d.backs(1 - me)))) - 0.4,
    "Ojama Trio": lambda d, me, cid, p: 0.55, "Ceasefire": lambda d, me, cid, p: _burns(d, me, 500 * len(
        [m for s in (0, 1) for m in d.mons(s) if d.side(m.id) == me and m.card.sub in ("effect", "flip")
         or d.side(m.id) != me and (m.pos == SET or m.card.sub in ("effect", "flip", "fusion"))])) - 0.45,
}


def _use(d: Duel, me: int, cid: str, p: tuple) -> float:
    name = d.name[cid]
    if name == "Wave-Motion Cannon":
        n = 1000 * d.spell(cid).mark
        return _burns(d, me, n) - (0.9 + 0.35 * d.spell(cid).mark)
    if name == "Tribe-Infecting Virus":
        return sum(_hit(d, me, m.id) for s in (0, 1) for m in d.up(s) if m.card.race == p[0]) - 0.8
    if name == "Breaker the Magical Warrior":
        return _hit(d, me, p[0]) - 0.2
    if name == "Thousand-Eyes Restrict":
        return body(d, d.mon(p[0])) + 0.6
    if name == "Armed Dragon LV5":
        return _hit(d, me, p[0]) - 0.65
    if name == "Armed Dragon LV7":
        n = d.card(p[0]).atk
        return sum(body(d, m) for m in d.up(1 - me) if Y.attack_of(d, m) <= n) - keep(d, me, p[0])
    if name == "Exiled Force":
        return _hit(d, me, p[0]) - 1.1
    if name == "Blizzard Dragon":
        m = d.mon(p[0])
        return 0.25 + 0.4 * body(d, m) + (0.3 if m.pos == ATK and Y.attack_of(d, m) > 1800 else 0.0)
    if name == "Stealth Bird":
        return 0.7
    if name == "Cannon Soldier":
        m = d.mon(p[0])
        return _burns(d, me, 500) - (_give_up(d, m) if p[0] != cid else body(d, m) + 0.3) - (0.3 if d.phase != "after" else 0)
    if name in ("Kaibaman", "Black Dragon's Chick"):
        return 1.3 + (0.4 if d.phase == "main" and d.turn > 1 else 0)
    return _hit(d, me, p[0]) - 0.7  # Black Luster Soldier


_FLIP = {"Man-Eater Bug": 0.4, "Magician of Faith": 0.6, "Dekoichi the Battlechanted Locomotive": 0.8,
         "Gravekeeper's Spy": 1.0, "Gravekeeper's Guard": 0.3, "Stealth Bird": 1.0}


def _flip(d: Duel, me: int, m: Mon) -> float:
    name = m.card.name
    danger = 0.25 if top_attack(d, 1 - me) > m.card.atk else 0.0
    if name == "Des Koala":
        return _burns(d, me, 400 * len(d.hand[1 - me])) - 0.4
    if name == "Man-Eater Bug":
        return max((body(d, x) for x in d.mons(1 - me)), default=-1) - 0.2
    if name in _FLIP:
        return _FLIP[name] - danger
    return 0.3 if m.card.atk > top_attack(d, 1 - me) else -0.3


def _call(d: Duel, me: int, cid: str) -> float:
    name = d.name[cid]
    if name == "Lava Golem":
        two = sorted((body(d, m) for m in d.mons(1 - me) if m.card.sub != "token"), reverse=True)[:2]
        return sum(two) - 0.9
    return {"Treeborn Frog": 0.35, "Cyber Dragon": 1.4, "Red-Eyes Darkness Dragon": 1.2}.get(name, 2.4)


def _land(d: Duel, me: int, card: Card, tributes: tuple, pos: str) -> float:
    """Summoning (ATK) or setting (SET) a monster from the hand."""
    foe_top = top_attack(d, 1 - me)
    fuel = 0.0
    for t in tributes:
        fuel += _give_up(d, d.mon(t)) if d.side(t) == me else -body(d, d.mon(t))
    if pos == SET:
        if tributes:
            return -0.5 - fuel
        v = 0.42 + card.df / 8000
        if card.sub == "flip":
            return v + 0.35
        if card.atk <= foe_top or d.turn == 1:
            v += 0.2 if card.df >= 1500 or "slain" in card.on or "tough" in card.tags or "sent" in card.on else 0.05
        return v if card.atk < 1700 or card.atk <= foe_top else v - 0.4
    v = 0.4 + card.atk / 2200 + _EXTRA.get(card.name, 0.0) - 0.75 - fuel
    if tributes:
        v += 0.35
        if "tribute" in card.on:
            if card.name.startswith("Mobius"):
                v += 0.75 * min(2, len(d.backs(1 - me)))
            elif card.name.startswith("Thestalos"):
                v += 1.0 if d.hand[1 - me] else 0
            else:
                v += max([body(d, m) for m in d.mons(1 - me) if m.id not in tributes]
                         + [0.9 for _ in d.backs(1 - me)], default=-0.6)
        return v
    if card.name == "Breaker the Magical Warrior":
        v += 0.75 if d.backs(1 - me) else 0
    if card.name == "Tsukuyomi":
        v += 0.6 if d.up(1 - me) else -0.8
    if card.name == "Exiled Force":
        v += max((body(d, m) for m in d.mons(1 - me)), default=-0.3) - 0.3
    if card.name == "Marauding Captain":
        v += 0.5 if any(d.card(c).kind == MONSTER and d.card(c).level <= 4 for c in d.hand[me]) else 0
    if card.sub == "flip":
        v -= 0.7
    if card.atk < foe_top:
        v -= 0.45 if card.name != "Command Knight" or not d.mons(me) else 0
    elif not d.mons(1 - me) and d.turn > 1 and d.phase == "main":
        v += 0.3 + pain(d.lp[1 - me], card.atk)
    return v


def _attack(d: Duel, me: int, m: Mon, target: str, fear: float) -> float:
    atk = Y.attack_of(d, m)
    foe = 1 - me
    if not target:
        v = pain(d.lp[foe], atk) * 1.1 + 0.1 if "painless" not in m.card.tags else -0.5
    else:
        t = d.mon(target)
        if t.pos == SET and t.id not in d.known:
            if "quiet_kill" in m.card.tags:
                v = 0.9
            else:  # most hide between 200 and 2000 defence
                win = min(1.0, max(0.0, (atk - 300) / 1700))
                v = win * 0.75 - (1 - win) * 0.35 - 0.1
        else:
            c = Y.clash_of(d, m, t)
            v = pain(d.lp[foe], c.to_defender) - pain(d.lp[me], c.to_attacker)
            if c.target_falls:
                v += body(d, t) if "slain" not in t.card.on else 0.25
            if c.attacker_falls:
                v -= body(d, m) - (body(d, t) if "takes_along" in m.card.tags else 0.0)
            elif c.target_falls and "takes_along" in t.card.tags:
                v -= body(d, m)
            if not c.target_falls and not c.to_defender:
                v -= 0.3
        if m.card.name == "D.D. Warrior Lady" and t.pos != SET:
            v = max(v, body(d, t) - 0.9)
    return v - fear * body(d, m) - 0.05


def rate(d: Duel, me: int, move: Move, fear: float) -> float:
    """How good a main-phase move looks on its own; one that is not worth making is below 0."""
    verb, cid, picks = move
    if verb == "attack":
        return _attack(d, me, d.mon(cid), picks[0] if picks else "", fear) + 0.02
    if verb == "end":
        return 0.05
    if verb == "summon":
        return _land(d, me, d.card(cid), picks, ATK)
    if verb == "set":
        card = d.card(cid)
        if card.kind == MONSTER:
            return _land(d, me, card, picks, SET)
        waits = 0.0 if d.phase == "after" or d.turn == 1 or not d.up(me) else -0.1
        down = sum(1 for b in d.back[me] if b is not None)
        if down >= 2 and Y.unseen(d, 1 - me, "Heavy Storm") > 0:
            waits -= 0.2 * (down - 1)
        if card.kind == Y.TRAP:
            return 0.35 + waits
        return 0.2 + waits if card.answers else BLUFF - 0.1
    if verb == "play":
        return PLAY[d.name[cid]](d, me, cid, picks)
    if verb == "use":
        return _use(d, me, cid, picks)
    if verb == "flip":
        return _flip(d, me, d.mon(cid))
    if verb == "call":
        return _call(d, me, cid)
    if verb == "guess":
        p = odds(d, me, d.spell(cid))[picks[0]]
        return p * 0.95 - (1 - p) * pain(d.lp[me], Y.GUESS_COST) - 0.05
    return _turned(d, me, d.mon(cid))


def _turned(d: Duel, me: int, m: Mon) -> float:
    """Standing up is for what it can strike then. Lying down spares the life an attack on it would cost, once there is nothing
    it could strike."""
    atk = Y.attack_of(d, m)
    if m.pos != ATK:
        return _prey(d, 1 - me, atk) - 0.3
    foe_top = top_attack(d, 1 - me)
    if foe_top <= atk or has_prey(d, me, m):
        return -0.4
    return min(1.0, 0.5 * pain(d.lp[me], foe_top - atk)) + (0.1 if Y.defence_of(d, m) > atk else 0.0)


def has_prey(d: Duel, me: int, m: Mon) -> bool:
    """Whether there is something it might still strike this turn."""
    atk = Y.attack_of(d, m)
    return atk > 0 and Y.why_no_attack(d, m) is None and (_prey(d, 1 - me, atk) > 0 or any([x.pos == SET for x in d.mons(1 - me)]))


def _prey(d: Duel, foe: int, atk: int) -> float:
    """The best of what lies open on ``foe``'s side for a monster of ``atk`` to strike in what is left of the turn."""
    if d.phase == "after":
        return 0.0
    return max([body(d, x) for x in d.up(foe) if (Y.attack_of(d, x) if x.pos == ATK else Y.defence_of(d, x)) < atk],
               default=0.4 if atk and not d.mons(foe) else 0.0)


def odds(d: Duel, me: int, b: Any) -> dict[str, float]:
    """How likely each guess at their face-down card is right."""
    w = {n: guess(d, CARDS[n], b) * Y.unseen(d, 1 - me, n) for n in Y.could_hide(d, 1 - me) if Y.may_be(CARDS[n], b)}
    total = sum(w.values()) or 1.0
    return {what: sum(v for n, v in w.items() if Y.guessed_right(CARDS[n], what)) / total for what in Y.GUESSES}


def fear_of(d: Duel, me: int) -> float:
    """How much an attacker is risked for each attack into their face-down cards."""
    n = sum(1 for b in d.back[1 - me] if b is not None and not b.up and b.born < d.turn)
    return 0.13 * n if n < 4 else 0.45


# ------------------------------------------------------------------------------------------------ the quick player

HABITS: dict[str, float] = json.loads(Path(__file__).with_name("habits.json").read_text())
"""What the quick player learned from watching Hard choose (``scripts/table/duel_learn.py``): how much a first look counts
for each kind of move, and what each card's moves are worth beyond it."""
VERBS = ("summon", "set", "play", "use", "flip", "turn", "guard", "call", "answer")
LOOKS = {verb: HABITS.get(f"look:{verb}", 3.0) for verb in (*VERBS, "attack", "pick")}
LEANS = {verb: {name: HABITS.get(f"{verb}:{name}", 0.0) for name in CARDS} for verb in VERBS}
CLOSES = {verb: HABITS.get(f"closes:{verb}", 0.0) for verb in VERBS}
ENDS = {phase: HABITS.get(f"end:{phase}", 0.0) for phase in ("main", "battle", "after")}
PASSES = {what: HABITS.get(f"pass:{what}", 0.0) for what in ("chain", "attack", "summon", "end", "")}
HOWS = ("direct", "dark", "wins", "trade", "loses", "bounce")
ATTACKS, FEARS = ([HABITS.get(f"{what}:{how}", 0.0) for how in HOWS] for what in ("attack", "fear"))


def lean(d: Duel, me: int, move: Move, v: float) -> float:
    """How much the quick player is drawn to a move that looks ``v`` cards good."""
    verb, cid, picks = move
    if verb == "pass":
        return PASSES["chain" if d.chain else d.moment[0] if d.moment else ""]
    if verb == "end":
        return ENDS[d.phase]
    if verb == "guess":
        return 3.0 * v
    ends = d.phase == "battle" and d.ask.kind == "main" and Y.ends_battle(d, move)
    if verb == "turn" and d.mon(cid).pos == ATK:
        verb = "guard"
    s = LOOKS[verb] * (2.0 if v > 2.0 else -2.0 if v < -2.0 else v)
    if verb == "pick":
        return s
    if verb == "attack":
        how = 0
        if picks:
            t = d.mon(picks[0])
            if t.pos == SET and t.id not in d.known:
                how = 1
            else:
                c = Y.clash_of(d, d.mon(cid), t)
                how = (3 if c.attacker_falls else 2) if c.target_falls else 4 if c.attacker_falls else 5
        live = 0
        for b in d.back[1 - me]:
            if b is not None and not b.up and b.born < d.turn:
                live += 1
        return s + ATTACKS[how] + FEARS[how] * min(live, 4)
    s += LEANS[verb][d.name[cid]]
    if ends:
        s += CLOSES[verb]
    return s


def quick(d: Duel, rng: Any, taught: bool = True) -> Move:
    """A sensible move at once, a little different each time; by its first look alone unless it was ``taught``."""
    listed = d.ask.moves if d.ask.kind != "main" else [m for m in Y.moves(d) if m[0] != "guess"]
    if len(listed) == 1:
        return listed[0]
    me, noise = d.ask.seat, rng.random
    best, top = listed[0], -99.0
    for move, v in zip(listed, look(d, listed)):
        s = lean(d, me, move, v) + 0.4 * noise() if taught else v + 0.12 * noise()
        if s > top:
            best, top = move, s
    return best


def look(d: Duel, listed: list[Move]) -> list[float]:
    """How good each move of this decision looks at first sight, in cards."""
    ask, me = d.ask, d.ask.seat
    if ask.kind == "main":
        fear = fear_of(d, me)
        return [rate(d, me, m, fear) for m in listed]
    if ask.kind == "respond":
        return [LET_BE if m[0] == "pass" else _answer(d, me, m) for m in listed]
    return [_pick(d, me, ask.about, m) for m in listed]


def _answer(d: Duel, me: int, move: Move) -> float:
    v = PLAY[d.name[move[1]]](d, me, move[1], move[2])
    if d.chain and any(l[1] != me and l[4] and move[1] in l[5] for l in d.chain):
        v += 0.75  # it is lost anyway
    return v


def _pick(d: Duel, me: int, about: tuple, move: Move) -> float:
    if not move[2]:
        return 0.0
    cid, what = about[:2]
    p = move[2][0]
    if what in ("discard", "limit"):
        return -keep(d, me, p)
    if what == "hero" and d.side(p) >= 0:
        return _hit(d, me, p)
    if what in ("take", "hero"):
        return keep(d, me, p) + (0.3 if d.card(p).level <= 4 else 0)
    if what == "summon":
        card = d.card(p)
        return 0.3 + card.atk / 2200 + 1.6 * _EXTRA.get(card.name, 0.0)
    if what == "banish":
        return -0.1 * d.card(p).atk / 1000 if any(p in g for g in d.grave) else _hit(d, me, p)
    if what == "banish both":
        return body(d, d.mon(p)) - body(d, d.mon(cid)) * 0.8
    if what in ("destroy", "tribute", "send back", "turn down"):
        return _hit(d, me, p) if d.side(p) != me else _hit(d, me, p) - 0.2
    if what == "lay":
        return 0.35 if d.card(p).answers else 0.0
    if what == "steal":
        return 1.0 if p == "hand" else 0.1
    if what.startswith("pay "):  # Messenger of Peace: whom it holds back
        held = [sum(Y.attack_of(d, m) for m in d.up(s) if m.pos == ATK and Y.attack_of(d, m) >= 1500) for s in (me, 1 - me)]
        return 0.4 + (held[1] - held[0]) / 2500
    return 1.0


READS: dict[str, float] = json.loads(Path(__file__).with_name("reads.json").read_text())
"""What our bots lay face-down, by card, and what each card lets pass, seen in their matches (``scripts/table/duel_learn.py``)."""
LIES = {name: READS.get(f"back:{name}", -0.5) for name in CARDS}
HIDES = {name: READS.get(f"mon:{name}", 0.0) for name in CARDS}
_ANSWERS_A_CARD = frozenset(("chain", "spell", "trap", "stays", "hit"))


def guess(d: Duel, card: Card, thing: Any) -> float:
    """How likely a face-down card is this one, from what it has let pass."""
    if isinstance(thing, Mon):
        return math.exp(HIDES[card.name])
    v: float = LIES[card.name]
    if thing.seen:
        passed: dict[str, int] = {}
        for kind, size in thing.seen:
            if kind == "chain":
                if card.answers & _ANSWERS_A_CARD:
                    passed["chain"] = passed.get("chain", 0) + 1
            elif kind in card.answers:
                kind = kind + "+" if kind != "end" and size >= 1500 else kind
                passed[kind] = passed.get(kind, 0) + 1
        for kind, n in passed.items():
            v += min(n, 3) * (READS.get(f"stay:{kind}", 0.0) + READS.get(f"stay:{card.name}:{kind.rstrip('+')}", 0.0))
    return math.exp(v)


def play_out(d: Duel, rng: Any, until: int, taught: bool = True) -> None:
    """Both sides move at once until turn ``until`` begins or the match ends."""
    for _ in range(400):
        if d.over is not None or d.turn >= until:
            return
        Y.take(d, quick(d, rng, taught))


__all__ = ["worth", "quick", "play_out", "guess", "keep", "body", "look", "lean", "odds", "has_prey"]
