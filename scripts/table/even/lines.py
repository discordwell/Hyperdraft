"""lines.py ROWS..: one line a file: what Quick Money does: wins; ends from 24+; by its 4th; takes 20+ by its 4th; 'big' = share of turns of 15+ anywhere"""
import json, sys
from ends import sh
import os; deck = os.environ.get('DECK', 'Quick Money'); FOES = [x for x in ["Bull Run", "Bear Raid", "Old Money", "Vulture Fund", "Quick Money", "The Deep End"] if x != deck]; print(f"{'':16}{'n':>6} {'wins':>10} {'1 turn 24+':>11} {'by 4th':>10} {'20+ by 4th':>10} {'20+ ever':>10} {'takes 12+':>10} {'over by 4th':>11}  against: " + ' '.join(f'{x[:9]:>10}' for x in FOES))
for p in sys.argv[1:]:
    R = [r for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1) and deck in (r['a'], r['b'])]; n = len(R); w = e = e4 = b4 = b = g = o = 0; F = {}
    for r in R:
        i = 0 if r['a'] == deck else 1; won = r['w'] == i; w += won; x = F.setdefault(r['b'] if i == 0 else r['a'], [0, 0]); x[0] += won; x[1] += 1; L = r['T'][-1]; own = (L['t'] + 1) // 2
        one = L['s'] == i and won and L['c'][1 - i] >= 24; e += one; e4 += one and own <= 4; o += L['s'] == i and won and own <= 4
        t = [(T['c'][1 - i] - max(0, T['c'][3 - i]), (T['t'] + 1) // 2) for T in r['T'] if T['s'] == i]; b4 += any(f >= 20 and k <= 4 for f, k in t); b += any(f >= 20 for f, k in t); g += any(f >= 12 for f, k in t)
    print(f"{p.split('/')[-1][:-6]:16}{n:6} {sh(w, n):>10} {sh(e, n):>11} {sh(e4, n):>10} {sh(b4, n):>10} {sh(b, n):>10} {sh(g, n):>10} {sh(o, n):>11}            " + ' '.join(sh(*F[x]) for x in FOES if x in F))
