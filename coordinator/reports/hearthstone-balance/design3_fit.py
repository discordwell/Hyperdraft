"""design3_fit.py OUT.pkl FILES...   (numpy: /tmp/npenv/bin/python) each card's worth a copy, over all and against each other deck, in points of 100,
over the least a card of the pool is worth on average; a pairing's own part is drawn towards the card's mean (ridge)."""
import json, os, sys, collections, pickle, numpy as np
R = []
for p in sys.argv[2:]: L, r = json.load(open(p)); R += [(*x, os.path.basename(p)[:2]) for x in r]
C = sorted(L); cols = {}; col = lambda k: cols.setdefault(k, len(cols))
rows = []; y = []
for a, b, da, db, w, f, on, group in R:
    if w is None: continue
    if a > b: a, b, da, db, w, f = b, a, db, da, 1 - w, 1 - f
    z = collections.Counter(); z[col(('pair', a, b))] = 1; z[col(('group', a, b, group))] = 1; z[col(('first',))] = 1 if f == 0 else -1
    for c, d, foe, s in ((a, da, b, 1), (b, db, a, -1)):
        n = collections.Counter(d); n.subtract(L[c])
        for k, v in n.items():
            if v: z[col(('card', c, k))] += s * v; z[col(('card', c, k, foe))] += s * v
    import_mod = on
    for m in on: z[col(('mod', m, a, b))] = 1
    rows.append(z); y.append(float(w == 0))
n, m = len(rows), len(cols); y = np.array(y); X = np.zeros((n, m), dtype=np.float32)
for i, z in enumerate(rows):
    for k, v in z.items(): X[i, k] = v
lam = np.zeros(m); sig2 = .23  # noise; priors: main 4 points, own part 4 points, a change 10 points
for k, i in cols.items(): lam[i] = {'pair': 1e-3, 'first': 1e-3, 'mod': sig2 / .1 ** 2, 'group': sig2 / .15 ** 2, 'card': sig2 / .04 ** 2 if len(k) == 3 else sig2 / .035 ** 2}[k[0]]
H = (X.T @ X).astype(float) + np.diag(lam); w = np.linalg.solve(H, X.T @ y); S = np.linalg.inv(H) * sig2; se = np.sqrt(np.diag(S))
pickle.dump((L, C, cols, w, se, S), open(sys.argv[1], 'wb')); print(n, 'matches', m, 'columns')
g = lambda k: 100 * w[cols[k]] if k in cols else 0.0
print('pairings at Regular (row wins):'); print(' ' * 9 + ' '.join(c[:5].rjust(5) for c in C))
for a in C: print(f'{a:9}' + ' '.join('   . ' if a == b else f"{(g(('pair', a, b)) if a < b else 100 - g(('pair', b, a))):5.0f}" for b in C))
for c in C:
    print(f'== {c}   (main, then against ' + ' '.join(x[:4] for x in C if x != c) + ')  se main %.1f own %.1f' % (100 * np.mean([se[i] for k, i in cols.items() if k[:2] == ('card', c) and len(k) == 3]), 100 * np.mean([se[i] for k, i in cols.items() if k[:2] == ('card', c) and len(k) == 4])))
    ks = sorted({k[2] for k in cols if k[:2] == ('card', c)}, key=lambda k: -g(('card', c, k)))
    for k in ks: print(f"  {k + ('*' + str(L[c][k]) if k in L[c] else ''):20} {g(('card', c, k)):+5.1f}  " + ' '.join(f"{g(('card', c, k)) + g(('card', c, k, x)):+5.1f}" for x in C if x != c))
print('changes (points for the first named deck)')
for mod in sorted({k[1] for k in cols if k[0] == 'mod'}):
    print(f'  {mod:8}', '  '.join(f"{a[:4]}-{b[:4]} {100*w[i]:+.0f}~{100*se[i]:.0f}" for (t, mm, a, b), i in sorted((k, i) for k, i in cols.items() if k[0] == 'mod' and k[1] == mod)))
