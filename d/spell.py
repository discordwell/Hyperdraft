import sys; sys.path.insert(0,'/tmp/d'); from adv import *
# first moment when a spell named in argv can be cast at an enemy creature
names=sys.argv[1].split('|'); a,b=sys.argv[2].split(',')
for seed in range(int(sys.argv[3]),int(sys.argv[3])+6):
    d=post('/api/table',{'game':'draft','level':'regular','seed':seed,'deck':a,'foe_deck':b})
    ok=lambda p: p['steps'][-1]['board']['ask'] and any(m['kind']=='cast' and any(n in m['label'] for n in names) and m['targets'] and not m['why_not'] for m in p['moves'])
    p=until(d['id'],ok,120)
    if p['over'] or not ok(p): continue
    ms=[m for m in p['moves'] if any(n in m['label'] for n in names)]
    print(d['id'],p['last'],[(m['id'],m['source'],m['targets'],m['label']) for m in ms][:3]); break
