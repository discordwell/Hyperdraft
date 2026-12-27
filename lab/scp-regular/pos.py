import sys,random; sys.path.insert(0,"~/wt/scp-balance"); sys.path.insert(0,"~/wt/scp-balance/tests/ai/scp")
from test_rules import *
from dataclasses import replace
from src.ai.scp import bot as B, quick
OLD=dict(tries=120,whole=0.,spend=0.,trust=0.)
def turn_of(s,seed,**ch):
    s=s.clone(); b=Bot("thieves","regular",random.Random(seed),**ch); t=s.turn; went=False; drops=0; did=[]
    while s.over is None and s.turn==t:
        side,_=s.to_move()
        m=b.move(s) if side==THIEVES else quick.pick(s,random.Random(1))
        if side==THIEVES: did.append(m[0])
        went|=m[0]=='run'and m[1]==1; drops+=m[0]=='drop'; s.do(m)
    return went,drops,' '.join(did)
for g,t in PAIRS:
  for heat in (1,2):
    for dr in (0,1):
        s=site(g,t,3); s.money[GUARDS]=5
        c=hold(s,GUARDS,lambda card: card.kind==MONSTER and card.need>=3)
        d=-1
        if dr:
            try: d=hold(s,GUARDS,lambda card: card.door)
            except AssertionError: continue
        laid(s,c,1,heat,d); s.money[THIEVES]=6
        while len(s.hand[THIEVES])<6: s.draw(THIEVES)
        n=10; o=[turn_of(s,i,**OLD) for i in range(n)]; w=[turn_of(s,i) for i in range(n)]
        print(g,t,'heat',heat,'door',dr,'hand',len(s.hand[THIEVES]),'old in',sum(x[0] for x in o),'drops',sum(x[1] for x in o),'new in',sum(x[0] for x in w),'drops',sum(x[1] for x in w))
