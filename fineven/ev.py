"""ev.py run SPEC OUT SEED0 SECS PROCS [N] [PAIRS]     matches of SPEC with itself; ev.py show FILE...
SPEC hard | regular | hard:tries=60 ..; an @ before it: at the table's clock (the process's own time).  VS=spec: against it (same decks both sides too with SAME=1)
PAIRS Bull+Bear,Old+Deep (first words).  SNAP=e0  PATCH=file.py: run over F (floor) and C (core) before a match."""
import sys, os, json, time, random, math
from collections import defaultdict
sys.path.insert(0, '/tmp/fineven/snap/' + os.environ.get('SNAP', 'e0'))
from dataclasses import replace
import multiprocessing as mp, threading
from src.table import patience
class T: monotonic = staticmethod(time.process_time)
patience.time = T
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import bot as B, mind as M
if os.environ.get('PATCH'): exec(compile(open(os.environ['PATCH']).read(), os.environ['PATCH'], 'exec'), {'F': F, 'C': C, 'M': M})
assert all(sum(d.values()) == 30 for d in F.DECKS.values()), {k: sum(d.values()) for k, d in F.DECKS.items()}
D = list(F.DECKS); SHORT = {n.split()[-1] if n.startswith('The') else n.split()[0]: n for n in D}   # Bull Bear Old Vulture Quick End

def mind(spec, seat, seed):
    clocked = spec[0] == '@'; name, _, rest = spec.lstrip('@').partition(':'); lv = M.LEVELS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    m = M.Mind(seat, lv, random.Random(seed)); return m, (patience.Patience(name), B.CEILING_S[name]) if clocked else None

def one(a):
    seed, da, db, first, A, Bb = a
    f = C.new_floor(seed, (F.deck(da), F.deck(db)), first); f.log = []
    ms = [mind(A, 0, seed * 2 + 1), mind(Bb, 1, seed * 2 + 2)]
    played = [defaultdict(int), defaultdict(int)]; seen = [set(), set()]; opened = None; tl = []; ls = [defaultdict(int), defaultdict(int)]; mt = [0., 0.]; last = None; k = 0
    while f.winner is None and f.turn < 120 and k < 3000:
        i = C.to_move(f); k += 1
        if f.phase == 'main' and (not tl or tl[-1][0] != f.turn): tl.append([f.turn, f.active] + [x for j in (0, 1) for x in (f.seats[j].capital, sum(f.attack(p) for p in f.seats[j].floor), f.seats[j].debt, len(f.seats[j].hand))])
        if opened is None and f.phase != 'deal': opened = [sorted(c.name for _, c in f.seats[j].hand) for j in (0, 1)]
        m, cl = ms[i]; late = None
        if cl:
            if i != last: cl[0].begin()
            until = cl[0]() + cl[1]; late = lambda: cl[0]() > until
        last = i; t = time.process_time(); mv = m.move(f, late); mt[i] += time.process_time() - t
        if mv[0] == 'play': played[i][next(c for x, c in f.seats[i].hand if x == mv[1]).name] += 1
        for j in (0, 1): seen[j].update(c.name for _, c in f.seats[j].hand)
        why = C.apply(f, mv); assert why is None, (mv, why)
        for e in f.log:
            if e['what'] == 'capital' and e['n'] < 0: ls[e['seat']][e['why']] -= e['n']
        f.log = []
    for j in (0, 1): seen[j].update(c.name for _, c in f.seats[j].hand); seen[j].update(played[j])
    return dict(seed=seed, da=da, db=db, A=A, B=Bb, w=f.winner, first=f.first, turn=f.turn, cause=f.cause, t=[round(x, 2) for x in mt], played=played, seen=[sorted(x) for x in seen], open=opened, tl=tl, loss=ls)

def safe(a):
    try: return one(a)
    except Exception:
        import traceback; return dict(err=a[:4], why=traceback.format_exc()[-500:])

def jobs(spec, vs, s0, pairs, same):
    g = 0
    while True:
        a, b = pairs[g % len(pairs)]; r = g // len(pairs) + g % len(pairs)
        if r % 2: a, b = b, a
        first = r // 2 % 2
        if vs:
            yield (s0 + g, a, b, first, spec, vs); yield (s0 + g, a, b, first, vs, spec)
        else: yield (s0 + g, a, b, first, spec, spec)
        g += 1

def load(files): return [r for p in files for r in map(json.loads, open(p)) if 'err' not in r]

def pm(w, n): p = w / max(n, 1); return f"{p:.2f} +-{1.96 * (p * (1 - p) / max(n, 1)) ** .5:.2f} of {n}"

def show(res, cards=()):
    n = len(res); two = [r for r in res if r['A'] != r['B']]
    if two:
        A = sorted({r['A'] for r in two} | {r['B'] for r in two}); S = A[0]
        won = [(r['w'] == 0) == (r['A'] == S) for r in two if r['w'] is not None]; print(S, 'v', A[1], pm(sum(won), len(won)))
        for d in D:
            x = [(r['w'] == 0) == (r['A'] == S) for r in two if (r['da'] if r['A'] == S else r['db']) == d]; print('   with', d, pm(sum(x), len(x)))
        return
    both = defaultdict(lambda: [0, 0]); fst = sum(r['w'] == r['first'] for r in res); turns = sorted(r['turn'] for r in res)
    for r in res:
        a, b, w = r['da'], r['db'], r['w']; both[a, b][0] += w == 0; both[a, b][1] += 1; both[b, a][0] += w == 1; both[b, a][1] += 1
    print(f"{n} matches, unfinished {sum(r['w'] is None for r in res)}; who begins wins {pm(fst, n)}; turns of both p10/50/90 {turns[n // 10]}/{turns[n // 2]}/{turns[n * 9 // 10]}; {sum(sum(r['t']) for r in res) / n:.1f} s a match")
    print(' ' * 14 + ' '.join(f'{b[:9]:>9}' for b in D) + '      all')
    for a in D:
        x, y = (sum(both[a, b][i] for b in D if b != a) for i in (0, 1))
        print(f'{a:14}' + ' '.join(f"{both[a, b][0] / both[a, b][1]:5.2f}/{both[a, b][1]:<3}" if both[a, b][1] and a != b else '        -' for b in D) + f'  {x / max(y, 1):.3f} ({y})')

if __name__ == '__main__':
    if sys.argv[1] == 'show': show(load(sys.argv[2:])); sys.exit()
    spec, out, s0, secs, procs = sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
    most = int(sys.argv[7]) if len(sys.argv) > 7 else 0
    P = [tuple(SHORT[x] for x in p.split('+')) for p in sys.argv[8].split(',')] if len(sys.argv) > 8 else [(a, b) for i, a in enumerate(D) for b in D[i + 1:]]
    vs = os.environ.get('VS'); end = time.time() + secs; sem = threading.Semaphore(procs + 1)
    if vs: P = [(a, a) for a in D] if os.environ.get('SAME') else [(a, b) for a in D for b in D]
    if vs: random.Random(5).shuffle(P)
    def feed():
        for k, j in enumerate(jobs(spec, vs, s0, P, 0)):
            sem.acquire()
            if time.time() > end or most and k >= most: return
            yield j
    res = []; bad = 0
    with mp.Pool(procs, maxtasksperchild=20) as p, open(out, 'a') as fo:
        for r in p.imap_unordered(safe, feed()):
            sem.release(); fo.write(json.dumps(r) + '\n'); fo.flush()
            if 'err' in r:
                bad += 1; bad < 4 and print(r['err'], r['why'], flush=True); continue
            res.append(r)
    show(res); bad and print(bad, 'broke')
