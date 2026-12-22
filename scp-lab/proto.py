"""Cheap test of the bold change: a tiny SCP with plain cards, rules as flags, both sides played by tuned quick players."""
import math, random, sys, time
from collections import Counter
from dataclasses import dataclass, replace

@dataclass
class Rules:
    lies: bool = True          # any card may be laid
    burn: str = "heat"         # none | heat | half
    swap: bool = True          # change what is in a cell, the heat stays
    fresh: bool = True         # a card laid this turn cannot be locked this turn
    cells: int = 4
    acts: int = 4
    g_target: int = 6
    t_target: int = 6
    office: str = "steal"      # none | trash | steal
    office_once: bool = True
    office_door: bool = True   # the office starts with a closed wall of strength 3
    ram: int = 0               # cards to force a wall (0: cannot)
    hand0: int = 5
    limit: int = 6
    gain: int = 2
    door_price: float = 1.0
    call: bool = False         # name it at the last door: right about a lie takes its heat as money, wrong burns and it stays
    heat_cost: int = 1
    needs: int = 0            # added to what every monster needs
    swap_loss: int = 0
    more: int = 0             # monsters in place of orders
    burn_plus: int = 0
    owall: int = 3
    strong: int = 0            # added to every door's strength
    econ: int = 6              # what a money card gives

# card: (kind, a, b, c, cost)
M, D, O, C, J = "monster", "door", "order", "crew", "job"
WALL, GUARD, ALARM = 0, 1, 2
def g_deck(R):
    n = R.needs
    d = [(M, 4 + n, 2, 0, 0)] * R.more
    d += [(M, 3 + n, 1, 0, 0)] * 3 + [(M, 4 + n, 2, 0, 0)] * 4 + [(M, 5 + n, 3, 0, 0)] * 2
    d += [(D, WALL, 3, 0, 1)] * 2 + [(D, WALL, 4, 0, 2)] * 2 + [(D, WALL, 6, 0, 3)]
    d += [(D, GUARD, 3, 1, 1)] * 2 + [(D, GUARD, 4, 2, 2)] + [(D, ALARM, 2, 1, 0)] * 2 + [(D, ALARM, 4, 2, 1)]
    d += [(O, "money", 6, 0, 2)] * 4 + [(O, "draw", 3, 0, 1)] * 3 + [(O, "heat", 2, 0, 1)] * 3
    return d[:30]
def t_deck():
    return ([(C, WALL, 2, 0, 2)] * 3 + [(C, GUARD, 2, 0, 2)] * 3 + [(C, ALARM, 2, 0, 1)] * 2 + [(J, "money", 6, 0, 2)] * 7
            + [(J, "draw", 3, 0, 1)] * 6 + [(J, "peek", 1, 0, 0)] * 3 + [(J, "tool", 3, 0, 0)] * 4 + [(J, "find", 1, 0, 1)] * 2)

GPAR = dict(lie=0.5, lieheat=2.0, monheat=2.0, swap=0.5, doors=1.0, office=0.5, bank=5.0, hold=0.5, wide=0.5, heatrand=1.0, lonely=1.0, fake=0.2)
TPAR = dict(prior=0.0, ph=0.0, pt=0.0, ps=0.0, pd=0.0, wpt=4.0, wcard=1.2, wmoney=0.5, deny=2.0, unk=1.0, office=0.6, bank=5.0, hand=4.0, bias=0.0, risk=3.0)

