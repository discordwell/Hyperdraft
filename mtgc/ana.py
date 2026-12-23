"""ana.py FILE.. : effect of each factor (win share with it less without, for the side that has it), all pairs and by whether the side is one of the three slow decks"""
import json,sys,math,numpy as np
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_g":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x); SLOW={"Izzet","Azor","Jesk"}
R=[]
for f in sys.argv[1:]:
    for l in open(f'/tmp/mtgc/f/{f}.jsonl'):
        r=json.loads(l)
        if 'crash' in r: print('CRASH',r['crash'][-200:]); continue
        if r['win'] is None: continue
        R.append(r)
F=sorted({k for r in R for d in r['knobs'] for k in d}); D=sorted(set(N.values()))
DUEL=all(r['knobs'][0] is not None and set(r['knobs'][0]).isdisjoint(r['knobs'][1]) for r in R)
def paired(pick):
    """every deal played from both sides: y = wins of the bot with set S less 1, against x = +1 where S has the switch, -1 where the other has it. The deal and the decks drop out"""
    P={}
    for r in R: P.setdefault((r['seed'],),{})[r['flip']]=r
    X=[];Y=[]
    for d in P.values():
        if len(d)<2: continue
        def won(r):   # did the bot that is which==0 win
            seat=0 if sh(r['a'])==DK[r['seed']] else 1
            return (r['win']==seat)^bool(r['flip'])
        r=d[0]; seat=0 if sh(r['a'])==DK[r['seed']] else 1; S=set(r['knobs'][seat])
        X.append([1 if k in S else -1 for k in F]); Y.append(won(d[0])+won(d[1])-1)
    X=np.array(X,float);Y=np.array(Y,float); A=X.T@X+3*np.eye(len(F)); w=np.linalg.solve(A,X.T@Y); res=Y-X@w; v=max(res@res/max(1,len(Y)-len(F)),.2); return len(Y),w,np.sqrt(v*np.diag(np.linalg.inv(A)))
DK={}
for r in R: DK[r['seed']]=sh(r['a']) if r['k']%2==0 else sh(r['b'])      # the first deck of the pair
def fit(mode):
    # logistic with ridge: deck strengths, first seat, factors
    X=[];y=[]
    for r in R:
        a,b=sh(r['a']),sh(r['b']); x=[0.0]*(len(D)+1+len(F)*(1 if mode=='all' else 2)); x[D.index(a)]+=1; x[D.index(b)]-=1; x[len(D)]=1
        for s,(d,side) in enumerate(((a,1),(b,-1))):
            for k in r['knobs'][s]:
                j=F.index(k); x[len(D)+1+j+(len(F) if mode!='all' and d not in SLOW else 0)]+=side
        X.append(x); y.append(1.0 if r['win']==0 else 0.0)
    X=np.array(X); y=np.array(y); w=np.zeros(X.shape[1]); L=np.eye(len(w))*0.3; L[len(D)+1:,len(D)+1:]*=1.5
    for _ in range(30):
        p=1/(1+np.exp(-X@w)); H=X.T@(X*(p*(1-p))[:,None])+L; w+=np.linalg.solve(H,X.T@(y-p)-L@w)
    C=np.linalg.inv(H); return w,np.sqrt(np.diag(C))
if any(r['flip'] for r in R):
    n,w,e=paired(None); print(n,'deals from both sides; gain in points of win share when one side has the switch and the other not')
    for j in np.argsort(-w): print(f"  {F[j]:10} {50*w[j]:+5.1f} +-{50*e[j]:.1f}")
print(len(R),'matches; slow decks win %.0f'%(100*np.mean([ (r['win']==0)==(sh(r['a']) in SLOW) for r in R if (sh(r['a']) in SLOW)!=(sh(r['b']) in SLOW)] or [0])))
if F:
    w,e=fit('all'); w2,e2=fit('two'); o=len(D)+1
    print('points of win share: factor, all sides, slow decks, others')
    for j,k in enumerate(F): print(f"  {k:10} {25*w[o+j]:+5.0f} +-{25*e[o+j]:.0f}     {25*w2[o+j]:+5.0f} +-{25*e2[o+j]:.0f}     {25*w2[o+len(F)+j]:+5.0f} +-{25*e2[o+len(F)+j]:.0f}")
