"""TREE=plain python verdict.py SET.pkl [-v] OUT.pkl...   how many of the sure wins were taken and of the deaths stopped"""
import base, sys, pickle
import exact as X
from base import *
v = '-v' in sys.argv; A = [x for x in sys.argv[1:] if x != '-v']; P = pickle.load(open(A[0], 'rb')); O = {}
for f in A[1:]: O.update(pickle.load(open(f, 'rb')))
T = {}; ts = []
for i, rs in sorted(O.items()):
    a = P[i]
    for o in rs:
        ts += o['ts']; good = o['won']
        if a['kind'] == 'death' and not good and not o['lost']:
            e = up(o['end']); d = X.dead(X.turned(X.sight(e, a['seat'], a['seat']), 1 - a['seat'])); good = not d[0]
        t = T.setdefault(a['sort'], [0, 0]); t[0] += good; t[1] += 1
        if v and not good: print(i, a['sort'], a['decks'], 'k', a['k'], 'turn', a['turn'], a['pos']['score'], '$', a['pos']['money'], '| line', a['line'], '| how', a.get('how'), '| did', o['mv'], '| lost' if o['lost'] else '')
ts.sort(); print({k: f'{x[0]} of {x[1]}' for k, x in T.items()}, 'move cpu s: mean', round(sum(ts) / len(ts), 3), 'p99', ts[len(ts) * 99 // 100], 'max', ts[-1])
