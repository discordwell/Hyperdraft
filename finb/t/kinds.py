import json,sys,urllib.request,collections,time
B='http://127.0.0.1:8301'
def post(u,b): return json.load(urllib.request.urlopen(urllib.request.Request(B+u,json.dumps(b).encode(),{'Content-Type':'application/json'})))
def get(u): return json.load(urllib.request.urlopen(B+u))
tot=collections.Counter(); turns=[]
for seed,(d,f) in enumerate([("Bear Raid","Quick Money"),("Old Money","Bull Run"),("Vulture Fund","The Deep End"),("Bull Run","Bear Raid")]):
    p=post('/api/table',{'game':'finance','level':'regular','seed':seed+20,'deck':d,'foe_deck':f,'watch':True})
    i=p['id']
    for _ in range(400):
        p=get(f'/api/table/{i}?since=-1')
        if p['over']: break
        time.sleep(1)
    steps=p['steps']; cur=None; n=[]
    for s in steps:
        if s['by'] is None: continue
        key=(s['by'],)
        if cur!=key: cur=key; n=[]; turns.append(n)
        n.append(s['kind'])
    print(d,f,len(steps),p['over'])
for t in turns: tot.update(t)
print(tot, 'runs',len(turns))
L=sorted(len(t) for t in turns); print(L)
for t in turns[-30:]: print(' '.join(t))
