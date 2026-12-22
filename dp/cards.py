import json,sys
from collections import defaultdict
m=json.load(open(sys.argv[1]))['matches']; deck,foe=sys.argv[2:4]
P=defaultdict(lambda:[0,0]);w=n=0;T=[]
for g in m:
    if set(g['pairing'])!={deck,foe} or g['winner'] is None: continue
    # pairing[i] sits on which seat: winner indexes the pairing
    i=g['pairing'].index(deck); won=g['winner']==i; n+=1; w+=won; T.append(g['turns'])
    c=g['casts'][i]
    for k in c: P[k][0]+=won; P[k][1]+=1
print(deck,'v',foe,w,'/',n,'median turns',sorted(T)[len(T)//2])
for k,(a,b) in sorted(P.items(),key=lambda x:-x[1][0]/x[1][1]): print(f"{k:24} {100*a/b:4.0f}% of {b}")
