"""Nine Fires: first hands that hold exactly one kind of minion of cost <=2: won by which it is, within the deck and seat."""
import json,os,math,sys
sys.path.insert(0,'~/wt/library')
from collections import defaultdict
from src.engine.hearthstone_core import CARDS
import src.ai.hearthstone.registry
from src.cards.hearth import decks as DK
H=os.path.expanduser('~/lab/nine-even/out/')
two=lambda k:CARDS[k].kind=='minion' and CARDS[k].cost<=2
for lv,fs in (('hard',['h0.jsonl','lc1.jsonl']),('regular',['r0.jsonl','rc1.jsonl','rc2.jsonl','rn1.jsonl','rp1.jsonl'])):
    A=defaultdict(lambda:[0,0])
    for f in fs:
        for l in open(H+f):
            r=json.loads(l)
            if r['w'] not in(0,1): continue
            for s in(0,1):
                d=(r['a'],r['b'])[s]; b=r['first']==s; x=r['w']==s; t={k for k in set(r['keep'][s]) if two(k)}
                k='none' if not t else next(iter(t)) if len(t)==1 else 'more'
                A[d,b,k][0]+=x; A[d,b,k][1]+=1
    print(lv)
    p=lambda z:f'{100*z[0]/z[1]:.0f}/{z[1]}' if z[1] else '-'
    for d in sorted({k[0] for k in A}):
        ks=sorted({k[2] for k in A if k[0]==d},key=lambda k:-sum(A[d,b,k][0] for b in(0,1))/max(1,sum(A[d,b,k][1] for b in(0,1))))
        print(f'  {d:8}',' '.join(f'{k}: {p([sum(A[d,b,k][i] for b in(0,1)) for i in(0,1)])} (begins {p(A[d,True,k])})' for k in ks))
    # Smoke alone against any other single cheap minion, and against none, weighted
    for name,other in (('another cheap minion',lambda k:k not in('none','more','smoke_drinker')),('no cheap minion',lambda k:k=='none')):
        for bs in ((True,),(False,),(True,False)):
            L=[]
            for d in {k[0] for k in A}:
                for b in bs:
                    a,n=A[d,b,'smoke_drinker']; o=[sum(v[i] for k,v in A.items() if k[0]==d and k[1]==b and other(k[2])) for i in(0,1)]
                    if n<8 or o[1]<8: continue
                    P=a/n;Q=o[0]/o[1]; L.append((P-Q,max(P*(1-P),.05)/n+max(Q*(1-Q),.05)/o[1],n))
            if L: w=sum(1/v for _,v,_ in L); print(f'   Smoke Drinker alone against {name}, {"begins" if bs==(True,) else "second" if bs==(False,) else "both"}: {100*sum(x/v for x,v,_ in L)/w:+.1f} +-{200/math.sqrt(w):.1f} of {sum(n for *_,n in L)}')
