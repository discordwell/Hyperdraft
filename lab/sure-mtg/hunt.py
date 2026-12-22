"""hunt.py lane secs seed limit: new against old with the landfall deck, over and over; every move over `limit` seconds with its position, and where the time goes"""
import sys
lane,secs,s0,limit=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]); sys.argv=['x']
from lab import *
import src.ai, faulthandler
src.ai.__path__.append('~/lab/sure-mtg/old')
from src.ai.mtg_old import bot as OB
G="sc32_2026_02_03_1st_mono_green_landfall_netdeck"; end=time.time()+secs; k=lane; tr=open(f"/tmp/sure-mtg/hunt/{lane}.trace","a")
while time.time()<end:
    k+=8; seed=1000*s0+k; b=ids[(k//8)%len(ids)]; new=(k//8//len(ids))%2; a=G
    m=Watched(seed,a,b); g=m.g; bots={}
    for i,s in enumerate(m.seats):
        x=(BB if i==new else OB).Bot(s,"hard",bot_rng(seed+7*i)); x.patience=Patience("hard"); x.clock=x.patience; bots[s]=x
    last=None; n=0; top={0:0,1:0}
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
        n+=1
        if last!=d.seat: bots[d.seat].patience.begin()
        last=d.seat; q=m.seats.index(d.seat); tr.write(f"-- k {k} move {n} {'new' if q==new else 'old'} {d.kind} T{g.state.turn_number}\n"); tr.flush()
        faulthandler.dump_traceback_later(limit,exit=False,file=tr); t=time.perf_counter(); act=ask(bots[d.seat],g,d); t=time.perf_counter()-t; faulthandler.cancel_dump_traceback_later(); top[q]=max(top[q],t)
        if t>limit: print(json.dumps(dict(slow=round(t,1),who="new" if q==new else "old",k=k,seed=seed,a=a,b=b,i=len(m.log),kind=d.kind,T=g.state.turn_number,board=len(g.state.zones["battlefield"].objects),log=m.log)),flush=True)
        if n%12==0: gc.collect()
        m.apply(act.id)
    print(json.dumps(dict(k=k,b=b,new=round(top[new],1),old=round(top[1-new],1),T=g.state.turn_number,mb=mb())),flush=True); del m,g,bots; gc.collect()
