"""How often the quick players overlook a win this turn, and what looking for it costs.   near.py gen1.jsonl FROM TO"""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from dataclasses import replace
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
import pos
R = [json.loads(l) for i, l in enumerate(open(sys.argv[1])) if int(sys.argv[2]) <= i < int(sys.argv[3])]
def K(l, n, near): return replace(l, sure=n, near=near)
V = {'k': B.QUICKER, 'k200.8': K(B.QUICKER, 200, 8.), 'k600.8': K(B.QUICKER, 600, 8.), 'k600.17': K(B.QUICKER, 600, 17.), 'k1500.17': K(B.QUICKER, 1500, 17.), 'k4500': K(B.QUICKER, 4500, 998.), 'q': B.QUICKEST, 'q600.17': K(B.QUICKEST, 600, 17.), 'q4500': K(B.QUICKEST, 4500, 998.)}
from src.ai.clankers.win import left, in_sight
L = []
won = {v: 0 for v in V}; ms = {v: 0. for v in V}; n = has = 0
rng = random.Random(5)
for r in R:
    for t in r['turns']:
        s = pos.up(t['start']); me = s.active; s.log = None; w = C.clone(s); deal_hidden(w, 1 - me, rng)  # as a play-out meets it: the mover's hand is a deal
        line = B.Bot(C.SEATS[me], B.HARD, random.Random(1))._sure(w); n += 1; has += bool(line); L += [round(left(w, me))] if line else []
        for v, lv in V.items():
            seed = 7; a = time.process_time(); u = C.clone(w); B.play_on(u, me, random.Random(seed), s.turn + 2, lv); ms[v] += time.process_time() - a
            if line:
                u = C.clone(w); won[v] += B.play_on(u, me, random.Random(seed), s.turn + 1, lv) == 1.0 and u.turn == s.turn
print(n, 'turns,', has, 'with a sure win'); [print(f'{v:8} wins {100*won[v]/max(1,has):.0f}% of them, {1000*ms[v]/n:.1f} ms a try of two turns') for v in V]

print(sorted(L))
