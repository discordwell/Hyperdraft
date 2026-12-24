import random,sys,time
sys.path.insert(0,'.')
from tests.ai.pokemon.test_bot import *
from src.cards.pokemon.printed.decks import deck_list
from src.ai.pokemon.port import words
from src.ai.pokemon import bot as B, think
from dataclasses import replace
new=B.EFFORTS["hard"]; old=replace(new,plans=0,last=0)
def pos(n):
    return position([("Charizard ex", "RR", 200), ("Charizard ex", "RR"), ("Charizard ex", "RRR"), "Chi-Yu", "Fezandipiti ex", "Pidgey"],
                 [("Dragapult ex", "RP"), ("Bloodmoon Ursaluna ex", "R"), "Dreepy", "Dreepy", "Manaphy"], 
                 deck=random.Random(n).sample(deck_list("Charizard"),25),foe_deck=random.Random(n).sample(deck_list("Dragapult"),27),
                 hand=("Boss's Orders","Fire Energy","Iono","Ultra Ball"),foe_hand=("Nest Ball","Iono"), prizes=(3, 5), turn=9)
for n in range(int(sys.argv[1]),int(sys.argv[2])):
    r=[]
    for e in (old,new):
        B.EFFORTS["hard"]=e
        for s in range(3):
            g=pos(n); hurt=g.seats[0].active; t=time.time(); mk=turn(g,seed=s)
            r.append(("back" if g.seats[0].active is not hurt else "stay")+(" a" if mk[-1][0]=="attack" else " -")+(" e" if any(m[0]=="energy" for m in mk) else " -"))
    print(n,r,flush=True)
