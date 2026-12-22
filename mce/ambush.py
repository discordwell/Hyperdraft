import sys; sys.argv, A = ["x"], sys.argv
from lab import *
mod(os.environ.get("MOD")); at = collections.defaultdict(list); hit = collections.Counter(); base = []; tnt = collections.defaultdict(list); lit = collections.Counter(); her = collections.defaultdict(list)
for r in rows(A[1:]):
    if "horrors" not in r["d"]: continue
    i = r["d"].index("horrors"); x = score(r, i); base.append(x); foe = r["d"][1 - i]
    w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None; mine = set()
    for acts in r["log"]:
        for a in acts:
            a = tuple(a); me = w.me
            if me == i and a[0] == "play" and w.names[a[1]] == "Creeper Ambush":
                q = int(a[2][3:]); at["beside the Bed" if q in C.BESIDE[7] else "elsewhere"].append(x); lit["on a lit square" if C.square_lit(w, 1 - i, q) else "on a dark one"] += 1
            if me == i and a[0] == "play" and w.names[a[1]] == "Herobrine":
                n = sum("glows" in p.card.keys for p in w.pieces.values() if p.owner != i) + sum(w.torch); her[foe, "things out" if n else "nothing to put out"].append(x)
            if me == i and a[0] == "strike" and a[1] in w.pieces and w.pieces[a[1]].card.name == "Hidden Creeper":
                t = a[2]; hit["the player" if t in ("base", "you") else w.pieces[t].card.name if t in w.pieces else t] += 1
            C.apply(w, a)
print("horrors", round(100 * sum(base) / len(base)), len(base)); f = lambda v: f"{100 * sum(v) / len(v):.0f}/{len(v)}"
print({k: f(v) for k, v in at.items()}, dict(lit)); print(hit.most_common(12)); print({k: f(v) for k, v in sorted(her.items())})
