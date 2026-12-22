"""verify.py COUNT MATCHES DEALS   each claimed win is played by the search alone in DEALS worlds dealt again: does it win in all"""
import base, sys, json, random
from base import *
cnt = [x for x in map(json.loads, open(sys.argv[1])) if x['line']]
by = {m['seed']: m for m in matches(sys.argv[2])}
bad = n = 0
for x in cnt:
    for seat, t, start, did, before, end in turns(by[x['seed']]):
        if t != x['turn']: continue
        for d in range(int(sys.argv[3])):
            g = start.clone(); redeal(g, seat, random.Random(d * 977 + t)); line = [Move(*v) for v in x['line']]; made = []
            n += 1
            while not g.over and g.turn == t:
                mv = line.pop(0) if line else None
                if mv is None or mv not in g.legal():
                    line = list(W.winning(g, 20000) or ())
                    if not line: break
                    mv = line.pop(0)
                r = g.rng; g.blind = False; g.do(mv); made.append(mv)
                if g.blind and not g.over: line = list(W.winning(g, 20000) or line)
            if not (g.over and g.winner == seat):
                bad += 1; print('BROKEN', x['seed'], t, d, named(start, made)); print(show(start)); print(show(g)); break
print(len(cnt), 'claims', n, 'deals', bad, 'broken')
