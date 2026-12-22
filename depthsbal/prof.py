import sys, time, random, cProfile, pstats
sys.path.insert(0, "/tmp/depthsbal/s/" + sys.argv[1])
import src.engine.depths_core as C, src.ai.depths.think as T
from src.cards.depths.fleets import FLEETS
E = T.Effort(8, 12, 3, 10); n = 0; tt = []; po = []
def run():
    for seed, (a, b) in enumerate([("wolfpack", "silent"), ("carrier", "deep")]):
        s = C.new_sea((FLEETS[a], FLEETS[b]), seed); ts = [T.Thinker(i, E, random.Random(i)) for i in (0, 1)]; q = []
        while s.winner is None:
            w = C.to_move(s)
            if s.shot is not None: m = ts[w].answer(s); q = []
            else:
                if not q or q[0] not in C.moves(s):
                    t = time.time(); q = ts[w].turn(s); tt.append(time.time() - t)
                    t = time.time(); x = s.copy(); T.redeal(x, w, random.Random(1)); T.play_out(x, w); po.append(time.time() - t)
                m = q.pop(0)
                if m.kind in ("look", "fire", "play"): q = []
            C.do(s, m)
if len(sys.argv) > 2:
    p = cProfile.Profile(); p.runcall(run); pstats.Stats(p).sort_stats("tottime").print_stats(22)
else: run()
print(f"plans {len(tt)} mean {1000*sum(tt)/len(tt):.0f} ms, p90 {1000*sorted(tt)[int(.9*len(tt))]:.0f}, worst {1000*max(tt):.0f}; play_out mean {1000*sum(po)/len(po):.1f} ms worst {1000*max(po):.0f}")
