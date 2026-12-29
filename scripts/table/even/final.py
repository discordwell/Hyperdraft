"""final.py: Quick Money before and after, each pairing counting as much as every other. Rows of the lists as they are served and as they were landed."""
import json, os
from math import sqrt
S = os.path.dirname(os.path.abspath(__file__)) + '/'; FOES = ["Bull Run", "Bear Raid", "Old Money", "Vulture Fund", "The Deep End"]
def rows(files, foes): return [r for f in files for r in map(json.loads, open(S + f)) if 'err' not in r and r['w'] in (0, 1) and 'Quick Money' in (r['a'], r['b']) and ({r['a'], r['b']} - {'Quick Money'}).pop() in foes]
def told(R):
    i = 0 if R['a'] == 'Quick Money' else 1; L = R['T'][-1]; won = R['w'] == i; one = won and L['s'] == i and L['c'][1 - i] >= 24
    return won, one, one and (L['t'] + 1) // 2 <= 4, any(T['s'] == i and (T['t'] + 1) // 2 <= 4 and T['c'][1 - i] - max(0, T['c'][3 - i]) >= 20 for T in R['T'])
def page(name, R):
    by = {f: [told(r) for r in R if f in (r['a'], r['b'])] for f in FOES}; out = []
    for k in range(4):
        p = [sum(x[k] for x in by[f]) / len(by[f]) for f in FOES]; m = sum(p) / 5; v = sum(q * (1 - q) / len(by[f]) for q, f in zip(p, FOES)) / 25; out.append(f'{100 * m:.1f} ±{196 * sqrt(v):.1f}')
    print(f"{name}: {len(R)} matches | wins {out[0]} | one turn from 24+ {out[1]} | by its 4th {out[2]} | 20+ by its 4th {out[3]} | " + ', '.join(f"{f} {100 * sum(x[0] for x in by[f]) / len(by[f]):.0f} ±{196 * sqrt(max(1e-9, (p := sum(x[0] for x in by[f]) / len(by[f])) * (1 - p) / len(by[f]))):.1f} ({len(by[f])})" for f in FOES))
OTHER = [f for f in FOES if f != "Old Money"]
page('Regular, before', rows(['r0.jsonl', 'r1-0.jsonl', 'r2-0.jsonl', 'p1r-old.jsonl'], FOES)); page('Regular, after ', rows(['p4r-new.jsonl'], OTHER) + rows(['p5r-new.jsonl'], ["Old Money"]))
page('Hard, before   ', rows(['h60a.jsonl', 'h60b.jsonl', 'p1h-old.jsonl'], FOES)); page('Hard, after    ', rows(['p4h-new.jsonl'], OTHER) + rows(['p5h-new.jsonl'], ["Old Money"]))
page('Hard, 240 tries, before', rows(['p6h-old2.jsonl'], FOES)); page('Hard, 240 tries, after ', rows(['p6h-new.jsonl', 'p8h-new.jsonl', 'p9h-new.jsonl'], FOES))
