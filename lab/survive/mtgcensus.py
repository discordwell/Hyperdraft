import sys, time, random, collections, types
sys.path.insert(0,'~/lab/survive')
from census import census
from tests.table.test_match import begin, enabled
from src.ai.core.fork import state_digest
from src.table.game import table_game
m=begin('mtg',int(sys.argv[1])); rng=random.Random(1)
for _ in range(int(sys.argv[2])):
    if m.ended is not None: break
    if m.bot_to_move: m.foe_step()
    else: m.act(rng.choice(enabled(m)).id)
c,w,s=census(m.game)
for ty,cn in c.most_common(): print('  %-60s %6d shared %5d  %s'%(ty.__module__+'.'+ty.__qualname__,cn,s[ty],w[ty][:150]))
r=table_game('mtg'); t=time.time(); d=r.digest(m.game); print('digest',time.time()-t, d)
g=m.game
icp=g.state.interceptors
print(len(icp),'interceptors')
cc=collections.Counter()
for i in icp.values():
    for n in('filter','handler','effect_fn'):
        f=getattr(i,n,None)
        if f is not None: cc[(n,type(f).__name__,getattr(f,'__module__',None),getattr(f,'__qualname__',None))]+=1
for k,v in cc.most_common(40): print(v,k)
