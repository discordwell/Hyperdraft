#!/usr/bin/env python3
"""fit.py DECK ROWS... [--best N]   what a copy more of each card is worth to DECK, against all and against each other deck, from rows with a drawn change
(rows without one help to say where today's list stands). A logistic sum: the pairing on each level, who begins, and for each card its copies times its worth, shrunk."""
import itertools, sys
from collections import defaultdict
import numpy as np
from table import rows, ORDER
args = [a for a in sys.argv[1:] if not a.startswith('--')]; deck, files = args[0], args[1:]
R = [r for r in rows(files) if deck in (r['a'], r['b']) and r['w'] is not None]
FOES = [d for d in ORDER if d != deck and any(d in (r['a'], r['b']) for r in R)]; LEVELS = ['hard', 'regular']
CARDS = sorted({c for r in R for c in r.get('delta', {})})
if 'Swamp' in CARDS and 'Restless Reef' in CARDS: CARDS.remove('Restless Reef')      # one goes for the other
names = [('at', f, l) for f in FOES for l in LEVELS] + [('begins',)] + [('all', c) for c in CARDS] + [('one', c, f) for c in CARDS for f in FOES] + [('level', c) for c in CARDS] + [('ol', c, f) for c in CARDS for f in FOES]
at = {k: i for i, k in enumerate(names)}
SD = {'at': 1.5, 'begins': .5, 'all': .2, 'one': .15, 'level': .12, 'ol': .1}
def line(foe, level, delta, first=None):
    x = np.zeros(len(names)); x[at['at', foe, level]] = 1
    if first is not None: x[at['begins',]] = 1 if first else -1
    for c, n in delta.items():
        if ('all', c) in at: x[at['all', c]] += n; x[at['one', c, foe]] += n; s = n * (1 if level == 'hard' else -1); x[at['level', c]] += s; x[at['ol', c, foe]] += s
    return x
X, y = [], []
for r in R:
    me = 0 if r['a'] == deck else 1; X.append(line(r['b'] if me == 0 else r['a'], r['level'], r.get('delta', {}), r['begins'] == me)); y.append(r['w'] == me)
X, y = np.array(X), np.array(y, float); L = np.array([1 / SD[k[0]] ** 2 for k in names]); t = np.zeros(len(names))
for _ in range(20):
    p = 1 / (1 + np.exp(-X @ t)); H = (X * (p * (1 - p))[:, None]).T @ X + np.diag(L); d = np.linalg.solve(H, X.T @ (y - p) - L * t); t += d
    if abs(d).max() < 1e-6: break
V = np.linalg.inv(H)
def told(v): return f'{25 * v @ t:+5.1f} ±{49 * (v @ V @ v) ** .5:3.1f}'
if __name__ == '__main__':
    print(len(R), 'matches,', sum('delta' in r for r in R), 'of them with a drawn change. What a copy more is worth, in points of 100 at an even pairing (one Swamp more is one Restless Reef less)')
    print(f'{"":24}{"against all":>13}  ' + ' '.join(f'{f:>13}' for f in FOES))
    for c in sorted(CARDS, key=lambda c: -t[at['all', c]]):
        v = lambda f: sum(np.eye(len(names))[at[k]] for k in ([('all', c), ('one', c, f)] if f else [('all', c)] + [('one', c, g) for g in FOES]) ) if f else sum(v(g) for g in FOES) / len(FOES)
        print(f'{c:24}{told(v(None)):>13}  ' + ' '.join(f'{told(v(f)):>13}' for f in FOES))
def table(delta):
    """-> {(foe, level): (share, margin)}"""
    out = {}
    for f in FOES:
        for l in LEVELS:
            x = line(f, l, delta); z = x @ t; q = 1 / (1 + np.exp(-z)); out[f, l] = (100 * q, 196 * q * (1 - q) * (x @ V @ x) ** .5)
    return out
def show(delta):
    T = table(delta); print(delta or 'as it is')
    for l in LEVELS: print(f'   {l:8}' + ' '.join(f'{f} {T[f, l][0]:3.0f} ±{T[f, l][1]:<3.0f}' for f in FOES))
if __name__ == '__main__': show({})
if __name__ == '__main__':
    for l in LEVELS:
        print('\n', l, ' ' * 16 + ' '.join(f'{f:>13}' for f in FOES))
        for c in CARDS:
            print(f'{c:24}' + ' '.join(f'{told(line(f, l, {c: 1}) - line(f, l, {})):>13}' for f in FOES))
