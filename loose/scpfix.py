import json,runpy,sys,random
sys.argv=['x','none']
src=open('/tmp/live_keep.py').read().split("if sys.argv[1]")[0]; exec(src)
w=json.load(open(F)); i=w['scp']['id']; rng=random.Random(3); p=ask(f'/table/{i}?since=999'); made=0
for _ in range(10):
    p=turn(i,p['last'])
    if p.get('over'): break
    ms=[m for m in p['moves'] if not m.get('why_not')]
    q=ask(f'/table/{i}/move',{'move':rng.choice(ms)['id'],'at':p['last']}); made+=not q.get('refused'); p=q
p=turn(i,p['last'])
w['scp']={'id':i,'made':made,**{k:p.get(k) for k in ('last','turn','over')},'moves':sorted(str(m['id']) for m in p.get('moves',[]))}
json.dump(w,open(F,'w')); print(made,p['last'],p['turn'],len(p['moves']))
