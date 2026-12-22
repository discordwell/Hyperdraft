"""How each card does when dealt (natural draws), corrected for the deck's colours and the other cards: cards.py LINES"""
import sys,json; sys.path.insert(0,'.')
import numpy as np, scipy.sparse as sp, collections
from scipy.optimize import minimize
from src.cards.cube import CUBE,colour_of
from src.engine.draft_core import CARDS
ix={n:i for i,n in enumerate(CUBE)}; n0=len(ix); R=[];C=[];X=[];y=[];r=0; seen=collections.Counter();cast=collections.Counter();P=collections.defaultdict(lambda:[0,0]);W=collections.Counter()
for p in sys.argv[1:]:
    for l in open(p):
        m=json.loads(l)
        if m['won'] not in(0,1): continue
        for s,g in((0,1.),(1,-1.)):
            P[m['pairs'][s]][1]+=1;P[m['pairs'][s]][0]+=m['won']==s
            c=set(x[0] for x in m['cast'][s])
            for n in m['dealt'][s]:
                if n in ix: R.append(r);C.append(ix[n]);X.append(g);seen[n]+=1;cast[n]+=n in c;W[n]+=m['won']==s
            R.append(r);C.append(n0+1);X.append(g*sum(1 for n in m['dealt'][s] if n in('Plains','Island','Swamp','Mountain','Forest'))/3)
        R.append(r);C.append(n0);X.append(1.0);y.append(m['won']==0);r+=1
A=sp.csr_matrix((X,(R,C)),shape=(r,n0+2));y=np.array(y,float);sd=np.array([.25]*n0+[1,1.])
mu=np.zeros(n0+2)
def f(x): z=A@x;p=1/(1+np.exp(-z));d=(x-mu)/sd;return (np.logaddexp(0,z)-y*z).sum()+.5*(d*d).sum(),A.T@(p-y)+d/sd
x=minimize(f,mu,jac=True,method='L-BFGS-B').x; z=A@x; q=1/(1+np.exp(-z)); H=(A.multiply((q*(1-q))[:,None])).T@A; se=np.sqrt(1/(np.asarray(H.diagonal())+1/sd**2))
g=x[:n0]; g=g-g.mean(); print(r,'matches; points of winning for a card dealt (+-)'); 
for k in sorted(P,key=lambda k:-P[k][0]/P[k][1]): print(k,round(100*P[k][0]/P[k][1]),P[k][1],end='; ')
print()
by=collections.defaultdict(list)
for n in CUBE: by[colour_of(n)].append((round(25*g[ix[n]],1),n,round(100*cast[n]/max(1,seen[n])),seen[n]))
for c in by:
    L=sorted(by[c],reverse=True); print('##',c or '-','mean',round(np.mean([a[0] for a in L]),2)); print('  '+'; '.join(f"{n} {a:+} ({k}%,{s})" for a,n,k,s in L))
json.dump({n:float(g[ix[n]]) for n in CUBE},open('/tmp/dbs/cards.json','w'))
print('se typical',round(25*np.median(se),1))
