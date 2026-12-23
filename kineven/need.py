"""need.py LEVEL ROWS..: each choice's worth against everybody, and how far it evens the deck's own pairings: the worth against those it loses to less that against those it beats (the axis is the plain Hard table's)."""
import sys, json, numpy as np, collections
sys.path.insert(0,'$LEAD/reports/even'); import kindling as G
D=list(G.DECKS); W=np.full((6,6),1.)
for p in ('p1','p2'):
    for r in map(json.loads,open(f'/tmp/kineven/out/{p}.jsonl')):
        if r.get('w') in (0,1): a,b=D.index(r['a']),D.index(r['b']); W[(a,b) if r['w']==0 else (b,a)]+=1
L=np.log(W/W.T); np.fill_diagonal(L,0); s=L.mean(1); R=L-s[:,None]+s[None]
AX={d:{e:-R[i,j] for j,e in enumerate(D) if j!=i} for i,d in enumerate(D)}
AX={d:{e:v/(max(x.values())-min(x.values())) for e,v in x.items()} for d,x in AX.items()}
if __name__=='__main__':
    level=sys.argv[1]; rows=[r for p in sys.argv[2:] for r in map(json.loads,open(p)) if r.get('w') in (0,1) and r['level'].startswith(level)]
    names={}; I=[];J=[];V=[]
    def put(i,k,v): I.append(i); J.append(names.setdefault(k,len(names))); V.append(v)
    for i,r in enumerate(rows):
        a,b=r['a'],r['b']; s=1 if D.index(a)<D.index(b) else -1; q=(a,b) if s>0 else (b,a); put(i,('pair',r['level'],q),s); put(i,('first',),1 if r['first']==0 else -1)
        for d,e,delta,s in ((a,b,r['da'],1),(b,a,r['db'],-1)):
            for c,n in delta.items(): put(i,('all',d,c),s*n); put(i,('need',d,c),s*n*AX[d][e])
            for k,v in r['num'].items():
                if k in G.NUMBERS and G.NUMBERS[k][0]==G.CRYSTAL[d]: put(i,('all',d,(k,v)),s); put(i,('need',d,(k,v)),s*AX[d][e])
    X=np.zeros((len(rows),len(names)),np.float32); np.add.at(X,(I,J),V); y=np.array([r['w']==0 for r in rows],float); N=list(names)
    sd=np.array([{'pair':1.,'first':.3,'all':.2,'need':.2}[k[0]] for k in N]); Li=1/sd**2; t=np.zeros(len(sd))
    for _ in range(12):
        p=1/(1+np.exp(-X@t)); H=(X*(p*(1-p))[:,None]).T@X+np.diag(Li); d=np.linalg.solve(H,X.T@(y-p)-Li*t); t+=d
        if abs(d).max()<1e-6: break
    C=np.linalg.inv(H).diagonal()**.5; print(len(rows),'rows. A copy more: worth against all; how far it evens the deck (+ good), points'); z=[]
    for d in D:
        print('==',d,{e:round(v,2) for e,v in AX[d].items()})
        for k in sorted((k for k in N if k[0]=='need' and k[1]==d),key=lambda k:-t[names[k]]):
            i,j=names['all',d,k[2]],names[k]; z.append(t[j]/C[j]); print(f"  {str(k[2]):32} all {25*t[i]:+5.1f} +-{49*C[i]:3.1f}   evens {25*t[j]:+5.1f} +-{49*C[j]:3.1f} {'*' if abs(t[j])>1.96*C[j] else ''}")
    print('spread %.2f (1 = luck)'%np.std(z))
