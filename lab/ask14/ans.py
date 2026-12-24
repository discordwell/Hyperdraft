import sys; sys.path.insert(0,'~/lab/ask14'); import run
g=sys.argv[1]; e=run.wiki('now',g)
by={}
for x in e['asks']: by.setdefault(x['q'],x)
for k in sys.argv[2:]:
    hit=[x for q,x in by.items() if k.lower() in q.lower()]
    for x in hit: print('-',x['q'],'=>',x.get('a') or x.get('answer') or {k:v for k,v in x.items() if k!='q'},'##',x.get('also',''))
    if not hit: print('??',k)
