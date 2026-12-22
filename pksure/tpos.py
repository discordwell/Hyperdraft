import sys, random
sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/pksure')
from tests.cards.pokemon.test_printed_cards import position
from src.ai.pokemon.bot import Bot, EFFORTS
from src.ai.pokemon import win as W
import dataclasses, copy
from src.engine import pokemon_core as C
from src.ai.pokemon.port import PORT
def P(kind):
    if kind=='win58':
        return position([("Charizard ex","RR",200),("Charmeleon","RR"),"Charmander","Dusknoir","Duskull","Fezandipiti ex"],["Goldeen",("Applin","")],hand=("Boss's Orders","Dusclops","Fire Energy","Fire Energy","Fire Energy","Pidgeot ex"),prizes=(3,6),turn=9,stadium="Festival Grounds",foe_hand=("Grass Energy",))
    if kind=='win62':
        return position([("Charizard ex","RR",200),("Charmeleon","RR"),"Charmander","Dusknoir","Dusclops","Fezandipiti ex"],["Applin","Grookey"],hand=("Boss's Orders","Charizard ex","Charmander","Fire Energy","Fire Energy","Fire Energy"),prizes=(2,6),turn=9,stadium="Festival Grounds",foe_hand=("Grass Energy",))
    if kind=='win82':
        return position([("Iron Hands ex","LCCC".replace("C","L")),"Latias ex"],["Kirlia","Ralts"],hand=("Boss's Orders",),prizes=(2,6),turn=9)
    if kind=='d83':
        return position([("Miraidon ex","LLL",180,"Bravery Charm"),"Latias ex",("Iron Hands ex","L",0,"Bravery Charm"),"Iron Hands ex","Fezandipiti ex"],[("Charizard ex","RR",280),("Charizard ex","RR"),("Charizard ex","R")],hand=("Battle Cage","Lightning Energy"),deck=("Lightning Energy","Nest Ball","Iron Hands ex","Boss's Orders","Arven")*5,prizes=(5,2),turn=9,foe_hand=("Iono",)*5)
    if kind=='d12':
        return position(["Manaphy"],[("Dragapult ex","PR"),"Bloodmoon Ursaluna ex",("Drakloak","R"),("Drakloak","R"),"Manaphy"],hand=("Dipplin","Grass Energy","Grass Energy","Grookey","Seaking"),deck=("Goldeen","Applin","Grass Energy")*9,prizes=(5,2),turn=9,stadium="Artazon",foe_hand=("Iono",)*4)
if __name__=='__main__':
    for kind in sys.argv[1:]:
        for name,e in (('new',EFFORTS['hard']),('old',dataclasses.replace(EFFORTS['hard'],win=0,safe=0))):
            ok=0; last=None
            for seed in range(8):
                g=P(kind); b=Bot("p1","hard",random.Random(seed),e); t=g.turn; did=[]
                while not g.over and g.turn==t and C.mover(g)==0:
                    mv=b.move(g); did.append(PORT.action(g,0,mv).label); C.make(g,mv)
                if kind[0]=='w': ok+= g.over and g.winner==0
                else: ok+= not W.Watch(0,t,b.policy,5000).open(g)
                last=did
            print(kind,name,ok,'of 8',last)
