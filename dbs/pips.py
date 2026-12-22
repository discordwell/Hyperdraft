import json,sys,math; sys.path.insert(0,'.')
import numpy as np
from functools import lru_cache
from math import comb
from scipy.optimize import minimize
from src.engine.draft_core import CARDS
from src.ai.draft.drafter import RATINGS,PIPS,lands_for
from src.cards.cube.decks import DECKS
@lru_cache(None)
def have(src,need,seen,deck=40): # chance that `seen` cards hold at least `need` of `src` sources
    return sum(comb(src,k)*comb(deck-src,seen-k) for k in range(need,min(src,seen)+1))/comb(deck,seen)
def strain(spells,lands):
    out=0
    for n in spells:
        c=CARDS.get(n)
        if c is None: continue
        need={}
        for pip in PIPS[n]:
            if len(pip)==1: need[pip[0]]=need.get(pip[0],0)+1
        turn=max(c.mv,2); miss=1.0
        for col,k in need.items(): miss*=have(lands.get(col,0),k,7+turn)
        # given enough lands at all
        out+=1-miss/have(17,min(7,c.mv),7+turn) if c.mv else 1-miss
    return out
if __name__=='__main__':
    for p,d in DECKS.items():
        L=lands_for(list(d),p); print(p,L,'strain',round(strain(d,L),2),'rating',round(sum(RATINGS[n] for n in d),1), [ (n,round(strain([n],L),2)) for n in sorted(d,key=lambda n:-strain([n],L))[:5]])
    X=[];y=[]
    for f in sys.argv[1:]:
        for l in open(f):
            m=json.loads(l)
            if m['won'] not in(0,1): continue
            v=[]
            for s in (0,1):
                d=m['decks'][s]
                if any(n not in CARDS for n in d): break
                L=lands_for(d,m['pairs'][s]); v.append((strain(d,L),sum(RATINGS[n] for n in d)))
            if len(v)<2: continue
            X.append([1,v[0][0]-v[1][0],v[0][1]-v[1][1]]); y.append(m['won']==0)
    X=np.array(X,float);y=np.array(y,float)
    f=lambda w:(np.logaddexp(0,X@w)-y*(X@w)).sum(); w=minimize(f,np.zeros(3)).x
    p=1/(1+np.exp(-X@w)); H=(X*(p*(1-p))[:,None]).T@X; se=np.sqrt(np.diag(np.linalg.inv(H)))
    print(len(y),'first,strain,rating',w.round(3),'+-',(2*se).round(3),'sd of strain diff',X[:,1].std().round(2),'rating diff',X[:,2].std().round(2))
