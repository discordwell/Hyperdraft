"""early.py FILES...   from the EARLY lines of lab2.py: which opening cards win when kept, which first burns win, what one deck does to another"""
import sys, json, collections, math
R = [r for p in sys.argv[1:] if '=' not in p for line in open(p) if line.startswith('EARLY') for r in json.loads(line[6:])]
only = [p[5:] for p in sys.argv[1:] if p.startswith('deck=')]
n, w = collections.Counter(), collections.Counter()
T = {k: collections.defaultdict(lambda: [0, 0]) for k in ('kept', 'tossed', 'first', 'early', 'burn', 'play', 'foe_play')}
for a, b, won, ea, eb, st, *_ in R:
    for i, (x, y, e, s, t) in enumerate(((a, b, ea, st[0], st[1]), (b, a, eb, st[1], st[0]))):
        v = won == i; n[x] += 1; w[x] += v
        kept = collections.Counter(e['dealt']); kept.subtract(e['tossed'])
        def add(kind, key): T[kind][x, key][0] += 1; T[kind][x, key][1] += v
        for c in {c for c, k in kept.items() if k > 0}: add('kept', c)
        for c in set(e['tossed']): add('tossed', c)
        if e['burns']: add('first', e['burns'][0][0])
        for c in {c for c, _ in e['burns'][:3]}: add('early', c)
        for c, (p, q, _) in s.items():
            if p: add('play', c)
            if q: add('burn', c)
        for c, (p, *_) in t.items():
            if p: add('foe_play', y + ':' + c)
print(len(R), 'matches')
for x in sorted(n):
    if only and x not in only: continue
    base = w[x] / n[x]; print(f'== {x} {100*base:.0f}% of {n[x]}')
    for kind, least in (('kept', .03), ('tossed', .03), ('first', .02), ('early', .05), ('play', .05), ('burn', .05)):
        rows = [(v[1] / v[0] - base, v[0], k) for (d, k), v in T[kind].items() if d == x and v[0] >= max(12, least * n[x])]
        print(f'  {kind}: ' + ', '.join(f'{k} {100*d:+.0f}({m})' for d, m, k in sorted(rows, reverse=True)))
