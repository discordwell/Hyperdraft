"""count.py TREE FILES...: plays the written matches again and counts, for each line of each card, turns in reach / times used."""
import collections, json, os, sys
tree = sys.argv[1]
sys.path.insert(0, tree); os.chdir(tree)
from src.cards.cube import CUBE, BENCH, TOKENS
from src.engine import draft_core as D
from src.ai.draft.port import read
C = collections.Counter
reach, used, fired, came, nothing, asked, said, stat, seenc, played = C(), C(), C(), C(), C(), C(), C(), C(), C(), C()
stale = n = 0
def way(card, m):
    s = f"cast {m[2]}"
    if len(card.modes) > 1: s += f" / {card.modes[m[6]].label}"
    if m[5]: s += " / kicked"
    elif card.kicker is not None: s += " / unkicked"
    if card.cost.x: s += " / X"
    if any(t is None for t in m[3]): s += f" / {sum(t is not None for t in m[3])} targets"
    return s
def trig(it):
    for ev, ts in it.card.on.items():
        for k, t in enumerate(ts):
            if t.do is it.do: return f"on {ev} {k} {t.label}".strip()
    return f"other: {it.label or getattr(it.do,'__name__','')}"
def answer(g, a, o):
    if o is True or o is False or o is None: return str(o)
    if isinstance(o, tuple): return o[-1] if o[0] == "mode" else o[0]
    if D.is_player(o): return "me" if D.seat_of(o) == a.seat else "foe"
    ob = g.obj.get(o)
    if ob is None: return "spell"
    if ob.zone == "bf": return ("own " if ob.ctl == a.seat else "their ") + ("creature" if D.is_creature(ob) else "land" if ob.card.land else "other")
    return ob.zone
for path in sys.argv[2:]:
    for line in open(path):
        r = json.loads(line); n += 1
        g = D.new_game([tuple(x) for x in r["lists"]], r["seed"])
        for l in r["lists"]:
            for x in l: seenc[x] += 1
        met, did = set(), set()
        def hear(kind, src, facts):
            if kind == "trigger":
                it = g.stack[-1]; fired[it.card.name, trig(it)] += 1
            elif kind == "resolve" and not facts["spell"]:
                pass
        g.witness = hear
        orig = D._resolve
        def res(gg, c):
            k = len(gg.log or ())
            try: orig(gg, c)
            finally: pass
            if gg is g:
                it = c.item
                key = (it.card.name, trig(it) if it.kind == "trigger" else f"act {it.mode}" if it.kind == "ability" else "spell")
                rest = [x for x in (gg.log or [])[k:] if x[0] not in ("resolve", "enters") or it.kind != "spell" and x[0] == "enters"]
                came[key] += 1
                if not rest and it.kind != "spell": nothing[key] += 1
                if it.kind == "spell" and D.is_spellcard(it.card) and not rest: nothing[key] += 1
        D._resolve = res
        try:
            for m in r["moves"]:
                m = read(json.dumps(m)); a = g.ask; g.log = []
                if a.kind in ("main", "respond"):
                    for x in D.moves(g):
                        if x[0] == "cast": k = (g.obj[x[1]].card.name, way(g.obj[x[1]].card, x))
                        elif x[0] in ("act", "mana"): k = (g.obj[x[1]].card.name, f"act {x[2]} {g.obj[x[1]].card.acts[x[2]].label}")
                        else: continue
                        if (x[1], k, g.turn) not in met: met.add((x[1], k, g.turn)); reach[k] += 1
                        if x == m: used[k] += 1
                elif a.kind in ("choice", "target") and a.source in g.obj:
                    cn = g.obj[a.source].card.name if a.kind == "target" or a.resume is None else a.resume[1][1].card.name if a.resume[1][0] == "resolve" else g.obj[a.source].card.name
                    p = "".join(ch for ch in a.prompt)
                    asked[cn, p] += 1
                    said[cn, p, answer(g, a, m[1])] += 1
                    for o in {answer(g, a, o) for o in a.options}: reach[cn, f"answer {p}: {o}"] += 1
                    used[cn, f"answer {p}: {answer(g, a, m[1])}"] += 1
                D.apply(g, m)
                objs = [g.obj[i] for i in g.bf]
                for me in objs:
                    for k, fn in enumerate(me.card.stat):
                        if (me.id, "stat", k, g.turn) in met: continue
                        if any(fn(g, me, o) for o in objs if D.is_creature(o)): met.add((me.id, "stat", k, g.turn)); stat[me.card.name, f"stat {k}"] += 1
                for o in objs:
                    if (o.id, "bf") not in met: met.add((o.id, "bf")); played[o.card.name] += 1
        except Exception as e:
            stale += 1; print("STALE", path, r["draft"], r["k"], repr(e)[:100])
        D._resolve = orig
json.dump({k: [[*a, b] for a, b in v.items()] for k, v in dict(reach=reach, used=used, fired=fired, came=came, nothing=nothing, stat=stat).items()} | {"decks": seenc, "played": played, "n": n}, open("/tmp/pd/count.json", "w"))
print(n, "matches,", stale, "stale")
for name in [*CUBE, *BENCH, *TOKENS]:
    c = D.CARDS[name]
    print(f"## {name}: in {seenc[name]} decks, {played[name]} on the table")
    rows = {k: (v, used[k]) for k, v in reach.items() if k[0] == name}
    for k in sorted(rows): print(f"   {k[1]}: reach {rows[k][0]}, used {rows[k][1]}")
    for ev, ts in c.on.items():
        for j, t in enumerate(ts):
            k = (name, f"on {ev} {j} {t.label}".strip()); print(f"   {k[1]}: fired {fired[k]}, resolved {came[k]}, nothing came of it {nothing[k]}")
    for k in fired:
        if k[0] == name and k[1].startswith("other"): print(f"   {k[1]}: fired {fired[k]}, resolved {came[k]}, nothing {nothing[k]}")
    for k in range(len(c.stat)): print(f"   stat {k}: {stat[name, f'stat {k}']} turns")
    k = (name, "spell")
    if D.is_spellcard(c): print(f"   resolved {came[k]}, nothing came of it {nothing[k]}")
    if c.acts:
        for j, act in enumerate(c.acts):
            if not any(kk[0] == name and kk[1].startswith(f"act {j}") for kk in reach): print(f"   act {j} {act.label}: NEVER IN REACH")
            if nothing[name, f"act {j}"]: print(f"   act {j}: nothing came of it {nothing[name, f'act {j}']} of {came[name, f'act {j}']}")
