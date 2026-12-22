"""The judge: does the side to move win within this turn, whatever is hidden? Apart from the bot, with far more room.
Unknown cards are blanks (a card that is never played). Returns (line or None, moves tried, whether everything was seen)."""
from __future__ import annotations
from heapq import heappop, heappush
from typing import Any, Optional
from src.engine import minecraft_core as C
from src.engine.minecraft_core import World

BLANK = "Village Guard"  # a token: never in a hand or a deck, and no ? card is ever played


def blind(w: World, seat: int) -> World:
    """What ``seat`` sees: the other hand and both libraries are blanks."""
    c = w.copy()
    names = dict(w.names)
    for i, s in enumerate(c.seats):
        lib = tuple(f"?{i}l{k}" for k in range(len(s.library)))
        for x in lib:
            names[x] = BLANK
        s.library = lib
        if i != seat:
            hand = [x if x in s.shown else f"?{i}h{k}" for k, x in enumerate(s.hand)]
            for x in hand:
                if x[0] == "?":
                    names[x] = BLANK
            s.hand = hand
    c.names = names
    return c


def key(w: World) -> tuple:
    s, f = w.seats[w.me], w.seats[1 - w.me]
    return (tuple(sorted([(p.card.name, p.owner, -1 if p.lane is None else p.lane, -1 if p.sq is None else p.sq, p.hp, p.atk, p.tired, p.moved, p.fresh, p.frozen) for p in w.pieces.values()])),
            tuple(s.mats), tuple(sorted([w.names[c] for c in s.hand if c[0] != "?"])), s.acted, tuple(s.mined), tuple(s.depth),
            tuple([w.names[g] if g else "" for g in s.gear]), tuple([w.names[g] if g else "" for g in f.gear]), tuple(w.torch), f.hp, f.oil, s.hp, s.oil,
            None if w.ask is None else (w.names[w.ask.source], w.ask.options), w.fog, w.shift, w.rush, -1 if s.out is None else s.out, len(s.hand), f.deaths, s.deaths)


HOME = ("Village Watchtower", "Monster Spawner")


def moves(w: World) -> list[tuple]:
    """Every move that can matter to winning this turn: not a wall or a torch in one's own base, a building on one square only
    (a tower and a spawner on one in each lane)."""
    out: list[tuple] = []
    met: set = set()
    mason = w.ask is not None and w.names[w.ask.source] == "Villager Mason"
    for a in C.legal(w):
        k = a[0]
        if k == "end":
            continue
        if k == "play":
            if a[1][0] == "?":
                continue
            if a[2] and a[2][:2] == "sq":
                n = w.names[a[1]]
                at = (n, int(a[2][2:]) % 3 if n in HOME else 0)
                if at in met:
                    continue
                met.add(at)
        elif k == "craft":
            if a[1] == "wall" or a[2] and a[2][:2] == "sq":
                continue
        elif mason and out:
            break
        out.append(a)
    return out


def far(w: World, me: int) -> float:
    foe = w.seats[1 - me]
    plate = C.armor(w, 1 - me)
    dread, bed = False, None
    reach, block, oily, inside, total = [0.0] * 3, [0.0] * 3, 0.0, 0.0, 0.0
    for p in w.pieces.values():
        if p.card.mob:
            if p.owner == me:
                if p.lane is None and "dreads" in p.card.keys:
                    dread = True
                if p.tired or p.fresh or p.moved and "strides" not in p.card.keys and "stalks" not in p.card.keys:
                    continue
                n = C.power(w, p)
                total += n
                if "oil" in p.card.keys:
                    oily += n
                if p.lane is None:
                    inside += max(0, n - plate)
                else:
                    reach[p.lane] += n
            elif not p.tired and p.lane is not None:
                if "sentinel" in p.card.keys:
                    for i in range(3):
                        block[i] += p.hp
                else:
                    block[p.lane] += p.hp
        elif p.owner != me and p.sq is not None:
            block[p.sq % 3] += p.hp
            if "bed" in p.card.keys:
                bed = p
    fist = 0 if w.seats[me].acted else C.fist(w, me)
    total += fist
    through = max([max(0.0, reach[i] + fist - block[i]) - max(0.0, reach[i] - block[i]) for i in range(3)]) + sum([max(0.0, reach[i] - block[i]) for i in range(3)]) + inside
    need = foe.hp + (0 if bed is None or dread else 4 + bed.hp)
    a = need - through - 0.4 * (total - through)
    b = (C.OIL - foe.oil) * 1.5 - oily if oily or foe.oil else 99.0
    return min(a, b)


