import random, sys, collections
sys.path.insert(0, '.')
from src.ai.clankers import registry
from src.ai.clankers.port import HAND, SEATS, new_game
from src.engine import clankers_core as C
seen = collections.defaultdict(set)
n = 0
for a, b in registry.pairings():
    for seed in range(12):
        g = new_game(seed, a, b); r = random.Random(seed)
        while (d := HAND.decision(g)) is not None:
            acts = HAND.legal(g, d)
            q = C.ASKS[g.state.asks[0].key].words if g.state.asks and d.kind == 'choice' else ''
            for x in acts:
                key = (x.kind + (' picked where nothing is held' if x.source is None and x.targets else ' button' if x.source is None else ' held' if x.targets or x.placement else ' way'), q)
                seen[key].add(x.label)
            live = [x for x in acts if not x.disabled_reason]
            pick = [x for x in live if x.kind not in ('end', 'back', 'back under')] or live
            assert HAND.apply(g, r.choice(pick if r.random() < .9 else live)).ok
            n += 1
print(n, 'positions')
for k, v in sorted(seen.items()):
    long = sorted(v, key=len)[-2:]
    print(k, len(v), [ (len(x), x) for x in long])
