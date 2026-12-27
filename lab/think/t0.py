import time, random, sys
from src.ai.minecraft.bot import answer, value, Bot, LEVELS, ranked, Level
from src.ai.minecraft.port import new_game, SEATS
from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C
t=time.time(); n=0; turns=0; first=0
while time.time()-t<12:
    g=new_game((DECKS["raider"],DECKS["miner"]),n); w=g.world; k=0
    while w.over is None and k<120: answer(w); k+=1
    n+=1; turns+=k; first+= w.over==0
print(n,"matches",12/n*1000,"ms each",turns/n,"turns; first wins",first/n)
g=new_game((DECKS["raider"],DECKS["miner"]),5); w=g.world
b=Bot(SEATS[w.me],"hard",random.Random(1))
for i in range(6): answer(w)
t=time.time(); L=ranked(w,w.me,LEVELS["hard"],random.Random(1)); print("hard plan",time.time()-t,len(L)); 
for l in L[:5]: print(l)