def hope(w: World, me: int) -> float:
    """At the most, generously, how much of what is needed can be done this turn: 1 and more is worth a long look."""
    foe, s = w.seats[1 - me], w.seats[me]
    bed = C.bed(w, 1 - me)
    hand = [w.card(c) for c in s.hand if c[0] != "?"]
    names = [c.name for c in hand]
    rush = w.rush == w.turn or "Blood Moon" in names
    beacons, gardens = names.count("Beacon"), names.count("Mycosynth Garden")
    have, oily, n, dread, extra, mobs = 0.0, 0.0, 0, False, 0.0, 0
    for p in w.pieces.values():
        nm = p.card.name
        if p.card.mob:
            mobs += 1
        if p.owner == me:
            gardens += nm == "Mycosynth Garden"
            if nm in ("Blaze", "Sheoldred, the Whispering One"):
                extra += 2
        elif nm in ("Carnophage", "Phyrexian Arena"):
            extra += p.card.n
        elif nm == "Compleated Villager":
            pass
        if p.card.mob and p.owner == me:
            dread = dread or "dreads" in p.card.keys
            n += 1
            if not p.tired and not p.fresh:
                x = C.power(w, p) + (beacons if p.card.kind == C.FOLK else 0) + _more(nm)
                have += x
                if "oil" in p.card.keys:
                    oily += x + 1
    fist = 0 if s.acted else C.fist(w, me) + 2 * names.count("Enchanting Table") + (6 if "Diamond Sword" in names else 5)
    have += fist
    for c in hand:
        if c.mob and ("quick" in c.keys or rush and c.kind == C.MONSTER):
            have += c.atk + beacons + _more(c.name)
            if "oil" in c.keys:
                oily += c.atk + 3
        if c.kind == C.MONSTER:
            n += 1
        if c.name == "Creeper Ambush" and rush:
            have += 6
        if c.name in ("Blaze", "Sheoldred, the Whispering One"):
            extra += 2
        if c.name == "Skinwalker" and rush:
            have += 7
        dread = dread or c.name in ("Sleep-Stealer", "Skinwalker")
    extra += sum([n for x in names if x == "Wither"]) + (n if "Skinwalker" in names else 0)
    need = foe.hp + (0 if bed is None or dread or "Putrefy" in names or "TNT Blast" in names else bed.hp)
    a = (have + extra) / need
    b = (oily + gardens * mobs + sum([p.card.name == "Compleated Villager" and p.owner == me for p in w.pieces.values()])) / max(1, C.OIL - foe.oil)
    return max(a, b)


def purse(w: World, me: int) -> tuple[int, int, int, int, int]:
    """At the most, the materials ``me`` can have this turn: what it holds, and if anything can still mine, every open lane."""
    s = w.seats[me]
    names = [w.names[c] for c in s.hand if c[0] != "?"]
    m = list(s.mats)
    if "Ratman" in names or "Skinwalker" in names:
        m = [x + 4 for x in m]
    if "Find Diamonds" in names:
        m[4] += 2
    diggers = 0 if s.acted else 1
    if "Strip Mine" in names or "Alex's Scout" in names:
        diggers = 3
    diggers += sum([p.owner == me and "worker" in p.card.keys and not p.tired and not p.fresh for p in w.pieces.values()])
    if not diggers:
        return (m[0], m[1], m[2], m[3], m[4])
    twice = 2 if C.has(w, me, "hunger") or "Vorinclex, Voice of Hunger" in names else 1
    furnaces = sum([p.owner == me and p.card.name == "Furnace" for p in w.pieces.values()]) + names.count("Furnace")
    for lane in range(3):
        if s.mined[lane]:
            continue
        got = C.GROUND[lane, min(C.DEEPEST, s.depth[lane] + names.count("Explore Map") + 3 * names.count("Find Diamonds"))]
        for i in range(5):
            m[i] += (got[i] + (1 if i < 2 or i == 3 else 0)) * twice
        m[2] += furnaces
    return (m[0], m[1], m[2], m[3], m[4])


