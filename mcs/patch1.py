p='/tmp/mcs/oracle.py'; s=open(p).read()
s=s.replace('''def _more(name: str) -> int:''','''def purse(w: World, me: int) -> tuple[int, int, int, int, int]:
    """At the most, the materials ``me`` can have this turn: what it holds, and if anything can still mine, every open lane."""
    s = w.seats[me]
    names = [w.names[c] for c in s.hand if c[0] != "?"]
    m = list(s.mats)
    if "Ratman" in names or "Skinwalker" in names:
        m = [x + 4 for x in m]
    if "Find Diamonds" in names:
        m[4] += 2
    diggers = 0 if s.acted else 1
    if "Strip Mine" in names or "Alex's Scout" in names or "Wolf Pack" in names and False:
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
    straight += monsters * (names.count("Wither") + skins)
    for c in names:
        if c == "Cave Dweller" or c == "Village Reinforcements" or c == "Creeper Ambush":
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


def _more(name: str) -> int:''')
s=s.replace('''def sure(st: World, me: int, nodes: int, wide: bool = True)''','''def sure(st: World, me: int, nodes: int, wide: bool = True, cut: bool = True)''')
s=s.replace('''            if k not in met:
                met.add(k)
                n += 1
''','''            if k not in met:
                met.add(k)
                if cut and not can_do(c, me):
                    continue
                n += 1
''')
s=s.replace('''    met, n, tried, turns = {key(root)}, 0, 0, 0
''','''    met, n, tried, turns = {key(root)}, 0, 0, 0
    if cut and not can_do(root, me):
        near = plain = []
''')
s=s.replace('"Compleated Steve": 2','"Compleated Steve": 3')
open(p,'w').write(s)
