import sys; sys.path.insert(0,'/tmp/d'); from adv import *
import concurrent.futures as cf
def go(j):
    a,b,seed=j
    d=post('/api/table',{'game':'draft','level':'regular','seed':seed,'deck':a,'foe_deck':b})
    best=[0]
    def pred(p):
        B=p['steps'][-1]['board']; n=(len(B['you']['creatures']),len(B['foe']['creatures']))
        best[0]=max(best[0],max(n)); return max(n)>=8 and not B['combat']
    p=until(d['id'],pred,150,seed); B=p['steps'][-1]['board'] if p['steps'] else None
    return (d['id'],p['over'] is not None,best[0],B and (len(B['you']['creatures']),len(B['foe']['creatures'])))
jobs=[('WU','WG',91),('WG','WU',92),('WU','BG',93),('WR','WU',94),('WG','WG',95),('WB','WU',96)]
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(go,jobs): print(r,flush=True)
