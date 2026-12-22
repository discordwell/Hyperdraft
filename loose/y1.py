import random,sys,time,collections
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
ks=list(DECKS)
def rnd(d,r): return r.choice(Y.moves(d))
def play(a,b,g,pa,pb):
    r=random.Random(g); d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g); d.plain=True; n=0
    while d.over is None and d.turn<150: Y.take(d,(pa,pb)[d.ask.seat](d,r)); n+=1
    return d,n
if __name__=='__main__':
    T=time.time();w=0;n=0;tt=0
    for g in range(200):
        a,b=ks[g%5],ks[(g//5)%5]
        d,k=play(a,b,g,S.quick,rnd) if g%2 else play(a,b,g,rnd,S.quick)
        n+=k;tt+=d.turn; w+= d.over is not None and d.over[0]==(0 if g%2 else 1)
    print('quick v random',w/200,'us/move',(time.time()-T)/n*1e6,'turns',tt/200,'moves',n/200)
    T=time.time();n=0;res=collections.Counter();tt=0;how=collections.Counter()
    for i,a in enumerate(ks):
        for b in ks[i+1:]:
            for g in range(60):
                s=g%2; d,k=play(*((a,b) if s==0 else (b,a)),g,S.quick,S.quick); n+=k;tt+=d.turn;how[d.over and d.over[1]]+=1
                if d.over and d.over[0] is not None: res[(a,b)]+= (d.over[0]==s)
    print('us/move',(time.time()-T)/n*1e6,'turns',tt/600,'moves',n/600,how)
    for k,v in res.items(): print(k,round(v/60,2))
