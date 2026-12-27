import random,sys,collections,time
sys.path.insert(0,'/tmp')
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
ks=list(DECKS); N=int(sys.argv[1]); W=collections.Counter(); G=collections.Counter(); first=0; used=collections.Counter(); T=time.time(); tt=0
errs=collections.Counter()
for g in range(N):
    a,b=ks[g%5],ks[(g//5)%5]; r=random.Random(g)
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g); d.plain=g%2==0
    try:
        while d.over is None and d.turn<150:
            m=S.quick(d,r); 
            if m[1]: used[(m[0],d.name[m[1]])]+=1
            Y.take(d,m)
    except Exception as e:
        import traceback; tb=traceback.extract_tb(e.__traceback__)[-1]; errs[(type(e).__name__,str(e)[:60],tb.name,tb.lineno)]+=1; continue
    tt+=d.turn
    if d.over and d.over[0] is not None:
        first+=d.over[0]==0
        if a!=b: G[a]+=1;G[b]+=1; W[(a,b)[d.over[0]]]+=1
print('errors',errs); print('first',first/N,'turns',tt/N,round((time.time()-T)/N*1000,2),'ms/game')
print({k:round(W[k]/G[k],2) for k in ks})
p=collections.Counter()
for (v,n),c in used.items():
    if v in('summon','play','answer','call','use','flip'): p[n]+=c
for k in ks: print(k,[(n,p[n]) for n in dict.fromkeys(DECKS[k].main) if p[n]<N/60])
