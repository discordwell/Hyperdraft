"""pairs.py FILE... : each pairing: who wins, how long, what the loser's Capital went to; how early a lead decides"""
import json,sys
from collections import defaultdict
D=["Bull Run","Bear Raid","Old Money","Vulture Fund","Quick Money","The Deep End"]
rows=[]
for a in sys.argv[1:]:
    f,_,x=a.partition(':'); no=[d for d in D if x and d.split()[-1] in x.split(',')]
    for l in open(f):
        r=json.loads(l)
        if not({r['da'],r['db']}&set(no)): rows.append(r)
print(len(rows),'matches, first seat',round(sum(r['w']==r['first'] for r in rows)/len(rows),3))
for a in D:
    n=w=0; print('==',a)
    for b in D:
        if a==b: continue
        rs=[r for r in rows if {r['da'],r['db']}=={a,b}]
        if not rs: continue
        wn=sum((r['da'],r['db'])[r['w']]==a for r in rs); n+=len(rs); w+=wn
        L=[defaultdict(float),defaultdict(float)]; k=0; e=[]
        for r in rs:
            i=0 if r['da']==a else 1
            if 'loss' in r:
                k+=1
                for s in (0,1):
                    for c,v in r['loss'][i if s==0 else 1-i].items(): L[s][c]+=v
        t=sorted(r['turn'] for r in rs)
        sh=lambda q:' '.join(f"{c} {v/max(k,1):.0f}" for c,v in sorted(q.items(),key=lambda x:-x[1])[:5])
        fst=[sum((r['da'],r['db'])[r['w']]==a for r in rs if (r['da'],r['db'])[r['first']]==(a if s else b))/max(1,sum((r['da'],r['db'])[r['first']]==(a if s else b) for r in rs)) for s in (1,0)]
        print(f"  v {b:13}{wn/len(rs):.2f}/{len(rs):<4} first {fst[0]:.2f} second {fst[1]:.2f} turns each {t[len(rs)//2]/2:.0f} | it loses {sh(L[0])} | they lose {sh(L[1])}")
    print(f"  all {w/max(n,1):.2f} of {n}")
R=[r for r in rows if 'tl' in r]
for k in (5,7,9,11,13,15):
    o=[0,0,0,0]
    for r in R:
        for x in r['tl']:
            if x[0]==k:
                for j,(p,q) in enumerate(((x[2],x[6]),(x[3],x[7]))):
                    if p!=q: o[2*j]+=1; o[2*j+1]+=(0 if p>q else 1)==r['w']
    print('half-turn',k,'ahead in Capital wins',round(o[1]/max(1,o[0]),2),o[0],'; ahead in Attack on the floor wins',round(o[3]/max(1,o[2]),2),o[2])
