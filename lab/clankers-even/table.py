"""table.py ROWS.jsonl..   the pairings, the first seat and each deck from the rows of cloud.py; -cards: how each card fared"""
import json, sys
from collections import Counter, defaultdict
cards = '-cards' in sys.argv; R = [json.loads(l) for f in sys.argv[1:] if f[0] != '-' for l in open(f)]; bad = [r for r in R if 'err' in r]; R = [r for r in R if 'err' not in r]
D = ['forge', 'ethos', 'mirth', 'bulwark']; W = defaultdict(list); F = []
for r in R:
    v = .5 if r['w'] is None else float(r['w'] == 0); W[r['a'], r['b']].append(v); W[r['b'], r['a']].append(1 - v); F.append(v if r['first'] == 0 else 1 - v)
pm = lambda v: f"{100 * sum(v) / len(v):3.0f} +-{196 * (.25 / len(v)) ** .5:.0f} of {len(v)}"
print(f"{len(R)} matches, {len(bad)} broke; first {pm(F)}; turns {sorted(r['turn'] for r in R)[len(R) // 2]}; {sum(r['t'] for r in R) / len(R):.1f} s a match, longest move {max(r.get('longest', 0) for r in R)}; levels {set(r['level'] for r in R)}")
for a in D: print(f"{a:8}", ' '.join(f"{b}: {pm(W[a, b]):18}" if a != b and W[a, b] else ' ' * 27 for b in D), '| all', pm([x for b in D for x in W[a, b]]) if any(W[a, b] for b in D) else '')
if cards:
    for a in D:
        for b in D:
            if a == b or not W[a, b]: continue
            g = defaultdict(lambda: [[], []]); s = Counter(); p = Counter()
            for r in R:
                if {r['a'], r['b']} != {a, b}: continue
                i = 0 if r['a'] == a else 1; won = float(r['w'] == i)
                for c, n in r['seen'][i].items(): s[c] += n
                for c, n in r['played'][i].items(): p[c] += n
                for c in r['seen'][i]: g[c][c in r['played'][i]].append(won)
            print(f"== {a} against {b}: won when played (n), won when only held, played of drawn")
            for c in sorted(g, key=lambda c: -sum(g[c][1]) / max(1, len(g[c][1]))): print(f"   {c:24} {100 * sum(g[c][1]) / max(1, len(g[c][1])):3.0f} ({len(g[c][1])})   {100 * sum(g[c][0]) / max(1, len(g[c][0])):3.0f} ({len(g[c][0])})   {p[c] / max(1, s[c]):.2f}")
