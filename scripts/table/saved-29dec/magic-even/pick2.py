#!/usr/bin/env python3
"""pick.py DECK ROWS... : the lists whose worst pairing is nearest to even by fit.py's sums, for each number of changed cards. Python's own path: fit reads the same words."""
import itertools, sys
import numpy as np
import fit2 as fit
OUT = {'Doomsday Excruciator': 1, 'Insatiable Avarice': 2, 'Stock Up': 2, 'Bitter Triumph': 2, 'Deadly Cover-Up': 2, 'Quantum Riddler': 2, 'Shoot the Sheriff': 1}
IN = {'Demon Wall': 4, 'Deep-Cavern Bat': 4, 'Harvester of Misery': 2}
Z0 = {(f, l): fit.line(f, l, {}) for f in fit.FOES for l in fit.LEVELS}; keys = list(Z0); B = np.array([Z0[k] for k in keys]) @ fit.t
rng = np.random.default_rng(1); T = fit.t + np.linalg.solve(np.linalg.cholesky(fit.H).T, rng.standard_normal((len(fit.t), 200))).T
E = {c: np.array([fit.line(f, l, {c: 1}) - Z0[f, l] for f, l in keys]) for c in fit.CARDS}
base = np.array([Z0[k] for k in keys]) @ T.T; eff = {c: E[c] @ T.T for c in E}
def many(pool, m):
    for ns in itertools.product(*(range(k + 1) for k in pool.values())):
        if sum(ns) == m: yield {c: n for c, n in zip(pool, ns) if n}
found = []
for m in range(0, 6):
    for o in many(OUT, m):
        for i in many(IN, m):
            for s in range(0, 4):
                z = base + sum((-n * eff[c] for c, n in o.items()), 0) + sum((n * eff[c] for c, n in i.items()), 0) + (s * eff['Swamp'] if s else 0)
                off = abs(1 / (1 + np.exp(-z)) - .5); found.append((np.maximum(0, off - .1).sum(0).mean() , m + s, {**{c: -n for c, n in o.items()}, **i, **({'Swamp': s} if s else {})}))
for size in range(0, 10):
    best = sorted((f for f in found if f[1] == size), key=lambda f: f[0])[:2]
    for v, _, d in best: print(f'{size} cards, {100 * v:.1f}'); fit.show(d)
