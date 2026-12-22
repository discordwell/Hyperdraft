"""early.py DECK CARD TURN FILES  share of DECK when CARD was played by half-turn TURN"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
d, c, t = A[1], A[2], int(A[3]); S = collections.defaultdict(lambda: ([], []))
for r in rows(A[4:]):
    if d not in r["d"]: continue
    i = r["d"].index(d); y = any(x[0] == c and x[1] == i and x[3] is not None and x[3] <= t for x in r["cards"]); 
    for k in (r["d"][1 - i], "all"): S[k][not y].append(score(r, i))
print(c, {k: f"{100 * sum(a) / max(1, len(a)):.0f}/{len(a)} else {100 * sum(b) / max(1, len(b)):.0f}/{len(b)}" for k, (a, b) in S.items()})
