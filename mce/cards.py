"""cards.py A B FILES..   within a pairing: A's share, and by card (of either side) how it moves when DRAWN by turn 10 of its owner's side (what luck deals, not choice), then when played"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
a, b = A[1], A[2]; R = [r for r in rows(A[3:]) if set(r["d"]) == {a, b}]
base = [score(r, r["d"].index(a)) for r in R]; m = sum(base) / len(base); D, Pl = collections.defaultdict(list), collections.defaultdict(list); cause = collections.Counter(); beds = collections.defaultdict(list)
for r in R:
    i = r["d"].index(a); x = score(r, i); cause[r["cause"], a if x == 1 else b] += 1
    for k in (0, 1): beds[r["d"][k]].append(any(z[0] == k for z in r["beds"]))
    for k in (0, 1):
        for n in {c[0] for c in r["cards"] if c[1] == k and c[2] <= 11}: D[r["d"][k], n].append(x)
        for n in {c[0] for c in r["cards"] if c[1] == k and c[3] is not None}: Pl[r["d"][k], n].append(x)
print(f"{a} wins {100 * m:.0f} of {len(R)}", dict(cause), {k: round(sum(v) / len(v), 2) for k, v in beds.items()}, "turns", sum(r["turn"] for r in R) / len(R))
for d in (a, b):
    print(f" {d}: card, {a}'s share when {d} drew it by turn 11 (difference to when not) / when played")
    out = []
    for n in sorted(set(DECKS[d])):
        v = D[d, n]; rest = (sum(base) - sum(v)) / max(1, len(base) - len(v)); q = Pl[d, n]
        if v: out.append((sum(v) / len(v) - rest, n, len(v), sum(q) / len(q) - m if q else 0, len(q)))
    for dv, n, k, p, q in sorted(out): print(f"   {n:32s} {100 * dv:+4.0f} (drawn {k:3d}, +-{196 * (.25 / max(1, k) + .25 / max(1, len(base) - k)) ** .5:.0f})   played {100 * p:+4.0f} /{q}")
