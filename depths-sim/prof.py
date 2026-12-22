import sys, time, random
sys.path.insert(0, "~/wt/depths")
import src.engine.depths_core as C
from src.ai.depths.think import Thinker, Effort
from src.ai.depths.bot import LEVELS
from src.cards.depths.fleets import FLEETS
lv = sys.argv[1]; E = LEVELS[lv].effort
def go(seeds):
    out = []
    for seed in seeds:
        n = list(FLEETS); s = C.new_sea((FLEETS[n[seed % 4]], FLEETS[n[(seed // 4) % 4]]), seed)
        ts = [Thinker(i, Effort(3, 3, 1, 8), random.Random(seed + i)) for i in (0, 1)]
        hard = Thinker(0, E, random.Random(seed))
        while s.winner is None and s.turn < 40:
            w = C.to_move(s)
            if s.shot is not None: C.do(s, ts[w].answer(s)); continue
            if s.turn in (9, 13, 17) :
                hard.seat = w; t = time.perf_counter(); hard.turn(s); out.append((round(time.perf_counter() - t, 2), s.turn, len(s.boats)))
            for m in ts[w].turn(s):
                if m not in C.moves(s): break
                C.do(s, m)
                if m.kind == "end" or s.shot is not None or s.winner is not None: break
    return out
if len(sys.argv) > 2:
    import cProfile, pstats
    p = cProfile.Profile(); p.enable(); r = go([5, 10]); p.disable(); print(r); pstats.Stats(p).sort_stats("tottime").print_stats(22)
else: r = go([1, 5, 6, 10, 12]); print(r); print("mean", sum(x[0] for x in r) / len(r))
