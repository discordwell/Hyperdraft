"""duel.py lane lanes seconds seed [tierNew tierOld]: TREE's bot against the old one (old/mtg_old), each deal from both seats, both on the table's clock. One json line a match."""
from lab import *
import src.ai
src.ai.__path__.append('~/lab/sure-mtg/old')
from src.ai.mtg_old import bot as OB
lane,lanes,secs,s0=map(int,sys.argv[1:5]); tn,to=(sys.argv[5:7]+["hard","hard"])[:2]
end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a,b=pairs[k%64]; seed=1000*s0+k
    for new in (0,1):
        m=Watched(seed,a,b); g=m.g; bots={}; ts={"new":[],"old":[]}
        for i,s in enumerate(m.seats):
            t=tn if i==new else to; x=(BB if i==new else OB).Bot(s,t,bot_rng(seed+7*i)); x.patience=Patience(t); x.clock=x.patience; bots[s]=x
        last=None; bad=None; n=0
        while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
            n+=1
            if last!=d.seat: bots[d.seat].patience.begin()
            last=d.seat; t=time.perf_counter(); act=ask(bots[d.seat],g,d); ts["new" if m.seats.index(d.seat)==new else "old"].append(round(time.perf_counter()-t,3))
            if n%12==0: gc.collect()
            r=m.apply(act.id)
            if not r.ok: bad=f"{act.id} {r.reason}"; break
        o=PORT.outcome(g); w=None if o is None or o.winner is None else m.seats.index(o.winner)
        print(json.dumps(dict(k=k,new=new,a=a,b=b,win=None if w is None else "new" if w==new else "old",T=g.state.turn_number,bad=bad,ts=ts,mb=mb())),flush=True)
        del m,g,bots; gc.collect()
