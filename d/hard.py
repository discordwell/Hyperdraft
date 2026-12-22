# a draft on hard, picked to its end, its deck saved, its next match opened; prints run and match
import json,sys,urllib.request as u
B='http://localhost:8271/api/draft'
def ask(p,b=None):
    r=u.Request(B+p,None if b is None else json.dumps(b).encode(),{'Content-Type':'application/json'})
    return json.load(u.urlopen(r,timeout=90))
seed=int(sys.argv[1]); p=ask('',{'seed':seed,'level':'hard'})
while p['phase']=='pick':
    col=(p.get('plan') or {}).get('colours') or ''
    order=sorted(p['pack'],key=lambda c:-({'mythic':3,'rare':2,'uncommon':1}.get(p['cards'][c]['rarity'],0)))
    order.sort(key=lambda c:-(bool(col) and set(p['cards'][c].get('colors',[]))<=set(col)))
    p=ask(f"/{p['id']}/pick",{'cards':order[:p['take']],'made':p['picks']['made']})
print(p['id'],p['deck']); q=ask(f"/{p['id']}/play",{}); print(q['match'])
