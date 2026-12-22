"""verify.py GAMES COUNT.json NODES TRIALS   the counter itself: (1) each sure win played out against redealt hidden cards and an enemy that answers at random must be won;
(2) where it says there is none, blind luck (TRIALS*20 random lines to which nobody could answer anything) must not find one"""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); a = sys.argv[1:]; sys.argv = ['x', 'none']
from lab import *
from src.ai.yugioh import win as W
from show import show, say
import io, contextlib
N, K = int(a[2]), int(a[3])
def told(f):
    b = io.StringIO()
    with contextlib.redirect_stdout(b): f()
    return b.getvalue()
def check(j):
    r, xs = j; out = [0, 0, 0, 0, []]
    at = {x['i']: x for x in xs}
    for i, (d, m) in enumerate(replay(r)):
        x = at.get(i)
        if x is None: continue
        me = x['me']; rng = random.Random(i)
        if x['line'] is not None:
            for k in range(K):
                w = d.copy(); w.silent = frozenset((0, 1)); Y.redeal(w, me, rng); path = []
                big = [m2.card.name for m2 in w.mons(1 - me) if m2.pos == 'set' and m2.id not in w.known and m2.card.level > 4]
                while w.over is None and w.turn == d.turn:
                    if w.ask.seat == me:
                        ms = Y.moves(w)
                        if len(ms) == 1: mv = ms[0]
                        else:
                            l = W.winning(w, N)
                            if l is None: path.append('LOST SIGHT'); break
                            mv = l[0]
                    else: mv = rng.choice(Y.moves(w))
                    path.append(('I ' if w.ask.seat == me else 'they ') + say(w, mv)); Y.take(w, mv)
                out[0] += 1
                if not (w.over is not None and w.over[0] == me):
                    if big: out[3] += 1
                    else: out[1] += 1; out[4].append('NOT WON %s %s turn %s: %s\n%s' % (r['d'], r['seed'], x['turn'], path, told(lambda: show(d, me))))
        elif x['reach'] >= x['lp']:
            world, hidden, pool = W.veiled(d, me); s = W.Search(me, me, d.turn, 10**9, hidden, pool)
            for k in range(K * 20):
                w = world.copy(); path = []
                while w.over is None and w.turn == d.turn and len(path) < 40:
                    if w.ask.seat == me:
                        ms = s.able(w)
                        if not ms: break
                        mv = rng.choice(ms); path.append(say(w, mv))
                        ws = s.bared(w, mv)
                        if len(ws) > 1: break
                        w = ws[0].copy(); Y.take(w, mv, me)
                        for z in (0, 1): w.deck[z].sort(key=lambda c: (c[0] == "?", c))
                    else:
                        ws = s.theirs(w)
                        if len(ws) > 1: break
                        w = ws[0]
                out[2] += 1
                if w.over is not None and w.over[0] == me: out[4].append('OVERLOOKED %s %s turn %s: %s cut %s\n%s' % (r['d'], r['seed'], x['turn'], path, x['cut'], told(lambda: show(d, me)))); break
    return out
if __name__ == '__main__':
    rows = json.load(open(a[1])); by = {}
    for x in rows: by.setdefault((tuple(x['d']), x['seed']), []).append(x)
    js = []; seen = set()
    for l in open(a[0]):
        r = json.loads(l); k = (tuple(r['d']), r['seed'])
        if k in by and k not in seen: seen.add(k); js.append((r, by[k]))
    with Pool(PROCS) as p: got = p.map(check, js, chunksize=2)
    print('sure wins played', sum(g[0] for g in got), 'not won', sum(g[1] for g in got), 'not won, with a great monster face-down', sum(g[3] for g in got), '| random lines', sum(g[2] for g in got), 'overlooked', sum(t.startswith('OVER') for g in got for t in g[4]))
    for t in [t for g in got for t in g[4]][:12]: print(t)
