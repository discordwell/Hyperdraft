"""ends.py ROWS.jsonl..   what each deck does in one turn: ends of matches out of 24 of 40 or more, by its own 4th turn, turns that take 20 and more; wins and pairings. Each share with its 95% margin."""
import json, sys
from collections import Counter, defaultdict
from math import sqrt
def sh(k, n):
    if not n: return '   -    '
    p = k / n; z = 1.96; m = z * sqrt(max(p * (1 - p), .25 / n if k in (0, n) else 0) / n); return f'{100 * p:4.1f} ±{100 * m:3.1f}'


if __name__ == '__main__':
    rows = [r for p in sys.argv[1:] for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1)]
    D = ["Bull Run", "Bear Raid", "Old Money", "Vulture Fund", "Quick Money", "The Deep End"]
    t = sorted(r['t'] for r in rows); print(len(rows), 'matches; seconds each', round(sum(t) / len(t), 1), 'median', t[len(t) // 2], '; turn at the end, median', sorted(r['turn'] for r in rows)[len(rows) // 2])
    n, won, end, early, big, bigearly, fast = (Counter() for _ in range(7)); pair = defaultdict(lambda: [0, 0]); first = 0; when = defaultdict(Counter)
    for r in rows:
        d = r['a'], r['b']; w = r['w']; n.update(d); won[d[w]] += 1; first += r['first'] == w; pair[d[w], d[1 - w]][0] += 1; pair[d[w], d[1 - w]][1] += 1; pair[d[1 - w], d[w]][1] += 1
        L = r['T'][-1]; own = (L['t'] + 1) // 2
        if L['s'] == w and L['c'][1 - w] >= 24: end[d[w]] += 1; early[d[w]] += own <= 4; when[d[w]][own] += 1
        fast[d[w]] += L['s'] == w and own <= 4
        tb = set()
        for T in r['T']:
            s = T['s']; fell = T['c'][1 - s] - max(0, T['c'][3 - s])
            if fell >= 20: tb.add((s, (T['t'] + 1) // 2 <= 4))
        for s in (0, 1): big[d[s]] += any(x == s for x, _ in tb); bigearly[d[s]] += (s, True) in tb
    print(f"whoever begins wins {sh(first, len(rows))}")
    print(f"{'':14}{'matches':>8} {'wins':>10} {'1 turn 24+':>11} {'by 4th':>10} {'takes 20+':>11} {'by 4th':>10} {'over by 4th':>11}   at its own turn")
    for x in D: print(f'{x:14}{n[x]:8} {sh(won[x], n[x]):>10} {sh(end[x], n[x]):>11} {sh(early[x], n[x]):>10} {sh(big[x], n[x]):>11} {sh(bigearly[x], n[x]):>10} {sh(fast[x], n[x]):>11}   {dict(sorted(when[x].items()))}')
    print(' ' * 14 + ' '.join(f'{x[:11]:>11}' for x in D))
    for a in D: print(f'{a:14}' + ' '.join(f"{sh(*pair[a, b]) if a != b else '-':>11}" for b in D))
