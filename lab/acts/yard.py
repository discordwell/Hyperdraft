import json,sys
from collections import defaultdict
from src.engine import clankers_core as C
cat=C.catalog()
for f in sys.argv[1:]:
    A=defaultdict(lambda:[0,0]); tot=[0,0,0]; W=defaultdict(lambda:[0,0]); first=defaultdict(lambda:[0,0])
    for r in map(json.loads,open(f)):
        if 'err' in r or r['w'] is None: continue
        cnt=[0,0]; off=[0,0]
        for s,t,k,of,ch in r['turns']:
            y=[x[5:] for x in of if x.startswith('yard:')]; 
            if not y: continue
            d=(r['a'],r['b'])[s]; best=max(cat[n].cost for n in y); u=[x[5:] for x in ch if x.startswith('yard')]
            A[d,best][0]+=1; A[d,best][1]+=bool(u); A['all',best][0]+=1; A['all',best][1]+=bool(u); off[s]+=1; cnt[s]+=bool(u)
        for s in (0,1):
            if off[s]: W[min(cnt[s],4)][0]+=r['w']==s; W[min(cnt[s],4)][1]+=1
    print(f); 
    for k in sorted(A,key=str): print('  ',k,f'{100*A[k][1]/A[k][0]:.0f}% of {A[k][0]}')
    print('   won by turns with a weld from the yard',{k:f'{100*a/b:.0f}/{b}' for k,(a,b) in sorted(W.items())})
