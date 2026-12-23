import json,math,sys,collections; sys.path.insert(0,'/tmp/mtgc')
from res import load,sh
S=('Jesk','Azor','Izzet'); w=n=0; P=[]; c=collections.Counter()
for f,k in (('e1','AHEAD'),('e2','answers')):
    pair=collections.defaultdict(list)
    for r in load(f):
        if r['win'] is None: continue
        i=0 if k in r['A'] else 1; x=r['win']==i; w+=x; n+=1; pair[r['seed']].append(x); d=sh((r['a'],r['b'])[i]) in S; c[d,1]+=1; c[d,0]+=x
    P+=[sum(v)-1 for v in pair.values() if len(v)==2]
m=sum(P)/len(P)/2; sd=math.sqrt(sum((p/2-m)**2 for p in P)/(len(P)-1)); a,b=P.count(1),P.count(-1)
p=min(1,2*sum(math.comb(a+b,j) for j in range(max(a,b),a+b+1))/2**(a+b))
print(f'pooled {w}/{n} = {100*w/n:.1f}%; {len(P)} deals from both sides {50+100*m:.1f} +-{196*sd/math.sqrt(len(P)):.1f}; both seats: new {a}, old {b} (by luck alone {p:.3f}); new on the slow three {c[True,0]}/{c[True,1]}, new on the field {c[False,0]}/{c[False,1]}')
