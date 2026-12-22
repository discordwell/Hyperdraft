# matches at moments worth looking at: python3 stk.py -> prints ids
import sys; sys.path.insert(0,'/tmp/m')
from adv import *
def want(name,pred,deck,foe,seeds,limit=260):
    for s in seeds:
        i=open_(deck,foe,s); pg=until(i,pred,limit=limit,seed=s)
        if not pg['over'] and pred(pg): print(name,i,pg['last'],pg['ask'],flush=True); return
    print(name,'none')
B_=lambda p:p['steps'][-1]['board']
G,S,U,J,I='golgari_midrange_netdeck','simic_ouroboroid_netdeck','azorius_simulacrum_netdeck','jeskai_control_netdeck','sc32_2026_02_03_4th_izzet_lessons_netdeck'
want('respond',lambda p:p['ask']=='respond' and B_(p)['stack'] and any(m['kind']=='cast' and m['targets'] for m in p['moves']),J,G,range(3,20))
want('counter',lambda p:B_(p)['stack'] and any(m['kind']=='cast' and any(t==B_(p)['stack'][0]['id'] for t in m['targets']) for m in p['moves']),U,I,range(3,30))
want('walker',lambda p:any(B_(p)['cards'][c].get('loyalty') for w in('you','foe') for c in B_(p)[w]['others']),U,G,range(3,20))
want('choice',lambda p:p['ask'] in('choice','target') ,G,S,range(3,20))
