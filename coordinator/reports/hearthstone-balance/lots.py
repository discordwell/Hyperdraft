"""lots.py [SPLIT] FILES...   from design3.py with swaps=0: per pairing the share of the first deck with and without each change"""
import json, sys, math, collections
R = [r for p in sys.argv[1:] for r in json.load(open(p))[1]]
T = collections.defaultdict(list)
for a, b, da, db, w, f, on in R:
    if a > b: a, b, w = b, a, None if w is None else 1 - w
    T[a, b].append((w == 0, set(on)))
mods = sorted({m for z in T.values() for _, s in z for m in s}); print(len(R), 'matches')
print(' ' * 18 + 'n   all  ' + ' '.join(m.rjust(8) for m in mods))
for (a, b), z in sorted(T.items()):
    out = f'{a:8} {b:8} {len(z):4} {100*sum(w for w, _ in z)/len(z):4.0f}  '
    for m in mods:
        y = [w for w, s in z if m in s]; n = [w for w, s in z if m not in s]
        out += ' ' + (f'{100*(sum(y)/len(y)-sum(n)/len(n)):+4.0f}~{100*math.sqrt(.25/len(y)+.25/len(n)):.0f}' if y and n else '.').rjust(8)
    print(out)
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
print('over all pairings, for the deck that has the change (others: noise)')
for m in mods:
    best = []
    for c in sorted({x for k in T for x in k}):
        d = v = s = 0
        for (a, b), z in T.items():
            if c not in (a, b): continue
            y = [w if a == c else not w for w, q in z if m in q]; n = [w if a == c else not w for w, q in z if m not in q]
            if y and n: k = 1 / (1 / len(y) + 1 / len(n)); d += k * (sum(y) / len(y) - sum(n) / len(n)); s += k
        if s and len([1 for k in T if c in k]) > 1: best.append((-s, c, f'{c} {100*d/s:+.0f}~{100*.5/math.sqrt(s):.0f}'))
    print(' ', m, ', '.join(x for *_, x in sorted(best)[:2]))
