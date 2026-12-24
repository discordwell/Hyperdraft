import sys; sys.path.insert(0,'.')
from src.engine.hearthstone_core import *
from src.cards.hearth.decks import deck, LISTS
from src.engine import hearthstone_core as C
def cardid(g,s,key): 
    c=g.make(key); g.sides[s].hand.append(c); return c.id
def start(a,b):
    g=new_game((deck(a),deck(b)),1,first=0); g.do(KEEP); g.do(KEEP); return g
# dragon curve
g=start("Rogue","Shaman")
d=cardid(g,0,"red_sky_dragon")
s=g.sides[0]
s.hand=[c for c in s.hand if c.id==d]
for t in range(1,6):
    if t==5: print("T5 start mana",s.mana,"dragon cost",[g.cost(0,x.card) for x in s.hearth if x.id==d])
    if t<5:
        id=d if t==1 else cardid(g,0,"throat_cutter")
        g.burn_from_hand(0,id); s.tended="burn"; g.ask=None
        g.do(END); g.do(END); s.hand=[]
g.do(Move("take",d)); print("after take mana",s.mana)
g.do(Move("play",d)); print([m.key for m in s.board], s.mana)
print({c:[k for k in ("red_sky_dragon","dawn","stone_breaker") if k in LISTS[c]] for c in LISTS})
# deck empties
for first in (0,1):
    g=start("Rogue","Shaman"); n=0
    for t in range(1,40):
        seat=g.active
        if seat==first and not g.sides[first].deck: print("seat",first,"deck empty at own turn",(t+1)//2); break
        g.sides[seat].hand=[]; g.do(END)
