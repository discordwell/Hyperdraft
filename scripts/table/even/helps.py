"""helps.py ROWS..: for Quick Money, by the other deck: how much more it wins where a card was played than where it only lay in the hand (goes with winning; no cause)."""
import json, sys
from collections import defaultdict
rows=[r for f in sys.argv[1:] for r in map(json.loads, open(f)) if 'err' not in r and 'Quick Money' in (r['a'],r['b'])]
S=defaultdict(lambda:[0,0,0,0])
for r in rows:
    i=0 if r['a']=='Quick Money' else 1; foe=r['b'] if i==0 else r['a']; pl={c for c,a,b in r['held'][i] if b is not None}; seen={c for c,a,b in r['held'][i]}
    for c in seen:
        x=S[foe,c]; k=0 if c in pl else 2; x[k]+=r['w']==i; x[k+1]+=1
for foe in ("Bull Run","Bear Raid","Old Money","Vulture Fund","The Deep End"):
    L=[(c,100*x[0]/x[1],100*x[2]/max(1,x[3]),x[1],x[3]) for (f,c),x in S.items() if f==foe and x[1]>30]
    print(foe, ', '.join(f'{c} {a:.0f} ({n})' for c,a,b,n,m in sorted(L,key=lambda x:-x[1])))
