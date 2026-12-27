import json,sys,numpy as np
from collections import Counter
rows=[json.loads(l) for f in ('out/c3q.jsonl','out/c3r.jsonl') for l in open(f)]
for me,foe in (('bulwark','mirth'),('mirth','bulwark'),('bulwark','forge'),('bulwark','ethos')):
    X=[];y=[];names=set()
    D=[]
    for r in rows:
        if {r['a'],r['b']}!={me,foe} or r['w'] is None: continue
        i=0 if r['a']==me else 1; k=Counter(r['keep'][i] or []); D.append((k,float(r['w']==i))); names|=set(k)
    names=sorted(names); A=np.array([[1.]+[d[0][n] for n in names] for d in D]); Y=np.array([d[1] for d in D])
    lam=np.eye(A.shape[1])*8; lam[0,0]=0; G=A.T@A+lam; b=np.linalg.solve(G,A.T@Y); se=np.sqrt(np.diag(np.linalg.inv(G))*.25)
    print(me,'v',foe,len(D),round(Y.mean(),3)); o=np.argsort(-b[1:])
    print('  '+'; '.join(f'{names[j]} {100*b[j+1]:+.0f}+-{100*se[j+1]:.0f} ({int(A[:,j+1].sum())})' for j in o))
