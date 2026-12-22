"""sw.py OUT POLICY VALUE SECONDS PROCS DECK CHANGES.json : each change of DECK against every other deck, policy only. CHANGES: {"name": {"Card": count, ...}}"""
import sys, json, time, random, io, contextlib, multiprocessing as mp
from pathlib import Path
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry, policy as P
    from src.ai.pokemon.policy import Policy
    from src.ai.pokemon.think import options
    from src.engine import pokemon_core as C
    from src.cards.pokemon.printed import decks as D
    from src.ai.core.seeds import seed_for
    from pokemon_lab import maker
    from src.ai.pokemon.port import SEATS
out, pol, seconds, procs, deck, changes = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5], json.loads(Path(sys.argv[6]).read_text())
base = dict(D.DECKS[deck]); lists = {"as it is": base}
for name, ch in changes.items():
    d = {k: v for k, v in {**base, **{c: base.get(c, 0) + n for c, n in ch.items()}}.items() if v}
    assert sum(d.values()) == 60 and min(d.values()) > 0, (name, sum(d.values())); lists[name] = d
for n, d in lists.items(): D.DECKS["#" + n] = d
others = [d for d in D.DECKS if d != deck and d[0] != "#"]
def work(k):
    mk = maker(pol); until = time.time() + seconds; i = k + 2 * int(sys.argv[7]) * len(lists); res = {}
    while time.time() < until:
        n = list(lists)[i // 2 % len(lists)]; r = i // 2 // len(lists); o = others[r % len(others)]; me = i % 2; i += procs
        seed = seed_for(5, "swap", r)
        a, b = ("#" + n, o) if me == 0 else (o, "#" + n)
        g = registry.build_match(seed, a, b, lambda s: None, lambda s: None).game
        bots = [mk(seed + 1)(SEATS[0]), mk(seed + 2)(SEATS[1])]
        while not g.over and g.turn < 100:
            C.make(g, bots[C.mover(g)].move(g))
        x = res.setdefault(n, {}).setdefault(o, [0, 0]); x[0] += .5 if g.winner is None else int(g.winner == me); x[1] += 1
    Path(f"{out}.{k}").write_text(json.dumps(res))
ps = [mp.Process(target=work, args=(k,)) for k in range(procs)]; [p.start() for p in ps]; [p.join() for p in ps]
tot = {}
for k in range(procs):
    for n, r in json.loads(Path(f"{out}.{k}").read_text()).items():
        for o, (w, c) in r.items():
            x = tot.setdefault(n, {}).setdefault(o, [0, 0]); x[0] += w; x[1] += c
print(deck.ljust(34) + "".join(o[:9].rjust(10) for o in others) + "       all      n")
for n, r in tot.items():
    print(n.ljust(34) + "".join(f"{100 * r[o][0] / max(1, r[o][1]):.0f}".rjust(10) for o in others) + f"{sum(100 * w / c for w, c in r.values()) / len(r):.1f}".rjust(10) + f"{sum(c for _, c in r.values())}".rjust(7))
