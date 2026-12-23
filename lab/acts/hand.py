import json,sys
from collections import defaultdict
from src.engine import clankers_core as C
cat=C.catalog()
for f in sys.argv[1:]:
    A=defaultdict(lambda:[0,0]); Y=defaultdict(lambda:[0,0]); both=defaultdict(lambda:[0,0,0]); left=defaultdict(int)
    for r in map(json.loads,open(f)):
        if 'err' in r or r['w'] is None: continue
        for s,t,k,of,ch in r['turns']:
            for x in of:
                q,_,n=x.partition(':')
                if q in('weld','yard') and n in cat:
                    z=(A if q=='weld' else Y)[cat[n].cost]; z[0]+=1; z[1]+=x in ch
            yo=[cat[x[5:]].cost for x in of if x.startswith('yard:') and x[5:] in cat and cat[x[5:]].cost>=3]
            wo=[x for x in of if x.startswith('weld:')]
            if yo and wo:
                a=any(x.startswith('yard:') and cat[x[5:]].cost>=3 for x in ch); b=any(x.startswith('weld:') for x in ch); both[0][0]+=1; both[0][1]+=a; both[0][2]+=b
    p=lambda D:{c:f'{100*b/a:.0f}% of {a}' for c,(a,b) in sorted(D.items())}
    print(f,'\n  each part welded from the hand by cost',p(A),'\n  each part from the yard by cost',p(Y),'\n  turns with a dear part in the yard and a part in the hand',both[0])
