import sys; sys.path.insert(0,'/tmp/d'); from adv import *
import concurrent.futures as cf
seen={}
def go(a):
    d1,d2,seed=a
    out=[]
    d=post('/api/table',{'game':'draft','level':'regular','seed':seed,'deck':d1,'foe_deck':d2})
    def ok(p):
        b=p['steps'][-1]['board']; k=b['ask'] and b['ask']['kind']; q=b['ask'] and b['ask']['prompt']
        if k in ('choice','target','divide') and (k,q) not in seen and len([x for x in seen if x[0]==k])<60:
            # count of same source kind
            seen[(k,q)]=1; return True
        return False
    p=until(d['id'],ok,260,seed)
    if p['over']: return None
    b=p['steps'][-1]['board']; a=b['ask']; src=b['cards'].get(a['source'] or '',{}).get('name')
    return (d['id'],p['last'],a['kind'],a['prompt'],src,len(p['moves']),[m['label'] for m in p['moves']][:4],b['turn'])
jobs=[(a,b,s) for s,(a,b) in enumerate([('WU','BR'),('UB','WG'),('BG','WB'),('UG','BR'),('UR','WG'),('WB','UG'),('WR','BG'),('RG','UB'),('WG','UR'),('BR','WU'),('UB','RG'),('BG','UR')],50)]
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(go,jobs): print(r)
