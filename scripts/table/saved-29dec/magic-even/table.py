#!/usr/bin/env python3
"""table.py ROWS.jsonl...   the share of each pairing with its 95% margin, worked out over deals; --all: the whole table."""
import json, sys
from collections import defaultdict
from statistics import mean
ORDER = ['azorius', 'red', 'landfall', 'golgari', 'dimir', 'izzet', 'jeskai', 'simic']


def rows(files):
    seen = {}
    for f in files:
        for r in map(json.loads, open(f)):
            if 'err' not in r: seen[r.get('as', ''), r['n'], r['a'], r['b'], r['level'], r['begins']] = r
    return list(seen.values())


def share(rs, of=0):
    """-> share of deck ``of`` (0: a), margin, matches; a match nobody won counts half."""
    by = defaultdict(list)
    for r in rs: by[r['n'], r['a'], r['b']].append(.5 if r['w'] is None else float(r['w'] == of))
    n = sum(map(len, by.values())); p = sum(map(sum, by.values())) / n; k = len(by)
    if k < 2: return p, 1., n
    var = sum((sum(v) - p * len(v)) ** 2 for v in by.values()) / n ** 2 * k / (k - 1)
    floor = 1.96 * (max(p * (1 - p), .25 / (n + 4)) / n) ** .5 if p in (0, 1) else 0
    return p, max(1.96 * var ** .5, floor), n


def cell(rs, of=0):
    p, m, n = share(rs, of); return f'{100 * p:3.0f} ±{100 * m:<2.0f}({n})'


if __name__ == '__main__':
    files = [a for a in sys.argv[1:] if not a.startswith('--')]; R = rows(files)
    for level in ('hard', 'regular'):
        L = [r for r in R if r['level'] == level]
        if not L: continue
        pair = defaultdict(list)
        for r in L: pair[r['a'], r['b']].append(r)
        print(f'== {level}: {len(L)} matches; who begins wins {100 * mean(.5 if r["w"] is None else r["w"] == r["begins"] for r in L):.0f}; {sum(r["w"] is None for r in L)} without a winner; turns {mean(r["turn"] for r in L):.0f}; by {dict((c, sum(r["by"] == c for r in L)) for c in {r["by"] for r in L})}')
        if '--all' in sys.argv:
            print(' ' * 9 + ' '.join(f'{b:>14}' for b in ORDER) + '            all')
            for a in ORDER:
                line, whole = [], []
                for b in ORDER:
                    rs = pair.get((a, b)) or pair.get((b, a)); of = 0 if (a, b) in pair else 1
                    line.append(f'{cell(rs, of) if rs else "-":>14}')
                    if rs: whole.append(share(rs, of))
                k = len(whole); print(f'{a:9}' + ' '.join(line) + (f'  {100 * mean(w[0] for w in whole):5.1f} ±{100 * sum(w[1] ** 2 for w in whole) ** .5 / k:.1f}' if k else ''))
        else:
            for (a, b), rs in sorted(pair.items(), key=lambda x: (ORDER.index(x[0][0]), ORDER.index(x[0][1]))): print(f'  {a} over {b}: {cell(rs)}   turns {mean(r["turn"] for r in rs):.0f}')
