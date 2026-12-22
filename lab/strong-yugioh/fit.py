"""Does the judge gain by knowing the match-up?  fit.py FILE... (numpy venv)"""
import json, sys, math, numpy as np
from collections import Counter
prior = json.load(open('~/wt/strong-yugioh/src/ai/yugioh/judge.json'))
def load(files):
    out = []
    for f in files:
        for l in open(f): out.append(json.loads(l))
    return out
M = load(sys.argv[1:]); print(len(M), 'matches', sum(len(m[3]) for m in M), 'positions')
def traits(us, them, mine, theirs, how):
    t = Counter()
    for sgn, own, foe, side in ((1, us, them, mine), (-1, them, us, theirs)):
        for k, v in side:
            t[k] += sgn * v
            if 'f' in how: t[f'{foe}|{k}'] += sgn * v
            if 'p' in how and ':' not in k: t[f'{own}>{foe}|{k}'] += sgn * v
            if 'o' in how and ':' not in k: t[f'{own}<{k}'] += sgn * v
    t['turn'] = 1.0
    if us != them: t['deck:' + '-'.join(sorted((us, them)))] = 1.0 if us < them else -1.0
    return t
def data(how):
    names = {}; at, col, val, y, g = [], [], [], [], []
    for i, (a, b, w, rows, _) in enumerate(M):
        for me, mine, theirs in rows:
            us, them = (a, b) if me == 0 else (b, a)
            for k, v in traits(us, them, mine, theirs, how).items():
                if v: at.append(len(y)); col.append(names.setdefault(k, len(names))); val.append(v)
            y.append(.5 if w is None else float(w == me)); g.append(i)
    x = np.zeros((len(y), len(names)), dtype=np.float32); x[at, col] = val
    return names, x, np.array(y), np.array(g)
def fit(names, x, y, pull, w0):
    w = w0.copy()
    for _ in range(6):
        p = 1 / (1 + np.exp(-(x @ w))); grad = x.T @ (y - p) - pull * (w - w0)
        bend = (x * (p * (1 - p)).astype(np.float32)[:, None]).T @ x + np.diag(pull); w += np.linalg.solve(bend, grad)
    return w
def score(z, y):
    p = 1 / (1 + np.exp(-z)); return np.mean((p - y) ** 2), -np.mean(y * np.log(p + 1e-9) + (1 - y) * np.log(1 - p + 1e-9)), np.mean((z > 0) == (y > .5))
for how, pulls in (('', (24,)), ('o', (30, 100)), ('f', (30, 100, 300)), ('of', (30, 100, 300)), ('fp', (100,)), ('ofp', (100,300))):
    names, x, y, g = data(how); test = g % 5 == 0
    start = np.array([prior.get(k, 0.0) for k in names])
    if not how: print('judge.json as it is (no deck term)', 'square %.4f loss %.4f right %.3f' % score(x[test] @ start, y[test]))
    for q in pulls:
        pull = np.array([q if '|' in k or '<' in k else 3.0 if ':' not in k else 24.0 for k in names], dtype=np.float64)
        w = fit(names, x[~test], y[~test], pull, start)
        print(f'{how or "same form, refitted"} pull {q}: {len(names)} numbers', 'square %.4f loss %.4f right %.3f' % score(x[test] @ w, y[test]), flush=True)
