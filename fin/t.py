import sys,time; sys.path.insert(0,'~/wt/finance')
from src.table.match import Match
from src.table.game import Setup, table_game
G=table_game('finance'); D=[d.id for d in G.decks()]
import random
worst=[];tot=[]
for i in range(4):
    a,b=D[i],D[(i+2)%6]
    for lev in ('regular','hard'):
        m=Match(f"{i}"*16,Setup('finance',(a,b),0,lev,i)); bot=G.bot('p0',a,'regular',5); n=0
        while m.mover is not None and n<600:
            n+=1
            t=time.time()
            if m.bot_to_move: m.foe_step(); worst.append((time.time()-t,lev)); tot.append((time.time()-t,lev))
            else: m.act(bot.decide(m.game,G.port.decision(m.game),G.port).id)
        print(a,b,lev,m.ended.winner,m.ended.turns,n)
for lev in ('regular','hard'):
    x=sorted(t for t,l in tot if l==lev); print(lev,len(x),'mean',round(sum(x)/len(x),3),'p90',round(x[len(x)*9//10],3),'max',round(x[-1],2))
