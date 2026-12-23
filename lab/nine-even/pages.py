"""pages.py ROWS..   what the deck pages say, from the rows of the proof: matches won by length, opening cards kept, first burns, cards played; each against the deck's share."""
import json, math, sys
from collections import defaultdict, Counter
R = [r for p in sys.argv[1:] for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1)]
for d in sorted({r['a'] for r in R} | {r['b'] for r in R}):
    S = [(r, i) for r in R for i in (0, 1) if (r['a'], r['b'])[i] == d]; n = len(S); w = sum(r['w'] == i for r, i in S) / n
    print(f'== {d}: {n} matches, {100 * w:.0f}%, {sum(r["turns"][i] for r, i in S) / n:.1f} turns of its own; empty deck {100 * sum(r["how"] != "the hero fell" for r, i in S) / n:.0f}%')
    L = defaultdict(lambda: [0, 0])
    for r, i in S: k = 'to 7' if r['turn'] <= 14 else '8-9' if r['turn'] <= 19 else '10 and more'; L[k][0] += r['w'] == i; L[k][1] += 1
    print('   by turns each:', '; '.join(f'{k} {100 * x / m:.0f}% of {m}' for k, (x, m) in sorted(L.items())))
    for name, get in (('kept', lambda r, i: set(r['keep'][i] or ())), ('burned first', lambda r, i: {r['burn'][i]}), ('played', lambda r, i: set(r['used'][i]))):
        T = defaultdict(lambda: [0, 0])
        for r, i in S:
            for c in get(r, i): T[c][0] += r['w'] == i; T[c][1] += 1
        out = [(100 * (x / m - w), 100 * math.sqrt(w * (1 - w) / m), c, m) for c, (x, m) in T.items() if m >= .04 * n]
        print(f'   {name}:', ', '.join(f'{c} {v:+.0f}~{s:.0f}({m})' for v, s, c, m in sorted(out, reverse=True)))
