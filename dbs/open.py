import json,sys; sys.path.insert(0,'.')
import numpy as np
from scipy.optimize import minimize
from src.engine.draft_core import CARDS,card_named
import src.cards.cube
R=json.load(open('src/ai/draft/ratings.json')); B=('Plains','Island','Swamp','Mountain','Forest')
X=[];y=[]
for f in sys.argv[1:]:
    for l in open(f):
        m=json.loads(l)
        if m['won'] not in(0,1): continue
        row=[1.0]
        def feats(s):
            o=m['order'][s]; h=len(o)-20; hand=o[:h]; next_=o[h:h+m['turns']//2]; deck=m['decks'][s]
            avg=np.mean([R.get(n,3) for n in deck]); nl=[n for n in hand if n not in B]
            mv=lambda n: CARDS[n].mv if n in CARDS else 4
            big=lambda ns,lo,hi:sum(R.get(n,3)-avg for n in ns if n not in B and lo<=mv(n)<=hi)
            L=h-len(nl)
            return [big(hand,0,2),big(hand,3,4),big(hand,5,9),big(next_,0,9),sum(R.get(n,3) for n in deck)-73,L==2,L==4,L>=5,L<=1,h-7]
        a,b=feats(0),feats(1); X.append([1.0]+[float(p)-float(q) for p,q in zip(a,b)]); y.append(m['won']==0)
X=np.array(X);y=np.array(y,float)
f=lambda w:(np.logaddexp(0,X@w)-y*(X@w)).sum()+.05*(w@w); w=minimize(f,np.zeros(X.shape[1])).x
p=1/(1+np.exp(-X@w)); H=(X*(p*(1-p))[:,None]).T@X; se=np.sqrt(np.diag(np.linalg.inv(H)))
for n,v,s in zip(['first','hand cheap','hand 3-4','hand 5+','drawn later','deck rating sum','2 lands','4 lands','5+','<=1','size'],w,se): print(f'{n:16} logit {v:+.3f} +- {2*s:.3f}  = {25*v:+.1f} points')
print(len(y))
