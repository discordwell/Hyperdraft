"""A quick player for both sides of SCP: rules of thumb over what its seat may know, about 40 microseconds a move.

The searching bot (``bot.py``) plays turns out with it, on both sides, so it must be sensible and must not peek: at a
face-down card it sees only what the other side sees. Its numbers (``GUARD``, ``THIEF``) were found by letting the two
sides improve against each other. The unit is an action.
"""
from __future__ import annotations

import math
from typing import Any, Optional

from src.engine.scp_core import (ALARM, BAIL, CREW, DOOR, DOORS_EACH, GUARDS, MONSTER, MOST_HEAT, OFFICE, SHOT, TARGET, THIEVES, TRAP,
                                 WALL, Move, Site)

GUARD: dict[str, Any] = dict(money=0.652, bank=0.893, lie=4.98, liecell=0.797, moncell=1.71, wide=0.0683, lieheat=0.0502, monheat=0.613,
             heatrand=-0.00389, doors=1.93, stack=-0.693, office=-0.638, close=4.52, bluffclose=0.395, keep=0.00658, bare=-0.00153)
THIEF: dict[str, Any] = dict(money=0.555, card=1.08, risk=3.46, point=0.415, deny=6.7, bank=8.95, hand=3.8, office=-0.067,
             unknown=1.94, b0=0.0255, bheat=-0.181, bnight=-0.273, bdoor=0.52, bmoved=-0.287, bpool=0.508, bias=0.452,
             balarm=-0.294, bstop=-0.213, bnear=-0.805)


END: Move = ("end",)


# ------------------------------------------------------------------ what the thieves make of a laid card
def pool(s: Site) -> tuple[float, float, list[int]]:
    """Of the guards' cards the thieves have not seen: the share that are monsters, their mean worth, what each needs."""
    n = m = w = 0
    need: list[int] = []
    cards, seen = s.cards, s.seen
    for zone in (s.deck[GUARDS], s.hand[GUARDS], [c.card for c in s.cells if c.card >= 0]):
        for c in zone:
            if c not in seen:
                n += 1
                card = cards[c]
                if card.kind == MONSTER:
                    m += 1
                    w += card.worth
                    need.append(card.need)
    if not m:
        return 0.0, 2.0, need
    return m / n, w / m, need


def since_shown(s: Site) -> Optional[tuple[float, float]]:
    """What the thieves can say of the cards that have left the guards' hand face down since they saw into it: the share of monsters
    among all that lay there and has come to it since, and the most that leaves for each cell. What lies there cannot be more
    monsters than there were: of four cards they had been shown, no monster among them, two were laid as lies, and were
    believed like any other card (2026-12-24). None: nothing they have seen there is out of their sight."""
    known = s.unplaced()
    if not known:
        return None
    cards, seen, since = s.cards, s.seen, s.since
    places = sum(c not in seen for c in s.hand[GUARDS])
    cells = sum(c.card in since and c.card not in seen for c in s.cells)
    if not cells:
        return None
    doors = sum(d in since and d not in seen and d not in s.shut for c in s.cells for d in c.doors)
    rest = [c for zone in (s.deck[GUARDS], s.hand[GUARDS], [c.card for c in s.cells if c.card >= 0]) for c in zone if c not in seen and c not in known]
    share = sum(cards[c].kind == MONSTER for c in rest) / len(rest) if rest else 0.0
    others = places + cells - (len(known) - min(doors, sum(bool(cards[c].door) for c in known)))
    monsters = sum(cards[c].kind == MONSTER for c in known) + max(0, others) * share
    return min(1.0, monsters / (places + cells)), min(1.0, monsters / cells)


def belief(s: Site, place: int, p: dict, pooled: tuple[float, float, list[int]]) -> float:
    """The chance, to the thieves, that a monster lies in ``place``. In a world somebody dealt, ``p["peek"]`` moves it that
    far to the truth: so thieves are played who read a site better than this rule of thumb does."""
    chance = _guess(s, place, p, pooled)
    if "peek" in p:
        chance += p["peek"] * ((1.0 if s.cards[s.cells[place].card].kind == MONSTER else 0.0) - chance)
    return chance


