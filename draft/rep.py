import sys,json,collections,math
sys.path.insert(0,'~/wt/draft')
L=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
pn=collections.Counter(); pw=collections.Counter(); vs=collections.defaultdict(lambda:[0,0]); first=0; ch=[0,0]; mainn=collections.Counter(); castn=collections.Counter(); drew=collections.Counter(); dw=collections.Counter(); lv=collections.Counter(); lw=collections.Counter()
for m in L:
    for s in (0,1):
        p=m['pairs'][s]; pn[p]+=1; pw[p]+=m['won']==s; lv[m['levels'][s]]+=1; lw[m['levels'][s]]+=m['won']==s
        for n in set(m['decks'][s]): mainn[n]+=1
        for n in set(c[0] for c in m['cast'][s]): castn[n]+=1
        for n in set(m['drew'][s]): drew[n]+=1; dw[n]+=m['won']==s
    a,b=m['pairs']; 
    if a!=b:
        k=tuple(sorted((a,b))); vs[k][0]+=1; vs[k][1]+=m['won']==(0 if a==k[0] else 1)
    first+=m['won']==0
n=len(L); print(n,'matches; begins wins',round(100*first/n),'turns',round(sum(m['turns'] for m in L)/n,1),'causes',collections.Counter(m['cause'] for m in L).most_common(5),'cpu/match',round(sum(sum(m['spent']) for m in L)/n,2),'worst',max(m['worst'] for m in L), 'levels',{k:round(100*lw[k]/lv[k]) for k in lv})
print(' '.join(f"{p}:{pn[p]}/{100*pw[p]/pn[p]:.0f}±{50/math.sqrt(pn[p]):.0f}" for p in sorted(pn,key=lambda p:-pw[p]/pn[p])))
from src.cards.cube import CUBE
print('never main',[c for c in CUBE if not mainn[c]]); print('main, never cast',[c for c in mainn if not castn[c] and drew[c]>2])
r=sorted((dw[c]/drew[c],drew[c],c) for c in drew if drew[c]>=15 and c in CUBE)
print('worst when drawn',' '.join(f"{c}:{100*w:.0f}/{k}" for w,k,c in r[:22])); print('best',' '.join(f"{c}:{100*w:.0f}/{k}" for w,k,c in r[-22:]))
