import json,math,sys,statistics as st
r=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
w=[x['won'] for x in r]; n=len(w); L=('without','in the deck','in the first hand','two in the first hand')
for k in range(len(w[0])//2):
    k2=2*k; d=[(x[k2]+x[k2+1]-x[0]-x[1])/2 for x in w]; print(L[k],round(100*sum(x[k2]+x[k2+1] for x in w)/2/n,1),2*n,'gain',round(100*st.mean(d),1),'+-',round(200*st.pstdev(d)/n**.5,1))
from collections import defaultdict
by=defaultdict(list)
if len(w[0])>4:
    sys.path.insert(0,'.')
    from src.engine.draft_core import CARDS
    for x in r:
        c=CARDS[x['card']]; by[min(6,c.mv)].append((x['won'][4]+x['won'][5]-x['won'][0]-x['won'][1])/2)
    print({k:(round(100*st.mean(v)),len(v)) for k,v in sorted(by.items())})
