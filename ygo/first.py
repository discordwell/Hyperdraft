import sys,random
from src.engine import yugioh_core as Y
from src.ai.yugioh import bot, sense
from src.cards.yugioh.core_decks import DECKS
a,b=DECKS['burn'],DECKS['dragon']
d=Y.new_duel(((a.main,a.extra),(b.main,b.extra)),52); d.silent=frozenset((0,1))
m=[m for m in Y.moves(d) if m[0]=="summon" and d.name.get(m[1])=="Cannon Soldier"]
Y.take(d,m[0])
for t in ("Ring of Destruction","Just Desserts","Nightmare Wheel"):
    Y.take(d,[m for m in Y.moves(d) if m[0]=="set" and d.name[m[1]]==t][0])
l=Y.moves(d)
for m,v in zip(l,sense.look(d,l)): print(m,round(v,2))
for i in range(6): print([(m[0],d.name.get(m[1])) for m in bot.weigh(d,0,random.Random(i),bot.HARD)])
import collections
def mean(move,ahead,n=400,show=0):
    t=0; r=random.Random(5)
    for i in range(n):
        w=d.copy(); w.plain=True; Y.redeal(w,0,random.Random(i),sense.guess)
        x=w.copy(); x.seed^=i; Y.take(x,move); 
        sense.play_out(x,random.Random(i),w.turn+ahead)
        t+=sense.worth(x,0)
        if i<show: print(x.turn,x.lp,[ [ (m.card.name) for m in f if m] for f in x.field],[ [b.card.name for b in f if b] for f in x.back],[len(h) for h in x.hand],round(sense.worth(x,0),2))
    return round(t/n,3)
for ah in (0,1,2,3,4,99):
    print(ah,[mean(m,ah) for m in l])
for m in l: print(m); mean(m,2,8,8)
