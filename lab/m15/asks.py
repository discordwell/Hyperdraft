import sys; sys.path.insert(0,'~/lab/m15'); sys.path.insert(0,'.')
from at import match
import json
log=json.load(open('~/lab/critic12/ids/f35a0cb9f6f24701.json'))['log']
i=next(i for i,x in enumerate(log) if x.startswith('cast:') and i>100)
for n in range(120,172):
    m,_=match('~/lab/critic12/ids/f35a0cb9f6f24701.json',n)
    who=m.mover; a=m.board(seat=who)['ask'] if who else None
    if a and a['kind'] not in('main','respond'): print(n, log[n] if n<len(log) else '', json.dumps(a)[:700], [s.label for s in m.seen[who][-3:]])
