"""How long matches last, by pair: share over by turn 6 and 8, and how they end. lasts.py <n> <level> A/B ..."""
import sys, time
from collections import Counter
from multiprocessing import Pool
from src.ai.pokemon import registry as R
from src.ai.pokemon.port import SEATS
from src.cards.pokemon.printed.cards import dealt_cards
from src.engine import pokemon_core as C
def one(job):
    a,b,seed,level=job
    cards,piles=dealt_cards((a,b),seed); g=C.new_game(cards,piles,seed)
    who=[R.BOTS[level](seed+i,d)(SEATS[i]) for i,d in enumerate((a,b))]
    n=0
    while not g.cause and g.over is not True and n<4000:
        i=C.mover(g)
        if i is None: break
        C.make(g, who[i].move(g)); n+=1
    return a,b,g.turn,g.cause,g.winner
if __name__=='__main__':
    n,level=int(sys.argv[1]),sys.argv[2]; pairs=[p.split('/') for p in sys.argv[3:]]
    jobs=[(a,b,s,level) for a,b in pairs for s in range(n)]
    out={}; t0=time.time()
    with Pool(4) as p:
        for a,b,t,c,w in p.imap_unordered(one,jobs): out.setdefault((a,b),[]).append((t,c,w))
    for k,v in out.items():
        t=sorted(x[0] for x in v); print(k,'median',t[len(t)//2],'by 6: %d%%'%(100*sum(x<=6 for x in t)/len(t)),'by 8: %d%%'%(100*sum(x<=8 for x in t)/len(t)),dict(Counter(x[1] for x in v)),'first deck wins %d%%'%(100*sum(x[2]==0 for x in v)/len(v)))
    print(round(time.time()-t0),'s')
