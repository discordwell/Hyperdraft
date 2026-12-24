import random,sys
sys.path.insert(0,'.')
from tests.ai.pokemon.test_bot import *
from src.ai.pokemon.port import words
from src.ai.pokemon import bot as B, think
from dataclasses import replace
new=B.EFFORTS["hard"]; old=replace(new,plans=0,last=0)
def pos(p,mine,theirs,hand,foe_hand):
    return position(mine,theirs,deck=("Fire Energy","Psychic Energy","Dreepy","Pidgey")*6,hand=hand,prizes=p,turn=9,foe_hand=foe_hand)
A=[("Charizard ex","RR",200),("Charizard ex","RRR")]
A3=[("Charizard ex","RR",200),("Charizard ex","RRR"),"Pidgey"]
D=[("Dragapult ex","RP"),("Dragapult ex","P"),"Dreepy"]
D2=[("Dragapult ex","RP"),("Bloodmoon Ursaluna ex","R"),"Dreepy","Dreepy"]
for nm,a in (("A",A),("A3",A3)):
  for dn,d in (("D",D),("D2",D2)):
    for p in ((3,3),(4,3),(4,4),(3,5)):
        g=pos(p,a,d,("Fire Energy",),("Iono",))
        r=[]
        for e in (old,new):
            B.EFFORTS["hard"]=e
            for s in range(3):
                h=g.copied(); hurt=h.seats[0].active; mk=turn(h,seed=s)
                r.append("back" if h.seats[0].active is not hurt else "stay")
        print(nm,dn,p,r, flush=True)
