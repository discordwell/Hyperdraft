import sys,time,random
sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.port import redeal
def greedy(g, stop):
    n=0
    while not g.over and g.turn<stop:
        me=g.seat
        if g.phase=="mulligan":
            from src.engine.hearthstone_core import Move
            g.do(Move("done")); continue
        ms=B.moves(g)
        best=None;bs=B.value(g,me) if g.ask is None else -1e9
        bs+=0.05
        for m in ms:
            if m.kind=="end": continue
            h=g.clone(); h.do(m); n+=1
            v=B.value(h,me)
            if h.blind and h.active==me: v+=0.5
            if v>bs: best,bs=(h,v)
        if best is None:
            if g.ask is not None: g.do(ms[0])
            else:
                g.do(next(m for m in ms if m.kind=="end"))
        else: g=best
        g.blind=False
    return g,n
t=time.process_time();N=0;T=0
for s in range(10):
    g=new_game((decks.deck("Hunter"),decks.deck("Mage")),s)
    g,n=greedy(g,99);N+=n;T+=g.turn
e=time.process_time()-t
print(e/10*1000,"ms/match",N/10,"nodes",T/10,"turns",e/N*1e6,"us/node")
import cProfile,pstats
g=new_game((decks.deck("Hunter"),decks.deck("Mage")),s)
p=cProfile.Profile();p.enable()
for s in range(5): greedy(new_game((decks.deck("Hunter"),decks.deck("Mage")),s),99)
p.disable();pstats.Stats(p).sort_stats("tottime").print_stats(14)
