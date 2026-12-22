"""opt.py FIT.pkl TABLE.json [CLASS,..] [k=0.8]   which swaps of one card bring the pairings nearest to even: the Hard table and what design3_fit.py found.
TABLE.json: {"A>B": share}. Only cards that are in the class or neutral; at most two of each."""
import json, pickle, sys, itertools, numpy as np
L, C, cols, w, se, S = pickle.load(open(sys.argv[1], 'rb')); T = json.load(open(sys.argv[2])); K = float(next((x[2:] for x in sys.argv if x.startswith('k=')), .8))
only = next((x.split(',') for x in sys.argv[3:] if x[0].isupper()), C); LIST = json.load(open(sys.argv[4])) if len(sys.argv) > 4 and sys.argv[4].endswith('.json') else L
g = lambda k: w[cols[k]] if k in cols else 0.0
P = {}
for k, v in T.items(): a, b = k.split('>'); P[a, b] = v; P[b, a] = 1 - v
bad = lambda p: max(0, abs(p - .5) - .04) ** 2
def cost(row, c): return sum(bad(p) for p in row.values()) + 4 * bad(sum(row.values()) / len(row))
val = lambda c, k, x: K * (g(('card', c, k)) + g(('card', c, k, x)))
for c in only:
    row = {x: P[c, x] for x in C if x != c}; base = cost(row, c); found = []
    pool = sorted({k[2] for k in cols if k[0] == 'card' and k[1] == c}); outs = [k for k in LIST[c]]; ins = [k for k in pool if LIST[c].get(k, 0) < 2]
    one = [(o, i, {x: val(c, i, x) - val(c, o, x) for x in row}) for o in outs for i in ins if o != i]
    for o, i, d in one: found.append((base - cost({x: row[x] + d[x] for x in row}, c), f'{o} -> {i}', d))
    found.sort(key=lambda t: -t[0]); top = found[:60]; two = []
    for (s1, n1, d1), (s2, n2, d2) in itertools.combinations(top, 2):
        o1, i1 = n1.split(' -> '); o2, i2 = n2.split(' -> ')
        if o1 == o2 and LIST[c][o1] < 2 or i1 == i2 and LIST[c].get(i1, 0) > 0 or o1 == i2 or o2 == i1: continue
        two.append((base - cost({x: row[x] + d1[x] + d2[x] for x in row}, c), n1 + ' & ' + n2, {x: d1[x] + d2[x] for x in row}))
    two.sort(key=lambda t: -t[0])
    print(f'== {c}  now ' + ' '.join(f'{x[:4]} {100*p:.0f}' for x, p in row.items()) + f'   mean {100*sum(row.values())/8:.0f}   cost {1e4*base:.0f}')
    for s, n, d in found[:7] + two[:5]: print(f'  {1e4*s:5.0f}  {n:60}' + ' '.join(f'{x[:4]} {100*(row[x]+d[x]):.0f}' for x in row) + f'   mean {100*sum(row[x]+d[x] for x in row)/8:.0f}')
