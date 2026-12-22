import sys,random; sys.path.insert(0,'.')
from tests.cards.pokemon.test_printed_cards import position
from src.ai.pokemon.bot import Bot
from src.engine import pokemon_core as C
from src.ai.pokemon.port import PORT
for foe,dmg in (("Charizard ex",30),("Charizard ex",0),("Dragapult ex",0)):
  for front in ("Drifloon","Gardevoir ex"):
    if front=="Drifloon": mine=[("Drifloon","P",0,"Bravery Charm"),"Gardevoir ex",("Munkidori","D"),"Kirlia"]
    else: mine=[("Gardevoir ex","P"),("Drifloon","",0,"Bravery Charm"),("Munkidori","D"),"Kirlia"]
    g=position(mine,[(foe,"RR" if foe[0]=="C" else "RP",dmg),"Pidgeot ex"],discard=("Psychic Energy",)*7,deck=("Kirlia",)*20,hand=("Psychic Energy",),foe_hand=("Iono",)*4)
    b=Bot("p1","hard",random.Random(1)); t=g.turn; made=[]
    while not g.over and g.turn==t and C.mover(g)==0:
        d=PORT.decision(g); m=b.move(g); made.append(PORT.action(g,0,m).label); C.make(g,m)
    print(foe,dmg,front,'->',made, 'KO' if len(g.seats[1].bench)==0 or g.seats[1].active is None or g.face(g.seats[1].active).name!=foe else 'no')
