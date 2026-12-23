"""lat.py x 1 SEED a-b : how long a person waits for Hard on the table's clock: each decision, and each unbroken run of them"""
import sys; sys.path.insert(0,"/tmp/mtgc")
from lab import *
from src.table.patience import Patience
from src.ai.mtg.bot import Bot
D=[];W_=[];Tn=[]
for (a,b) in pairs:
  for hard in (0,1):
    m=R.build_match(S0+hard,a,b,R.BOTS["regular"](1,a),R.BOTS["regular"](2,b)); g=m.game; seats=list(m.bots); p=Patience("hard"); lv=["regular","regular"]; lv[hard]="hard"
    bots={s:Bot(s,lv[i],bot_rng(S0+i),deck=(a,b)[i]) for i,s in enumerate(seats)}; [setattr(x,"tier",replace(x.tier,worlds=0)) for x in bots.values()]; h=seats[hard]; bots[h].clock=p; PORT.start(g); run=0; last=None; off=uncollected(); off.__enter__()
    turn=[0,0.]
    while (d:=PORT.decision(g)) is not None and g.state.turn_number<60:
        if d.seat==h:
            if last!=h: p.begin(); run=0
            t=time.monotonic(); x=bots[h].decide(g,d,PORT); dt=time.monotonic()-t; run+=dt; D.append(dt)
        else:
            if last==h: W_.append(run)
            x=bots[d.seat].decide(g,d,PORT)
        last=d.seat; PORT.apply(g,x)
D.sort(); W_.sort(); q=lambda L,x: L[min(len(L)-1,int(x*len(L)))]
for n,L in (("decision",D),("wait",W_)): print(n,len(L),"half under %.2f s, 90%% %.2f, 98%% %.2f, longest %.2f"%(q(L,.5),q(L,.9),q(L,.98),L[-1]))
