"""cats4.py <seed> <level> "kind/name/place" ...  tells each round of a script"""
import sys,os
sys.path.insert(0,os.getcwd()); sys.path.insert(0,'~/lab/lessons')
from cats2 import sit, wait
seed,lv,*todo=sys.argv[1:]; m=sit(int(seed),lv)
def show():
    b=m.board(); n=lambda ids:[f"{b['cards'][i]['name']} {b['cards'][i]['number']} {b['cards'][i]['breed']}" for i in ids]
    print(f"R{b['turn']} {b['phase']} leader {b['leader']} score {b['you']['score']}:{b['foe']['score']}  me {b['you']['counts']} foe {b['foe']['counts']} {'FOE SICK' if b['foe']['sick'] else ''}")
    if b['trick']: t=b['trick']; print('   floor', t['by'], t.get('place'), None if not t['lead'] else n([t['lead']]), t['number'], 'smaller wins' if t['smaller_wins'] else '', 'covered' if t['covered'] else '')
    print('   hand', '; '.join(f"{x} {({k:v for k,v in b['marks'][i].items() if k!='parts'}) if i in b['marks'] else ''}" for x,i in zip(n(b['you']['hand']),b['you']['hand'])))
for p in todo:
    wait(m); show(); k,name,at=(p.split('/')+['',''])[:3]; b=m.board()
    hit=[x for x in m.legal() if not x.disabled_reason and x.kind==k and (not name or (x.source and b['cards'][x.source]['name']==name)) and (not at or x.placement==at)]
    if not hit: print('NOT THERE',p,[x.label for x in m.legal()][:12]); break
    n0=len(m.steps); print(' >>',hit[0].label); m.act(hit[0].id); wait(m)
    for s in m.steps[n0:]:
        for e in s.beats or []:
            if e['kind'] in('fight','points','sick','returns','visits','moves','lies','leaves'): print('      ',e['kind'],{k:v for k,v in e.items() if k not in('set','kind','parts')})
wait(m); show()
