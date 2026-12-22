import json,sys
from collections import defaultdict
w=defaultdict(list); lone=defaultdict(int); low=defaultdict(int); T=defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        m=json.loads(l); a,b=m['a'],m['b']; k=m['x']  # the subject has seat x
        won=m['won'] if k==0 else (None if m['won'] is None else 1-m['won'])
        p=(a,b) if a<b else (b,a); v=.5 if won is None else won
        w[p].append(v if p==(a,b) else 1-v); lone[p]+=m['cause']=='no_pokemon'; low[p]+=min(m['dealt'],m['taken'])<=60; T[p].append(m['turns'])
for p,v in sorted(w.items()): print(f"{p[0]:10} v {p[1]:10} {100*sum(v)/len(v):4.0f} of {len(v)}, no Pokemon left {lone[p]}, a side dealt <=60: {low[p]}, turns {sum(T[p])/len(v):.1f}")
