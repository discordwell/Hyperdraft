# States where the reminder says something the moves deny.
import sys, random, json; sys.path.insert(0, '.')
import urllib.request as u
B='http://127.0.0.1:8181/api/table'
def post(p,x): return json.load(u.urlopen(u.Request(B+p,json.dumps(x).encode(),{'Content-Type':'application/json'})))
def get(p): return json.load(u.urlopen(B+p))
game=sys.argv[1]; bad={}; turns=0; seen=0
for seed in range(int(sys.argv[2])):
    r=random.Random(seed); p=post('',{'game':game,'level':'regular','seed':seed}); board=p['steps'][-1]['board']
    for i in range(400):
        if p['over']: break
        if p['steps']: board=p['steps'][-1]['board']
        if p['turn']!='you': p=get(f"/{p['id']}?since={p['last']}&wait=20"); continue
        ok=[m for m in p['moves'] if not m['why_not']]; y=board['you']; end=any(m['kind']=='end' or m['kind'].startswith('end') for m in ok)
        if end:
            seen+=1
            if game=='hearthstone' and y['burns_left']>0 and not any(m['kind']=='burn' for m in ok):
                bad.setdefault((p['id'],y['burns_left'],len(y['hand']),tuple(sorted({m['kind'] for m in p['moves']})),tuple({(m['kind'],m['why_not']) for m in p['moves'] if m['kind']=='burn'})),0)
        if end and game=='finance' and y['bill']==0 and y['bill_day']!=board['turn']: bad.setdefault((p['id'],'turn',board['turn'],'bill_day',y['bill_day'],'rate',y['rate'],'tape',json.dumps(board['tape'][:3])),0)
        if len(sys.argv)>3:
            nb=[m for m in ok if m['kind']!='burn' and not m['kind'].startswith('end') and m['kind']!='concede']; ok=nb or ok
            if game=='hearthstone' and not nb: ok=[m for m in ok if m['kind'].startswith('end')] or ok
        go=r.choice([m for m in ok if m['kind']!='concede']) 
        p=post(f"/{p['id']}/move",{'move':go['id'],'at':p['last']})
print('states with End turn',seen,'reminder says burn, no burn possible',len(bad)); [print(k) for k in list(bad)[:6]]
