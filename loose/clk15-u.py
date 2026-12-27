import sys; sys.path.insert(0,'.')
from tests.clankers.test_hard import *
from src.ai.clankers import bot as B
orig=Bot.move
def mv(self,s):
    m=orig(self,s)
    if s.active==0 and m[0]=='fight' and len(s.sent)==1:
        t=C.clone(s); t.sent=[]
        print('POS',[(r.card.name,C.powers(t,0)[k],C.body(r),r.dmg,[p.card.name for p in r.parts]) for k,r in enumerate(t.seats[0].floor)])
        print('FOE',[(r.card.name,C.powers(t,1)[k],C.body(r),r.dmg,r.ready,[(p.card.name) for p in r.parts]) for k,r in enumerate(t.seats[1].floor)])
        for x in attacks(t,JUDGE,6,0.0): print('  ',x[0],[C.find(t,y)[1].card.name for y in x[1]],{C.find(t,a)[1].card.name:C.find(t,b)[1].card.name for a,b in x[2].items()})
        L=B.Lanes(t,JUDGE,[s.sent[0]]); print({(b and C.find(t,b)[1].card.name):(v,L.brings[s.sent[0],b]) for b,v in L.table[s.sent[0]].items()})
        print('plan',self.plan)
    return m
Bot.move=mv
s,did=turn(ethos_at_a_wall(),HARD,1,.008); print(did)