class G:
    def __init__(s, R, rnd, gp, tp):
        s.R, s.r, s.gp, s.tp = R, rnd, gp, tp
        s.deck = [g_deck(R), t_deck()]
        for d in s.deck: rnd.shuffle(d)
        s.hand = [[s.deck[i].pop() for _ in range(R.hand0)] for i in (0, 1)]
        s.money = [5, 5]; s.pts = [0, 0]; s.turn = 0; s.win = None; s.cause = ""
        s.cells = [dict(card=None, heat=0, doors=[], since=0, swapped=0) for _ in range(R.cells + 1)]  # 0 is the office
        if R.office_door: s.cells[0]["doors"].append([(D, WALL, R.owall, 0, 0), True])
        s.crew = {}; s.stat = Counter(); s.tool = 0; s.known = set()
    def draw(s, w, n):
        for _ in range(n):
            if s.deck[w]: s.hand[w].append(s.deck[w].pop())
    def end(s, w, why):
        if s.win is None: s.win, s.cause = w, why
    def burn(s, n):
        s.stat["burnt"] += n
        for _ in range(n):
            if not s.hand[1]: s.end(0, "burnt out"); return
            s.hand[1].pop(s.r.randrange(len(s.hand[1])))
    # ---------------------------------------------------- guards
    def g_turn(s):
        R, p, r = s.R, s.gp, s.r
        s.draw(0, 1); acts = R.acts; laid_now = set()
        while acts > 0 and s.win is None:
            # lock what can be locked, or can be this turn
            best = None
            for i in range(1, len(s.cells)):
                c = s.cells[i]
                if c["card"] and c["card"][0] == M and not (R.fresh and i in laid_now):
                    need = max(0, c["card"][1] - c["heat"])
                    if need + 1 <= acts and need * R.heat_cost <= s.money[0] and (best is None or c["card"][2] > best[1]): best = (i, c["card"][2], need)
            if best:
                i, w, need = best
                acts -= need + 1; s.money[0] -= need * R.heat_cost; c = s.cells[i]
                s.pts[0] += w; s.stat["locked"] += 1; c["card"], c["heat"] = None, 0
                if s.pts[0] >= R.g_target: s.end(0, "locked")
                continue
            mons = [h for h in s.hand[0] if h[0] == M]; doors = [h for h in s.hand[0] if h[0] == D]
            orders = [h for h in s.hand[0] if h[0] == O]
            empty = [i for i in range(1, len(s.cells)) if s.cells[i]["card"] is None]
            opts = []
            o = next((h for h in orders if h[1] == "money" and s.money[0] >= h[4]), None)
            if o: opts.append((6 - s.money[0] * .3, "order", o))
            o = next((h for h in orders if h[1] == "draw" and s.money[0] >= h[4]), None)
            if o and len(s.hand[0]) <= 5: opts.append((3.5, "order", o))
            if s.money[0] < p["bank"]: opts.append((3 - s.money[0] * .3, "gain"))
            opts.append((1.5 - .1 * len(s.hand[0]), "draw"))
            if doors:
                tgt = sorted(range(len(s.cells)), key=lambda i: (len(s.cells[i]["doors"]) - (p["office"] if i == 0 else 0) - (1 if s.cells[i]["card"] else 0)) + r.random() * .5)[0]
                if len(s.cells[tgt]["doors"]) < 3: opts.append((p["doors"] * 3 - 1.2 * len(s.cells[tgt]["doors"]), "door", r.choice(doors), tgt))
            full = R.cells - len(empty)
            if empty:
                spot = max(empty, key=lambda i: len(s.cells[i]["doors"]) + r.random() * .4)
                nd = len(s.cells[spot]["doors"])
                if mons and nd >= p["lonely"] - 1 + r.random(): opts.append((4 - p["wide"] * full + nd * .4, "lay", r.choice(mons), spot))
                if R.lies and r.random() < p["lie"]:
                    rest = [h for h in s.hand[0] if h[0] != M]
                    if rest: opts.append((3.5 - p["wide"] * full, "lay", r.choice(rest), spot))
            if R.swap and mons:
                hot = [i for i in range(1, len(s.cells)) if s.cells[i]["card"] and s.cells[i]["card"][0] != M]
                if hot and r.random() < p["swap"]:
                    i = max(hot, key=lambda i: s.cells[i]["heat"])
                    if s.cells[i]["heat"] >= 2: opts.append((4.5, "swap", max(mons, key=lambda m: m[2] if m[1] <= s.cells[i]["heat"] + 3 else 0), i))
            if R.swap and r.random() < p["fake"]:
                hot = [i for i in range(1, len(s.cells)) if s.cells[i]["card"] and s.cells[i]["card"][0] != M and s.cells[i]["heat"] >= 2 and s.cells[i]["since"] != s.turn]
                rest = [h for h in s.hand[0] if h[0] != M]
                if hot and rest: opts.append((3.6, "swap", r.choice(rest), max(hot, key=lambda i: s.cells[i]["heat"])))
            for i in range(1, len(s.cells)):
                c = s.cells[i]
                if c["card"] and s.money[0] >= R.heat_cost:
                    want = (p["monheat"] if c["card"][0] == M else p["lieheat"]) + (r.random() - .5) * 2 * p["heatrand"]
                    if c["heat"] < want: opts.append((3.2 - .2 * c["heat"], "heat", i))
            a = max(opts, key=lambda o: o[0] + r.random() * .8)
            acts -= 1
            if a[1] == "gain": s.money[0] += R.gain
            elif a[1] == "draw": s.draw(0, 1)
            elif a[1] == "order":
                s.hand[0].remove(a[2]); s.money[0] -= a[2][4]
                if a[2][1] == "money": s.money[0] += R.econ
                else: s.draw(0, a[2][2])
            elif a[1] == "door": s.hand[0].remove(a[2]); s.cells[a[3]]["doors"].insert(0, [a[2], False])
            elif a[1] == "lay":
                s.hand[0].remove(a[2]); c = s.cells[a[3]]; c.update(card=a[2], since=s.turn, swapped=0); laid_now.add(a[3])
                s.stat["laid true" if a[2][0] == M else "laid lie"] += 1
            elif a[1] == "swap":
                c = s.cells[a[3]]; s.hand[0].remove(a[2]); s.hand[0].append(c["card"]); c.update(card=a[2], since=s.turn, swapped=1, heat=max(0, c["heat"] - R.swap_loss)); laid_now.add(a[3]); s.stat["swap"] += 1
            elif a[1] == "heat": s.cells[a[2]]["heat"] += 1; s.money[0] -= R.heat_cost
        while len(s.hand[0]) > R.limit: s.hand[0].remove(min(s.hand[0], key=lambda h: h[0] == M))
    # ---------------------------------------------------- thieves
    def cost(s, d):  # money to break a door, None without the crew
        p = s.crew.get(d[1]); return None if p is None else max(0, d[2] + s.R.strong - p)
    def way_in(s, i):
        """(money, cards, extra heat, can) expected to reach the last door, from what the thieves see."""
        money = cards = heat = 0; ok = 1.0; purse = s.money[1]; g = s.money[0]
        for d, shut in s.cells[i]["doors"]:
            if shut:
                c = s.cost(d)
                if c is not None and c <= purse - money and (d[1] == WALL or c * s.tp["wmoney"] < d[3] * s.tp["wcard"]): money += c
                elif d[1] == WALL:
                    if s.R.ram: cards += s.R.ram
                    else: return 0, 0, 0, 0.0
                elif d[1] == GUARD: cards += d[3]
                else: heat += d[3]
            else:
                q = min(1, g / 3) * s.tp["unk"]; money += 1.5 * q; cards += .3 * q
                if WALL not in s.crew: ok *= 1 - .45 * q
        return money, cards, heat, ok
    def belief(s, i):
        c, p = s.cells[i], s.tp
        if not s.R.lies: return .97
        if i in s.known: return 1.0 if c["card"][0] == M else 0.0
        z = p["prior"] + p["ph"] * (c["heat"] - 2) + p["pt"] * (s.turn - c["since"] - 1) / 2 + p["ps"] * c["swapped"] + p["pd"] * (len(c["doors"]) - 1)
        return 1 / (1 + math.exp(-z))
    def value(s, i, inside=False, extra=0, sunk=False):
        """What opening cell i is worth to the thieves now."""
        p, R, c = s.tp, s.R, s.cells[i]
        q = s.belief(i); w = 1.9
        money, cards, heat, ok = (0, 0, 0, 1) if sunk else s.way_in(i)
        h = c["heat"] + heat + extra
        burn = 0 if R.burn == "none" else h + R.burn_plus if R.burn == "heat" else (h + 1) // 2
        left = len(s.hand[1]) - cards
        lose = burn * p["wcard"] + (p["risk"] * (burn - left + 1) if burn >= left else 0) + (25 if burn > left else 0)
        near = max(0, min(1, (c["heat"] + 1) / 3))
        win = w * p["wpt"] + p["deny"] * near + (15 if s.pts[1] + 2 >= R.t_target else 0) + (12 * near if s.pts[0] + 2 >= R.g_target else 0)
        tempo = c["heat"] * .5
        inside_v = q * win + (1 - q) * (tempo - lose); s.say = True
        if R.call:
            other = (1 - q) * (tempo + h * p["wmoney"]) - q * lose
            if other > inside_v: inside_v, s.say = other, False
        v = inside_v - cards * p["wcard"] - money * p["wmoney"]
        if cards > len(s.hand[1]): return -50, q, burn
        return v * ok - (1 - ok) * 2, q, burn
    def run(s, i):
        R, c = s.R, s.cells[i]; s.stat["runs"] += 1; s.stat["office runs" if i == 0 else "cell runs"] += 1; met = 0; extra = 0
        for d in list(c["doors"]):
            if not d[1]:
                pay = max(0, round(d[0][4] * R.door_price))
                my = s.cost(d[0])
                worth = i == 0 or (c["card"] and (c["card"][0] == M or s.r.random() < .5))
                if s.money[0] >= pay and (worth or s.r.random() < .3): d[1] = True; s.money[0] -= pay; s.stat["closed"] += 1
                else: continue
            met += 1; s.stat["met"] += 1
            k = s.cost(d[0]); typ, bite = d[0][1], d[0][3]
            tool = min(s.tool, k or 0)
            if k is not None and k - tool <= s.money[1] and (typ == WALL or (k - tool) * s.tp["wmoney"] <= bite * s.tp["wcard"] * (1.5 if len(s.hand[1]) < 3 else 1)):
                s.money[1] -= k - tool; s.tool -= tool; s.stat["broken"] += 1
            elif typ == WALL:
                if R.ram and len(s.hand[1]) >= R.ram + 1 and (i == 0 or s.value(i)[0] > 0): s.burn(R.ram)
                else: s.stat["turned back"] += 1; return
            elif typ == GUARD:
                if len(s.hand[1]) < bite + 1: s.stat["turned back"] += 1; return
                s.burn(bite)
            else:
                if i == 0: extra += bite
                else: c["heat"] += bite
        s.stat["met>0" if met else "met none"] += 1
        if i == 0:
            if not s.hand[0]: return
            k = s.r.randrange(len(s.hand[0])); h = s.hand[0][k]
            if h[0] == M:
                if R.office == "steal": s.hand[0].pop(k); s.steal(h, "office")
                else: s.hand[0].pop(k)
            else:
                if R.office == "trash": s.hand[0].pop(k)
                if extra and R.burn != "none": s.burn(extra)
            return
        v, q, burn = s.value(i, sunk=True)
        if met and v < 0: s.stat["turned back at the last"] += 1; return
        h = c["card"]
        if h is None: return
        if R.call and not s.say:
            if h[0] == M: s.stat["called lie: wrong"] += 1; s.known.add(i); s.burn(burn)
            else: s.stat["called lie: right"] += 1; s.stat["found lie"] += 1; s.money[1] += c["heat"]; c["card"], c["heat"] = None, 0
            return
        if h[0] == M: c["card"], heat, c["heat"] = None, c["heat"], 0; s.steal(h, "cell"); s.stat["found true"] += 1
        else: c["card"], c["heat"] = None, 0; s.stat["found lie"] += 1; s.stat["lie heat"] += burn; s.burn(burn)
        s.known.discard(i)
    def steal(s, h, where):
        s.pts[1] += h[2]; s.stat["stolen " + where] += 1
        if s.pts[1] >= s.R.t_target: s.end(1, "stolen")
    def t_turn(s):
        R, p, r = s.R, s.tp, s.r
        s.draw(1, 1); acts = R.acts; offered = False
        for i in range(1, len(s.cells)):
            if s.cells[i]["card"]: s.stat["cells seen"] += 1; s.stat["hot seen"] += s.cells[i]["heat"] >= 2
        hot = {i for i in range(1, len(s.cells)) if s.cells[i]["card"] and s.cells[i]["heat"] >= 2}
        s.tool = 0; office = 0
        while acts > 0 and s.win is None:
            opts = [(1.5 - .15 * s.money[1] + (1 if s.money[1] < p["bank"] else 0), "gain"),
                    (1.2 + .5 * (p["hand"] - len(s.hand[1])), "draw")]
            for i in range(1, len(s.cells)):
                if s.cells[i]["card"]:
                    v = s.value(i)[0]; opts.append((v + p["bias"], "run", i))
            if R.office != "none" and not (R.office_once and office):
                money, cards, heat, ok = s.way_in(0)
                if len(s.hand[1]) > cards + heat: opts.append(((p["office"] * 4 - money * p["wmoney"] - cards * p["wcard"] - heat * .6 * p["wcard"]) * ok - 1 * (1 - ok), "run", 0))
            for h in s.hand[1]:
                if h[0] == C and h[1] not in s.crew and s.money[1] >= h[4]: opts.append((4, "crew", h))
                if h[0] == J and s.money[1] >= h[4]:
                    if h[1] == "money": opts.append((4 - .2 * s.money[1], "job", h))
                    if h[1] == "draw": opts.append((3 + .5 * (p["hand"] - len(s.hand[1])), "job", h))
                    if h[1] == "find" and len(s.crew) < 3: opts.append((3.6, "job", h))
                    if h[1] == "peek":
                        u = [i for i in hot if s.cells[i]["card"] and i not in s.known]
                        if u: opts.append((3.8, "peek", h, r.choice(u)))
                    if h[1] == "tool" and s.tool == 0 and s.crew and any(d[1] for c in s.cells for d in c["doors"]): opts.append((2.2, "job", h))
            a = max(opts, key=lambda o: o[0] + r.random() * .5)
            acts -= 1
            if a[1] == "gain": s.money[1] += R.gain
            elif a[1] == "draw": s.draw(1, 1)
            elif a[1] == "run":
                if a[2] == 0: office += 1
                hot.discard(a[2]); s.run(a[2])
            else:
                h = a[2]; s.hand[1].remove(h); s.money[1] -= h[4]
                if a[1] == "crew": s.crew[h[1]] = h[2]
                elif a[1] == "peek": s.known.add(a[3]); s.stat["peek"] += 1
                elif h[1] == "money": s.money[1] += R.econ
                elif h[1] == "draw": s.draw(1, h[2])
                elif h[1] == "tool": s.tool += h[2]
                elif h[1] == "find":
                    k = next((x for x in s.deck[1] if x[0] == C and x[1] not in s.crew), None)
                    if k: s.deck[1].remove(k); s.hand[1].append(k)
        s.stat["hot left alone"] += len([i for i in hot if s.cells[i]["card"]])
        while len(s.hand[1]) > R.limit: s.hand[1].pop(r.randrange(len(s.hand[1])))
    def play(s):
        while s.win is None and s.turn < 80:
            s.known = {i for i in s.known if s.cells[i]["card"]}
            s.g_turn(); s.known = {i for i in s.known if s.cells[i]["card"] and not (s.cells[i]["swapped"] and s.cells[i]["since"] == s.turn)}
            s.turn += 1
            if s.win is None: s.t_turn(); s.turn += 1
        return s

