import json,sys,urllib.request,random,time
B=sys.argv[3] if len(sys.argv)>3 else 'http://127.0.0.1:8101'
def rq(p,b=None):
    r=urllib.request.Request(B+'/api/table'+p, json.dumps(b).encode() if b is not None else None,{'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(r,timeout=60))
g=sys.argv[1]; n=int(sys.argv[2]); rng=random.Random(3)
p=rq('',{'game':g,'seed':7,'level':'regular'}); id=p['id']; steps=p['steps']; kinds={}
for _ in range(n):
    while p['turn']=='foe':
        p=rq(f'/{id}?since={len(steps)-1}&wait=20'); steps+=p['steps']
    if p['over']: break
    ms=[m for m in p['moves'] if not m['why_not']]
    for m in p['moves']: kinds.setdefault((p['ask'],m['kind']),m)
    m=rng.choice([x for x in ms if x['kind']!='end_turn'] or ms)
    t=time.time(); v=rq(f'/{id}/preview',{'move':m['id'],'at':len(steps)-1}); pt=time.time()-t
    t=time.time(); p=rq(f'/{id}/move',{'move':m['id'],'at':len(steps)-1}); steps+=p['steps']
    if _<6: print('preview',v.get('sure'),round(pt,3),'move',round(time.time()-t,3),m['label'],m['targets'])
print(id,p['over'],len(steps))
for k,m in kinds.items(): print(k,json.dumps(m))
for s in steps[:40]: print(s['n'],s['by'],s['kind'],'|',s['label'],'|',s['source'],s['targets'],s['placement'],len(json.dumps(s['board'])))
json.dump(steps,open(f'/tmp/steps-{g}.json','w'))
