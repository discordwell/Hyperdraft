"""cpu seconds Hard takes for a move of its own turn, over the same eight matches; compiled or plain by the tree it runs in"""
import sys,random,time; sys.path.insert(0,'.')
from src.ai.draft import registry as R, player as P
from src.engine import draft_core as D
from src.table.game import table_game
decks=[d.id for d in table_game("draft").decks()]; took=[]
for s in range(8):
    g=D.new_game((R.deck_list(decks[s]),R.deck_list(decks[s+1])),s); ps=[P.Player(i,'hard',random.Random(s+i)) for i in (0,1)]
    while g.over is None and g.turn<40:
        t=time.process_time(); m=ps[g.ask.seat].move(g); dt=time.process_time()-t
        if g.ask.kind=='main' and dt>.05: took.append(dt)
        D.apply(g,m)
took.sort(); n=len(took); print(D.__file__[-12:], n,'searches; middle %.2f s, one in ten over %.2f s, worst %.2f s'%(took[n//2],took[n*9//10],took[-1]))
