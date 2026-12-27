
import sys,math
from collections import defaultdict
D='Couch Naptime Snack Shadow Greg Denial'.split()
for f in sys.argv[1:]:
    R=[list(map(int,l.split())) for l in open(f)]; n=len(R); w=lambda d:1 if d>0 else .5 if d==0 else 0
    print(f"== {f}: {n} matches; first seat {100*sum(w(r[3]) for r in R)/n:.1f} +-{100/math.sqrt(n):.1f}; forced a match {sum(r[5] for r in R)/n:.2f} of {sum(r[6] for r in R)/n:.1f}; lead wins {sum(r[7] for r in R)/sum(r[6] for r in R)*2:.2f}; sick {sum(r[8] for r in R)/n:.2f}; left over {sum(r[9] for r in R)/n:.2f}; margin {sum(abs(r[3]) for r in R)/n:.1f}; ahead at half wins {100*sum((r[4]>0)==(r[3]>0) for r in R if r[3] and r[4])/max(1,sum(1 for r in R if r[3] and r[4])):.0f}; draws {100*sum(r[3]==0 for r in R)/n:.1f}")
    print('   forced by round', ' '.join(f"{sum(r[9+k] for r in R)/n:.2f}" for k in range(1,11)))
    if len({r[2] for r in R})>1:
        print(f"   hard wins {100*sum(w(r[3]) if r[2]==0 else 1-w(r[3]) for r in R)/n:.1f} +-{100/math.sqrt(n):.1f}"); continue
    c=defaultdict(lambda:[0,0])
    for r in R:
        if r[0]==r[1]: continue
        a,b,x=(r[0],r[1],w(r[3])) if r[0]<r[1] else (r[1],r[0],1-w(r[3])); c[a,b][0]+=x; c[a,b][1]+=1
    print('   '+' '.join(f"{D[a]}-{D[b]} {100*x/m:.0f}" for (a,b),(x,m) in sorted(c.items())), f"(each {min(m for _,m in c.values())}, +-{100/math.sqrt(min(m for _,m in c.values())):.0f})")
    t=defaultdict(list)
    for (a,b),(x,m) in c.items(): t[a].append(x/m); t[b].append(1-x/m)
    print('   decks',' '.join(f"{D[k]} {100*sum(v)/len(v):.0f}" for k,v in sorted(t.items())))
