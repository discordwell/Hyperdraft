import sys,json,collections,numpy as np
R=[json.loads(l) for p in sys.argv[1:] for l in open(p) if l.endswith('}\n')]; d=R[0]['d']
sys.path.insert(0,'~/wt/kin-balance')
base=collections.Counter()
import re
cards=sorted({c for r in R for c in r['deck']}); foes=sorted({r['foe'] for r in R})
X=np.array([[r['deck'].get(c,0) for c in cards]+[r['foe']==f for f in foes]+[r['first']] for r in R],float); y=np.array([r['won'] for r in R],float)
lam=np.array([20.]*len(cards)+[1.]*(len(foes)+1)); m=X[:,:len(cards)].mean(0); X[:,:len(cards)]-=m
A=X.T@X+np.diag(lam); b=np.linalg.solve(A,X.T@y); s2=((y-X@b)**2).mean(); se=np.sqrt(np.diag(np.linalg.inv(A))*s2)
print(d,len(R),'won',round(y.mean(),3),{f:round(y[[r['foe']==f for r in R]].mean(),2) for f in foes})
for i in np.argsort(-b[:len(cards)]): print(f"  {cards[i]:14} {100*b[i]:+5.1f} +-{100*se[i]:.1f}  (mean copies {m[i]:.1f})")
