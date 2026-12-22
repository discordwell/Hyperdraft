"""fit.py names,comma prefix...: logistic fit of who wins from the rows; prints weight, error, and hold-out loss"""
import json,sys,math,glob,random
names=sys.argv[1].split(","); rows=[]
for p in sys.argv[2:]:
    for fn in glob.glob(p+".*.jsonl"):
        for l in open(fn):
            y,s,x=json.loads(l); rows.append((y,(fn,s),[1.0]+[float(v) for v in x]))
seeds=sorted({s for _,s,_ in rows}); random.Random(1).shuffle(seeds); held=set(seeds[:len(seeds)//5])
tr=[r for r in rows if r[1] not in held]; te=[r for r in rows if r[1] in held]
d=len(tr[0][2]); w=[0.0]*d
def loss(data,w):
    t=0
    for y,_,x in data:
        z=sum(a*b for a,b in zip(w,x)); t+=math.log1p(math.exp(-z if y else z)) if abs(z)<500 else 0 if (z>0)==bool(y) else abs(z)
    return t/len(data)
def solve(A,b):
    n=len(b); M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda k:abs(M[k][i])); M[i],M[p]=M[p],M[i]
        for k in range(n):
            if k!=i:
                q=M[k][i]/M[i][i]
                if q: M[k]=[u-q*v for u,v in zip(M[k],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
lam=1.0
for it in range(12):
    g=[-lam*v for v in w]; H=[[lam*(i==j) for j in range(d)] for i in range(d)]
    for y,_,x in tr:
        z=sum(a*b for a,b in zip(w,x)); p=1/(1+math.exp(-max(-30,min(30,z)))); q=p*(1-p)
        for i in range(d):
            xi=x[i]
            if xi:
                g[i]+=(y-p)*xi; Hi=H[i]; qx=q*xi
                for j in range(d): Hi[j]+=qx*x[j]
    st=solve(H,g); w=[a+b for a,b in zip(w,st)]
    if max(map(abs,st))<1e-4: break
print(len(seeds),"matches",len(rows),"rows; loss train %.4f held out %.4f (nothing known %.4f)"%(loss(tr,w),loss(te,w),loss(te,[0]*d)))
inv=[solve(H,[float(i==j) for j in range(d)])[i] for i in range(d)]
k=w[1] or 1
for n,v,e in zip(["to move"]+names,w,inv): print("%-10s %7.3f +- %.3f   /first %.2f"%(n,v,2*math.sqrt(max(e,0)),v/k))
json.dump(w,open("/tmp/chair/fit.json","w"))
