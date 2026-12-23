import sys,json,numpy as np
sys.path.insert(0,'$LEAD/reports/even'); import kindling as G
D=list(G.DECKS); rows=[r for p in sys.argv[2:] for r in map(json.loads,open(p)) if r.get('w') in (0,1) and r['level'].startswith(sys.argv[1])]
names={};I=[];J=[];V=[]
def put(i,k,v): I.append(i);J.append(names.setdefault(k,len(names)));V.append(v)
for i,r in enumerate(rows):
    a,b=r['a'],r['b'];s=1 if D.index(a)<D.index(b) else -1;q=(a,b) if s>0 else (b,a);put(i,('pair',r['level'],q),s);put(i,('first',),1 if r['first']==0 else -1)
    for d,e,delta,s in ((a,b,r['da'],1),(b,a,r['db'],-1)):
        for c,n in delta.items(): put(i,('one',d,c,e),s*n)
        for k,v in r['num'].items():
            if k in G.NUMBERS and G.NUMBERS[k][0]==G.CRYSTAL[d]: put(i,('one',d,(k,v),e),s)
N=list(names);X=np.zeros((len(rows),len(N)),np.float32);np.add.at(X,(I,J),V);y=np.array([r['w']==0 for r in rows],float)
sd=np.array([{'pair':1.,'first':.3,'one':1.}[k[0]] for k in N]);L=1/sd**2;t=np.zeros(len(sd))
for _ in range(12):
    p=1/(1+np.exp(-X@t));H=(X*(p*(1-p))[:,None]).T@X+np.diag(L);d=np.linalg.solve(H,X.T@(y-p)-L*t);t+=d
    if abs(d).max()<1e-6: break
C=np.linalg.inv(H).diagonal()**.5
z=[];out=[]
for d,c in sorted({k[1:3] for k in N if k[0]=='one'},key=str):
    ix=[names['one',d,c,e] for e in D if e!=d and ('one',d,c,e) in names]
    if len(ix)<5: continue
    w=1/C[ix]**2; m=(w*t[ix]).sum()/w.sum(); 
    for i in ix: v=(C[i]**2-1/w.sum())**.5; q=(t[i]-m)/v; z.append(q); out.append((q,25*(t[i]-m),N[i][1:]))
print(len(rows),'rows; spread of what is special to one opponent over its error: %.3f of %d (1 = luck)'%(np.std(z)*(5/4)**0,len(z)))
for q,v,n in sorted(out,key=lambda x:-abs(x[0]))[:14]: print('%.1f errors, %+.1f points'%(q,v),n)
