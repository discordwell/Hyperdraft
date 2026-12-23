"""tilt.py LEVEL ROWS..: each choice's worth against everybody, and how much more it is worth against the quick decks (storm, tent) than against the slow ones (orchard, fen)."""
import sys, json, numpy as np
sys.path.insert(0,'$LEAD/reports/even')
import kindling as G
from collections import defaultdict
Z={'storm':.5,'tent':.5,'dawn':0.,'thieves':0.,'orchard':-.5,'fen':-.5}
D=list(G.DECKS); level=sys.argv[1]; rows=[r for p in sys.argv[2:] for r in map(json.loads,open(p)) if r.get('w') in (0,1) and r['level'].startswith(level)]
sa,st=float(5)/25,float(4)/25
def feat(r):
    x=defaultdict(float); a,b=r['a'],r['b']; s=1 if D.index(a)<D.index(b) else -1; x['pair',(a,b) if s>0 else (b,a)]=s; x['first',]=1 if r['first']==0 else -1; x['lv',r['level'],(a,b) if s>0 else (b,a)]=s
    for d,e,delta,s in ((a,b,r['da'],1),(b,a,r['db'],-1)):
        for c,n in delta.items(): x['all',d,c]+=s*n; x['tilt',d,c]+=s*n*Z[e]
        for k,v in r['num'].items():
            if k in G.NUMBERS and G.NUMBERS[k][0]==G.CRYSTAL[d]: x['all',d,(k,v)]+=s; x['tilt',d,(k,v)]+=s*Z[e]
    return x
F=[feat(r) for r in rows]; names=sorted({k for x in F for k in x},key=str); at={k:i for i,k in enumerate(names)}
X=np.zeros((len(F),len(names))); 
for i,x in enumerate(F):
    for k,v in x.items(): X[i,at[k]]=v
y=np.array([r['w']==0 for r in rows],float); sd=np.array([{'pair':.7,'first':.3,'lv':.35,'all':sa,'tilt':st}[k[0]] for k in names]); L=1/sd**2; t=np.zeros(len(sd))
for _ in range(12):
    p=1/(1+np.exp(-X@t)); H=(X*(p*(1-p))[:,None]).T@X+np.diag(L); d=np.linalg.solve(H,X.T@(y-p)-L*t); t+=d
    if abs(d).max()<1e-6: break
C=np.linalg.inv(H); print(len(rows),'rows; tilt = worth against the quick decks less that against the slow ones, shrunk')
z=[]
for d in D:
    print('==',d); w=[(t[at['tilt',d,k[2]]]*25,k[2]) for k in names if k[0]=='all' and k[1]==d]
    for v,c in sorted(w,key=lambda q:-q[0]):
        i,j=at['all',d,c],at['tilt',d,c]; e=C[j,j]**.5*25; raw=v/(1-C[j,j]/sd[j]**2); z.append(raw/(e/(1-C[j,j]/sd[j]**2)**.5))
        print(f"  {str(c):34} all {25*t[i]:+5.1f} +-{49*C[i,i]**.5:3.1f}   tilt {v:+5.1f} +-{1.96*e:3.1f}")
print('spread of tilt / its error (1.0 = nothing but luck): %.2f'%np.std(z))
