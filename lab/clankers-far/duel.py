"""LAB=n10 python duel.py FROM TO PROCS OUT [A] [B] [seconds]   A against B, each deal from both seats, with the table's clock; time of each move"""
import base, sys, json, time, random, traceback, multiprocessing as mp
from dataclasses import replace
from base import *
def lv(x):
    n, _, ch = x.partition(':'); l = getattr(B, n.upper())
    for kv in filter(None, ch.split(',')): k, v = kv.split('='); l = replace(l, **{k: type(getattr(l, k))(float(v))})
    return l
def one(a):
    try: return play(a)
    except Exception: return dict(k=a[0], side=a[1], crash=traceback.format_exc())
def play(a):
    k, side, A, Z = a; D = list(C.decks()); x, y = D[k % 4], D[(k // 4) % 4]; s = C.new_game(900000 + k, x, y); s.log = None
    spec = [A, Z] if side == 0 else [Z, A]; pats = [Patience(q.partition(':')[0]) for q in spec]
    bots = [B.make(lv(spec[i]))(C.SEATS[i], random.Random(k * 2 + i)) for i in (0, 1)]; T = [[], []]; last = -1; waits = [[], []]; w0 = 0
    for i in (0, 1): bots[i].clock = pats[i]
    while (who := C.to_move(s)) is not None:
        i = who[0]
        if i != last:
            pats[i].begin(); last = i; waits[i].append(0.0)
        t = time.perf_counter(); m = bots[i].move(s); dt = time.perf_counter() - t; T[i].append(round(dt, 3)); waits[i][-1] += dt
        C.do(s, m)
    j = side
    return dict(k=k, side=side, decks=[x, y], won=.5 if s.winner is None else float(s.winner == j), turn=s.turn, ta=T[j], tb=T[1 - j], wa=[round(v, 3) for v in waits[j]], wb=[round(v, 3) for v in waits[1 - j]])
if __name__ == '__main__':
    lo, hi, procs, out = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; A = sys.argv[5] if len(sys.argv) > 5 else 'hard'; Z = sys.argv[6] if len(sys.argv) > 6 else 'hard:sure=0'; lim = float(sys.argv[7]) if len(sys.argv) > 7 else 1300
    t0 = time.time(); R = []
    with mp.Pool(procs, maxtasksperchild=20) as pool, open(out, 'a') as f:
        for r in pool.imap_unordered(one, [(k, j, A, Z) for k in range(lo, hi) for j in (0, 1)]):
            f.write(json.dumps(r) + '\n'); f.flush()
            if 'crash' in r: print('CRASH', r['k'], r['side'], r['crash'][-300:], flush=True)
            else: R.append(r)
            if time.time() - t0 > lim: pool.terminate(); break
    n = len(R); p = sum(r['won'] for r in R) / n; q = lambda K, u: sorted(t for r in R for t in r[K])[int(u * (sum(len(r[K]) for r in R) - 1))]
    print(f"{A} v {Z}: {p:.3f} +-{2 * (p * (1 - p) / n) ** .5:.3f} of {n}, turns {sorted(r['turn'] for r in R)[n // 2]}, {time.time() - t0:.0f}s")
    for K, what in (('ta', A), ('tb', Z)): print(f"  {what}: move p90 {q(K, .9)} p99 {q(K, .99)} max {q(K, 1)}; a wait mean {sum(sum(r['w' + K[1]]) for r in R) / sum(len(r['w' + K[1]]) for r in R):.2f} p99 {q('w' + K[1], .99):.2f} max {q('w' + K[1], 1):.2f}")
