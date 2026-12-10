"""Act clears and wins of drive.ts runs (the strong player), with Wilson 95% intervals, and paired counts against a base.

A fight of more than 60 Works is a stall and ends the run there, as tables.py cuts older runs (solved.md finding 9).
Act 1 is cleared by winning fight_7 (the Great Tor), Act 2 by fight_14 (Maren), the run by fight_20 (Aldous Stowe).

    python3 notes/delve-balance/read-acts.py DIR BASE [ARM ...]
"""
import json
import math
import sys

BOSS = {'a1': 'fight_7', 'a2': 'fight_14', 'win': 'fight_20'}


def wilson(k, n):
    if n == 0:
        return (0, 0)
    z = 1.96
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))


def load(d, name):
    out = {}
    for line in open(f'{d}/{name}.jsonl'):
        r = json.loads(line)
        cleared = set()
        stalled = False
        for f in r['fights']:
            if f['works'] > 60:
                stalled = True
                break
            if f['won']:
                cleared.add(f['c'])
        out[r['seed']] = {k: v in cleared for k, v in BOSS.items()} | {'stall': stalled or r['result'] == 'stalled'}
    return out


def mcnemar(b, c):
    n = b + c
    if n == 0:
        return 1.0
    k = min(b, c)
    p = sum(math.comb(n, i) for i in range(k + 1)) / 2 ** n
    return min(1.0, 2 * p)


d = sys.argv[1]
base = load(d, sys.argv[2])
for name in sys.argv[2:]:
    arm = load(d, name)
    seeds = [s for s in arm if s in base]
    n = len(seeds)
    cells = []
    for k in ('a1', 'a2', 'win'):
        x = sum(arm[s][k] for s in seeds)
        lo, hi = wilson(x, n)
        g = sum(arm[s][k] and not base[s][k] for s in seeds)
        l = sum(base[s][k] and not arm[s][k] for s in seeds)
        cells.append(f'{k} {100 * x / n:.1f}% [{lo:.0f}, {hi:.0f}]' + ('' if name == sys.argv[2] else f' +{g}/-{l} p={mcnemar(g, l):.3f}'))
    print(f'{name:24s} n={n} ' + ' | '.join(cells) + f' | stalled {sum(arm[s]["stall"] for s in seeds)}')
