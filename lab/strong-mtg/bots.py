"""bots.py N seed turns: hash of what Hard (unclocked, smaller) does in N matches: two trees play alike when it is equal."""
from lab import *
import hashlib
from dataclasses import replace
N,s0,T=map(int,sys.argv[1:4]); h=hashlib.sha256(); t0=time.time(); n=0
for k in range(N):
    a,b=IDS[(s0+k)%8],IDS[(s0+3*k+1)%8]
    with contextlib.redirect_stdout(io.StringIO()): g=R.deal(s0+k,a,b); PORT.start(g)
    bots={s:bot(s,"hard",s0+i,False,deck=(a,b)[i]) for i,s in enumerate(g.state.players)}
    for x in bots.values(): x.tier=replace(x.tier,nodes=30)
    while (d:=PORT.decision(g)) is not None and g.state.turn_number<=T:
        n+=1
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        h.update(act.label.encode()); PORT.apply(g,act)
        if n%12==0: gc.collect()
print(h.hexdigest()[:16],n,round(time.time()-t0,1))
