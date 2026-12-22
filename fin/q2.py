import sys, random; import arena as a
from src.ai.finance import mind as M, search as S
old=S.answered
now=[None]
def spy(g,seat,level,w):
    v=old(g,seat,level,w)
    if seat==0 and g.turn==21: print(round(v,1),[p.card.name for p in g.seats[0].floor],'foe hand',[c.name for _,c in g.seats[1].hand])
    return v
S.answered=spy
a.play(21,'The Deep End','Old Money','hard','hard')
