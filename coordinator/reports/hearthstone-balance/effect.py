"""effect.py [-if=mod,-mod] FILES...   from lab3.py: per pairing the share of the deck whose cards change, with and without each change drawn by lot"""
import sys, json, collections, math
need = next((x[4:].split(',') for x in sys.argv if x.startswith('-if=')), [])
R = [r for p in sys.argv[1:] if not p.startswith('-') for l in open(p) if l.startswith('RAW') for r in json.loads(l[4:])]
R = [r for r in R if all((n[1:] not in r[5]) if n[0] == '-' else n in r[5] for n in need)]
print(len(R), 'matches; first wins', round(100 * sum(r[3] for r in R) / max(1, len(R))), '%; turns', round(sum(r[4] for r in R) / max(1, len(R)), 1))
pairs = sorted({tuple(sorted(r[:2])) for r in R})
for A, B in pairs:
    Q = [((r[2] == (0 if r[0] == A else 1)), set(r[5])) for r in R if set(r[:2]) == {A, B}]; n = len(Q); w = sum(x for x, _ in Q)
    if w * 2 < n: A, B = B, A; Q = [(not x, m) for x, m in Q]; w = n - w
    out = f'{A:8}> {B:8} {100*w/n:3.0f} ({n})'
    for m in sorted({m for _, s in Q for m in s}):
        y = [x for x, s in Q if m in s]; z = [x for x, s in Q if m not in s]
        if y and z: out += f'   {m}: {100*sum(z)/len(z):.0f} -> {100*sum(y)/len(y):.0f} (+-{100*math.sqrt(.25/len(y)+.25/len(z)):.0f})'
        else: out += f'   [{m}]'
    print(out)
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OWN = {}
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mods.py')):
    m = __import__('re').findall(r"'(\w+)'\]? ?[:=] \('(\w*)'", l)
    for k, c in m: OWN[k] = c
print('over all pairings, share of the deck that has the change, with it less without it (each pairing counts by its matches):')
for m in sorted({m for r in R for m in r[5]}):
    c = OWN.get(m); T = collections.defaultdict(lambda: [[], []])
    for a, b, w, f, t, on in R:
        if c in (a, b): T[b if a == c else a][m in on].append((a, b)[w] == c if w is not None else .5)
    d = v = s = 0
    for z, y in T.values():
        if z and y: k = 1 / (1 / len(z) + 1 / len(y)); d += k * (sum(y) / len(y) - sum(z) / len(z)); s += k
    if s: print(f'  {m} ({c}): {100*d/s:+.0f} +-{100*.5/math.sqrt(s):.0f}')