def match(R, seed, gp, tp):
    return G(R, random.Random(seed), gp, tp).play()

def jitter(p, r, k): return {a: v + r.gauss(0, k * (abs(v) + .4)) for a, v in p.items()}
def evolve(R, seed, rounds=14, pop=26, games=36, gp=None, tp=None):
    """Each side in turn moves toward its best answers to a few recent versions of the other."""
    r = random.Random(seed); gp, tp = dict(gp or GPAR), dict(tp or TPAR); olds = [[gp], [tp]]
    for k in range(rounds):
        for side in (0, 1):
            me = [gp, tp][side]; foes = olds[1 - side][-4:]
            cand = [me] + [jitter(me, r, .35 if k < rounds * .6 else .18) for _ in range(pop)]
            base = r.randrange(1 << 30); sc = []
            for c in cand:
                w = 0
                for j in range(games):
                    f = foes[-1 - (j % len(foes))]
                    m = match(R, base + j, c if side == 0 else f, c if side == 1 else f)
                    w += (m.win == side) + .04 * (m.pts[side] - m.pts[1 - side])
                sc.append(w)
            top = sorted(range(len(cand)), key=lambda i: -sc[i])[:6]
            new = {a: sum(cand[i][a] for i in top) / len(top) for a in me}
            if side == 0: gp = new
            else: tp = new
            olds[side].append(new)
    return gp, tp