def can_do(w: World, me: int) -> bool:
    """Whether what is left of the turn can be enough, reckoned generously: False only where no win is to be had."""
    foe, s = w.seats[1 - me], w.seats[me]
    if w.ask is not None:
        return True
    have = purse(w, me)
    hand = [c for c in [w.card(x) for x in s.hand if x[0] != "?"] if have[0] >= c.cost[0] and have[1] >= c.cost[1] and have[2] >= c.cost[2] and have[3] >= c.cost[3] and have[4] >= c.cost[4]]
    names = [c.name for c in hand]
    rush = w.rush == w.turn or "Blood Moon" in names
    skins = names.count("Skinwalker")
    beacons, plate = names.count("Beacon"), C.armor(w, 1 - me)
    bed = C.bed(w, 1 - me)
    gardens = names.count("Mycosynth Garden")
    dread = "Sleep-Stealer" in names
    hits: list[int] = []   # each blow that can still fall, at its largest
    oily: list[int] = []
    straight, mobs, monsters, taints, biggest = 0, 0, 0, 0, 0
    draws = len(foe.library) > 0 and len(foe.hand) < C.HAND_LIMIT
    for p in w.pieces.values():
        n, mine = p.card.name, p.owner == me
        if p.card.mob:
            mobs += 1
            biggest = max(biggest, p.card.atk + _more(n))
            if skins and "dreads" in p.card.keys:
                dread = True
        if mine:
            if n == "Mycosynth Garden":
                gardens += 1
            elif n == "Compleated Villager":
                taints += 1
            elif n == "Blaze":
                hits.append(p.card.n)
            elif n == "Sheoldred, the Whispering One" and draws:
                straight += p.card.n
            if p.card.mob:
                monsters += p.card.kind == C.MONSTER
                if p.lane is None and "dreads" in p.card.keys:
                    dread = True
                if not p.tired and not p.fresh:
                    x = p.atk + p.pump + _more(n) + (beacons if p.card.kind == C.FOLK else 0)
                    for q in w.pieces.values():
                        if q.owner == me and q.card.lead and q is not p:
                            x += q.card.lead(w, q, p)
                    hits.append(x)
                    if "oil" in p.card.keys:
                        oily.append(x)
        elif n == "Carnophage" or n == "Phyrexian Arena":
            straight += p.card.n
    if not s.acted:
        fist = C.fist(w, me)
        if have[0] >= 1 and have[2] >= 1:
            fist = max(fist, 5 + (2 if C.has(w, me, "enchants") else 0))
        if "Diamond Sword" in names:
            fist = max(fist, 6 + (2 if C.has(w, me, "enchants") else 0))
        if "Enchanting Table" in names:
            fist += 2
        hits.append(fist)
    for c in hand:
        if c.mob:
            mobs += 1
            if c.kind == C.MONSTER:
                monsters += 1
            if "quick" in c.keys or rush and c.kind == C.MONSTER:
                x = (biggest if c.name == "Skinwalker" else c.atk + _more(c.name)) + (beacons + sum([q.owner == me and q.card.name == "Beacon" for q in w.pieces.values()]) if c.kind == C.FOLK else 0)
                hits.append(x)
                if "oil" in c.keys or c.name == "Skinwalker":
                    oily.append(x)
                if c.name == "Cave Dweller":  # it comes back to hand when it kills
                    hits += [x] * min(have[0] - 1, have[2] - 1, have[3] - 1)
        if c.name == "Creeper Ambush" and rush:
            hits.append(6)
        elif c.name == "Blaze":
            hits.append(c.n)
        elif c.name == "Sheoldred, the Whispering One" and draws:
            straight += c.n
        elif c.name == "Compleated Villager":
            taints += 1
    if rush:  # what a Zombie raises may act too
        hits += [2] * (names.count("Zombie") + skins + sum([q.owner == me and q.card.name == "Zombie" for q in w.pieces.values()]))
    straight += monsters * (names.count("Wither") + skins)
    for nm in names:
        if nm == "Cave Dweller" or nm == "Village Reinforcements" or nm == "Creeper Ambush":
            mobs += 2
    if oily or gardens or taints:
        if sum([max(0, x - plate) for x in oily]) + gardens * mobs + taints >= C.OIL - foe.oil:
            return True
        if oily and plate and foe.gear[1] and foe.hp <= sum(hits):  # it would wake without its armour
            return True
    toll = 0 if bed is None or dread or skins else max(0, bed.hp - 2 * names.count("Putrefy") - 4 * names.count("TNT Blast"))
    if toll or plate == 0:
        return sum(hits) + straight >= foe.hp + toll
    return sum([max(0, x - plate) for x in hits]) + straight >= foe.hp


def _more(name: str) -> int:
    return {"Wolf Pack": 3, "The Old Watcher": 4, "Phantom": 2, "Compleated Steve": 3, "Ravager": 6}.get(name, 0)


def sure(st: World, me: int, nodes: int, wide: bool = True, cut: bool = True) -> tuple[Any, int, bool]:
    """``st``: a position as ``me`` sees it (``blind``), with ``me`` to move."""
    root = st.copy()
    near: list = [(0.0, 0, root, ())]
    plain: list = [(0, 0, root, ())]
    met, n, tried, turns = {key(root)}, 0, 0, 0
    if cut and not can_do(root, me):
        near = plain = []
    gone: set = set()
    while near or plain:
        turns += 1
        if wide and turns % 4 == 0 and plain:
            _, i, here, line = heappop(plain)
        elif near:
            _, i, here, line = heappop(near)
        else:
            _, i, here, line = heappop(plain)
        if i in gone:
            continue
        gone.add(i)
        if here.ask is None:
            c = here.copy()
            C.apply(c, ("end",))
            tried += 1
            if c.over == me:
                return (*line, ("end",)), tried, False
        for a in moves(here):
            c = here.copy()
            C.apply(c, a)
            tried += 1
            if c.over is not None:
                if c.over == me:
                    return (*line, a), tried, False
                continue
            k = key(c)
            if k not in met:
                met.add(k)
                if cut and not can_do(c, me):
                    continue
                n += 1
                heappush(near, (far(c, me) + 0.15 * len(line), n, c, (*line, a)))
                if wide:
                    heappush(plain, (len(line), n, c, (*line, a)))
        if tried >= nodes:
            return None, tried, False
    return None, tried, True
