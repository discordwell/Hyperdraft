"""Which games' moves name a place and then a target, by kind and place, in random play."""
import sys, os; sys.path.insert(0, os.getcwd())
import random, collections, importlib, pkgutil, src.table.games as G
from src.table.game import Setup
for m in pkgutil.iter_modules(G.__path__):
    if m.name.startswith('_') or m.name in ('draft',): continue
    g = importlib.import_module('src.table.games.'+m.name).GAME
    seen, ex = collections.Counter(), {}
    try:
        for seed in range(10):
            r = random.Random(seed); ds = [d for d in g.decks()]; a, b = r.choice(ds).id, r.choice(ds).id
            if m.name == 'scp': a, b = next(d.id for d in ds if d.side != ds[0].side), ds[0].id
            game = g.deal(Setup(g.id, (a, b), 0, 'regular', seed)).game
            for _ in range(200):
                dec = g.hand.decision(game)
                acts = [x for x in g.hand.legal(game, dec) if x.disabled_reason is None] if dec else []
                if not acts: break
                for x in acts:
                    if x.source and x.placement is not None and x.targets:
                        k = (x.kind, str(x.placement).rstrip('0123456789')); seen[k] += 1; ex.setdefault(k, x.label)
                g.hand.apply(game, r.choice(acts))
    except Exception as e: print(g.id, 'ERR', type(e).__name__, str(e)[:150])
    print(g.id, {k: (v, ex[k]) for k, v in seen.items()})
