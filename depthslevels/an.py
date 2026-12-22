"""an.py FILE... [--cards a-b] [--variant V]: every pairing, the share of the first named; with --cards what tells in it"""
import sys, json, collections
from math import sqrt
fs = [a for a in sys.argv[1:] if not a.startswith("--") and a.endswith(".jsonl")]; opt = dict(zip(sys.argv, sys.argv[1:])); pr = opt.get("--cards"); V = opt.get("--variant")
R = [json.loads(l) for f in fs for l in open(f)]; R = [r for r in R if V is None or r["variant"] == V]; und = sum(r["winner"] is None for r in R)
R = [r for r in R if r["winner"] is not None]
def sh(w, n): p = w / max(1, n); return f"{100*p:.0f} of {n} (+-{196*sqrt(max(p*(1-p), .05)/max(1,n)):.0f})"
won = collections.Counter(); of = collections.Counter(); pair = collections.defaultdict(lambda: [0, 0]); cause = collections.defaultdict(collections.Counter)
for r in R:
    x = r["decks"][r["winner"]]; won[x] += 1; k = tuple(sorted(r["decks"])); pair[k][0] += x == k[0]; pair[k][1] += 1; cause[x][r["cause"]] += 1
    for d in r["decks"]: of[d] += 1
t = sorted(r["turn"] for r in R)
print(f"{len(R)} matches, undecided {und}; begins and wins {sh(sum(r['winner']==0 for r in R), len(R))}; rounds median {t[len(t)//2]/2}, p90 {t[int(.9*len(t))]/2}; wait mean {sum(r['wait'] for r in R)/len(R):.2f} slowest {max(r['slow'] for r in R)}")
print("  " + "; ".join(f"{d} {sh(won[d], of[d])}" for d in sorted(of))); print("  " + "; ".join(f"{a}-{b} {sh(*v)}" for (a, b), v in sorted(pair.items())))
if "--causes" in sys.argv:
    for d in cause: print("  ", d, "wins by", ", ".join(f"{c} {100*n/won[d]:.0f}" for c, n in cause[d].most_common(8)))
if pr:
    a, b = pr.split("-"); Q = [r for r in R if set(r["decks"]) == {a, b}]; g = len(Q)
    for d in (a, b):
        W = sum(r["decks"][r["winner"]] == d for r in Q); n = collections.Counter(); w = collections.Counter(); sn = collections.Counter(); sw = collections.Counter(); hw = collections.Counter(); h = collections.Counter()
        for r in Q:
            i = r["decks"].index(d); o = r["winner"] == i
            for c in set(r["drawn"][i]) | set(r["used"][i]):
                sn[c] += 1; sw[c] += o
                if c in r["used"][i]: n[c] += 1; w[c] += o
                else: h[c] += 1; hw[c] += o
        print(f"  {d} v {b if d==a else a}: {sh(W, g)}; card: drawn in x of 100, share won when drawn / when not drawn, played of 100 drawn, share won when played / when held")
        for c in sorted(sn, key=lambda c: -(sw[c]/sn[c] - (W-sw[c])/max(1, g-sn[c]))): print(f"     {c:22} {100*sn[c]//g:3} {100*sw[c]//sn[c]:3}/{100*(W-sw[c])//max(1,g-sn[c]):3}   {100*n[c]//sn[c]:3}  {100*w[c]//max(1,n[c]):3}/{100*hw[c]//max(1,h[c]):3}")
