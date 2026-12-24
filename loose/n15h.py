import sys, time, random, pickle, collections
from truth import *
from src.table.games.hearthstone import GAME
t=[];kept=[]
for k,(a,b) in enumerate([("Priest","Paladin"),("Hunter","Rogue"),("Shaman","Warrior")]):
    game=deal(a,b,k); g=game.core; bots=[Bot(0,"regular",random.Random(k)),Bot(1,"regular",random.Random(k+1))]
    while not g.over:
        if g.phase=="main": kept.append(game.copied())
        g.do(bots[g.seat].move(g))
pickle.dump(kept,open("/tmp/n15-kept.pkl","wb")); print(len(kept))
