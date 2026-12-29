#!/usr/bin/env python3
"""why.py DECK OTHER LEVEL ROWS...   how the matches of a pairing go: how they end, when, which cards were cast and which lay in the hand, what took the life."""
import sys
from collections import Counter, defaultdict
from statistics import mean, median
from table import rows, share
me, foe, level, *files = sys.argv[1:]
R = [r for r in rows(files) if {r['a'], r['b']} == {me, foe} and r['level'] == level]
def side(r): return 0 if r['a'] == me else 1
def won(r): return .5 if r['w'] is None else float(r['w'] == side(r))
def of(rs): return f'{100 * mean(map(won, rs)):3.0f} of {len(rs):<4}' if rs else ' -          '
p, m, n = share([{**r, 'n': r['n'], 'w': r['w'] if side(r) == 0 else (None if r['w'] is None else 1 - r['w'])} for r in R])
print(f'{me} over {foe}, {level}: {100 * p:.0f} ±{100 * m:.0f} ({n}); it begins {of([r for r in R if r["begins"] == side(r)])}, the other {of([r for r in R if r["begins"] != side(r)])}')
print('ends by', {k: of([r for r in R if r['by'] == k]) for k in {r['by'] for r in R}})
cuts = (0, 8, 10, 12, 14, 16, 20, 26, 100)
print('over by turn (both sides counted):', ' | '.join(f'{lo + 1}-{hi}: {of([r for r in R if lo < r["turn"] <= hi])}' for lo, hi in zip(cuts, cuts[1:])))
print('kept 7:', of([r for r in R if r['kept'][side(r)] == 7]), ' fewer:', of([r for r in R if r['kept'][side(r)] < 7]), '; the other kept 7:', of([r for r in R if r['kept'][1 - side(r)] == 7]), ' fewer:', of([r for r in R if r['kept'][1 - side(r)] < 7]))
for who, name in ((0, me), (1, foe)):
    seat = lambda r: side(r) if who == 0 else 1 - side(r)
    score = lambda rs: f'{100 * mean((won(r) if who == 0 else 1 - won(r)) for r in rs):3.0f} of {len(rs):<4}' if rs else '-          '
    cards = Counter(); first = defaultdict(list); left = Counter()
    for r in R:
        for t, k, c in r['cast']:
            if k == seat(r): cards[c] += 1
        for c in {c for _, k, c in r['cast'] if k == seat(r)}: first[c].append(min(t for t, k, x in r['cast'] if k == seat(r) and x == c))
        left.update(r['hand'][seat(r)])
    print(f'-- {name}: card, cast a match, first in turn (middle), wins of 100 when cast by turn 10 / cast at all / never cast; left in the hand at the end, a match')
    for c in sorted(set(cards) | {c for c in left if c not in cards}, key=lambda c: -cards[c]):
        early = [r for r in R if any(k == seat(r) and x == c and t <= 10 for t, k, x in r['cast'])]; yes = [r for r in R if any(k == seat(r) and x == c for _, k, x in r['cast'])]; no = [r for r in R if r not in yes]
        print(f'   {c:32}{cards[c] / len(R):5.2f}  {median(first[c]) if first[c] else 0:4.0f}   {score(early)} / {score(yes)} / {score(no)}   {left[c] / len(R):5.2f}')
    hurt = Counter()
    for r in R:
        for c, x in r['hurt'][1 - seat(r)].items(): hurt[c] += x
    print('   hits the player for, a match:', ', '.join(f'{c} {x / len(R):.1f}' for c, x in hurt.most_common(9)))
