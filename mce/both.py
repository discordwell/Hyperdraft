"""both.py DECK OTHERS H_FILES.. -- R_FILES..   what a card is worth when drawn, on Hard and on Regular side by side"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
d, oth = A[1], [o for o in (NAMES if A[2] == "all" else A[2].split(",")) if o != A[1]]; k = A.index("--")
def worth(R):
    out = {}; S = [(r, r["d"].index(d)) for r in R if d in r["d"] and any(o in r["d"] for o in oth)]
    for n in sorted(set(DECKS[d])):
        yes, no = [], []
        for r, i in S: (yes if any(c[0] == n and c[1] == i and c[2] <= 11 for c in r["cards"]) else no).append(score(r, i))
        out[n] = (100 * (sum(yes) / max(1, len(yes)) - sum(no) / max(1, len(no))), 196 * (.25 / max(1, len(yes)) + .25 / max(1, len(no))) ** .5)
    return out, len(S), 100 * sum(score(r, i) for r, i in S) / max(1, len(S))
(h, a, x), (g, b, y) = worth(rows(A[3:k])), worth(rows(A[k + 1:]))
print(f"{d} v {'/'.join(oth)}: Hard {x:.0f} of {a}, Regular {y:.0f} of {b}")
for n in sorted(h, key=lambda n: -h[n][0] + g[n][0]): print(f"   {n:30s} Hard {h[n][0]:+4.0f} +-{h[n][1]:.0f}   Regular {g[n][0]:+4.0f} +-{g[n][1]:.0f}")
