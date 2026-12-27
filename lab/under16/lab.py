import sys, random, collections
sys.path.insert(0,'~/wt/wiki-frame')
from tests.table.test_match import begin, walk
for g,kinds in {'pokemon':('attack',),'yugioh':('no',),'minecraft':('strike',),'depths':('fire',),'kindling':('attack',),'scp':('run','play')}.items():
    c=collections.Counter()
    for seed in range(1,5):
        m=begin(g,seed); rng=random.Random(seed)
        for _ in range(40):
            walk(m,rng,1)
            if m.ended is not None: break
            while m.foe_step(): pass
            if m.ended is not None: break
            for a in m.legal():
                if a.disabled_reason and a.kind in kinds: c[(a.label[:70],a.disabled_reason[:80])]+=1
    print('==',g); [print('  ',k) for k,_ in c.most_common(9)]
