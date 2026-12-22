"""last.py MATCHES : in round 10, how often did Hard's move win in fewer of the possible deals than another move would?"""
import sys, json
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import exact
def val(h, me):
    if h.phase == E.OVER:
        d = E.score(h, me) - E.score(h, 1 - me); return 1 if d > 0 else 0 if d < 0 else .5
    vs = []
    for m in E.legal(h):
        w = h.copy(); E.play(w, m); vs.append(val(w, me))
    return max(vs) if E.to_move(h) == me else min(vs)
n = choice = worse = 0; lossum = 0; big = []
for i, l in enumerate(open(sys.argv[1])):
    m = json.loads(l); h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for ply, mv in enumerate(m['moves']):
        me = E.to_move(h); legal = E.legal(h)
        if h.round == 10 and len(legal) > 1:
            n += 1; ds = list(exact.deals(h, me)); v = {}
            for q in legal:
                t = 0
                for d in ds:
                    w = d.copy(); E.play(w, q); t += val(w, me)
                v[q] = t / len(ds)
            if max(v.values()) > min(v.values()):
                choice += 1; gap = max(v.values()) - v[mv]
                if gap > 1e-9: worse += 1; lossum += gap; big.append((round(gap, 2), i, ply, h.phase, round(max(v.values()), 2)))
        E.play(h, mv)
print(n, 'decisions of round 10,', choice, 'where it matters,', worse, 'not the best; lost in all', round(lossum, 2), 'matches'); print(sorted(big, reverse=True)[:15])
