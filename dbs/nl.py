"""Is there more to see than a sum? boosting on summary numbers + the linear score."""
import sys,json,math; sys.path.insert(0,'.')
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier as H
from sklearn.linear_model import LogisticRegression as L
from sklearn.neural_network import MLPClassifier as M
from sklearn.preprocessing import StandardScaler
from src.engine.draft_core import CARDS
import src.cards.cube
W=json.load(open(sys.argv[1])); X=[];y=[];g=[];k=0
def side(s,known):
    life,lands,table,hand=s; cr=[z for z in table if len(z)>1]; P=[max(0,c[1]) for c in cr]; T=[c[2] for c in cr]
    fly=[p for c,p in zip(cr,P) if 'flying' in c[3] or 'unblockable' in c[3] or 'shadow' in c[3]]
    tab=sum(W['table'].get(z[0],0) for z in table); wd=sum(W['words'][q][0]+W['words'][q][1]*max(0,c[1]) for c in cr for q in c[3])
    f=[life,lands,len(cr),sum(P),sum(T),max(P,default=0),max(T,default=0),sum(fly),len(fly),tab,wd,sum(1 for c in cr if 'flying' in c[3] or 'reach' in c[3]),len(hand)]
    if known:
        sp=[n for n in hand if n in CARDS and not CARDS[n].land]; f+=[len(sp),sum(W['hand'].get(n,0) for n in sp),sum(max(0,CARDS[n].mv-lands-1) for n in sp),sum(1 for n in sp if CARDS[n].mv<=lands+1)]
    return f
for path in sys.argv[2:]:
    for l in open(path):
        m=json.loads(l); k+=1
        if m['won'] not in(0,1): continue
        for a,s in m['at'][::3]:
            for me in(0,1):
                f=side(s[me],True)+side(s[1-me],False)+[1 if a==me else -1]
                lin=(f[3]-f[17+3]) + W['tough']*(f[4]-f[21]) + f[9]-f[26]+f[10]-f[27]
                X.append(f+[lin]); y.append(int(m['won']==me)); g.append(k)
X=np.array(X,float);y=np.array(y);g=np.array(g);t=g%10==0
def ll(p,y): p=np.clip(p,1e-6,1-1e-6); return -(y*np.log(p)+(1-y)*np.log(1-p)).mean()
sc=StandardScaler().fit(X[~t]); A,B=sc.transform(X[~t]),sc.transform(X[t])
for n,c in (('linear',L(max_iter=500)),('boost',H(max_iter=250,learning_rate=.05,max_leaf_nodes=16,l2_regularization=5)),('mlp16',M((16,),alpha=3,max_iter=20,early_stopping=True)),):
    c.fit(A,y[~t]); p=c.predict_proba(B)[:,1]; print(n,round(ll(p,y[t]),4),round(((p>.5)==y[t]).mean(),4))
