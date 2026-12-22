import os, sys, json, random
sys.path.insert(0, os.getcwd()); os.environ.setdefault("HYPERDRAFT_STRICT","1")
sys.argv=["x","none"]
import importlib.util
src=open("/tmp/ce/replay2.py").read().split('if sys.argv[1]=="play"')[0]; exec(src)
from src.table.match import Match
import collections
G=os.environ.get("G","pokemon"); real=os.environ.get("REAL"); undo=float(os.environ.get("UNDO",".25")); N=int(os.environ.get("N","20"))
bad=0
for seed in range(N):
    r=table_game(G); ds=[d.id for d in r.decks()] or list(r.first_match()); rng=random.Random(seed*7+1)
    a=rng.choice([d for d in ds if r.seat_for(d) in (None,0)]); b=rng.choice([d for d in ds if r.seat_for(d) in (None,1)])
    m=Match("0"*16, Setup(G,(a,b),seed%2,"regular",seed))
    if not real: m.bots={p:_Random(seed) for p in m.bots}
    for i in range(int(os.environ.get("MOVES","30"))):
        while m.foe_step(): pass
        if m.ended: break
        m.act(rng.choice(enabled(m)).id)
        if m.undo_refusal is None and rng.random()<undo: m.undo()
        why=None
        try:
            t=Match.replay("0"*16,m.setup,m.log)
            if shown(t)!=shown(m): why="shown differently: "+str([(x[:4],y[:4]) for x,y in zip(shown(m),shown(t)) if x!=y][:2])
        except Exception as e: why=f"{type(e).__name__} {e}"
        if why: bad+=1; print("seed",seed,(a,b),"after my move",i,"log",m.log[-6:],[s.label for s in m.steps[-4:]],"->",why,flush=True); break
print(G,"real bot" if real else "random bot","undo",undo,": bad",bad,"of",N)
