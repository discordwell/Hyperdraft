import sys; sys.path.insert(0,'/tmp/d'); from adv import *
import concurrent.futures as cf
def go(j):
    a,b,seed=j
    d=post('/api/table',{'game':'draft','level':'regular','seed':seed,'deck':a,'foe_deck':b})
    def good(p):
        B=p['steps'][-1]['board']; foes=set(B['foe']['creatures'])
        return [m for m in p['moves'] if m['kind']=='cast' and not m['why_not'] and foes&set(m['targets']) and not {'Aura','Creature'}&set(B['cards'][m['source']]['line'].replace('—','').split())]
    p=until(d['id'],lambda p:bool(good(p)),150,seed)
    if p['over']: return None
    ms=good(p); return (d['id'],p['last'],[(m['id'],m['source'],m['targets'],m['label']) for m in ms][:2])
jobs=[('UB','WG',81),('UR','WG',82),('BR','UG',83),('WR','BG',84),('WB','RG',85),('BG','WU',86),('UB','WR',87),('UR','WB',88)]
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(go,jobs): print(r,flush=True)
