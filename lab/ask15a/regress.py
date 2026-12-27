"""regress.py game…  the questions of tests/wiki/asked that were right on top before and are not now; and the rate."""
import sys,json; sys.path.insert(0,'~/lab/ask15a'); import lib
def names(e):
    n={a['id']:a['q'] for a in e['asks']}
    for k,p in (('c','cards'),('d','decks'),('t','words'),('u','pages')): n|={f"{k}:{x['id']}":x['name'] for x in e[p]}
    return n
for g in sys.argv[1:]:
    asked=json.load(open(f'{lib.W}/tests/wiki/asked/{g}.json')); want={}
    for a,qs in asked.items():
        for q in qs: want.setdefault(q,set()).add(a)
    e=lib.wiki('now',g); n=names(e); f=lib.search([(e,list(want))])[0]
    bad=[(q,w,n.get(y[0]) if y else None) for (q,w),y in zip(want.items(),f) if not y or n.get(y[0]) not in w]
    print(g,len(want),'asked, not right on top',len(bad))
    for q,w,t in bad: print('  ',q,'=>',t,'| want',' ; '.join(w))
