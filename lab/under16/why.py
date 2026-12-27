import sys, random, collections
sys.path.insert(0,'~/wt/wiki-frame')
from tests.table.test_match import begin, walk
from src.table.game import GAME_IDS
import json
out={}
for g in sys.argv[1:] or GAME_IDS:
    k=collections.defaultdict(collections.Counter); able=collections.Counter()
    for seed in range(1,7):
        m=begin(g,seed); rng=random.Random(seed)
        for _ in range(40):
            walk(m,rng,1)
            if m.ended is not None: break
            while m.foe_step(): pass
            if m.ended is not None: break
            hand=set(m.board()['you'].get('hand') or [])
            for a in m.legal():
                where='hand' if a.source in hand else 'none' if a.source is None else 'table'
                if a.disabled_reason: k[(where,a.kind)][a.disabled_reason[:80]]+=1
                else: able[(where,a.kind)]+=1
    print('==',g); print('  can:',dict(able))
    for key,c in k.items(): print('  no ',key, sum(c.values()), [w for w,_ in c.most_common(7)])
