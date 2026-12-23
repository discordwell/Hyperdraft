"""cv.py WHO FILES : which reading of a position foretells the winner of matches it has not seen (log loss, ten folds by deal)"""
import sys,io,contextlib
A=sys.argv; sys.argv=['x',A[1],*A[2:]]
src=open('/tmp/mtgc/texel.py').read().replace("base.append(v)","base.append(v); DEAL.append(r['seed']); MU.append((sh(r['a']),sh(r['b']))[1-s])").replace("rows=[]","DEAL=[];MU=[];rows=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src)
y=np.array(Y); g=np.array(G); g=g/g.mean(); fold=np.array([hash(('f',d))%10 for d in DEAL]); opp=sorted(set(MU)); 
def cvll(cols,ridge,prior=None):
    X=np.array([[x[c] for c in cols] for x in rows],float); sd=X.std(0)+1e-9; sd[np.array([c=='one' for c in cols])]=1; X=X/sd; out=np.zeros(len(y))
    for f in range(10):
        tr=fold!=f; w=np.zeros(len(cols))
        for _ in range(25):
            q=1/(1+np.exp(-np.clip(X[tr]@w,-30,30))); H=X[tr].T@(X[tr]*(g[tr]*q*(1-q))[:,None])+ridge*np.eye(len(cols)); w+=np.linalg.solve(H,X[tr].T@(g[tr]*(y[tr]-q))-ridge*w)
        out[~tr]=X[~tr]@w
    q=1/(1+np.exp(-np.clip(out,-30,30))); return -np.average(y*np.log(q+1e-9)+(1-y)*np.log(1-q+1e-9),weights=g)
print(len(rows),'positions',len(set(DEAL)),'deals')
for name,cols in dict(v=['one','v'],v_turn=['one','v','turn'],parts=['one','turn','fight','mine','theirs','held','rest'],plus=['one','turn','v','held','foehand','lands','foelands'],life=['one','turn','v','life','foelife'],hands=['one','turn','v','kill','ctr','sweep','draw','big','hland','foehand'],full=['one','turn','v','life','foelife','lands','foelands','hland','kill','ctr','sweep','draw','big','foehand','power','foepower']).items():
    print(f"  {name:8}",' '.join('%.4f'%cvll(cols,r) for r in (10,30,100,300)))
for cols in (['one','turn','v','held','foehand','lands','foelands'],['one','turn','v','held','foehand','lands','foelands','life','foelife','foepower','power']):
    X=np.array([[x[c] for c in cols] for x in rows],float); w=np.zeros(len(cols))
    for _ in range(30):
        q=1/(1+np.exp(-np.clip(X@w,-30,30))); H=X.T@(X*(g*q*(1-q))[:,None])+1e-3*np.eye(len(cols)); w+=np.linalg.solve(H,X.T@(g*(y-q)))
    k=1/w[2]; print('  in points of worth: '+'  '.join(f'{c} {a*k:+.2f}' for c,a in zip(cols,w)),' swing %.0f'%k)
