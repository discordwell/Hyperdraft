"""exp1.py GAMES BUDGETS   sure wins at the start of a turn found with and without the bound, by nodes tried"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
bud=[int(b) for b in a[1].split(',')]; res=collections.Counter(); tm=collections.Counter(); n=0; every={}
for l in open(a[0]):
    x=json.loads(l)
    for start,log,end,after in turns(x):
        n+=1
        for bound in (True,False):
            for b in bud:
                t=time.time(); j=Judge(start,start.active,start.active,b,bound); r=j.look(j.root); t=time.time()-t
                res[bound,b]+=r is True; tm[bound,b]+=t; every.setdefault((x['seed'],start.turn),{})[bound,b]=(r,j.nodes,round(t,2))
print(n,'turns'); 
for k in sorted(res): print(k,'found',res[k],'mean s %.3f'%(tm[k]/n))
for k,v in every.items():
    if any(q[0] for q in v.values()): print(k,{b:q for b,q in v.items()})
