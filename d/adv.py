# plays a match by simple choices over the API until a predicate on the page holds; prints the match id
import json,sys,urllib.request,random
B='http://127.0.0.1:8271'
def post(p,b): 
    r=urllib.request.Request(B+p,json.dumps(b).encode(),{'Content-Type':'application/json'}); return json.load(urllib.request.urlopen(r,timeout=120))
def get(p): return json.load(urllib.request.urlopen(B+p,timeout=120))
def until(mid,pred,limit=200,seed=1,rank=None):
    rng=random.Random(seed)
    pg=get(f'/api/table/{mid}?since=-1')
    for _ in range(limit):
        while pg['turn']=='foe' and not pg['over']:
            pg=get(f"/api/table/{mid}?since={pg['last']}&wait=20") if False else get(f"/api/table/{mid}?since={max(-1,pg['last']-1)}&wait=1")
        if pg['over'] : return pg
        if not pg['steps']: pg=get(f"/api/table/{mid}?since={pg['last']-1}")
        if pred(pg): return pg
        ms=[m for m in pg['moves'] if not m['why_not'] and m['kind'] not in('hold','home','unguard','combat','mulligan')]
        order={'keep':0,'land':1,'cast':2,'choose':3,'first':3,'send_all':5,'send':6,'attack':7,'guard':8,'block':9,'act':10,'pass':11,'end':12}
        ms.sort(key=lambda m:(order.get(m['kind'],6),rng.random()))
        m=ms[0]
        pg=post(f'/api/table/{mid}/move',{'move':m['id'],'at':pg['last']})
        if not pg['steps']: pg=get(f"/api/table/{mid}?since={pg['last']-1}")
    return pg
if __name__=='__main__':
    d=post('/api/table',{'game':'draft','level':'regular','seed':int(sys.argv[1]) if len(sys.argv)>1 else 5})
    pg=until(d['id'],lambda p:p['steps'][-1]['board']['combat'] and len(p['steps'][-1]['board']['combat']['lanes'])>=1 and p['steps'][-1]['board']['turn']>=8)
    print(d['id'],pg['last']); json.dump(pg,open('/tmp/d/fight.json','w'),indent=1)