def measure(R, gp, tp, n=600, seed=9000):
    st = Counter(); wins = Counter(); T = 0
    for j in range(n):
        m = match(R, seed + j, gp, tp); st += m.stat; wins[(m.win, m.cause)] += 1; T += m.turn / 2
    return st, wins, T / n

VARS = {
 "V0 only monsters": Rules(lies=False, burn="none", swap=False),
 "V1 any card": Rules(burn="none", swap=False),
 "V2 heat burns": Rules(burn="heat", swap=False),
 "V2h half": Rules(burn="half", swap=False),
 "V3 heat stays": Rules(burn="heat", swap=True),
 "V3h": Rules(burn="half", swap=True),
}
def report(name, R, seed=1):
    t = time.time(); gp, tp = evolve(R, seed); st, wins, T = measure(R, gp, tp)
    n = sum(wins.values()); g = lambda k: st[k] / n
    looks = st["found true"] + st["found lie"]
    print(f"{name:26s} guards {100*sum(v for (w,_),v in wins.items() if w==0)/n:3.0f}%  " + " ".join(f"{c}:{100*v/n:.0f}" for (w, c), v in wins.most_common())
          + f" | rounds {T:.1f} runs {g('runs'):.1f} (cells {g('cell runs'):.1f}) closed met {g('met'):.1f} back {g('turned back'):.1f}+{g('turned back at the last'):.1f}"
          + f" | laid true {g('laid true'):.1f} lie {g('laid lie'):.1f} swap {g('swap'):.1f} | opened: true {g('found true'):.1f} lie {g('found lie'):.1f} heat/lie {st['lie heat']/max(1,st['found lie']):.1f}"
          + f" | hot cells {g('hot seen'):.1f} left alone {g('hot left alone'):.1f} | office steals {g('stolen office'):.1f} locked {g('locked'):.1f} calls {g('called lie: right'):.1f}/{g('called lie: wrong'):.1f} [{time.time()-t:.0f}s]", flush=True)
    return gp, tp
def grid(jobs):
    from multiprocessing import Pool
    [report(*j) for j in jobs]
if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] == "grid":
    base = eval(sys.argv[2]); jobs = []
    for a in sys.argv[3:]:
        jobs.append((a, replace(base, **eval(f"dict({a})"))))
    grid(jobs)
elif __name__ == "__main__":
    pick = sys.argv[1:] or list(VARS)
    for v in VARS:
        if any(v.startswith(p) for p in pick):
            report(v, VARS[v])
