"""dduel.py lane lanes secs seed [tierNew tierOld]: TREE's bot against old/draft_old, each deal from both seats, on the table's clock"""
from dl import *
from src.ai.draft_old import player as OP
lane,lanes,secs,s0=map(int,sys.argv[1:5]); tn,to=(sys.argv[5:7]+["hard","hard"])[:2]; end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a,b=pairs[k%len(pairs)]; seed=1000*s0+k
    for new in (0,1):
        g=deal(seed,a,b); ts={"new":[],"old":[]}; bots=[seatbot(P if s==new else OP,s,tn if s==new else to,seed+7*s) for s in (0,1)]; last=None
        while g.over is None and g.ask is not None and g.turn<80:
            s=g.ask.seat
            if last!=s: bots[s].patience.begin()
            last=s; t=time.perf_counter(); m=bots[s].move(g); ts["new" if s==new else "old"].append(round(time.perf_counter()-t,3)); D.apply(g,m)
        print(json.dumps(dict(k=k,new=new,a=a,b=b,win=None if g.over not in (0,1) else "new" if g.over==new else "old",T=g.turn,ts=ts)),flush=True)
