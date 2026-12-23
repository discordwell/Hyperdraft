"""tab.py ROWS.. : each pairing over all rows (a draw is half), decks, the worst"""
import sys,json,math
from collections import defaultdict
D=["Couch Empire","Naptime Tyrants","Snack Rush","Shadow Cats","Greg's Diary","Naptime Denial"]
c=defaultdict(list); first=[]; dr=0; n=0
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l); x={0:1.,1:0.,None:.5}[r['w']]; n+=1; dr+=r['w'] is None; first.append(x if r['first']==0 else 1-x)
        a,b=r['a'],r['b']
        if D.index(a)>D.index(b): a,b,x=b,a,1-x
        c[a,b].append(x)
m=lambda v:sum(v)/len(v)
print(n,'matches, draws %.1f in 100, who begins %.1f'%(100*dr/n,100*m(first)))
print(' '*16+' '.join(f'{b[:12]:>12}' for b in D)+'     all'); two={}
for (a,b),v in c.items(): two[a,b]=m(v); two[b,a]=1-m(v)
for a in D: print(f'{a:16}'+' '.join(f"{100*two[a,b]:7.1f}/{len(c.get((a,b)) or c.get((b,a))):<4}" if (a,b) in two else '           -' for b in D)+f"  {100*m([two[a,b] for b in D if (a,b) in two] or [0]):5.1f}")
k=min(len(v) for v in c.values()); off=sorted(((abs(m(v)-.5),p) for p,v in c.items()),reverse=True)
print(f'+-{98/math.sqrt(k):.1f} at most; mean distance from even {100*m([o for o,_ in off]):.1f}; beyond 60 to 40: '+', '.join(f'{a[:7]}-{b[:7]} {100*two[a,b]:.0f}' for o,(a,b) in off if o>.1))
