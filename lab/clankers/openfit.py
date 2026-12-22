"""python openfit.py files...  what keeping each card is worth against drawing another (points of 100), per deck"""
import sys,json,numpy as np,collections
G=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; D=sorted({d for g in G for d in g['decks']})
COST=json.load(open('costs.json'))
KEEP={}
for d in D:
    rows=[];y=[]; cards=sorted({c for g in G for i in (0,1) if g['decks'][i]==d for c in g['rec'][i][0]+g['rec'][i][1]}); ix={c:k for k,c in enumerate(cards)}; n=len(cards); F=D+['seat','nochassis','dup']
    for g in G:
        for i in (0,1):
            if g['decks'][i]!=d: continue
            keep,back=g['rec'][i]; v=np.zeros(2*n+len(F))
            for c in keep: v[ix[c]]+=1
            for c in keep+back: v[n+ix[c]]+=1       # what was dealt, kept or not: tells nothing by itself but sharpens
            v[2*n+D.index(g['decks'][1-i])]=1; v[2*n+len(D)]=i; v[2*n+len(D)+1]=not any(COST[c][1]=='chassis' and COST[c][0]<=3 for c in keep); v[2*n+len(D)+2]=len(keep)-len(set(keep))
            rows.append(v); y.append(g['win'] if i==0 else 1-g['win'])
    X=np.array(rows); y=np.array(y); lam=np.ones(X.shape[1])*4; A=X.T@X+np.diag(lam); w=np.linalg.solve(A,X.T@(y-.5)); res=y-.5-X@w; se=np.sqrt(np.diag(np.linalg.inv(A))*res.var())
    print(f'== {d} {len(y)} seats, wins {y.mean():.2f}; seat2 {100*w[2*n+len(D)]:+.1f}, no early chassis kept {100*w[2*n+len(D)+1]:+.1f}+-{200*se[2*n+len(D)+1]:.1f}, a second copy {100*w[2*n+len(D)+2]:+.1f}')
    KEEP.update({'keep.'+c:round(100*float(w[ix[c]]),1) for c in cards})
    print('  '+'; '.join(f'{c}({COST[c][0]}) {100*w[ix[c]]:+.1f}' for c in sorted(cards,key=lambda c:-w[ix[c]]))+f'   (se about {100*np.median(se[:n]):.1f})')

json.dump(KEEP,open('keep.json','w'),indent=0,sort_keys=True)
