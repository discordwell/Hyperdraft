import sys,os; sys.path.insert(0,os.getcwd())
import time,random
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense,bot
print(Y.__file__, bot.__file__)
D=list(DECKS)
def deal(a,b,s): return Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),s)
t=time.time(); n=0; w=0
for i in range(200):
    d=deal(D[i%5],D[i*3%5],i); r=random.Random(i); d.plain=True
    sense.play_out(d,r,200); n+=d.turn; w+= d.over is not None and d.over[0]==0
print('quick matches', (time.time()-t)/200*1000,'ms each, turns',n/200, w)
d=deal('goat','monarch',5); r=random.Random(1); t=time.time(); k=0
for i in range(12):
    m=bot.think(d,d.ask.seat,r,bot.HARD); k+=len(Y.moves(d))>1; Y.take(d,m)
print('hard s a decision',(time.time()-t)/max(1,k))
