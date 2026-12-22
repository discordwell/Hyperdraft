import sys, random, time, pickle
sys.path.insert(0,'~/wt/scp')
from src.cards.scp.site import *
from src.engine import scp_core as C
from collections import Counter
n=int(sys.argv[1]); st=Counter(); T=0; M=0; t=time.time(); used=Counter()
for i in range(n):
    r=random.Random(i); g=SITES[i%4]; h=CREWS[(i//4)%4]
    s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),i,FRONT); s.log=[]
    while (d:=s.to_move()) is not None:
        ms=s.moves(); assert ms,(d,)
        m=r.choice(ms)
        k=s.clone(); 
        try: s.do(m)
        except Exception: print(i,s.turn,d,m, s.cards[m[1]].key if len(m)>1 and isinstance(m[1],int) else ''); raise
        k.do(m); assert (k.money,k.score,k.hand,k.rng)==(s.money,s.score,s.hand,s.rng)
        if m[0] in('play','use'): used[s.cards[m[1]].key]+=1
        M+=1
        tot=sum(len(x) for x in s.deck+s.hand+s.gone+s.won+s.table)+sum((c.card>=0)+len(c.doors) for c in s.cells)
        assert tot==len(s.cards),(tot,len(s.cards),m)
    st[s.over]+=1; T+=s.turn
    pickle.loads(pickle.dumps(s))
print(st,T/n,M/n,(time.time()-t)/M*1e6,'us per move'); print(len(used), [k for k,c in C.BOOK.items() if c.kind not in('monster','door','trap','boss') and not used[k]])
