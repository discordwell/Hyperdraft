"""cards.py DECK OTHERS FILES..   the share of DECK by card seen by turn 11 against OTHERS (a,b or all), the difference to when it was not; both sides' cards.
SERVED decks are used unless MOD is set. Runs here: only the deck lists are needed."""
import sys, os; sys.argv, A = ["x"], sys.argv
os.environ.setdefault("MCROOT", "~/wt/minecraft-balance")
from lab import *
mod(os.environ.get("MOD"))
d, oth = A[1], NAMES if A[2] == "all" else A[2].split(","); R = [r for r in rows(A[3:]) if d in r["d"] and any(o in r["d"] for o in oth if o != d)]
S = [(r, r["d"].index(d)) for r in R]; base = [score(r, i) for r, i in S]; print(d, "wins", round(100 * sum(base) / len(base), 1), "of", len(base))
def show(who, names):
    out = []
    for n in names:
        yes, no, pl = [], [], []
        for r, i in S:
            k = i if who == "own" else 1 - i
            if who != "own" and n not in DECKS[r["d"][k]]: continue
            c = [c for c in r["cards"] if c[0] == n and c[1] == k]
            (yes if any(z[2] <= 11 for z in c) else no).append(score(r, i)); pl += [z[3] is not None for z in c]
        if yes and no: out.append((sum(yes) / len(yes) - sum(no) / len(no), n, len(yes), len(no), sum(pl) / len(pl)))
    for v, n, a, b, p in sorted(out, reverse=True): print(f"   {n:30s} {100 * v:+4.0f} +-{196 * (.25 / a + .25 / b) ** .5:.0f}  drawn {a}  played {100 * p:.0f}%")
print(" own cards"); show("own", sorted(set(DECKS[d])))
if len(oth) == 1: print(" theirs"); show("their", sorted(set(DECKS[oth[0]])))
