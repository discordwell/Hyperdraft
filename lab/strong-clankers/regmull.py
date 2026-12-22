"""The opening hand: which way of choosing what goes back is best, by a slow reference (QUICKER to the end, REF deals).   regmull.py FROM TO PROCS SECONDS REF [LIMIT s]"""
import sys, os, time, random; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
from src.engine import clankers_core as C
import cn
CFG = [('q4', dict(lv='q', ahead=4)), ('q8', dict(lv='q', ahead=8)), ('qend', dict(lv='q', ahead=99)), ('k8', dict(lv='k', ahead=8)), ('kend', dict(lv='k', ahead=99))]
SEC, REF = float(sys.argv[4]), int(sys.argv[5])
def one(k):
    rng = random.Random(k); D = list(C.decks()); me = k % 2; s = C.new_game(300000 + k, D[k // 2 % 4], D[k // 8 % 4]); s.log = None
    if me == 1: opening(s, 0, rng)
    b = B.Bot(C.SEATS[me], B.HARD, rng); rule = frozenset(m[1] for m in opening(C.clone(s), me, rng) if m[0] != 'keep'); hand = [x for x, _ in C.in_hand(s, me)]
    sets = [rule, frozenset()] + [rule ^ {x} for x in hand]; sets = list(dict.fromkeys(sets)); lines = [[f'back under {x}' for x in q] + ['keep'] for q in sets]
    ref = [0.0] * len(lines); h = [[0.0] * len(lines), [0.0] * len(lines)]
    for n in range(REF):
        deal = C.clone(s); deal_hidden(deal, me, rng); seed = rng.randrange(1 << 30)
        for i, l in enumerate(lines):
            w = C.clone(deal); b._play(w, l); v = B.play_on(w, me, random.Random(seed), 999, B.QUICKER) / REF; ref[i] += v; h[n % 2][i] += 2 * v
    i, j = (max(range(len(lines)), key=lambda i: x[i]) for x in h)
    got = dict(rule=ref[0], keep=ref[1] if len(sets) > 1 and not sets[1] else ref[0], best=(h[1][i] + h[0][j]) / 2)
    for name, kw in CFG:
        th = cn.Think(me, random.Random(k + 7), sec=SEC, **kw); got[name] = ref[lines.index(th.weigh(s, lines, time.process_time() + SEC))]; got[name + '_n'] = th.n[0]
    return got
def opening(s, me, rng):
    b, out = B.Bot(C.SEATS[me], B.HARD, rng), []; t = s
    while True:
        m = b._opening(t); out.append(m); C.do(t, m)
        if m == ('keep',): return out
def say(R):
    out = []
    for n in [n for n in R[0] if not n.endswith('_n')]:
        d = [r[n] - r['rule'] for r in R]; m = sum(d) / len(d); sd = (sum((x - m) ** 2 for x in d) / len(d)) ** .5 / len(d) ** .5
        out.append(f"{n} {100*m:+.1f} (+-{200*sd:.1f}{', %.0f tries' % (sum(r[n+'_n'] for r in R)/len(R)) if n+'_n' in R[0] else ''})")
    print(len(R), 'hands, against the rule', round(100 * sum(r['rule'] for r in R) / len(R), 1), '|', '; '.join(out), flush=True)
if __name__ == '__main__':
    lim = float(sys.argv[6]) if len(sys.argv) > 6 else 1300; R = []; t0 = time.time()
    with Pool(int(sys.argv[3])) as pool:
        for r in pool.imap_unordered(one, range(int(sys.argv[1]), int(sys.argv[2]))):
            R.append(r)
            if len(R) % 20 == 0: say(R)
            if time.time() - t0 > lim: pool.terminate(); break
    say(R)
