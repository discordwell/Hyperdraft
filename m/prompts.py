import sys,json; sys.path.insert(0,'/tmp/m')
from adv import *
import urllib.request
g=get('/api/table/games') if False else None
D=['golgari_midrange_netdeck','simic_ouroboroid_netdeck','azorius_simulacrum_netdeck','jeskai_control_netdeck','sc32_2026_02_03_4th_izzet_lessons_netdeck']
import re
src=open('~/wt/mtg/frontend/src/table/games/mtg/cut.ts').read()
D=sorted(set(re.findall(r"(\w+_netdeck)",src)))or D
print(len(D),D)
from concurrent.futures import ThreadPoolExecutor
seen={}
def run(p):
    a,b,s=p; i=open_(a,b,s); n=[0]
    def look(pg):
        n[0]+=1
        bd=pg['steps'][-1]['board'] if pg['steps'] else {}
        ask=bd.get('ask') or {}
        if ask.get('prompt'): seen.setdefault(re.sub(r'\d+','N',ask['prompt']),(i,pg['last'],ask['kind'],[o['label'] for o in ask['options']][:4]))
        for it in bd.get('stack') or []: seen.setdefault('STACK '+it['name']+' | '+str(it.get('text')),(i,pg['last']))
        return False
    try: until(i,look,limit=170,seed=s)
    except Exception as e: return repr(e)[:200],i,n
    return 'ok',i,n[0]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(run,[(a,D[(k+1+s)%len(D)],s) for s in (3,4) for k,a in enumerate(D)]): print(r,flush=True)
for k,v in sorted(seen.items()): print(json.dumps([k,v]))
