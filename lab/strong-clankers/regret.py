"""How good is the line that each way of choosing picks, by a slow and abler reference (QUICK plays on for both, REF deals, 6 turns)?
regret.py FILE FROM TO PROCS SECONDS(cpu for a choice) REF [LIMIT s]"""
import sys, os, time, json, random, math, collections; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
from src.engine import clankers_core as C
from pos import up
import cn
CFG = [('q4', dict(lv='q', ahead=4)), ('r2.4', dict(lv='r2', ahead=4)), ('k2', dict(lv='k', ahead=2)), ('k4', dict(lv='k', ahead=4)), ('k6', dict(lv='k', ahead=6)), ('Q4', dict(lv='Q', ahead=4))]
SEC, REF = float(sys.argv[5]), int(sys.argv[6])
def one(a):
    k, r = a; rng = random.Random(k); T = [t for t in r['turns'] if 3 <= t['turn'] <= 14]
    if not T: return None
    t = rng.choice(T); s = up(t['start']); me = s.active; w = C.clone(s); deal_hidden(w, me, rng)
    lines = B.Bot(C.SEATS[me], B.HARD, rng).lines(w, 8)
    if len(lines) < 2: return None
    ref = [0.0] * len(lines); half = [[0.0] * len(lines), [0.0] * len(lines)]; b = B.Bot(C.SEATS[me], B.HARD, rng)
    for n in range(REF):
        deal = C.clone(s); deal_hidden(deal, me, rng); seed = rng.randrange(1 << 30)
        for i, l in enumerate(lines):
            w = C.clone(deal); b._play(w, l); v = B.play_on(w, me, random.Random(seed), s.turn + 6, B.QUICK) / REF; ref[i] += v; half[n % 2][i] += 2 * v
    got = {'first': ref[0], 'best': None}
    # the best by one half, judged by the other: no luck in it
    i, j = (max(range(len(lines)), key=lambda i: h[i]) for h in half); got['best'] = (half[1][i] + half[0][j]) / 2
    for name, kw in CFG:
        th = cn.Think(me, random.Random(k + 7), sec=SEC, **kw); pick = th.weigh(s, lines, time.process_time() + SEC); got[name] = ref[lines.index(pick)]
        got[name + '_n'] = th.n[0]
    b = B.Bot(C.SEATS[me], B.HARD, random.Random(k + 5)); mv = b._best(s, b._plans(C.clone(s) if False else dealt(s, me, rng))); mv = B._to_the_fight(mv); got['hard'] = ref[lines.index(mv)] if mv in lines else None
    return dict(k=k, turn=s.turn, deck=r['decks'][me], got=got, mean=sum(ref) / len(ref), n=len(lines))
def dealt(s, me, rng): w = C.clone(s); deal_hidden(w, me, rng); return w
def say(R):
    names = [n for n in R[0]['got'] if not n.endswith('_n')]; out = []
    for n in names:
        d = [r['got'][n] - r['got']['q4'] for r in R if r['got'][n] is not None]; m = sum(d) / len(d); sd = (sum((x - m) ** 2 for x in d) / len(d)) ** .5 / len(d) ** .5
        out.append(f"{n} {100*sum(r['got'][n] for r in R if r['got'][n] is not None)/len(d):.1f} ({100*m:+.1f} +-{200*sd:.1f}, {len(d)}{', %.0f tries' % (sum(r['got'][n+'_n'] for r in R)/len(R)) if n+'_n' in R[0]['got'] else ''})")
    print(len(R), 'positions, mean line', round(100 * sum(r['mean'] for r in R) / len(R), 1), '|', '; '.join(out), flush=True)
if __name__ == '__main__':
    lo, hi, k = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); lim = float(sys.argv[7]) if len(sys.argv) > 7 else 1400
    J = [(i, json.loads(l)) for i, l in enumerate(open(sys.argv[1])) if lo <= i < hi]; R = []; t0 = time.time()
    with Pool(k) as pool:
        for r in pool.imap_unordered(one, J):
            if r: R.append(r)
            if len(R) % 20 == 0 and r: say(R)
            if time.time() - t0 > lim: pool.terminate(); break
    say(R)
