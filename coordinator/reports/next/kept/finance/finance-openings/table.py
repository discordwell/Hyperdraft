"""table.py ROWS.jsonl..: the pairing table, who begins, turns, one block for each file (or `+`-joined files)."""
import json, sys
from collections import defaultdict
D = ["Old Money", "Bull Run", "Bear Raid", "Vulture Fund", "Quick Money", "The Deep End"]
for arg in sys.argv[1:]:
    rows = [r for p in arg.split('+') for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1)]
    if not rows: print(arg, 'none'); continue
    w = defaultdict(lambda: [0, 0])
    for r in rows:
        for x, y, i in ((r['a'], r['b'], 0), (r['b'], r['a'], 1)): w[x, y][0] += r['w'] == i; w[x, y][1] += 1
    n = len(rows); first = sum(r['w'] == r['first'] for r in rows) / n; turns = sorted(r['turn'] for r in rows)
    print(f"{arg}: {n} matches, who begins {100 * first:.1f} +-{196 * (.25 / n) ** .5:.1f}, turns (both sides) median {turns[n // 2]}, a tenth by {turns[n // 10]}, a tenth after {turns[9 * n // 10]}, {sum(r.get('t', 0) for r in rows) / n:.2f} s a match")
    print(' ' * 13 + ' '.join(f'{y[:9]:>9}' for y in D) + '   all'); worst = []
    for x in D:
        c = {y: w[x, y] for y in D if y != x and w[x, y][1]}
        if not c: continue
        print(f'{x:13}' + ' '.join(f"{100 * c[y][0] / c[y][1]:4.0f}/{c[y][1]:<4d}" if y in c else '        -' for y in D) + f'  {100 * sum(a / b for a, b in c.values()) / len(c):5.1f}')
        worst += [(abs(a / b - .5), f'{x} v {y} {100 * a / b:.0f}/{b}') for y, (a, b) in c.items() if a / b >= .5]
    worst.sort(reverse=True); dist = [d for d, _ in worst]; print(f'   mean distance {100 * sum(dist) / len(dist):.1f}; widest: ' + '; '.join(t for _, t in worst[:5]))
