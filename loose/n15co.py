"""Where a page of another game says how much is coming: the number that stood there against what the rules then did, in matches of Regular against Regular.
coming.py <game> <matches> [seconds]"""
import sys, os, random, time, collections, importlib
sys.path.insert(0, os.getcwd())
from src.table.game import Setup
from src.ai.core.fork import fork
name, n, most = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]) if len(sys.argv) > 3 else 540
GAME = importlib.import_module(f"src.table.games.{name}").GAME; port = GAME.port
T, shown = collections.Counter(), collections.Counter()
def tally(what, said, real, *more):
    T[(what, "same" if said == real else "worse than said" if (real < said) else "better than said")] += 1
    if said != real and what.startswith('Cash') and shown[what] < 400: shown[what] += 1; print("  ", what, "said", said, "was", real, *more, flush=True)
def cp(g): return g.copied() if hasattr(g, "copied") else g.copy() if hasattr(g, "copy") else fork(g)
def legal(g, d): return [a for a in port.legal(g, d) if not a.disabled_reason]
def do(g, a): r = port.apply(g, a); return r
def clankers(g, d, a, bots, seats):
    me = d.seat; b = GAME.board(g, me)
    at = b["attack"]
    if a.id == "end" and d.kind == "main" and b["you"]["workshop_if_they_all_strike_back"] is not None:
        said, w = b["you"]["workshop_if_they_all_strike_back"], cp(g); do(w, a); asked = False
        from src.engine import clankers_core as C
        sent, fought = set(), False
        for _ in range(60):
            e = port.decision(w)
            if e is None or e.kind == "main" and (e.seat == me or fought): break
            can = legal(w, e)
            if e.kind == "main":
                x = next((x for x in can if x.kind == "send" and x.id not in sent), None)
                if x: sent.add(x.id)
                else:
                    fought = True; x = next((x for x in can if x.kind == "fight"), None) if sent else None
                    if x is None: break
            elif e.kind == "block":  # the most body before the hardest hit
                c, i = w.state, seats.index(me); free = sorted(c.seats[i].floor, key=C.body, reverse=True)
                for r in sorted((C.find(c, y)[1] for y in c.sent), key=lambda r: C.power(c, 1 - i, r), reverse=True):
                    y = next((y for y in free if C.can_block(c, i, y, r)), None)
                    if y is not None: free.remove(y); c.blocks[r.id] = y.id
                x = next(x for x in can if x.id == "hold")
            else: x = bots[e.seat].decide(w, e, port); asked = True
            do(w, x)
        e = port.decision(w)
        if e is not None and e.kind == "main" and e.seat != me: do(w, next(x for x in legal(w, e) if x.id == "end"))
        while (e := port.decision(w)) is not None and e.kind != "main": asked = True; do(w, bots[e.seat].decide(w, e, port))
        real = GAME.board(w, me)["you"]["workshop"]
        tally("their answer" + (" (a card asked something)" if asked else ""), said, real, "seed", m, "turn", b["turn"])
    if at and a.kind == "hold": 
        for who in seats:
            c = GAME.board(g, who); k = "you" if c["attack"]["by"] == "foe" else "foe"; w = cp(g); do(w, a)
            tally("the workshop after the attack", c["attack"]["workshop_after"], GAME.board(w, who)[k]["workshop"], "seed", m, "turn", b["turn"])
def finance(g, d, a, bots, seats):
    if a.id == '["end"]' and not GAME.board(g, d.seat)["attack"]["line"]:
        w = cp(g); do(w, a); other = next(s for s in seats if s != d.seat)
        for who, k in ((d.seat, "you"), (other, "foe")): tally("Capital after the bill", max(0, GAME.board(g, who)[k]["capital_after_bill"]), max(0, GAME.board(w, who)[k]["capital"]), "seed", m, "seen by", k)
        e = port.decision(w)
        if e is not None and e.kind == "main" and e.seat == other:
            for who, k in ((other, "you"), (d.seat, "foe")): tally("the bill to come, seen a turn before", max(0, GAME.board(g, who)[k]["capital_after_bill"]), max(0, GAME.board(w, who)[k]["capital_after_bill"]), "seed", m)
            said = GAME.board(g, d.seat)["you"]["cash_next_turn"]; do(w, next(x for x in legal(w, e) if x.id == '["end"]')); e = port.decision(w)
            if e is not None and e.seat == d.seat and e.kind == "main": tally("Cash next turn", said, GAME.board(w, d.seat)["you"]["cash"], "seed", m, [p.card.name for p in w.seats[seats.index(d.seat)].floor] if hasattr(w, "seats") else "")
    if a.id == '["done"]':
        w = cp(g); 
        for who in seats:
            s = GAME.board(g, who)["attack"]["as_it_stands"]
            if s and who == d.seat:
                do(w, a); z = GAME.board(w, who)
                for k in ("you", "foe"): tally("Capital after the attack", max(0, s[k]["capital"]), max(0, z[k]["capital"]), "seed", m, k)
