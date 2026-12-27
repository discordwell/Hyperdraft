# how long a board takes, over the positions of a match, old number and new
import sys, time, random
from truth import *
from src.table.games.hearthstone import GAME
t=[];rnd=random.Random(1)
for k,(a,b) in enumerate([("Priest","Paladin"),("Hunter","Rogue"),("Shaman","Warrior")]):
    game=deal(a,b,k); g=game.core; bots=[Bot(0,"regular",random.Random(k)),Bot(1,"regular",random.Random(k+1))]
    while not g.over:
        if g.phase=="main":
            t0=time.perf_counter(); GAME.board(game,"p1"); t.append(time.perf_counter()-t0)
        g.do(bots[g.seat].move(g))
t.sort(); print(len(t),"half",round(1000*t[len(t)//2],2),"9/10",round(1000*t[len(t)*9//10],2),"most",round(1000*t[-1],1),"all",round(1000*sum(t)/len(t),2))
