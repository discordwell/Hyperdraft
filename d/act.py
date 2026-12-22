import sys; sys.path.insert(0,'/tmp/d'); from adv import *
name=sys.argv[1]; seed=int(sys.argv[2]); a,b=sys.argv[3].split(',')
d=post('/api/table',{'game':'draft','level':'regular','seed':seed,'deck':a,'foe_deck':b})
ok=lambda p: any(m['kind']=='act' and name in m['label'] and not m['why_not'] for m in p['moves'])
p=until(d['id'],ok,300); print(d['id'],p['last'],[(m['id'],m['label'],m['placement']) for m in p['moves'] if name in m['label']][:4])