def depths(g, d, a, bots, seats):
    sea = g.sea; me = seats.index(d.seat); from src.engine import depths_core as C
    flags = lambda s: [max(0, s.flagship(i).left) for i in (0, 1)]
    if a.kind in ("end", "end_turn") or a.id == "end":
        said = [0, 0]; most_ = [0, 0]; asks = 0
        b = GAME.board(g, d.seat); cards = b["cards"]
        for side, when in ((me, "end"), (1 - me, "start")):
            half = b["you" if side == me else "foe"]; lists = [x for v in half.values() if isinstance(v, list) for x in v if isinstance(x, str)]
            for id_ in dict.fromkeys(x for x in lists if x not in half["hand"]):
                c = cards.get(id_) or {}; nx = c.get("next")
                if not nx or "hits" not in nx: continue
                boat = sea.boats.get(id_); held = boat.card if boat else next((h.card if hasattr(h, "card") else h for h in sea.sides[side].standing if getattr(h, "id", "") == id_ or getattr(getattr(h, "card", h), "name", "") == c.get("name")), None)
                if held is not None and held.on.get(when): said[1 - side] += nx["hits"]; most_[1 - side] += nx.get("most", nx["hits"])
        was = flags(sea); w = cp(g); do(w, a); now = flags(w.sea)
        for i in (0, 1):
            if said[i] or was[i] != now[i]: tally("what a card does by itself to the Flagship", max(0, was[i] - said[i]), now[i], "seed", m, "most", most_[i], "of the side that ends", i == me, [(b.card.name, b.side == me) for b in sea.boats.values() if b.card.on.get("start") or b.card.on.get("end")], [e for e in w.last if e['kind'] in ('hurt','tide','fire','mine')][:3])
    if a.kind == "fire":
        b = GAME.board(g, d.seat); parts = a.id.split(":"); c = b["cards"]
        shooter = next((p for p in parts if p in c and c[p].get("aims")), None); aim = next((c[shooter]["aims"][p] for p in parts if p in c[shooter]["aims"]), None) if shooter else None
        if aim:
            w = cp(g); do(w, a); e = port.decision(w)
            if w.sea.shot is not None and e is not None and e.kind != "main":
                x = next((x for x in legal(w, e) if x.kind in ("let", "pass", "done")), None)
                if x: do(w, x)
            if w.sea.shot is None:
                left = aim["hull_left"]; z = GAME.board(w, d.seat)["cards"]
                for id_, h in (left.items() if isinstance(left, dict) else []): tally("hull after my shot, nobody stepping in", max(0, h) if isinstance(h, int) else h, max(0, z.get(id_, {}).get("left") or 0) if not isinstance(h, dict) else h, "seed", m, id_)
    if sea.shot is not None and a.kind in ("let", "pass"):
        s = GAME.board(g, d.seat).get("shot")
        if s:
            w = cp(g); do(w, a)
            for id_, h in s["hull_left"].items(): tally("hull after their torpedo", max(0, h), max(0, w.sea.boats[id_].left if id_ in w.sea.boats else 0), "seed", m, id_)
def kindling(g, d, a, bots, seats):
    if a.kind != "attack": return
    foe = seats.index(d.seat) ^ 1; st = g.st; k = int(a.id.split(":")[2]) if a.id.count(":") > 1 else 0; f = st.sides[foe].front
    if f is None: return
    for who in seats:
        b = GAME.board(g, who); h = "you" if who == d.seat else "foe"; c = b["cards"][b[h]["front"]]; x = c["attacks"][k]; left = b["cards"][b["foe" if h == "you" else "you"]["front"]]["health"]
        w = cp(g); do(w, a); z = w.st
        here = next((y for s in z.sides for y in s.beings() if y.id == f.id), None)
        from src.engine import kindling_core as C
        end = C.left(z, here) if here is not None else 0
        tally("the front after an attack" + (" (it picks somebody or burns)" if x["text"] else ""), max(0, left - x["damage"]), max(0, end), "seed", m, x["name"], x["text"][:70])
P = {}
def magic(g, d, a, bots, seats):
    for who in seats:
        b = GAME.board(g, who); c = b.get("combat"); st = c and c["stage"]
        if who in P and (c is None or st == "done"):
            r, by, t = P.pop(who); tally("life after the fight", (r["you"], r["foe"]), (b["you"]["life"], b["foe"]["life"]), "seed", m, "turn", t, "attacked by", by)
        if c and c["result"] and (st == "blocked" or st == "attacked" and d.kind == "block" and a.id.rstrip(":") in ("block", '["block",[]]')): P[who] = (c["result"], c["by"], b["turn"])
        elif st != "blocked": P.pop(who, None)
    if a.id != "pass" and d.kind != "block": P.clear()
look = {"clankers": clankers, "finance": finance, "depths": depths, "kindling": kindling, "mtg": magic, "draft": magic}[name]
ds = [x.id for x in (GAME.decks() if callable(GAME.decks) else GAME.decks)]; rnd = random.Random(5); t0 = time.time(); done = 0; bad = collections.Counter()
for m in range(n):
    if time.time() - t0 > most: break
    P.clear(); dealt = GAME.deal(Setup(game=name, decks=tuple(rnd.sample(ds, 2)), you=None, level="regular", seed=m)); g = dealt.game; seats = [s if isinstance(s, str) else getattr(s, "id", s) for s in dealt.seats]
    for _ in range(3000):
        d = port.decision(g)
        if d is None: break
        a = dealt.bots[d.seat].decide(g, d, port)
        try: look(g, d, a, dealt.bots, seats)
        except Exception as e:
            bad[repr(e)[:120]] += 1
            if bad[repr(e)[:120]] == 1: import traceback; traceback.print_exc(limit=-3)
        port.apply(g, a)
    done += 1
print(name, "matches", done, "seconds", round(time.time() - t0)); [print("  ", *k, v) for k, v in sorted(T.items())]; print("  errors", dict(bad))
