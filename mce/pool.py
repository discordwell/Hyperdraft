"""pool.py FINAL.py run=mod.py ..   every full-Hard (or given) match whose two lists are the final ones, by pairing and by run"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
served = {d: list(v) for d, v in DECKS.items()}
def lists(m):
    for d in served: DECKS[d][:] = served[d]
    mod(None if m == "-" else f"/tmp/mce/mods/{m}.py"); return {d: tuple(sorted(DECKS[d])) for d in DECKS}
F = lists(A[1]); pr = collections.defaultdict(lambda: collections.defaultdict(list)); first = []; seen = set()
for x in A[2:]:
    run, m = x.split("="); L = lists(m)
    for r in rows([run]):
        a = min(r["d"], key=NAMES.index); b = max(r["d"], key=NAMES.index); key = (tuple(r["d"]), r["seed"], run)
        if L[a] == F[a] and L[b] == F[b] and key not in seen: seen.add(key); pr[a, b][run].append(score(r, r["d"].index(a))); first.append(score(r, 0))
dk = collections.defaultdict(list); n = 0
for k, v in sorted(pr.items(), key=lambda kv: -abs(sum(map(sum, kv[1].values())) / sum(map(len, kv[1].values())) - .5)):
    t = [y for z in v.values() for y in z]; m = sum(t) / len(t); n += len(t); dk[k[0]].append(m); dk[k[1]].append(1 - m)
    print(f"  {k[0]}-{k[1]:12s} {100 * m:5.1f} of {len(t):4d} +-{196 * (m * (1 - m) / len(t)) ** .5:.0f}   " + "  ".join(f"{r} {100 * sum(y) / len(y):.0f}/{len(y)}" for r, y in v.items()))
print("  decks, every pairing the same weight:", "  ".join(f"{d} {100 * sum(v) / len(v):.0f}" for d, v in dk.items()), " matches", n, " first seat", round(100 * sum(first) / len(first)))
