"""byround.py FILES: per pairing, share of the first named by the round a match ended in: up to it, and after it"""
import sys, json, collections
P = collections.defaultdict(list)
for r in (json.loads(l) for f in sys.argv[1:] for l in open(f)):
    if r["winner"] is None: continue
    k = tuple(sorted(r["decks"])); P[k].append(((r["turn"] + 1) // 2, r["decks"][r["winner"]] == k[0], r))
for k, v in sorted(P.items()):
    print("-".join(k), len(v), "; ".join(f"to {n}: {100*sum(w for t, w, _ in v if t <= n)//max(1, sum(t <= n for t, w, _ in v))} of {sum(t <= n for t, _, _ in v)}, after: {100*sum(w for t, w, _ in v if t > n)//max(1, sum(t > n for t, w, _ in v))} of {sum(t > n for t, _, _ in v)}" for n in (4, 5, 6, 7, 8)))
    for d, c in (("deep", "Crush-Depth Doctrine"), ("silent", "Black Sea Doctrine")):
        if d in k:
            x = [(r["winner"] == r["decks"].index(d), c in r["used"][r["decks"].index(d)]) for _, _, r in v]
            a = [w for w, u in x if u]; b = [w for w, u in x if not u]; print(f"     {d} with {c} played {100*sum(a)//max(1,len(a))} of {len(a)}, without {100*sum(b)//max(1,len(b))} of {len(b)}")