def _guess(s: Site, place: int, p: dict, pooled: tuple[float, float, list[int]]) -> float:
    """One hot enough to be locked up would have been, if
    it lay there before the guards' last turn. A closed alarm stops nobody and makes a lie burn more, so it is mostly a
    liar who has paid for it; and guards who lose by one more theft seldom leave a monster to be stolen."""
    share = pooled[0]
    cell = s.cells[place]
    if cell.card in s.seen:
        return 1.0 if s.cards[cell.card].kind == MONSTER else 0.0
    if "read" in p:  # somebody who read the site better before this turn's play began (``read.py``), good for this turn
        turn, known = p["read"]
        if turn == s.turn and place in known and known[place][0] == cell.laid:
            return known[place][1]
    most = 1.0
    if "shown" in p and cell.card in s.since:
        held = since_shown(s)
        if held is not None:
            share, most = held
    if share <= 0:
        return 0.0
    if cell.laid < s.turn - 1 - (s.seat == GUARDS):
        still = sum(n > cell.heat for n in pooled[2]) / len(pooled[2])
        if not still:
            return 0.0
        share = share * still / (share * still + 1 - share)
    if share >= 1:
        return 1.0
    alarms = stops = 0
    for d in cell.doors:
        if d in s.shut:
            if s.cards[d].door == ALARM:
                alarms += 1
            else:
                stops += 1
    left = TARGET[THIEVES] - s.score[THIEVES]
    near = 1.0 if left <= 2 else .5 if left <= 4 else 0.0
    z = (p["b0"] + p["bheat"] * (cell.heat - 2) + p["bnight"] * ((s.turn - cell.laid) // 2 - 1) + p["bdoor"] * (len(cell.doors) - 1)
         + (p["bmoved"] if cell.moved == s.turn - 1 else 0.0) + p["bpool"] * math.log(share / (1 - share))
         + p["balarm"] * alarms + p["bstop"] * stops + p["bnear"] * near)
    return min(most, 1 / (1 + math.exp(-z))) if z > -30 else 0.0


def _urgent(s: Site, side: int) -> float:
    """How much more a point is worth to ``side`` as it nears its target."""
    left = TARGET[side] - s.score[side]
    return 2.2 if left <= 2 else 1.4 if left <= 4 else 1.0


def way_cost(s: Site, door: int, place: int, p: dict, chance: float) -> tuple[float, Optional[tuple], int, int]:
    """The thieves' cheapest way past a closed door: (cost, move, money, cards); cost 99 when there is none."""
    purse = s.money[THIEVES] + (s.run.purse if s.run is not None else 0)
    best: tuple[float, Optional[tuple], int, int] = (99.0, None, 0, 0)
    for c in s.breakers(door):
        n = s.toll(door, c, place)
        if n <= purse:
            k = n * p["money"]
            if s.cards[c].key == "venn":
                k -= 0.8
            if k < best[0]:
                best = (k, ("break", c), n, 0)
    kind = s.cards[door].door
    hand = len(s.hand[THIEVES])
    if not s.holds(door):
        n = s.bite(door, place)
        if kind == SHOT:
            k = n * p["card"] + (p["risk"] * (n - hand + 1) if n >= hand else 0) + (60 if n > hand else 0)
            if s.cards[door].key == "team":
                k += 2
            if k < best[0]:
                best = (k, ("take",), 0, n)
        else:
            k = n * p["card"] * (1 - chance) + .3 * n
            if k < best[0]:
                best = (k, ("take",), 0, 0)
    for c in s.table[THIEVES]:
        f = s.cards[c].on.get("way")
        if f is not None and f(s, c, door, place):
            key, n = s.cards[c].key, 0
            if key == "redline":
                n = 2
                k = n * p["card"] * .7 + (p["risk"] * (n - hand + 1) if n >= hand else 0) + (60 if n > hand else 0)
            else:
                k = 1.6 if key == "borrowedlock" else 1.0
            if k < best[0]:
                best = (k, ("way", c), 0, n)
    return best


def warms(s: Site, door: int, place: int, move: Optional[tuple]) -> int:
    """The heat this way past a closed door puts on what lies behind it: a lie there burns that much more."""
    return s.bite(door, place) if move == ("take",) and s.cards[door].door == ALARM else 0


def inside(s: Site, place: int, p: dict, chance: float, worth: float, cards: int = 0, heat: int = 0, called: bool = False) -> float:
    """What opening the last door is worth to the thieves, ``cards`` lost and ``heat`` added on the way."""
    hand = len(s.hand[THIEVES]) - cards
    if place == OFFICE:
        share = worth_office(s, chance)
        lose = heat * p["card"] + (40 if heat > hand else 0)
        won = p["office"] * 2 + (p["store"] * out_of_store(s, p) if share and p.get("store") else 0.0)
        return share * won - (1 - share) * lose
    cell = s.cells[place]
    takes = 0 if called else s.lie_takes(-1, cell.heat + heat)
    paid = s.bought_off(takes)
    n = takes - paid
    lose = BAIL * paid * p["money"] + n * p["card"] + (p["risk"] * (n - hand + 1) if n >= hand else 0) + (22 if n > hand else 0)
    near = min(1.0, (cell.heat + heat + 1) / 3)
    if cell.card in s.seen:
        worth = s.worth(cell.card, THIEVES) if s.cards[cell.card].kind == MONSTER else worth
    win = worth * p["point"] * _urgent(s, THIEVES) + near * worth * p["deny"] * _urgent(s, GUARDS)
    left = TARGET[THIEVES] - s.score[THIEVES]
    if "last" not in p:
        win += 12 if worth >= left else 0
    elif left <= 4:  # by how many of the monsters it may be would win the match, not by whether their average would
        win += 12 * p["last"] * (float(worth >= left) if cell.card in s.seen else enough_for(s, left))
    return chance * win + (1 - chance) * (.4 * cell.heat - lose + (cell.heat * p["money"] if called else 0))


def out_of_store(s: Site, p: dict) -> float:
    """What a monster out of the office is worth to the thieves. One in a cell the guards were about to lock up as well: here they lose
    what they could have laid some day, a third of that."""
    left = TARGET[THIEVES] - s.score[THIEVES]
    there = s.hand[GUARDS] if s.watch[THIEVES] else [c for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
                                                    if c not in s.seen]
    worths = [s.cards[c].worth for c in there if s.cards[c].kind == MONSTER]
    if not worths:
        return 0.0
    mean = sum(worths) / len(worths)
    return mean * (p["point"] * _urgent(s, THIEVES) + p["deny"] / 3 * _urgent(s, GUARDS)) + 12 * sum(w >= left for w in worths) / len(worths)


def enough_for(s: Site, left: int) -> float:
    """The share of the monsters the thieves have not seen that are worth ``left`` points or more."""
    worths = [s.cards[c].worth for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
              if c not in s.seen and s.cards[c].kind == MONSTER]
    return sum(w >= left for w in worths) / len(worths) if worths else 0.0


def worth_office(s: Site, share: float) -> float:
    hand = s.hand[GUARDS]
    if s.watch[THIEVES]:
        return sum(s.cards[c].kind == MONSTER for c in hand) / len(hand) if hand else 0.0
    return share if hand else 0.0


CARRY = 3  # what the thieves pay to take the Basement Ocean with them
NO_WAY = -9.0  # a break-in that gets nowhere


def needs_carrying(s: Site, place: int) -> bool:
    """Whether the thieves know that the Basement Ocean lies there: without the money for it a break-in is for nothing."""
    c = s.cells[place].card
    return place != OFFICE and c in s.seen and s.cards[c].key == "ocean"


def ways_past(s: Site) -> float:
    """How many closed doors the thieves can walk past this turn whatever door it is; one who only takes shots counts half."""
    n = 0.0
    for c in s.table[THIEVES]:
        key = s.cards[c].key
        if key == "borrowedlock" or key == "redline" and c not in s.once and len(s.hand[THIEVES]) > 2:
            n += 1
        elif key == "king":
            n += .5
    return n


def break_in_value(s: Site, place: int, p: dict, pooled: tuple[float, float, list[int]], called: bool = False, dark: bool = False,
                   skip: int = -1, lend: int = 0) -> float:
    """What a break-in into ``place`` is worth, its action not counted, to thieves with ``lend`` more money than they have."""
    share, worth, _need = pooled
    chance = share if place == OFFICE else belief(s, place, p, pooled)
    cost = 0.0
    money = cards = hot = 0
    ok = 1.0
    purse = s.money[THIEVES] + lend
    doors = s.cells[place].doors
    funds = s.money[GUARDS]
    walls = any(WALL in s.cards[c].breaks for c in s.table[THIEVES])
    past = 0.0 if walls or "past" not in p else p["past"] * ways_past(s)
    for i, d in enumerate(doors):
        if len(doors) - 1 - i == skip:
            continue
        if d in s.shut:
            k, m, n, burn = way_cost(s, d, place, p, chance)
            if k >= 60:
                return NO_WAY
            warm = warms(s, d, place, m)
            hot += warm
            cost += k - warm * p["card"] * (1 - chance)  # ``inside`` counts what the heat burns
            money += n
            cards += burn
            if money > purse:
                return NO_WAY
        elif not dark and funds > 0:
            q = min(1.0, funds / 3) * p["unknown"]
            cost += .9 * q
            if not walls:
                got = min(1.0, past)  # of this door they can walk past, should it be closed
                past -= got
                cost += .7 * got * min(1.0, q)
                ok *= 1 - .4 * q * (1 - got)
    if needs_carrying(s, place):
        if purse - money < CARRY:
            return NO_WAY
        cost += CARRY * p["money"]
    v = inside(s, place, p, chance, worth, cards, hot, called) - cost
    return v * ok - (1 - ok) * 1.0


# ------------------------------------------------------------------ the thieves' turn
def _gear_value(s: Site, c: int) -> float:
    key = s.cards[c].key
    if any(s.cards[x].key == key for x in s.table[THIEVES]) and key != "borrowedlock":
        return 0.4 if key in ("van", "safehouse") else -1
    late = max(0.0, 1 - s.turn / 30)
    return {"halokey": 2.6, "van": 2.8, "briefcase": 2.4, "borrowedlock": 2.0, "safehouse": 2.8, "redstring": 2.6,
            "chapel": 2.4, "motorcade": 1.8, "benefactor": 2.4}[key] * (.5 + .7 * late)


def _burn_value(s: Site, c: int) -> float:
    """What it is worth to the thieves that this card of their hand burns: some cards want to."""
    return {"bell": 1.6, "injury": 1.2, "god": .2}.get(s.cards[c].key, -.35 * _keep_value(s, c))


def _crew_value(s: Site, c: int) -> float:
    have = {b for x in s.table[THIEVES] for b in s.cards[x].breaks}
    new = [b for b in s.cards[c].breaks if b not in have]
    if s.cards[c].key == "king":
        return 1.5
    if not new:
        better = any(b in s.cards[c].breaks and s.cards[x].power + 2 <= s.cards[c].power
                     for x in s.table[THIEVES] for b in s.cards[x].breaks)
        return 1.0 if better else -1.0
    up = {s.cards[d].door for cell in s.cells for d in cell.doors if d in s.shut}
    return 3.0 + .8 * len(new) + (1.0 if any(b in up for b in new) else 0.0) + (.6 if WALL in new else 0.0)


def thieves_main(s: Site, r: Any, p: dict) -> tuple:
    cards, money, hand = s.cards, s.money[THIEVES], s.hand[THIEVES]
    acts = s.acts
    if acts <= 0 and "free runs" not in s.once and not any("use" in cards[c].on for c in s.table[THIEVES]):
        return ("end",)
    pooled = pool(s)
    rnd = r.random
    best, pick = 0.05, END
    laid = s.laid()
    runs = {}

    def offer(v: float, m: tuple) -> None:
        nonlocal best, pick
        v += rnd() * .5
        if v > best:
            best, pick = v, m

    for place in laid + [OFFICE]:
        if s.run_refusal(place) is None:
            v = runs[place] = break_in_value(s, place, p, pooled) + p["bias"]
            if acts >= s.run_cost(place):
                offer(v + 1 - s.run_cost(place), ("run", place))
    if acts > 0:
        offer(max(.2, 1.0 + (1.0 if money < p["bank"] else 0) - .12 * money), ("gain",))
        offer(.9 + .55 * (p["hand"] - len(hand)), ("draw",))
    last = "last" in p and TARGET[THIEVES] - s.score[THIEVES] <= 4
    if acts > 1 and (last or money < CARRY):  # first the money, then the Ocean, or a door before what may win the match
        for place in runs:
            if runs[place] <= NO_WAY + p["bias"] and (last or needs_carrying(s, place)):
                offer(break_in_value(s, place, p, pooled, lend=2 * (acts - 1)) - .5, ("gain",))
    for c in hand:
        card = cards[c]
        if acts <= 0 or card.cost > money:
            continue
        key, kind = card.key, card.kind
        cost = card.cost * p["money"]
        if kind == CREW:
            offer(_crew_value(s, c) - cost * .6, ("play", c))
        elif kind == "gear":
            offer(_gear_value(s, c) - cost * .6, ("play", c))
        elif key == "sprint":
            if len(s.deck[THIEVES]) >= 5:
                offer(2.6 + .5 * (p["hand"] - len(hand)), ("play", c))
        elif key == "bell":
            offer(1.6 + .5 * (p["hand"] - len(hand)), ("play", c))
        elif key == "press":
            for place in laid:
                if s.cells[place].card not in s.seen:
                    offer(1.9 + .3 * s.cells[place].heat + (.5 if money < p["bank"] else 0), ("play", c, place))
        elif key == "injury":
            x = max((x for x in hand if x != c), key=lambda x: _burn_value(s, x) + rnd() * .3, default=-1)
            if x >= 0:
                offer(1.4 + (1 if money < p["bank"] else 0) - .12 * money + _burn_value(s, x), ("play", c, x))
        elif key == "god":
            if len(hand) > 1:
                offer(sum(_burn_value(s, x) + .5 for x in hand if x != c) - cost, ("play", c))
        elif key == "shepherd":
            if len(s.gone[THIEVES]) >= 2:
                offer(2.2 + .3 * (p["hand"] - len(hand)), ("play", c))
        elif key == "embassy":
            if len({b for x in s.table[THIEVES] for b in cards[x].breaks}) < 3 and any(
                    cards[x].kind == CREW and cards[x].cost <= money for x in s.deck[THIEVES]):
                offer(3.4, ("play", c))
        elif key == "photograph":
            for place in laid:
                if s.cells[place].card not in s.seen:
                    offer(2.0 + .5 * s.cells[place].heat, ("play", c, place))
        elif key == "oracle":
            for place in laid:
                v = break_in_value(s, place, p, pooled, called=True)
                if v > runs.get(place, 0) + .8:
                    offer(v, ("play", c, place))
        elif key == "blackout":
            for place in runs:
                closed = sum(d in s.shut for d in s.cells[place].doors)
                if len(s.cells[place].doors) - closed >= 1 and s.money[GUARDS] > 0:
                    offer(break_in_value(s, place, p, pooled, dark=True) - cost, ("play", c, place))
        elif key == "sideways":
            for place in runs:
                doors = s.cells[place].doors
                worst, at = 0.0, -1
                for i, d in enumerate(doors):
                    k = min(6.0, way_cost(s, d, place, p, .5)[0]) if d in s.shut else (.9 if s.money[GUARDS] else 0)
                    if k > worst:
                        worst, at = k, len(doors) - 1 - i
                if at >= 0 and worst > 1.2:
                    offer(break_in_value(s, place, p, pooled, skip=at) - cost, ("play", c, (place, at)))
        elif key == "coldtrail":
            for place in laid:
                if s.cells[place].heat:
                    offer(.55 * s.cells[place].heat - cost + (1.0 if s.cells[place].heat >= 2 else 0), ("play", c, place))
        elif key == "fire":
            for place in range(len(s.cells)):
                for i, d in enumerate(s.cells[place].doors):
                    if d in s.shut and cards[d].key != "front":
                        offer(1.0 + .35 * s.strength(d, place) + (.6 if place in laid else 0) - cost, ("play", c, (place, i)))
        elif key == "riot":
            offer(.42 * min(4, s.money[GUARDS]) + .6 - cost, ("play", c))
        elif key == "picket":
            offer(1.7, ("play", c))
        elif key == "stampede":
            good = sorted((v for v in runs.values() if v > 0), reverse=True)
            if len(good) >= 2 and "free runs" not in s.once:
                offer(sum(good[:3]) * .5 + .4 * len(good), ("play", c))
    for c in s.table[THIEVES]:
        if c in s.once or "use" not in cards[c].on:
            continue
        if cards[c].key == "briefcase":
            if len(hand) > 2 and money < p["bank"]:
                x = min(hand, key=lambda x: _keep_value(s, x) + rnd() * .3)
                offer(2.6 - .2 * money + .4 * (len(hand) - 4) - .5 * _keep_value(s, x), ("use", c, x))
        elif money >= cards[c].on.get("use_cost", 0):
            hidden = [q for q in laid if s.cells[q].card not in s.seen]
            if hidden:
                offer(2.4, ("use", c, max(hidden, key=lambda q: s.cells[q].heat + rnd())))
    return pick


def thieves_door(s: Site, r: Any, p: dict) -> tuple:
    run = s.run
    door = run.path[run.at]
    pooled = pool(s)
    chance = pooled[0] if run.place == OFFICE else belief(s, run.place, p, pooled)
    cost, move, _money, burn = way_cost(s, door, run.place, p, chance)
    hot = warms(s, door, run.place, move)
    rest = 0.0
    for d in run.path[run.at + 1:]:
        if d in s.shut:
            k, m, _n, _b = way_cost(s, d, run.place, p, chance)
            rest += min(8.0, k)
            hot += warms(s, d, run.place, m)
    rest -= hot * p["card"] * (1 - chance)  # ``inside`` counts what the heat burns
    if move is None:
        return ("back",) if not run.trapped else s.moves()[0]
    if run.trapped:
        return move
    v = inside(s, run.place, p, chance, pooled[1], burn, run.heat + hot, run.called) - cost - rest + .8
    return move if v > 0 else ("back",)


def thieves_last(s: Site, r: Any, p: dict) -> tuple:
    run = s.run
    pooled = pool(s)
    chance = pooled[0] if run.place == OFFICE else belief(s, run.place, p, pooled)
    return ("open",) if inside(s, run.place, p, chance, pooled[1], 0, run.heat, run.called) + .3 > 0 else ("back",)


# ------------------------------------------------------------------ the guards' turn
def _site(s: Site, place: int) -> float:
    """How well a place is guarded, to the guards' eye."""
    v = 0.0
    for d in s.cells[place].doors:
        v += 1.0 + .12 * s.strength(d, place) + (.4 if d in s.shut else 0)
    return v


def guards_main(s: Site, r: Any, p: dict) -> tuple:
    cards, money, hand, acts = s.cards, s.money[GUARDS], s.hand[GUARDS], s.acts
    cells = s.cells
    if acts <= 0 and s.lay_cost():
        return ("end",)
    rnd = r.random
    laid = s.laid()
    ready = None
    for q in laid:
        x = cells[q].card
        if cards[x].kind == MONSTER and cells[q].laid < s.turn:
            short = max(0, s.need(x, q) - cells[q].heat)
            if short == 0:
                if acts > 0:
                    return ("lock", q)
            elif short + 1 <= acts:
                w = s.worth(x, GUARDS) - .1 * short
                if ready is None or w > ready[0]:
                    ready = (w, q)
    if ready is not None:
        return ("heat", ready[1])
    best, pick = 0.05, END

    def offer(v: float, m: tuple) -> None:
        nonlocal best, pick
        v += rnd() * .7
        if v > best:
            best, pick = v, m

    monsters = [c for c in hand if cards[c].kind == MONSTER]
    if acts > 0:
        offer(max(.2, 1.0 + (1.2 if money < p["bank"] else 0) - .12 * money), ("gain",))
        offer(1.3 + .3 * (4 - len(hand)), ("draw",))
    # what to lay, and where
    empty = [q for q in range(1, len(cells)) if cells[q].card < 0]
    if empty and acts >= s.lay_cost():
        spot = max(empty, key=lambda q: _site(s, q) + rnd() * .6)
        guard = _site(s, spot)
        full = len(laid)
        bonus = 1 - s.lay_cost()
        # behind The Aftercare Ward a card comes in with this much heat, and Hard's guards know that each saves them an action (2026-12-24)
        warm = len(s.won[THIEVES]) if "warm" in p and any(cards[x].key == "ward" for x in s.table[GUARDS]) else 0
        for c in monsters:
            card = cards[c]
            offer(p["moncell"] - p["wide"] * full + .35 * min(guard, 4) - p["bare"] * (guard < 1) * card.worth * .5
                  - .15 * card.need + (p["warm"] * min(warm, card.need) if warm else 0.0) + bonus, ("lay", c, spot))
        if rnd() < p["lie"]:
            lies = [c for c in hand if cards[c].kind != MONSTER]
            if lies:
                c = max(lies, key=lambda x: (3 if cards[x].kind == TRAP else 0) + rnd() * 2 - (1.5 if cards[x].cost else 0))
                offer(p["liecell"] - p["wide"] * full + (.6 if cards[c].kind == TRAP else 0) + bonus, ("lay", c, spot))
    # doors
    if acts > 0:
        doors = [c for c in hand if cards[c].door]
        if doors:
            spots = []
            for q in range(len(cells)):
                n = len(cells[q].doors)
                if n < DOORS_EACH:
                    x = cells[q].card
                    want = p["doors"] - p["stack"] * n
                    if q == OFFICE:
                        want += p["office"] * len(monsters) - 1.0
                    elif x >= 0:
                        want += 1.2 if cards[x].kind == MONSTER else .5
                    spots.append((want, q))
            if spots:
                want, q = max(spots, key=lambda t: t[0] + rnd() * .5)
                offer(want, ("door", max(doors, key=lambda d: cards[d].strength * .3 + rnd() * 2 - max(0, cards[d].cost - money)), q))
    # heat
    if acts > 0:
        for q in laid:
            x = cells[q].card
            real = cards[x].kind == MONSTER
            level = (p["monheat"] if real else p["lieheat"]) + (rnd() - .5) * 2 * p["heatrand"]
            if real:
                level = min(level, s.need(x, q))
            if cells[q].heat < min(level, MOST_HEAT):
                offer(2.7 - .2 * cells[q].heat, ("heat", q))
    # the other cards
    if acts > 0:
        for c in hand:
            card = cards[c]
            key, kind = card.key, card.kind
            if card.cost > money or kind in (MONSTER, DOOR, TRAP):
                continue
            cost = card.cost * p["money"] * .6
            if kind == "post":
                if any(cards[x].key == key for x in s.table[GUARDS]) and key not in ("budget", "auditor"):
                    continue
                late = max(0.0, 1 - s.turn / 30)
                offer({"budget": 3.0, "archivist": 2.2, "theatre": 2.4, "anchor": 3.2, "intake": 3.4, "auditor": 2.4,
                       "janitor": 2.2, "annex": 3.0, "ward": 1.6 + .8 * len(s.won[THIEVES])}[key] * (.5 + .7 * late) - cost, ("play", c))
            elif key == "coverstory":
                offer(3.2 + (1 if money < p["bank"] else 0) - .15 * money - .3 * len(monsters), ("play", c))
            elif key == "deepwell":
                offer(1.9 + (1.0 if not monsters else 0), ("play", c))
            elif key == "directive":
                offer(2.4 - cost, ("play", c))
            elif key == "bonfire":
                offer(2.0 if not monsters and len(hand) >= 3 else -1, ("play", c))
            elif key == "broadcast":
                n = 1 + min(2, s.flags.get("runs", 0))
                offer(.9 * n - cost + (30 if n > len(s.hand[THIEVES]) else 0) + (1 if len(s.hand[THIEVES]) <= 3 else 0), ("play", c))
            elif key == "drill":
                for q in laid:
                    x = cells[q].card
                    real = cards[x].kind == MONSTER
                    lack = s.need(x, q) - cells[q].heat if real else 0
                    v = 1.2 + .7 * min(3, lack) if real else 1.0 + (.8 if cells[q].heat <= 1 else 0)
                    if real and cells[q].laid < s.turn and lack <= 3 and acts >= 2:
                        v += 4
                    offer(v - cost, ("play", c, q))
            elif key == "lockdown":
                for q in range(len(cells)):
                    price = sum(cards[d].cost + .5 for d in cells[q].doors if d not in s.shut)
                    if price and (q == OFFICE or cells[q].card >= 0):
                        offer(price * .8 + (.8 if q and cards[cells[q].card].kind == MONSTER else 0) - cost, ("play", c, q))
            elif key == "rotation":
                for a in laid:
                    for b in laid:
                        if a < b:
                            offer(_rotation(s, a, b), ("play", c, (a, b)))
            elif key == "relocation":
                for q in laid:
                    x = cells[q].card
                    if cards[x].kind != MONSTER:
                        offer(.3 + .75 * cells[q].heat + (.8 if money < p["bank"] else 0), ("play", c, q))
            elif key == "rewrite":
                if empty and s.won[THIEVES]:
                    spot = max(empty, key=lambda q: _site(s, q))
                    x = max(s.won[THIEVES], key=lambda y: s.plus.get(y, 1))
                    offer(1.6 * s.plus.get(x, 1) + .5 * min(3, _site(s, spot)) - cost, ("play", c, (x, spot)))
        for c in s.table[GUARDS]:
            if cards[c].key == "archivist" and c not in s.once:
                for q in laid:
                    x = cells[q].card
                    if cards[x].kind != MONSTER and cells[q].heat >= 2:
                        for m in monsters:
                            offer(2.0 + .5 * min(cells[q].heat, s.need(m)) + .4 * cards[m].worth, ("use", c, (q, m)))
    return pick


def _rotation(s: Site, a: int, b: int) -> float:
    """What it is worth to let the cards in two cells change places."""
    def now(q: int, x: int, laid: int) -> float:
        if s.cards[x].kind != MONSTER:
            return .25 * s.cells[q].heat
        lack = s.need(x) - s.cells[q].heat
        w = s.cards[x].worth
        return w * (3.0 if lack <= 0 and laid < s.turn else 1.4 - .35 * max(0, lack)) + .3 * _site(s, q)
    A, B = s.cells[a], s.cells[b]
    return now(a, B.card, B.laid) + now(b, A.card, A.laid) - now(a, A.card, A.laid) - now(b, B.card, B.laid)


def guards_close(s: Site, r: Any, p: dict) -> tuple:
    run = s.run
    place, door = run.place, run.path[run.at]
    x = s.cells[place].card if place != OFFICE else -1
    price = s.price(door, place)
    real = x >= 0 and s.cards[x].kind == MONSTER
    if "leave" in p and x in s.seen and not real and not run.met and not any(d in s.shut for d in run.path[run.at:]):
        return ("leave",)  # they know what lies there and are in it to turn back: with no door closed nobody asks them
    if place == OFFICE:
        stake = 1.6 * sum(s.cards[c].worth for c in s.hand[GUARDS] if s.cards[c].kind == MONSTER) / max(1, len(s.hand[GUARDS]))
    elif real:
        stake = 1.8 * s.worth(x, THIEVES) * _urgent(s, THIEVES)
    else:
        stake = p["bluffclose"]
    cost, _m, _n, _b = way_cost(s, door, place, THIEF, .5)
    stops = cost >= 60 or cost > 4
    v = (stake + 1.2 if stops else min(cost, 3.0) * .8 + .35 * stake) + .8
    left = s.money[GUARDS] - price
    v -= price * p["money"] + (.4 if left < p["keep"] and not real else 0)
    return ("close",) if v * p["close"] + (r.random() - .5) * .8 > 0 else ("leave",)


# ------------------------------------------------------------------ every other question
def _keep_value(s: Site, c: int) -> float:
    card = s.cards[c]
    if card.side == GUARDS:
        return {MONSTER: 3.0 + card.worth * .3, DOOR: 2.0, TRAP: 1.6, "post": 1.8, "order": 1.9}[card.kind]
    if card.kind == CREW:
        return 1.0 + _crew_value(s, c)
    if card.kind == "gear":
        return 1.0 + _gear_value(s, c)
    return {"god": .2, "bell": 1.6, "injury": 1.5, "sprint": 2.8, "press": 2.4, "photograph": 2.0, "oracle": 2.2,
            "blackout": 2.4, "sideways": 2.4}.get(card.key, 1.9)


def answer(s: Site, r: Any, p: dict) -> tuple:
    seat, kind, c, options = s.asks[-1]
    if kind in ("find", "back"):
        def v(x: Any) -> float:
            if isinstance(x, tuple):
                return -1.0 if x[0] == "stop" else _keep_value(s, x[0])
            return _keep_value(s, x)
        return ("pick", max(options, key=lambda x: v(x) + r.random() * .4))
    if kind == "crew":
        return ("pick", max(options, key=lambda x: s.cards[x].power + len(s.cards[x].breaks) + s.cards[x].cost + r.random() * .3))
    if kind == "press":
        cell = s.cells[options[0][1]]
        real = s.cards[cell.card].kind == MONSTER
        pay = (1.6 if real else .3 + .35 * cell.heat) + (r.random() - .5) > .55 + (.8 if s.money[GUARDS] < 4 + p["keep"] else 0)
        return ("pick", options[1 if pay else 0])
    if kind == "heat":
        return ("pick", max(options, key=lambda o: (3 if s.cards[s.cells[o[0]].card].kind == MONSTER else 0) + r.random()))
    return ("pick", options[int(r.random() * len(options))])


def pick(s: Site, r: Any, guard: dict = GUARD, thief: dict = THIEF) -> tuple:
    """The quick player's move for the seat to decide."""
    seat, kind = s.to_move()
    if kind == "main":
        return guards_main(s, r, guard) if seat == GUARDS else thieves_main(s, r, thief)
    if kind == "close":
        return guards_close(s, r, guard)
    if kind == "door":
        return thieves_door(s, r, thief)
    if kind == "last":
        return thieves_last(s, r, thief)
    if kind == "drop":
        return ("drop", min(s.hand[seat], key=lambda c: _keep_value(s, c) + r.random() * .2))
    return answer(s, r, guard if seat == GUARDS else thief)
