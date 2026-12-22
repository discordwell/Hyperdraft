import json,sys,numpy as np
s=json.load(open("scale.json")); N=sorted(s); y=[];A=[];B=[];fa=[];fb=[]
for f in sys.argv[1:]:
    for l in open(f):
        try: w,d,a,b=json.loads(l)
        except ValueError: continue
        y.append(w-.5);A.append(a);B.append(b);fa.append(d[0]);fb.append(d[1])
y=np.array(y);A=np.array(A);B=np.array(B);fa=np.array(fa);fb=np.array(fb)
D=A-B; z=(D*y[:,None]).sum(0)/(.5*np.sqrt((D**2).sum(0))); o=np.argsort(-abs(z)); print(len(y),"all:","; ".join(f"{N[i]} {z[i]:+.1f}" for i in o[:16]), "chi2/n", round(float((z**2).mean()),2))
for f in ("wolfpack","deep","silent","carrier"):
    X=np.concatenate([A[fa==f],-B[fb==f]]); Y=np.concatenate([y[fa==f],y[fb==f]]); z=(X*Y[:,None]).sum(0)/(.5*np.sqrt((X**2).sum(0))); o=np.argsort(-abs(z)); print(f,len(Y),"; ".join(f"{N[i]} {z[i]:+.1f}" for i in o[:9]),"| flag:", "; ".join(f"{N[i]} {z[i]:+.1f}" for i in range(len(N)) if N[i].startswith("flag.")))
