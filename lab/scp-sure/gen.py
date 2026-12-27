"""python gen.py FROM TO OUTDIR SECONDS [A] [B]   Hard with itself, a pickle a match: every decision (state before, seat, move, CPU seconds)"""
import base, sys, pickle, time, os
from base import *
def match(k, A='hard', Z='hard'):
    s, g, t = deal(k); bots = [bot(0, A, 2 * k), bot(1, Z, 2 * k + 1)]; last = -1; out = []
    while (who := s.to_move()) is not None:
        i = who[0]
        if i != last: bots[i].clock.begin(); last = i
        t0 = time.process_time(); m = move(bots[i], s); out.append((down(s), i, m, time.process_time() - t0)); s.do(m)
    return dict(k=k, decks=(g, t), over=s.over, turn=s.turn, steps=out, end=down(s))
if __name__ == '__main__':
    lo, hi, d, lim = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], float(sys.argv[4]); os.makedirs(d, exist_ok=True); t0 = time.time()
    for k in range(lo, hi):
        f = f'{d}/{k}.pkl'
        if os.path.exists(f): continue
        r = match(k, *sys.argv[5:7])
        pickle.dump(r, open(f + '.part', 'wb')); os.rename(f + '.part', f)
        T = sorted(x[3] for x in r['steps']); print(k, r['decks'], r['over'], 'turn', r['turn'], len(T), 'moves', 'cpu', round(sum(T)), 'max', round(T[-1], 2), 'wall', round(time.time() - t0), flush=True)
        if time.time() - t0 > lim: break
