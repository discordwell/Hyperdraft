"""inter.py CARD ROWS..  : per file, the first-hand effect of CARD within deck and seat; how often it was taken when offered; the decks' shares."""
import json,sys,math
from collections import defaultdict
card=sys.argv[1]
for f in sys.argv[2:]:
    R=[r for r in map(json.loads,open(f)) if 'err' not in r and r['w'] in(0,1)]
    W=defaultdict(lambda:[0,0]);N=defaultdict(lambda:[0,0]);T=[0,0];B=defaultdict(lambda:[0,0]);first=[0,0]
    for r in R:
        first[0]+=r['w']==r['first'];first[1]+=1
        for s in(0,1):
            d=(r['a'],r['b'])[s];b=r['first']==s;x=r['w']==s;B[d][0]+=x;B[d][1]+=1
            z=(W if card in (r['keep'][s] or []) else N)[d,b];z[0]+=x;z[1]+=1
        for t in r['turns']:
            for k in t[3]:
                if k.endswith(':'+card) and k.split(':')[0] in('play','summon'): T[0]+=1;T[1]+=k in t[4]
    def eff(bs):
        L=[]
        for (d,b),(a,n) in W.items():
            q,m=N[d,b]
            if b not in bs or n<8 or m<8: continue
            P=a/n;Q=q/m;L.append((P-Q,max(P*(1-P),.05)/n+max(Q*(1-Q),.05)/m,n))
        w=sum(1/v for _,v,_ in L); return f'{100*sum(x/v for x,v,_ in L)/w:+.1f} +-{200/math.sqrt(w):.1f} ({sum(n for *_,n in L)})' if L else '-'
    print(f.split('/')[-1],len(R),'matches; first hand: both',eff((True,False)),'begins',eff((True,)),'second',eff((False,)),f'; taken {100*T[1]/max(1,T[0]):.0f}% of {T[0]} turns; who begins {100*first[0]/first[1]:.0f}')
    print('   ',{d:f'{100*a/n:.0f}' for d,(a,n) in sorted(B.items())},f'+-{200*math.sqrt(.25/ (2*len(R)/max(1,len(B)))):.1f}')
