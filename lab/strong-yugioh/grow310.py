import sys, os, random, time; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), '../..'))
import pos310 as P
from src.ai.yugioh import guide as G
from src.engine import yugioh_core as Y
d = P.make(); d.ask = Y.Ask(0, 'main', None)
say = lambda l: '; '.join(f'{m[0]} {d.name.get(m[1], m[1])}{" "+",".join(d.name.get(p, p) for p in m[2]) if m[2] else ""}' for m in l)
for grow in (False, True):
    for s in range(2):
        t = time.time(); ls = G.turns(d, 0, random.Random(s), 8, lambda: time.time() > t + 1.2, grow=grow); el = time.time() - t
        print('grow' if grow else 'old', s, f'{el:.2f} s')
        for l in ls: print('   ', f'{sum(G.fares(d, 0, l, 5000 + i) for i in range(500)) / 5:.1f}', say(l))
