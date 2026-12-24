import json,collections as C
R=[json.loads(l) for l in open('/tmp/ygohint/out.jsonl')]
T=sorted(r[2] for r in R); print(len(R),"turns q",[T[int(len(T)*q)] for q in (.1,.25,.5,.75,.9)])
def show(n,f):
    o=[x for r in R for x in r[4] if f(x)]
    if o: print(n,len(o),"att %.2f sum %.2f nei %.2f"%tuple(sum(x[i] for x in o)/len(o) for i in (2,3,4)), C.Counter(x[5] for x in o).most_common(6))
show("only summon",lambda x:x[0]<0); show("only summon >=1500",lambda x:x[0]<0 and x[1]>=1500)
show("attack passed",lambda x:x[0]>=0); show("attack>=1800",lambda x:x[0]>=1800); show("attack>=1800, no summon",lambda x:x[0]>=1800 and x[1]<0); show("attack>=1800 and summon",lambda x:x[0]>=1800 and x[1]>=0); show("attack<1500",lambda x:0<=x[0]<1500)
for dk in sorted({x[6] for r in R for x in r[4]}):
    show(dk+" only sum",lambda x:x[0]<0 and x[6]==dk); show(dk+" att>=1800",lambda x:x[0]>=1800 and x[6]==dk)
P=C.defaultdict(lambda:[[0,0],[0,0]])
med=T[len(T)//2]
for x,y,t,w,_ in R:
    if w is None: continue
    P[x,y][t>med][w]+=1
for k,v in P.items(): print(k,"short",v[0],"long",v[1])
