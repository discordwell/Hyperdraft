import json,sys,time
sys.path.insert(0,'/tmp/pksure'); sys.path.insert(0,'.'); sys.argv=['x']
import judge as J
from src.ai.pokemon import win as W
M={m['i']:m for m in map(json.loads, open('/tmp/pksure/out/a.jsonl'))}
import os
R=[r for r in map(json.loads, open('/tmp/pksure/out/a.win.jsonl')) if r['sure']!='hopeless']
by={}
for r in R: by.setdefault(r['i'],{})[r['at']]=r
out=[]
T=0
for i,rs in by.items():
    for at,g in J.turns(M[i]):
        r=rs.get(at)
        if not r: continue
        me=g.mover; w=W.blind(g,me)
        t=time.perf_counter(); s=W.Search(me,g.turn,1500); line=s.line(w); t=time.perf_counter()-t
        out.append(dict(i=i,at=at,sure=r['sure'],by=r.get('by') if r['sure']=='win' else None,found=bool(line),whole=(s.nodes > 0),nodes=1500-s.nodes,far=W.far(w,me),best=getattr(s,'best',None),ms=1000*t,need=r['need'],deck=r['deck']))
json.dump(out,open('/tmp/pksure/cal.json','w'))
from collections import Counter
print(Counter((o['sure'],o['found'],o['whole']) for o in out)); 
F=sorted(o['far'] for o in out if o['found']); print('far of wins', [round(F[int(q*(len(F)-1))],1) for q in (0,.25,.5,.75,.9,1)])
G=sorted(o['far'] for o in out if not o['found'] and not o['whole']); print('far of fruitless', [round(G[int(q*(len(G)-1))],1) for q in (0,.1,.25,.5,.75,.9,1)], len(G))
for o in sorted((o for o in out if o['found'] and o['nodes']>250), key=lambda o:-o['nodes']): print(o)
