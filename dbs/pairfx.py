import json,sys; sys.path.insert(0,'.')
import numpy as np
from scipy.optimize import minimize
from src.engine.draft_core import CARDS
from src.ai.draft.drafter import RATINGS,CREATURE
P=['WU','WB','WR','WG','UB','UR','UG','BR','BG','RG']; ix={p:i for i,p in enumerate(P)}
def feat(d):
    c=[CARDS[n] for n in d if n in CARDS]; mv=[x.mv for x in c]
    return [sum(RATINGS.get(n,3) for n in d), sum(m<=2 for m in mv), sum(m==3 for m in mv), sum(m>=5 for m in mv), sum(x.creature for x in c), sum(x.creature and x.mv<=2 for x in c)]
X=[];y=[]; N=['rating','<=2','=3','>=5','creatures','early creatures']
for f in sys.argv[1:]:
    for l in open(f):
        m=json.loads(l)
        if m['won'] not in(0,1): continue
        a,b=(feat(d) for d in m['decks']); r=np.zeros(11+len(a)); r[10]=1
        if m['pairs'][0] in ix: r[ix[m['pairs'][0]]]+=1
        if m['pairs'][1] in ix: r[ix[m['pairs'][1]]]-=1
        r[11:]=np.array(a)-np.array(b); X.append(r); y.append(m['won']==0)
X=np.array(X);y=np.array(y,float)
f=lambda w:(np.logaddexp(0,X@w)-y*(X@w)).sum()+.5*4*(w[:10]@w[:10]); w=minimize(f,np.zeros(X.shape[1])).x
p=1/(1+np.exp(-X@w)); H=(X*(p*(1-p))[:,None]).T@X+np.diag([4]*10+[0]*(X.shape[1]-10)); se=np.sqrt(np.diag(np.linalg.inv(H)))
print(len(y),{n:f'{25*v:+.1f}+-{50*s:.1f}' for n,v,s in zip(P+['first']+N,w,se)})
