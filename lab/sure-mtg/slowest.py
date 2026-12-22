"""slowest.py k seed new limit: that match of the duel again; every move over `limit` seconds is written down with its position (a pickled log)"""
import sys
k,s0,new,limit=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]); sys.argv=['x']
from lab import *
import src.ai, cProfile, pstats, signal, traceback, faulthandler
src.ai.__path__.append('~/lab/sure-mtg/old')
from src.ai.mtg_old import bot as OB
a,b=pairs[k%64]; seed=1000*s0+k; m=Watched(seed,a,b); g=m.g; bots={}
for i,s in enumerate(m.seats):
    x=(BB if i==new else OB).Bot(s,"hard",bot_rng(seed+7*i)); x.patience=Patience("hard"); x.clock=(lambda p,f: lambda: f*p())(x.patience,float(os.environ.get("FASTER","1"))); bots[s]=x
last=None; n=0
while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
    n+=1
    if last!=d.seat: bots[d.seat].patience.begin()
    last=d.seat; mine=m.seats.index(d.seat)==new
    if mine: faulthandler.dump_traceback_later(limit+6,exit=False,file=open("/tmp/sure-slow.trace","a"))
    t=time.perf_counter(); act=ask(bots[d.seat],g,d); t=time.perf_counter()-t
    if mine: faulthandler.cancel_dump_traceback_later()
    if t>limit: print(n,"new" if mine else "old",d.kind,"T",g.state.turn_number,g.turn_manager.phase.name,round(t,1),act.label[:80],"board",len(g.state.zones["battlefield"].objects),"at",len(m.log),flush=True)
    m.apply(act.id)
json.dump(dict(k=k,seed=seed,a=a,b=b,log=m.log),open(f"/tmp/sure-mtg/slow-{k}-{new}.json","w")); print("over",n)
