"""TREE=t1 python diverge.py DIR OUT.pkl   where in the kept matches the new Hard's look would have forbidden the move the old one made"""
import base, sys, glob, pickle, time, collections
from base import *
import exact as X
from src.ai.scp import win as W
from src.ai.scp.bot import choices, same
D = []; n = 0; T = []; C0 = collections.Counter(); w0 = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.pkl')):
    r = pickle.load(open(f, 'rb'))
    for d, i, m, _t in r['steps']:
        s = up(d); left = choices(s); n += 1
        if len(left) < 2: continue
        t0 = time.process_time(); L = W.Look(s, i, 3000); w = L.winning(); kind = None
        if w is not None:
            w0 += 1; q = W.Look(s, i, 20000)
            if not any(q.all_win(q.here, m, i, k) for k in range(8)): kind = 'win'
        else:
            safe = W.staying(s, i, left, 3000)
            if len(safe) < len(left) and same(s, m) not in {same(s, x) for x in safe}: kind = 'stay'
        T.append(time.process_time() - t0)
        if kind:
            C0[kind, i] += 1; D.append(dict(kind=kind, k=r['k'], decks=r['decks'], seat=i, pos=d, old=m, over=r['over'], safe=[w] if w else safe))
            print(kind, r['k'], r['decks'], 'turn', s.turn, 'seat', i, s.score, '$', s.money, 'did', X.say(s, m), '| new', [X.say(s, x) for x in ([w] if w else safe)][:8], '| ended', r['over'], r['turn'])
T.sort(); print(n, 'decisions', w0, 'with a sure win', dict(C0), 'look mean', round(sum(T) / len(T), 4), 'p99', round(T[len(T) * 99 // 100], 3), 'max', round(T[-1], 3)); pickle.dump(D, open(sys.argv[2], 'wb'))
