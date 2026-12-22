"""an.py FILE... [--pair a-b] : pairings pooled, first seat, length, causes, by-pair card shares"""
import sys, json, collections
from math import sqrt
fs = [a for a in sys.argv[1:] if not a.startswith("--")]; pr = next((a[7:] for a in sys.argv if a.startswith("--pair=")), None)
R = [json.loads(l) for f in fs for l in open(f)]; R = [r for r in R if r["winner"] is not None]
sh = lambda w, n: f"{100*w/max(1,n):.0f}% of {n} (+-{196*sqrt(max(w/max(1,n)*(1-w/max(1,n)),.05)/max(1,n)):.0f})"
won = collections.Counter(); of = collections.Counter(); pair = collections.defaultdict(lambda: [0, 0]); cause = collections.defaultdict(collections.Counter)
for r in R:
    x = r["decks"][r["winner"]]; won[x] += 1; k = tuple(sorted(r["decks"])); pair[k][0] += x == k[0]; pair[k][1] += 1; cause[x][r["cause"]] += 1
    for d in r["decks"]: of[d] += 1
print(len(R), "matches; first", sh(sum(r["winner"] == 0 for r in R), len(R)), "; rounds median", sorted(r["turn"] for r in R)[len(R)//2] / 2)
print("; ".join(f"{d} {sh(won[d], of[d])}" for d in sorted(of))); print("; ".join(f"{a}-{b} {sh(*v)}" for (a, b), v in sorted(pair.items())))
for d in cause: print(" ", d, "wins by", ", ".join(f"{c} {100*n/won[d]:.0f}" for c, n in cause[d].most_common(9)))
if pr:
    a, b = pr.split("-"); Q = [r for r in R if set(r["decks"]) == {a, b}]
    for d in (a, b):
        n = collections.Counter(); w = collections.Counter(); g = len(Q); W = sum(r["decks"][r["winner"]] == d for r in Q)
        for r in Q:
            i = r["decks"].index(d)
            for c, k in r["used"][i].items(): n[c] += 1; w[c] += r["winner"] == i
        print(f"  {d} in {pr}: {sh(W, g)}; by card played (share won when played / not):", "; ".join(f"{c} {n[c]}x {100*w[c]/n[c]:.0f}/{100*(W-w[c])/max(1,g-n[c]):.0f}" for c in sorted(n, key=lambda c: -(w[c]/n[c] - (W-w[c])/max(1,g-n[c])))))
