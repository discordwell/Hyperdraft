"""prior.json: the hand-made value as weights of the judge's features (before scaling)"""
import sys,json; sys.argv=['x']; sys.path.insert(0,'/tmp/finb2'); import lab
from lab import C,F,W
w0={}
w=W.WEIGHTS
for n,c in C.CARDS.items():
    w0['hand.'+n]=w.card+w.held*c.cost
    if c.kind=='hidden': w0['floor.'+n]=c.cost+w.hidden
    elif c.kind=='trader': w0['floor.'+n]=w.text*W.text_worth(c)
    elif c.kind=='gear': w0['floor.'+n]=1.2 if 'insured' in c.keywords else 0
    else: w0['floor.'+n]=W.text_worth(c)
w0.update({'attack':w.attack*5,'health':w.health*5,'debt':w.borrowed*5,'slips':.35*5,'tramples':.12*5,'holds':1.1*5})
def cap(c): return w.capital*c-w.low*3/(c+1)
S=(3,6,10,15,21,28,36,45); prev=0; last=None
# piecewise slope per unit of capital between steps -> weight of min(c,step)/10
sl=[]
lo=0
for s in S: sl.append((cap(s)-cap(lo))/(s-lo)*10); lo=s
for i,s in enumerate(S): w0[f'capital.{s}']=sl[i]-(sl[i+1] if i+1<len(S) else 0)
w0['bill']=-w.capital*5*1.0; w0['bill.next']=-.3*w.capital*5
json.dump({k:v/12 for k,v in w0.items()},open('/tmp/finb2/prior.json','w'))
