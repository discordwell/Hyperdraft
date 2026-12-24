"""both.py DECK OTHER REGULAR,.. HARD,..   each card's worth when drawn by turn 11, on both levels, sorted by the difference"""
import sys, os; sys.argv, A = ["x"], sys.argv
os.environ.setdefault("MCROOT", "~/wt/minecraft-balance")
from lab import *
def worth(files):
    R = [(r, r["d"].index(A[1])) for r in rows(files.split(",")) if A[1] in r["d"] and (A[2] == "all" or A[2] in r["d"])]; out = {}
    for n in {c[0] for r, i in R for c in r["cards"] if c[1] == i}:
        yes = [score(r, i) for r, i in R if any(c[0] == n and c[1] == i and c[2] <= 11 for c in r["cards"])]; no = [score(r, i) for r, i in R if not any(c[0] == n and c[1] == i and c[2] <= 11 for c in r["cards"])]
        if len(yes) > 20 and len(no) > 20: out[n] = (100 * (sum(yes) / len(yes) - sum(no) / len(no)), 98 * (1 / len(yes) + 1 / len(no)) ** .5)
    return out, len(R)
(a, na), (b, nb) = worth(A[3]), worth(A[4]); print(f"{A[1]} v {A[2]}: Regular {na}, Hard {nb}")
for n in sorted(set(a) & set(b), key=lambda n: b[n][0] - a[n][0]): print(f"  {n:30s} Regular {a[n][0]:+4.0f} +-{a[n][1]:.0f}   Hard {b[n][0]:+4.0f} +-{b[n][1]:.0f}")
