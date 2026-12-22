import lite,sys,random
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from dataclasses import replace
import sim
def play_on(s,rng,level=B.QUICKEST):
    bots=[B.Bot(seat,level,rng,sees=True) for seat in C.SEATS]; s.log=None; n=0; last=[]
    while (who:=C.to_move(s)) is not None:
        m=bots[who[0]].move(s); n+=1
        if n>1500:
            last.append((s.turn,who,s.phase,m,C.label(s,m),[r.id for r in s.seats[who[0]].floor],s.sent,s.fought))
            if len(last)>14: print(*last,sep='\n'); sys.exit()
        C.do(s,m)
    return s.winner
B.play_on=play_on
D=list(C.decks()); k=2
sim.game(9000+k,D[k%4],D[0],replace(B.QUICK,tries=12),B.QUICK); print('no hang')
