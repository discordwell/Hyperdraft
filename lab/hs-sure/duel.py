"""duel.py FILE   new (hard) against old, with times"""
import sys, json
sys.path.insert(0, '~/lab/hs-sure')
from math import sqrt
R = [json.loads(l) for l in open(sys.argv[1])]; new = sys.argv[2] if len(sys.argv) > 2 else 'hard'
w = n = 0; by = {}; T = {}; TT = {}
from collections import defaultdict
for r in R:
    i = 0 if r['A'] == new else 1
    if r['w'] is not None: n += 1; w += r['w'] == i; b = by.setdefault((r['da'], r['db'])[i], [0, 0]); b[0] += r['w'] == i; b[1] += 1
    else: n += 1; w += .5
p = w / n
print(f"new v old {p:.3f} +- {1.96*sqrt(p*(1-p)/n):.3f} of {n}"); print({k: f"{a}/{b}" for k, (a, b) in sorted(by.items())})
import base
from base import *
def q(v, p): return v[min(len(v) - 1, int(len(v) * p))]
D, TT = defaultdict(list), defaultdict(list)
for r in R:
    g = C.new_game((decks.deck(r['da']), decks.deck(r['db'])), r['seed']); turn = {}
    for mv, t in zip(r['moves'], r['times']):
        lv, k = (r['A'], r['B'])[g.seat], (g.seat, g.turn, g.phase); D[lv].append(t); turn[lv, k] = turn.get((lv, k), 0) + t; g.do(Move(*mv))
    for (lv, k), t in turn.items(): TT[lv].append(t)
for k in D:
    a, b = sorted(D[k]), sorted(TT[k])
    print(f"{k:12} a decision: mean {sum(a)/len(a):.0f} 99th {q(a,.99):.0f} slowest {a[-1]:.0f} ms ({len(a)}); a turn: mean {sum(b)/len(b):.0f} 99th {q(b,.99):.0f} slowest {b[-1]:.0f} ({len(b)})")
