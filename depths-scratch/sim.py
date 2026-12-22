"""Bots on both sides in the real core. usage: sim.py games [k=v core constants] [--cards] [--a beam,ends,worlds,steps] [--b ...]"""
import sys, time, collections, random
sys.path.insert(0, sys.argv[0].rsplit('/',1)[0]); import os; sys.path.insert(0, os.environ.get("SEA", "~/wt/depths"))
import src.engine.depths_core as C
from src.ai.depths.think import Thinker, Effort, value
from src.cards.depths.fleets import FLEETS, CARDS
E0 = Effort(3, 4, 1, 7)
def play(a, b, seed, ea=E0, eb=E0, cap=80, log=None):
    s = C.new_sea((FLEETS[a], FLEETS[b]), seed); s.events = []
    ts = [Thinker(0, ea, random.Random(seed*2)), Thinker(1, eb, random.Random(seed*2+1))]
    st = collections.Counter(); used = [collections.Counter(), collections.Counter()]; lead = None; queue = []
    while s.winner is None and s.turn <= cap:
        if s.turn == 13 and lead is None: lead = 0 if value(s, 0) > 0 else 1
        w = C.to_move(s)
        if s.shot is not None: m = ts[w].answer(s); queue = []
        else:
            if not queue or queue[0] not in C.moves(s): queue = ts[w].turn(s)
            m = queue.pop(0)
            if m.kind in ("look", "fire") or m.kind == "play": queue = []
        st[m.kind] += 1
        if m.kind in ("launch", "play"):
            c = next(h.card for h in s.sides[w].hand if h.id == m.source); used[w][c.name] += 1
            if m.kind == "launch": st["at%d" % m.depth] += 1
            if c.torpedoes >= 5: st["big"] += 1
        if m.kind == "fire":
            b0 = s.boats[m.source]; st["from%d" % b0.depth] += 1; st["fromdark"] += not s.seen(b0); st["darkshot"] += m.dark; st["flagshot"] += m.targets[0][0] == "f"; st["flagfires"] += b0.is_flag
        if m.kind == "look": st["lookflag"] += m.targets[0][0] == "f"
        if m.kind == "guard": st["self"] += m.source == s.shot.target; st["flagguard"] += m.source[0] == "f"
        if log: log(s, w, m)
        C.do(s, m)
        for e in s.events: st["ev_" + e["kind"]] += 1
        s.events.clear()
    return dict(a=a, b=b, w=s.winner, turn=s.turn, cause=s.cause, st=st, used=used, lead=lead, light=s.light)
def report(title, res, dt, cards=False):
    c = collections.Counter(); wins = collections.Counter(); played = collections.Counter(); pair = {}; first = und = 0; lead = [0, 0]; turns = []
    causes = collections.Counter()
    for r in res:
        c.update(r["st"]); turns.append(r["turn"])
        causes["shot" if r["cause"] not in CARDS or CARDS[r["cause"]].power else r["cause"]] += 1
        if r["w"] is None: und += 1; continue
        first += r["w"] == 0
        if r["lead"] is not None: lead[1] += 1; lead[0] += r["lead"] == r["w"]
        if r["a"] != r["b"]:
            x = [r["a"], r["b"]][r["w"]]; wins[x] += 1; played[r["a"]] += 1; played[r["b"]] += 1
            k = tuple(sorted((r["a"], r["b"]))); y = pair.setdefault(k, [0, 0]); y[0] += x == k[0]; y[1] += 1
    n = len(res); T = sum(turns); turns.sort(); f = max(1, c["fire"])
    print(f"\n== {title}: {n} games, {dt/n:.1f}s each; undecided {und}; first wins {first}/{n-und}; leader at round 7 wins {lead[0]}/{lead[1]}; rounds median {turns[n//2]/2:.0f} p90 {turns[int(n*.9)]/2:.0f} max {turns[-1]/2:.0f}")
    print("  a turn: " + " ".join(f"{k} {c[k]/T:.2f}" for k in ("launch", "big", "play", "fire", "guard", "look", "lookflag", "dive", "rise", "ev_sunk", "ev_found", "ev_mine")), "| causes", dict(causes.most_common(5)))
    print("  shots: at flagship %d%%, by a flagship %d%%, guarded %d%% (by the target %d%%, by a flagship %d%%), from the dark %d%%, staying dark %d%%; from S/P/M/D/C %s; launched at %s" % (*(100*c[k]/f for k in ("flagshot","flagfires","guard","self","flagguard","fromdark","darkshot")), [c["from%d"%i] for i in range(5)], [c["at%d"%i] for i in range(5)]))
    print("  fleets", {k: f"{wins[k]}/{played[k]}" for k in FLEETS}, "| pairs", {f"{a[:4]}-{b[:4]}": f"{x[0]}/{x[1]}" for (a, b), x in pair.items()})
    if cards:
        for k, fl in FLEETS.items():
            row = []; ng = sum((r["a"] == k) + (r["b"] == k) for r in res)
            for card, _ in fl.list:
                w = l = 0
                for r in res:
                    for i in (0, 1):
                        if [r["a"], r["b"]][i] == k and r["used"][i][card.name] and r["w"] is not None: w += r["w"] == i; l += r["w"] != i
                row.append((w / max(1, w + l), f"{card.name} {(w+l)/max(1,ng):.2f}/{100*w/max(1,w+l):.0f}%"))
            print("   ", k, "; ".join(x[1] for x in sorted(row, key=lambda x: -x[0])))
    sys.stdout.flush()
if __name__ == "__main__":
    games = int(sys.argv[1]); sets = sys.argv[2] if len(sys.argv) > 2 and "=" in sys.argv[2] else ""
    for kv in filter(None, sets.split(",")):
        k, v = kv.split("="); setattr(C, k, int(v))
    seed0 = int(next((a[5:] for a in sys.argv if a.startswith("seed=")), 1000))
    t = time.time(); names = list(FLEETS); res = []
    for g in range(games):
        for i, (a, b) in enumerate((a, b) for a in names for b in names): res.append(play(a, b, seed0 + g * 16 + i))
        if g % 2 and g + 1 < games: report(sets or "as it is", res, time.time() - t)
    report(sets or "as it is", res, time.time() - t, "--cards" in sys.argv)
