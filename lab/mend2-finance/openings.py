import json, sys
from collections import defaultdict
rows = [json.loads(l) for p in sys.argv[1:] for l in open(p)]
print(len(rows), "deals")
t = defaultdict(list)
for r in rows: t[r["deck"], r["seat"]].append(r)
def share(rs, f): return " ".join(f"{100 * sum(map(f, rs)) / len(rs):4.0f}" for f in [f])
print("deck seat n | good at once: 0 1 2+ | with borrowing: 0 1 2+ | playable at all: 0 1 2+ | bot plays 0")
decks = list(dict.fromkeys(r["deck"] for r in rows))
for d in decks + [None]:
    for seat in (0, 1, None):
        rs = [r for r in rows if d in (None, r["deck"]) and seat in (None, r["seat"])]
        def parts(f): 
            c = [0, 0, 0]
            for r in rs: c[min(2, f(r))] += 1
            return " ".join(f"{100 * x / len(rs):3.0f}" for x in c)
        good = lambda r: sum(v >= 0 for v in r["gain"].values())
        print(f"{d or 'all':14} {('first', 'second', 'both')[2 if seat is None else seat]:6} {len(rs):5} | {parts(good)} | {parts(lambda r: len(r['reach']))} | {parts(lambda r: len(r['gain']))} | {100 * sum(r['best'] == 0 for r in rs) / len(rs):3.0f}")
