"""How honest each way of playing on is: Brier score of its chance (mean over deals) against who won, on positions of Hard (60 tries) v Hard, same and mixed decks.
ycal.py MATCHES PROCS DEALS"""
import sys, os, time, random, math, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, sense, judge, guide as G
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
def T(t, l): return B.Mind(tries=t, ahead=l)
WAYS = {'judge': (0, None), 'q1': (1, None), 'q2': (2, None), 'q3': (3, None), 'q4': (4, None), 'q6': (6, None), 'qend': (60, None),
        'judge m': (0, 'm'), 'q1 m': (1, 'm'), 'q2 m': (2, 'm'), 'q3 m': (3, 'm'), 'q4 m': (4, 'm'), 'q6 m': (6, 'm'), 'q3 mg': (3, 'mg'), 'q4 mg': (4, 'mg')}
def value(d, seat, seed, ahead, mind):
    rng = random.Random(seed); n = G.dealt(d, seat, rng); until = d.turn + ahead
    if mind is None or mind == 'm': sense.play_out(n, rng, until)
    elif mind == 'mg': G.play_on(n, rng, until, .6)
    else:
        while n.over is None and n.turn < until: Y.take(n, B.think(n, n.ask.seat, rng, mind))
    return judge.matched(n, seat) if mind in ('m', 'mg') else judge.chance(n, seat)
def match(x):
    seed, deals = x; rng = random.Random(seed); a, b = rng.choice(NAMES), rng.choice(NAMES)
    g = new_game(DECKS[a], DECKS[b], seed); d = g.duel; d.log = None; at = []; last = 0
    while d.over is None and d.turn < 120:
        if d.ask.kind == 'main' and d.turn != last:
            last = d.turn; at.append(d.copy())
        mv = Y.moves(d); m = mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M); Y.take(d, m)
    if d.over is None or d.over[0] is None: return []
    out = []
    for p in rng.sample(at[1:], min(4, len(at) - 1)):
        s = p.active; row = {}; cost = {}
        for k, (ah, mi) in WAYS.items():
            t0 = time.process_time(); row[k] = sum(value(p, s, seed * 100 + i, ah, mi) for i in range(deals)) / deals; cost[k] = time.process_time() - t0
        out.append((row, cost, float(d.over[0] == s), p.turn))
    return out
if __name__ == '__main__':
    n, k, deals = map(int, sys.argv[1:4]); t0 = time.time(); rows = []
    with Pool(k) as pool:
        for r in pool.imap_unordered(match, [(70000 + i, deals) for i in range(n)]):
            rows += r
            if time.time() - t0 > 900: pool.terminate(); break
    print(len(rows), 'positions', f'{time.time()-t0:.0f} s')
    base = [(r['q3'] - w) ** 2 for r, _, w, _ in rows]
    for w in WAYS:
        e = [(r[w] - y) ** 2 for r, _, y, _ in rows]; df = [a - b for a, b in zip(e, base)]; m = sum(df) / len(df); sd = math.sqrt(sum((x - m) ** 2 for x in df) / len(df) / len(df))
        # best linear correction of the logit
        def ll(k, b): return sum((1 / (1 + math.exp(-(k * math.log(max(1e-4, min(1 - 1e-4, r[w])) / (1 - max(1e-4, min(1 - 1e-4, r[w])))) + b))) - y) ** 2 for r, _, y, _ in rows) / len(rows)
        best = min((ll(k / 10, b / 10), k / 10, b / 10) for k in range(4, 21, 2) for b in range(-6, 7, 2))
        print(f'{w:9s} square {sum(e)/len(e):.4f}  v q3 {m:+.4f} (+-{2*sd:.4f})  stretched {best[0]:.4f} by {best[1]} {best[2]:+}  {1000*sum(c[w] for _, c, _, _ in rows)/len(rows)/deals:.2f} ms a try', flush=True)
