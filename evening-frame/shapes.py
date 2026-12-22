import sys, random, re, time, json
sys.path.insert(0, 'tests/table'); sys.path.insert(0, '.')
import test_match as T
from collections import defaultdict
for game in (sys.argv[1:] or T.GAMES):
    seen = defaultdict(list); t=time.time(); n=0
    for seed in range(400):
        if time.time()-t > 40: break
        m = T.begin(game, seed); rng = random.Random(seed)
        for _ in range(150):
            while m.foe_step(): pass
            if m.ended is not None: break
            d = m.now.game if hasattr(m,'now') else None
            moves = T.enabled(m); n+=1
            srcs = [a for a in moves if a.source is not None]
            nos = [a for a in moves if a.source is None]
            # a question: every move with source is of one kind
            kinds = tuple(sorted({(a.kind, a.source is not None, re.sub(r'\d+','#',a.placement or '-'), len(a.targets), bool(a.modes), a.x is not None) for a in moves}))
            if srcs and len({a.kind for a in srcs})==1 and not any(a.kind in('end','end_turn') for a in moves):
                key = tuple(sorted({(a.kind, a.source is not None, re.sub(r'\d+','#',a.placement or '-')[:14], len(a.targets), bool(a.modes)) for a in moves}))
                if len(seen[key])<3: seen[key].append([a.label for a in moves][:3])
            m.act(rng.choice(moves).id)
    print('=====', game, n)
    for k,v in seen.items(): print(k, v[:2])
