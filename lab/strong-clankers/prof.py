import sys, os, json, time, random, cProfile, pstats; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
import pos
rng = random.Random(1); P = []
for l in open(sys.argv[1]):
    r = json.loads(l)
    for t in r['turns']:
        s = pos.up(t['start'])
        if len(s.seats[0].floor) + len(s.seats[1].floor) >= 9: P.append(s)
    if len(P) > 60: break
rng.shuffle(P); P = P[:12]; print(len(P), 'crowded positions')
J = []
for s in P:
    w = C.clone(s); w.log = None; deal_hidden(w, s.active, rng); J.append((s, B.Bot(C.SEATS[s.active], B.QUICK, random.Random(1)).lines(w, 2)))
def go():
    for s, ls in J:
        for l in ls: B.tried(s, s.active, l, 5, s.turn + 2, B.QUICKER)
if len(sys.argv) > 2:
    a = time.process_time(); go(); print(f'{1000*(time.process_time()-a)/sum(len(l) for _, l in J):.0f} ms a try')
else:
    p = cProfile.Profile(); p.runcall(go); s = pstats.Stats(p); s.sort_stats('tottime').print_stats(22); s.sort_stats('cumtime').print_stats(28)
