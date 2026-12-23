"""cardfit.py WHO FILE.. : what each card in hand / on the table is worth beyond (or below) what our worth says, from who won. logit = k * (worth + sum of count * delta), deltas held to 0 by a ridge"""
import sys; A=sys.argv; sys.argv=['x',A[1],*A[2:]]
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/mtgc/texel.py').read())
rows2=[];H=Counter()
i=0
for f in A[2:]:
    for l in open(f'/tmp/mtgc/f/{f}.jsonl'):
        r=json.loads(l)
        if 'crash' in r or r['win'] is None or 'pos' not in r: continue
        for s in (0,1):
            d=sh((r['a'],r['b'])[s])
            if WHO=='slow' and (d not in SLOW) or WHO=='fast' and d in SLOW or WHO in N.values() and d!=WHO: continue
            for p in r['pos']:
                if p['t']<2 or abs(p['v'][s][0])>500: continue
                c=Counter('h '+n for n in p['hand'][s] if n not in LANDS); c+=Counter('+ '+x[0] for x in p['bf'][s] if x[0] not in LANDS); c+=Counter('- '+x[0] for x in p['bf'][1-s] if x[0] not in LANDS)
                nl=sum(x[0] in LANDS for x in p['bf'][s]); c['lands %d'%min(nl,8)]+=1; c['their lands %d'%min(8,sum(x[0] in LANDS for x in p['bf'][1-s]))]+=1; c['hand lands']=sum(n in LANDS for n in p['hand'][s]); c['their hand']=len(p['hand'][1-s]); c['my turn']=p['act']==s
                rows2.append(c)
seen=Counter(k for c in rows2 for k in c); cols=[k for k,n in seen.items() if n>=max(12,len(rows2)*.01)]
X=np.array([[c.get(k,0) for k in cols] for c in rows2],float); y=np.array(Y); g=np.array(G)*np.mean(1/np.array(G)); b=np.array(base)
k=1/14.; lam=float(__import__("os").environ.get("LAM","0.05"))
# iterate: fit k and deltas
w=np.zeros(len(cols)); 
for it in range(60):
    z=np.clip(k*(b+X@w),-30,30); q=1/(1+np.exp(-z)); gr=k*(X.T@(g*(y-q)))-lam*w; Hh=k*k*(X.T@(X*(g*q*(1-q))[:,None]))+lam*np.eye(len(cols)); w+=np.linalg.solve(Hh,gr)
    t=b+X@w; q=1/(1+np.exp(-np.clip(k*t,-30,30))); pass
se=np.sqrt(np.diag(np.linalg.inv(Hh)))*2.2
print(len(rows2),'positions, swing %.0f'%(1/k))
for c,a,e,n in sorted(zip(cols,w,se,(seen[c] for c in cols)),key=lambda t:-abs(t[1]/t[2]))[:int(__import__('os').environ.get('TOP','40'))]: print(f"  {c:34} {a:+6.1f} +-{e:.1f}  seen {n}")
