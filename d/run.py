# run.py <seed> <picks> [build|won|over] : a draft brought somewhere over HTTP; prints its id
import json,sys,urllib.request as u
B='http://localhost:8271/api/draft'
def ask(p,b=None):
    r=u.Request(B+p,None if b is None else json.dumps(b).encode(),{'Content-Type':'application/json'})
    return json.load(u.urlopen(r,timeout=60))
seed,n=int(sys.argv[1]),int(sys.argv[2])
p=ask('',{'seed':seed,'level':'regular'})
while p['phase']=='pick' and p['picks']['made']<n:
    order=sorted(p['pack'],key=lambda c:-({'mythic':3,'rare':2,'uncommon':1}.get(p['cards'][c]['rarity'],0)))
    col=(p.get('plan') or {}).get('colours') or ''
    order.sort(key=lambda c:-(bool(col) and set(p['cards'][c].get('colors',[]))<=set(col)))
    p=ask(f"/{p['id']}/pick",{'cards':order[:p['take']],'made':p['picks']['made']})
print(p['id'],p['phase'])
