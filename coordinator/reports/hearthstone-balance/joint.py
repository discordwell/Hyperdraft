"""joint.py FIT.pkl TABLE.json LISTS.json [k=.8] [n=8] [ban=card,..] [only=Class,..] [lone]   greedy: the one swap in any deck that brings the whole table nearest to even, again and again.
`lone`: the only copy of a class card may not leave."""
import json, pickle, sys, numpy as np
L, C, cols, w, se, S = pickle.load(open(sys.argv[1], 'rb')); T = json.load(open(sys.argv[2])); LIST = json.load(open(sys.argv[3])); arg = dict(x.split('=') for x in sys.argv[4:] if '=' in x)
K = float(arg.get('k', .8)); ban = set(arg.get('ban', '').split(',')); only = arg.get('only', ','.join(C)).split(','); show = int(arg.get('show', 6))
g = lambda k: w[cols[k]] if k in cols else 0.0
P = {}
for k, v in T.items(): a, b = k.split('>'); P[a, b] = v; P[b, a] = 1 - v
own = {k: {c for c in C if k in LIST[c]} for c in C for k in LIST[c]}
bad = lambda p: max(0, abs(p - .5) - .03) ** 2
val = lambda c, k, x: K * (g(('card', c, k)) + g(('card', c, k, x)))
def total(P): return sum(bad(P[a, b]) for a in C for b in C if a < b) + 3 * sum(bad(sum(P[a, b] for b in C if b != a) / 8) for a in C)
def show_t(P):
    m = {a: 100 * sum(P[a, b] for b in C if b != a) / 8 for a in C}; o = sorted(C, key=lambda c: -m[c]); print('               ' + ' '.join(c[:6].rjust(6) for c in o))
    for a in o: print(f'{a:9}{m[a]:4.0f}  ' + ' '.join('    . ' if a == b else f'{100*P[a,b]:5.0f} ' for b in o))
show_t(P); print(f'cost {1e4*total(P):.0f}')
for step in range(int(arg.get('n', 8))):
    found = []; base = total(P)
    for c in only:
        for o in LIST[c]:
            if o in ban or 'lone' in sys.argv and LIST[c][o] < 2 and len(own[o]) == 1: continue
            for i in sorted({k[2] for k in cols if k[0] == 'card' and k[1] == c}):
                if i == o or i in ban or LIST[c].get(i, 0) > 1: continue
                Q = dict(P)
                for x in C:
                    if x != c: d = val(c, i, x) - val(c, o, x); Q[c, x] = P[c, x] + d; Q[x, c] = 1 - Q[c, x]
                found.append((base - total(Q), c, o, i, Q))
    found.sort(key=lambda t: -t[0])
    for s, c, o, i, Q in found[:show]: print(f'   {1e4*s:4.0f} {c}: {o} -> {i}   ' + ' '.join(f'{x[:5]} {100*(Q[c,x]-P[c,x]):+.0f}' for x in C if x != c))
    s, c, o, i, P = found[0]
    if s < 2e-4: break
    LIST[c][o] -= 1; LIST[c][i] = LIST[c].get(i, 0) + 1; LIST[c] = {k: v for k, v in LIST[c].items() if v}; print(f'{step+1}. {c}: {o} -> {i}   cost {1e4*total(P):.0f}')
show_t(P)
