import cProfile,pstats,random,time
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
ks=list(DECKS)
def go(N,plain=True):
    n=0
    for g in range(N):
        a,b=ks[g%5],ks[(g//5)%5]; r=random.Random(g)
        d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g); d.plain=plain; d.log=None
        while d.over is None and d.turn<150: Y.take(d,S.quick(d,r)); n+=1
    return n
t=time.time(); n=go(300); t=time.time()-t; print('ms/game',t/300*1000,'us/move',t/n*1e6)
p=cProfile.Profile(); p.enable(); go(150); p.disable(); pstats.Stats(p).sort_stats('tottime').print_stats(28)
d=Y.new_duel(((DECKS['goat'].main,DECKS['goat'].extra),(DECKS['burn'].main,DECKS['burn'].extra)),3); r=random.Random(1)
for _ in range(30): Y.take(d,S.quick(d,r))
t=time.time(); exec("for _ in range(5000): d.copy()"); print('copy us',(time.time()-t)/5000*1e6)
c=d.copy(); t=time.time(); [Y.redeal(c,0,r,S.guess) for _ in range(2000)]; print('redeal us',(time.time()-t)/2000*1e6)
t=time.time(); [S.worth(d,0) for _ in range(5000)]; print('worth us',(time.time()-t)/5000*1e6)
