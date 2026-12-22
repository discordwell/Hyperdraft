import sys,random,collections,time; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft.player import Player
from src.cards.cube.decks import listed,DECKS
from src.engine import draft_core as D
from multiprocessing import Pool
def one(j):
    foe,seed=j; g=D.new_game((listed('UB'),listed(foe)),seed); ps=[Player(s,P.level_of('hard'),random.Random(seed*2+s),time.process_time) for s in (0,1)]
    c=collections.Counter(); 
    while g.over is None and g.turn<80:
        s=g.ask.seat; m=ps[s].move(g)
        if s==0 and m[0] not in('cast','pass','land','attack','block','pick'): c[m[0],g.obj[m[1]].card.name if len(m)>1 and m[1] in g.obj else '']+=1
        D.apply(g,m)
    c['won']=int(g.over==0); return c
if __name__=='__main__':
    t=collections.Counter(); J=[(f,s) for s in range(int(sys.argv[1])) for f in DECKS if f!='UB']
    with Pool(int(sys.argv[2])) as p:
        for c in p.imap_unordered(one,J): t.update(c)
    print(len(J),t.most_common(30))
