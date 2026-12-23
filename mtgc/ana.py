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
print(len(R),'matches; slow decks win %.0f'%(100*np.mean([ (r['win']==0)==(sh(r['a']) in SLOW) for r in R if (sh(r['a']) in SLOW)!=(sh(r['b']) in SLOW)] or [0])))
if F:
    w,e=fit('all'); w2,e2=fit('two'); o=len(D)+1
    print('points of win share: factor, all sides, slow decks, others')
    for j,k in enumerate(F): print(f"  {k:10} {25*w[o+j]:+5.0f} +-{25*e[o+j]:.0f}     {25*w2[o+j]:+5.0f} +-{25*e2[o+j]:.0f}     {25*w2[o+len(F)+j]:+5.0f} +-{25*e2[o+len(F)+j]:.0f}")
