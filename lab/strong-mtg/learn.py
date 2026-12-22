"""learn.py OUT FILE...: a logistic judge over facts, SGD with L2; log loss on matches held out."""
import json,sys,math,random
out=sys.argv[1]; M=[]
for f in sys.argv[2:]:
    for l in open(f):
        if l.startswith("{"):
            r=json.loads(l); M.append([(x[2],1.0 if x[1]==r["won"] else 0.0,x[0]) for x in r["rows"]])
random.seed(5); random.shuffle(M); cut=len(M)//6; T=[x for m in M[:cut] for x in m]; D=[x for m in M[cut:] for x in m]
from collections import Counter
seen=Counter(k for f,_,_ in D for k in f); ok={k for k,n in seen.items() if n>=40}
def sig(z): return 1/(1+math.exp(-max(-30,min(30,z))))
w={k:0.0 for k in ok}; w["worth"]=1.0; w["kill"]=3.0; G={k:1e-3 for k in ok}
def pred(f): return sig(sum(w.get(k,0.0)*x for k,x in f.items()))
def ll(S,p=pred): 
    L=0
    for f,y,_ in S: q=min(.99,max(.01,p(f))); L-=math.log(q if y else 1-q)
    return L/len(S)
base=lambda f: .99 if f.get("kill",0)>0 else .01 if f.get("kill",0)<0 else sig(f.get("worth",0))
print(len(M),"matches",len(D),"rows; hand judge",round(ll(T,base),4),"acc",round(sum((base(f)>.5)==(y>.5) for f,y,_ in T)/len(T),3))
L2=float(__import__("os").environ.get("L2","2e-5"))
for ep in range(8):
    random.shuffle(D); lr=.15/(1+ep*.6)
    for f,y,_ in D:
        e=pred(f)-y
        for k,x in f.items():
            if k in w:
                g=e*x+L2*w[k]*50*(k.startswith(("on:","in:"))); G[k]+=g*g; w[k]-=lr*g/math.sqrt(G[k])
    print(ep,round(ll(T),4),"train",round(ll(D[:8000]),4),"acc",round(sum((pred(f)>.5)==(y>.5) for f,y,_ in T)/len(T),3),flush=True)
for name,sel in (("early",lambda t:t<=8),("mid",lambda t:8<t<=16),("late",lambda t:t>16)):
    S=[x for x in T if sel(x[2])]; print(name,len(S),"hand",round(ll(S,base),4),"learned",round(ll(S),4))
json.dump({k:round(v,4) for k,v in w.items()},open(out,"w"),indent=0,sort_keys=True)
top=sorted(w.items(),key=lambda kv:-abs(kv[1])); print({k:round(v,2) for k,v in top[:40]}); print({k:round(v,2) for k,v in w.items() if ":" not in k})
