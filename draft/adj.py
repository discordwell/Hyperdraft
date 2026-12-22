import sys,json,collections,math
sys.path.insert(0,'~/wt/draft')
from src.cards.cube import CUBE,colour_of
L=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
pn=collections.Counter();pw=collections.Counter()
for m in L:
    for s in (0,1): pn[m['pairs'][s]]+=1; pw[m['pairs'][s]]+=m['won']==s
b={p:pw[p]/pn[p] for p in pn}
d=collections.Counter();e=collections.Counter();mn=collections.Counter();sd=collections.Counter()
for m in L:
    for s in (0,1):
        base=b[m['pairs'][s]]
        for n in set(m['decks'][s]): mn[n]+=1
        for n in set(m['drew'][s]): d[n]+=1; e[n]+=(m['won']==s)-base
by=collections.defaultdict(list)
for c in CUBE: by[colour_of(c) or '-'].append((100*e[c]/d[c] if d[c] else 0,d[c],mn[c],c))
for k in sorted(by,key=len): print(k,' '.join(f"{c}:{v:+.0f}/{n}" for v,n,m,c in sorted(by[k],reverse=True)))
