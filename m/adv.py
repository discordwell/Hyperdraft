# plays a match by simple choices over the API until a predicate on the page holds; prints the match id
import json,sys,urllib.request,random
B='http://127.0.0.1:8261'
def post(p,b):
    r=urllib.request.Request(B+p,json.dumps(b).encode(),{'Content-Type':'application/json'}); return json.load(urllib.request.urlopen(r,timeout=120))
def get(p): return json.load(urllib.request.urlopen(B+p,timeout=120))
def until(mid,pred,limit=300,seed=1):
    rng=random.Random(seed); pg=get(f'/api/table/{mid}?since=-1')
    for _ in range(limit):
        while pg['turn']=='foe' and not pg['over']: pg=get(f"/api/table/{mid}?since={max(-1,pg['last']-1)}&wait=1")
        if pg['over']: return pg
        if not pg['steps']: pg=get(f"/api/table/{mid}?since={pg['last']-1}")
        if pred(pg): return pg
        ms=[m for m in pg['moves'] if not m['why_not'] and m['kind'] not in('hold','stop','mana','home','unguard','drop','combat','mulligan')]
        order={'keep':0,'land':1,'cast':2,'choose':3,'pick':3,'done':2.5,'first':3,'send_all':5,'send':6,'attack':7,'guard':8,'block':9,'act':10,'pass':11,'end':12}
        ms.sort(key=lambda m:(order.get(m['kind'],6),rng.random()))
        m=ms[0]; last=pg['last']
        if m['kind']=='guard' and rng.random()<.5: m=next(x for x in ms if x['kind']=='block') if any(x['kind']=='block' for x in ms) else m
        pg=post(f'/api/table/{mid}/move',{'move':m['id'],'at':last})
        if pg.get('refused'): print('refused',m['label'],pg['refused'],file=sys.stderr)
        if not pg['steps']: pg=get(f"/api/table/{mid}?since={pg['last']-1}")
    return pg
def open_(a='golgari_midrange_netdeck',b='simic_ouroboroid_netdeck',seed=5,level='regular'):
    return post('/api/table',{'game':'mtg','level':level,'seed':seed,'deck':a,'foe_deck':b})['id']
if __name__=='__main__':
    turn=int(sys.argv[1]); seed=int(sys.argv[2]) if len(sys.argv)>2 else 5
    a=sys.argv[3] if len(sys.argv)>3 else 'golgari_midrange_netdeck'; b=sys.argv[4] if len(sys.argv)>4 else 'simic_ouroboroid_netdeck'
    kind=sys.argv[5] if len(sys.argv)>5 else 'main'
    i=open_(a,b,seed); pg=until(i,lambda p:p['steps'][-1]['board']['turn']>=turn and p['ask']==kind,seed=seed)
    print(i,pg['last'],pg['ask'],pg['over'],pg['steps'][-1]['board']['turn'])
