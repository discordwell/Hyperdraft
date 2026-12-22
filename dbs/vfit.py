"""fit value weights with numpy: vfit.py OUTWEIGHTS LINES..."""
import sys,json,math,random; sys.path.insert(0,'.')
import numpy as np, scipy.sparse as sp
from scipy.optimize import minimize
from src.ai.draft import value as V
from src.engine.draft_core import CARDS
import src.cards.cube
SC=0.16
names=[n for n,c in CARDS.items() if not c.land]
first={"power":V.POWER,"tough":V.TOUGH,"land":V.LAND,"card":V.CARD,"life":V.LIFE_SCALE,"tempo":1.0,"stuck":0.0,"hand land 1":V.HELD[0],"hand land 3":V.HELD[1]}
first|={f"{w}+":a for w,(a,_) in V.WORDS.items()}|{f"{w}*":b for w,(_,b) in V.WORDS.items()}
first|={f"table {n}":V.beyond(CARDS[n]) for n in names}|{f"hand {n}":V.in_hand(CARDS[n]) for n in names}
ix={f:i for i,f in enumerate(first)}; x0=np.array([first[f]*SC for f in first])
sd=np.array([ (0.12*SC*22 if f=='life' else 1.0*SC if f.startswith(('table ','hand ')) else 0.5*SC if f[-1] in '+*' else 2*SC) for f in first])
rows,cols,vals,y,w,grp=[],[],[],[],[],[]; r=0
span=V.LIFE_SPAN
def add(f,x):
    rows.append(r); cols.append(ix[f]); vals.append(x)
m_i=0
for path in sys.argv[2:]:
    for line in open(path):
        m=json.loads(line)
        if m['won'] not in(0,1): continue
        m_i+=1; k=len(m['at'])
        for active,sides in m['at']:
            for me in (0,1):
                add('tempo',1.0 if active==me else -1.0)
                for s,sg in ((me,1.0),(1-me,-1.0)):
                    life,lands,table,hand=sides[s]
                    add('life',sg*(1-math.exp(-max(0,life)/span))); add('land',sg*V.LANDS[min(20,lands)]/V.LAND)
                    for name,*size in table:
                        if name not in CARDS: continue
                        if f"table {name}" in ix: add(f"table {name}",sg)
                        if size:
                            p,t,words=size; add('power',sg*max(0,p)); add('tough',sg*min(t,8))
                            for q in words: add(f"{q}+",sg); add(f"{q}*",sg*max(0,p))
                    if s!=me: add('card',sg*len(hand)); continue
                    held=0
                    for name in hand:
                        if name not in CARDS: continue
                        if CARDS[name].land: held+=1; add('hand land 1' if held<=2 else 'hand land 3',sg)
                        else:
                            add(f"hand {name}",sg); 
                y.append(int(m['won']==me)); w.append(0.25); grp.append(m_i); r+=1
X=sp.csr_matrix((np.array(vals,dtype=np.float64),(rows,cols)),shape=(r,len(ix))); y=np.array(y,float); w=np.array(w); grp=np.array(grp)
test=grp%10==0; tr=~test
def loss(x,X,y,w,reg=True):
    z=X@x; l=np.logaddexp(0,z)-y*z; p=1/(1+np.exp(-z)); g=X.T@(w*(p-y))
    f=(w*l).sum()
    if reg: d=(x-x0)/sd; f+=.5*(d*d).sum(); g=g+d/sd
    return f,g
def ll(x,t): z=X[t]@x; return (np.logaddexp(0,z)-y[t]*z).mean()
print(m_i,'matches',r,'rows; start loss test',ll(x0,test))
b=minimize(lambda s:ll(x0*s[0],tr),[1.0],method='Nelder-Mead').x[0]; print('best scale of the old weights',b,'loss',ll(x0*b,test))
res=minimize(loss,x0,args=(X[tr],y[tr],w[tr]),jac=True,method='L-BFGS-B',options={'maxiter':400}); x=res.x
print('fitted test loss',ll(x,test),'acc',((X[test]@x>0)==(y[test]>0)).mean(),'old acc',((X[test]@x0>0)==(y[test]>0)).mean(),res.message)
unit=x[ix['power']]; got={f:x[i]/unit for f,i in ix.items()}
out=json.loads(open('src/ai/draft/weights.json').read())|{'power':1.0,'tough':round(got['tough'],3),'land':round(got['land'],3),'card':round(got['card'],3),'life_scale':round(got['life'],2),'held_lands':[round(got['hand land 1'],2),round(got['hand land 3'],2)],
 'words':{k:[round(got[f'{k}+'],2),round(got[f'{k}*'],2)] for k in V.WORDS},'table':{n:round(got[f'table {n}'],2) for n in names},'hand':{n:round(got[f'hand {n}'],2) for n in names}}
json.dump(out,open(sys.argv[1],'w'),indent=0,ensure_ascii=False)
print({k:out[k] for k in('tough','land','card','life_scale','held_lands')},'tempo',round(got['tempo'],2),'unit',round(unit,3)); print(out['words'])
o=sorted(names,key=lambda n:got[f'table {n}']-first[f'table {n}']); print('table down',[(n,out['table'][n]) for n in o[:25]]); print('table up',[(n,out['table'][n]) for n in o[-30:]])
o=sorted(names,key=lambda n:got[f'hand {n}']-first[f'hand {n}']); print('hand down',[(n,out['hand'][n]) for n in o[:20]]); print('hand up',[(n,out['hand'][n]) for n in o[-20:]])
