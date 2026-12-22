"""Is there a better turn than those the search offers? The best of its 8 lines against the best of up to 30 from a much wider search, both picked
with SEC cpu seconds by QUICKER play-outs, then judged on FRESH other deals by QUICK.   regw.py FILE FROM TO PROCS SEC FRESH [LIMIT s]"""
import sys, os, time, json, random, dataclasses; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
from src.engine import clankers_core as C
from pos import up
import cn
WIDE = dataclasses.replace(B.HARD, beam=60, depth=10, ends=160, attacks=8, after=6, lines=30)
SEC, REF = float(sys.argv[5]), int(sys.argv[6])
def dealt(s, me, rng): w = C.clone(s); deal_hidden(w, me, rng); return w
def one(a):
    k, r = a; rng = random.Random(k); T = [t for t in r['turns'] if 3 <= t['turn'] <= 14]
    if not T: return None
    t = rng.choice(T); s = up(t['start']); me = s.active; w = dealt(s, me, rng)
    A = B.Bot(C.SEATS[me], B.HARD, rng).lines(w, 8); W = B.Bot(C.SEATS[me], WIDE, rng).lines(w, 30); W = A + [l for l in W if l not in A]
    if len(W) < 3: return None
    pick = lambda L, lv, ah: cn.Think(me, random.Random(k + 7), lv=lv, ahead=ah).weigh(s, L, time.process_time() + SEC) if len(L) > 1 else L[0]
    P = dict(first=A[0], q8=pick(A, 'q', 4), k8=pick(A, 'k', 4), kwide=pick(W, 'k', 4)); v = {n: 0.0 for n in P}; b = B.Bot(C.SEATS[me], B.HARD, rng)
    same = {}
    for n in range(REF):
        deal = dealt(s, me, rng); seed = rng.randrange(1 << 30); got = {}
        for name, l in P.items():
            key = tuple(l)
            if key not in got: w = C.clone(deal); b._play(w, l); got[key] = B.play_on(w, me, random.Random(seed), s.turn + 5, B.QUICK) / REF
            v[name] += got[key]
    return dict(k=k, turn=s.turn, deck=r['decks'][me], got=v, n=(len(A), len(W)), new=P['kwide'] not in A, lines=[P['k8'], P['kwide']])
def say(R):
    out = []
    for n in R[0]['got']:
        d = [r['got'][n] - r['got']['q8'] for r in R]; m = sum(d) / len(d); sd = (sum((x - m) ** 2 for x in d) / len(d)) ** .5 / len(d) ** .5
        out.append(f"{n} {100*sum(r['got'][n] for r in R)/len(R):.1f} ({100*m:+.1f} +-{200*sd:.1f})")
    print(len(R), 'positions', '; '.join(out), '| lines', [round(sum(r['n'][i] for r in R) / len(R), 1) for i in (0, 1)], 'wide pick is new in', sum(r['new'] for r in R), flush=True)
if __name__ == '__main__':
    lo, hi, k = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); lim = float(sys.argv[7]) if len(sys.argv) > 7 else 1300
    J = [(i, json.loads(l)) for i, l in enumerate(open(sys.argv[1])) if lo <= i < hi]; R = []; t0 = time.time()
    with Pool(k) as pool:
        for r in pool.imap_unordered(one, J):
            if r: R.append(r)
            if r and len(R) % 15 == 0: say(R)
            if time.time() - t0 > lim: pool.terminate(); break
    say(R); json.dump(R, open('/tmp/sc-regw.json', 'w'))
